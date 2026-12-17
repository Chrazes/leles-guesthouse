/** @OnlyCurrentDoc */
// Lele's Guesthouse booking script. It lives in the owner's Google Sheet (Extensions > Apps Script).
// For each booking request from the website it emails the guest a quotation with the payment details,
// lists the request in the "Bookings" tab, and tells the website which nights are booked (Status = Paid).
// Setup: paste this whole file into Apps Script, run "setup" once, then Deploy > New deployment > Web app.

// These must match the website's config.js: "node test.js" fails if they differ.
const GUESTHOUSE = "Lele's Guesthouse";
const CHECK_IN = "2:00 PM", CHECK_OUT = "12:00 noon";
const DOWN_PAYMENT_PERCENT = 50;
const MAX_GUESTS = 90;
const RATES = {
  perPerson: 500, perPersonPeak: 700, perPersonPeakWeekend: 1000, peakMonths: [3, 4], weekendDays: [6, 0],
  groupMin: 20, groupMax: 30, groupPrice: 16000, exclusivePrice: 25000, exclusivePax: 50,
};

const TIME_ZONE = "Asia/Manila";
const MAX_REQUESTS_PER_DAY = 40; // keeps the emails inside Gmail's daily sending limit
const MAX_PER_EMAIL_PER_DAY = 3; // so nobody can use the form to flood someone else's inbox
const STATUSES = ["Awaiting payment", "Paid", "Cancelled"]; // only "Paid" blocks the date on the website
const COLUMNS = ["Received", "Status", "Check-in (YYYY-MM-DD)", "Nights", "Check-out", "Guests", "Exclusive", "Name", "Mobile", "Email", "Total", "Down payment", "Notes", "Check"];
const PAYMENT_PLACEHOLDER = "TYPE YOUR PAYMENT DETAILS HERE";

// ---- pricing: a copy of the website's quote.js ----

const pad = n => String(n).padStart(2, "0");
const toDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const toStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return toStr(d); };
const stayNights = (checkIn, nights) => Array.from({ length: nights }, (_, i) => addDays(checkIn, i));
const isPeak = (s, r) => r.peakMonths.includes(Number(s.slice(5, 7)));
const isWeekend = (s, r) => r.weekendDays.includes(toDate(s).getDay());
const firstBooked = (checkIn, nights, booked) => stayNights(checkIn, nights).find(d => booked.includes(d));
const downPayment = (total, percent) => Math.ceil(total * percent / 100);

function nightPrice(date, pax, exclusive, r) {
  if (exclusive) return { date, amount: r.exclusivePrice, label: `Exclusive use, up to ${r.exclusivePax} guests` };
  if (pax >= r.groupMin && pax <= r.groupMax) return { date, amount: r.groupPrice, label: `Group of ${r.groupMin}–${r.groupMax}` };
  const peak = isPeak(date, r), weekend = peak && isWeekend(date, r);
  const rate = weekend ? r.perPersonPeakWeekend : peak ? r.perPersonPeak : r.perPerson;
  return { date, amount: pax * rate, label: `${pax} × ₱${rate.toLocaleString("en")}${weekend ? " peak weekend" : peak ? " peak weekday" : ""}` };
}

function quote({ checkIn, nights, pax, exclusive }, r) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !Number.isInteger(nights) || nights < 1 || nights > 60 || !Number.isInteger(pax) || pax < 1)
    return { error: "Please enter a check-in date, the number of nights and the number of guests." };
  if (exclusive && pax > r.exclusivePax) return { custom: true };
  const lines = stayNights(checkIn, nights).map(d => nightPrice(d, pax, exclusive, r));
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}

// ---- checking a request and writing the email (no Google services, so test.js can run these) ----

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const niceDate = s => { const d = toDate(s); return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const peso = n => "₱" + n.toLocaleString("en");
// Sheets runs text that starts with = + - @ as a formula. A leading apostrophe keeps what a guest typed as plain text.
const asText = s => "'" + s;

// Anyone can post to this script, so nothing from the request is trusted: returns { booking } or { error }.
// The name goes into the email, so a dot inside a word gets a space after it: "visit evil.com" would become a link.
function validate(d, today) {
  const text = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
  const b = {
    checkIn: text(d.checkIn, 10), nights: Number(d.nights), pax: Number(d.pax), exclusive: d.exclusive === true,
    name: text(d.name, 60).replace(/\.(?=\p{L})/gu, ". "), mobile: text(d.mobile, 20), email: text(d.email, 100).toLowerCase(), notes: text(d.notes, 500).replace(/^[=+@-]+/, ""), // a formula again if the sheet is ever saved as CSV and opened in Excel
  };
  if (quote(b, RATES).error || toStr(toDate(b.checkIn)) !== b.checkIn || b.nights > 30)
    return { error: "Please check your date, number of nights and number of guests." };
  if (b.pax > MAX_GUESTS) return { error: `We can host up to ${MAX_GUESTS} guests at a time.` };
  if (b.checkIn < today) return { error: "That date has already passed." };
  if (b.checkIn > addDays(today, 550)) return { error: "We take bookings up to 18 months ahead." };
  if (!/^\p{L}[\p{L} .,'-]*$/u.test(b.name)) return { error: "Please enter your name using letters only." };
  if (!/^\+?[ ()-]*(\d[ ()-]*){7,15}$/.test(b.mobile)) return { error: "Please enter a valid mobile number." };
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(b.email)) return { error: "Please enter a valid email address." };
  return { booking: b };
}

// The guest's notes are left out on purpose: the email only carries text this script wrote, plus the checked name.
function emailFor(b, q, payment) {
  const hello = [`Hi ${b.name},`, "", `Thank you for your booking request at ${GUESTHOUSE}.`];
  const stay = [
    `Check-in: ${niceDate(b.checkIn)}, ${CHECK_IN}`,
    `Check-out: ${niceDate(addDays(b.checkIn, b.nights))}, ${CHECK_OUT}`,
    `Guests: ${b.pax}`,
    `Exclusive use: ${b.exclusive ? "Yes" : "No"}`,
  ];
  const policy = "The down payment is non-refundable. Online payment only.";
  if (q.custom) return {
    subject: `We received your booking request for ${niceDate(b.checkIn)}`,
    body: [
      ...hello, "", ...stay, "",
      "For a group of this size we work out the price by hand. We will email your quotation and the payment details shortly.", "",
      `A ${DOWN_PAYMENT_PERCENT}% down payment is required to secure a date. ${policy}`, "", GUESTHOUSE,
    ].join("\n"),
  };
  const down = downPayment(q.total, DOWN_PAYMENT_PERCENT);
  return {
    subject: `Your quotation for ${niceDate(b.checkIn)}: ${peso(q.total)}`,
    body: [
      ...hello, "Here is your quotation.", "", ...stay, "",
      ...q.lines.map(l => `${niceDate(l.date)}, ${l.label}: ${peso(l.amount)}`),
      `Total: ${peso(q.total)}`,
      `Down payment (${DOWN_PAYMENT_PERCENT}%): ${peso(down)}`, "",
      "TO SECURE YOUR DATE",
      `1. Pay the ${peso(down)} down payment using the payment details below.`,
      "2. Reply to this email with your proof of payment (a screenshot or a photo of the receipt).",
      "Your date is reserved only once we receive your proof of payment. Until then, someone else can still book it.", "",
      "PAYMENT DETAILS",
      payment || "We will send you the payment details in a separate email.", "",
      "PLEASE NOTE",
      policy, "", GUESTHOUSE,
    ].join("\n"),
  };
}

// ---- Google Sheet, email and web address ----

const json = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const todayIso = () => Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd");
const tab = name => SpreadsheetApp.getActive().getSheetByName(name);
// A check-in cell holds text written by this script ("2027-03-13") or a date the owner typed in.
const isoOf = v => v instanceof Date ? Utilities.formatDate(v, SpreadsheetApp.getActive().getSpreadsheetTimeZone(), "yyyy-MM-dd") : (String(v).match(/^\d{4}-\d{2}-\d{2}/) || [""])[0];

function paidNights(today) {
  const nights = [];
  for (const row of tab("Bookings").getDataRange().getValues().slice(1)) {
    const checkIn = isoOf(row[2]);
    if (row[1] !== "Paid" || !checkIn) continue;
    for (const d of stayNights(checkIn, Math.min(Number(row[3]) || 1, 60))) if (d >= today) nights.push(d);
  }
  return [...new Set(nights)];
}

function underDailyLimit(today, email) {
  const props = PropertiesService.getScriptProperties();
  const sent = props.getProperty("day") === today ? JSON.parse(props.getProperty("sent") || "[]") : []; // today's addresses
  const address = email.replace(/\+[^@]*/, "").replace(/\.(?=[^@]*@gmail\.com$)/g, ""); // ana+1@ is the same inbox as ana@, and Gmail ignores dots
  if (sent.length >= MAX_REQUESTS_PER_DAY || sent.filter(a => a === address).length >= MAX_PER_EMAIL_PER_DAY) return false;
  props.setProperties({ day: today, sent: JSON.stringify([...sent, address]) });
  return true;
}

function handleRequest(data) {
  const today = todayIso();
  const { booking: b, error } = validate(data, today);
  if (error) return { ok: false, error };
  const clash = firstBooked(b.checkIn, b.nights, paidNights(today));
  if (clash) return { ok: false, error: `Sorry, ${niceDate(clash)} has just been booked. Please pick other dates.` };
  if (!underDailyLimit(today, b.email)) return { ok: false }; // the website then lets the guest message the owner directly

  const q = quote(b, RATES);
  const total = q.custom ? "" : q.total, down = q.custom ? "" : downPayment(q.total, DOWN_PAYMENT_PERCENT);
  const check = q.custom ? "NEEDS A QUOTE BY HAND" : data.shownTotal === q.total ? "" : `Website showed ${Number(data.shownTotal)}: its prices and this script's prices differ`;
  const sheet = tab("Bookings");
  sheet.insertRowBefore(2); // newest request on top
  sheet.getRange(2, 1, 1, COLUMNS.length).setValues([[
    new Date(), STATUSES[0], asText(b.checkIn), b.nights, asText(addDays(b.checkIn, b.nights)), b.pax, b.exclusive ? "Yes" : "No",
    asText(b.name), asText(b.mobile), asText(b.email), total, down, asText(b.notes), check,
  ]]);

  const [payment, copyTo] = tab("Settings").getRange("B1:B2").getValues().map(r => String(r[0]).trim());
  const mail = emailFor(b, q, payment.startsWith(PAYMENT_PLACEHOLDER) ? "" : payment);
  const message = { to: b.email, subject: mail.subject, body: mail.body, name: GUESTHOUSE };
  if (copyTo.includes("@")) message.bcc = copyTo;
  MailApp.sendEmail(message);
  return { ok: true, custom: !!q.custom, total: q.custom ? null : q.total, downPayment: q.custom ? null : down };
}

// The website posts a booking request here.
function doPost(e) {
  const body = e.postData ? e.postData.contents : "";
  if (!body || body.length > 5000) return json({ ok: false }); // a real request is far shorter
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000); // one request at a time, so two guests cannot take the same night
    return json(handleRequest(JSON.parse(body)));
  } catch (error) {
    console.error(error); // for the owner, in Apps Script under Executions; the guest only sees that it did not work
    return json({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// The website reads the booked nights here. Only dates are sent out, never guest details.
function doGet() {
  return json({ booked: paidNights(todayIso()) });
}

// Run once from the Apps Script editor: creates the Bookings, Schedule and Settings tabs.
function setup() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(TIME_ZONE);

  const bookings = tab("Bookings") || ss.insertSheet("Bookings", 0);
  bookings.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight("bold");
  bookings.setFrozenRows(1);
  bookings.getRange("B2:B").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  for (const col of ["C", "E", "H", "I", "J", "M"]) bookings.getRange(`${col}2:${col}`).setNumberFormat("@");
  bookings.getRange("K2:L").setNumberFormat("₱#,##0");
  const rows = bookings.getRange("A2:N");
  bookings.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$B2="Paid"').setBackground("#d9ead3").setRanges([rows]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$B2="Cancelled"').setFontColor("#999999").setStrikethrough(true).setRanges([rows]).build(),
  ]);

  const schedule = tab("Schedule") || ss.insertSheet("Schedule", 1);
  schedule.getRange("A1:J1").setValues([["Check-in", "Check-out", "Nights", "Guests", "Exclusive", "Name", "Mobile", "Status", "Total", "Down payment"]]).setFontWeight("bold");
  schedule.setFrozenRows(1);
  schedule.getRange("I2:J").setNumberFormat("₱#,##0");
  // Stays from two weeks ago onwards, earliest first, cancelled ones left out. Semicolons work in every language setting.
  schedule.getRange("A2").setFormula(`=IFERROR(QUERY(Bookings!A2:N; "select C, E, D, F, G, H, I, B, K, L where C is not null and B <> 'Cancelled' and C >= '"&TEXT(TODAY()-14;"yyyy-mm-dd")&"' order by C"; 0); "No upcoming bookings yet")`);

  const settings = tab("Settings") || ss.insertSheet("Settings", 2);
  if (!settings.getRange("B1").getValue()) settings.getRange("A1:B2").setValues([
    ["Payment details (emailed to guests with their quotation)", `${PAYMENT_PLACEHOLDER}, for example: GCash 09XX XXX XXXX, Account name`],
    ["Send me a copy of every quotation at", Session.getEffectiveUser().getEmail()],
  ]);
  settings.setColumnWidth(1, 380).setColumnWidth(2, 420);
  settings.getRange("A1:B2").setWrap(true).setVerticalAlignment("top");

  const blank = ss.getSheetByName("Sheet1");
  if (blank && blank.getLastRow() === 0) ss.deleteSheet(blank);
}

if (typeof module !== "undefined") module.exports = { GUESTHOUSE, CHECK_IN, CHECK_OUT, DOWN_PAYMENT_PERCENT, MAX_GUESTS, RATES, COLUMNS, quote, validate, emailFor, handleRequest, doGet, doPost };

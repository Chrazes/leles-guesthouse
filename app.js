// Page behaviour: rates, contact, calendar, booking form, chat bot. Settings live in config.js.

const $ = id => document.getElementById(id);
const R = CONFIG.rates;
const today = toStr(new Date());
const peso = n => "₱" + n.toLocaleString("en-PH");
const niceDate = s => toDate(s).toLocaleDateString("en-PH", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const peakLabel = R.peakMonths.map(m => new Date(2000, m - 1).toLocaleString("en", { month: "long" })).join(" and ");
const weekendLabel = R.weekendDays.map(d => new Date(2001, 0, 7 + d).toLocaleString("en", { weekday: "long" })).join(" and "); // 7 Jan 2001 was a Sunday
const policy = `A ${CONFIG.downPaymentPercent}% down payment is required to secure your date. The down payment is non-refundable. Online payment only.`;

// ---- rates and contact, filled from config.js ----

$("rate-cards").innerHTML = [
  ["Regular season", R.perPerson, "per person, per night"],
  ["Peak weekdays", R.perPersonPeak, `per person, per night, in ${peakLabel}`],
  ["Peak weekends", R.perPersonPeakWeekend, `per person, per night, ${weekendLabel} in ${peakLabel}`],
  [`Group of ${R.groupMin}–${R.groupMax}`, R.groupPrice, "flat rate per night"],
  ["Exclusive use", R.exclusivePrice, `the whole guesthouse, up to ${R.exclusivePax} guests`],
].map(([name, price, note]) => `<article class="card"><h3>${name}</h3><p class="price">${peso(price)}</p><p>${note}</p></article>`).join("");

const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;
const tooMany = `We can host up to ${CONFIG.maxGuests} guests at a time.`;
const roomsSummary = `${CONFIG.rooms.reduce((n, [rooms]) => n + rooms, 0)} rooms for up to ${CONFIG.maxGuests} guests.`;
const roomList = CONFIG.rooms.map(([rooms, guests]) => `• ${plural(rooms, "room")} for ${guests} guests each`).join("\n");
$("room-cards").innerHTML = CONFIG.rooms.map(([rooms, guests]) => `<article class="card"><h3>${plural(rooms, "room")}</h3><p class="price">${guests}</p><p>guests per room</p></article>`).join("");
$("rules-list").innerHTML = CONFIG.houseRules.map(rule => `<li>${rule}</li>`).join("");

const fill = { checkIn: CONFIG.checkIn, checkOut: CONFIG.checkOut, from: peso(R.perPerson), address: CONFIG.address, policy, roomsSummary, houseRulesNote: CONFIG.houseRulesNote };
for (const el of document.querySelectorAll("[data-fill]")) el.textContent = fill[el.dataset.fill];

const channels = [
  CONFIG.phone && ["Call or text", CONFIG.phone, "tel:" + CONFIG.phone.replace(/[^+\d]/g, "")],
  CONFIG.messenger && ["Messenger", "m.me/" + CONFIG.messenger, "https://m.me/" + CONFIG.messenger],
  CONFIG.email && ["Email", CONFIG.email, "mailto:" + CONFIG.email],
].filter(Boolean);
$("contact-list").innerHTML = channels.map(([label, text, href]) => `<li><span>${label}</span><a href="${href}">${text}</a></li>`).join("");
const contactText = channels.map(([label, text]) => `${label}: ${text}`).join("\n");

// ---- availability calendar ----

const form = $("book-form");
const view = new Date();
view.setDate(1);

function renderCal() {
  const y = view.getFullYear(), m = view.getMonth();
  $("cal-title").textContent = view.toLocaleString("en", { month: "long", year: "numeric" });
  $("cal-prev").disabled = toStr(view).slice(0, 7) <= today.slice(0, 7);
  let html = "<span></span>".repeat(view.getDay());
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const s = toStr(new Date(y, m, d));
    const booked = CONFIG.booked.includes(s), past = s < today;
    const cls = [booked && "booked", isPeak(s, R) && "peak", s === form.checkin.value && "picked"].filter(Boolean).join(" ");
    html += `<button type="button" data-date="${s}" class="${cls}" ${booked || past ? "disabled" : ""} aria-label="${niceDate(s)}, ${booked ? "booked" : past ? "past" : "available"}">${d}</button>`;
  }
  $("cal-grid").innerHTML = html;
}
$("cal-prev").onclick = () => { view.setMonth(view.getMonth() - 1); renderCal(); };
$("cal-next").onclick = () => { view.setMonth(view.getMonth() + 1); renderCal(); };
$("cal-grid").onclick = e => {
  if (!e.target.dataset.date) return;
  form.checkin.value = e.target.dataset.date;
  update();
  form.pax.focus();
};

// ---- booking form with live quote ----

form.checkin.min = today;
form.pax.max = CONFIG.maxGuests;
const readForm = () => ({ checkIn: form.checkin.value, nights: Number(form.nights.value), pax: Number(form.pax.value), exclusive: form.exclusive.checked });

// Shows the price (or the problem) and returns the quote when the stay can be requested.
function update() {
  const b = readForm(), out = $("quote");
  renderCal();
  $("request").hidden = $("sent").hidden = true; // a request shown earlier no longer matches the form
  const clash = b.checkIn && b.nights >= 1 && b.nights <= 60 && firstBooked(b.checkIn, b.nights, CONFIG.booked);
  const problem = b.checkIn && b.checkIn < today ? "That date has already passed."
    : clash ? `Sorry, ${niceDate(clash)} is already booked. Please pick other dates.` : "";
  form.checkin.setCustomValidity(problem);
  if (problem) { out.textContent = problem; return null; }
  if (b.pax > CONFIG.maxGuests) { out.textContent = tooMany; return null; }
  if (!b.checkIn || !form.pax.value) { out.textContent = "Pick a date and enter your number of guests to see your price."; return null; }
  const q = quote(b, R);
  if (q.error) { out.textContent = q.error; return null; }
  if (q.custom) out.textContent = `For exclusive stays of more than ${R.exclusivePax} guests, send your request and we will quote you directly.`;
  else out.innerHTML = q.lines.map(l => `<div><span>${niceDate(l.date)} · ${l.label}</span><b>${peso(l.amount)}</b></div>`).join("")
    + `<div class="total"><span>Total, ${b.nights} night${b.nights > 1 ? "s" : ""}</span><b>${peso(q.total)}</b></div>`
    + `<div><span>${CONFIG.downPaymentPercent}% down payment to secure your date (non-refundable)</span><b>${peso(downPayment(q.total, CONFIG.downPaymentPercent))}</b></div>`;
  return q;
}
form.addEventListener("input", update);
update();

// Nights the owner marked as Paid in the Google Sheet join the booked list from config.js.
function loadBooked() {
  if (CONFIG.bookingEndpoint) fetch(CONFIG.bookingEndpoint).then(r => r.json()).then(d => {
    CONFIG.booked = [...new Set([...CONFIG.booked, ...d.booked.map(String)])];
    renderCal();
  }).catch(() => {}); // the calendar then shows the dates from config.js only; the script still refuses a booked night
}
loadBooked();

const setLink = (id, href) => { $(id).hidden = !href; if (href) $(id).href = href; };

form.addEventListener("submit", async e => {
  e.preventDefault();
  const q = update();
  if (!q) return;
  const b = readForm();
  const guest = { name: form.guest.value.trim(), mobile: form.mobile.value.trim(), email: form.email.value.trim(), notes: form.notes.value.trim() };
  if (CONFIG.bookingEndpoint) {
    const button = form.querySelector("[type=submit]"), label = button.textContent;
    button.disabled = true;
    button.textContent = "Sending…";
    try {
      // No JSON content type on purpose: it would make the browser ask Google's server for permission first, and that request is refused.
      const res = await fetch(CONFIG.bookingEndpoint, { method: "POST", body: JSON.stringify({ ...b, ...guest, shownTotal: q.total ?? null }), signal: AbortSignal.timeout(25000) });
      const r = await res.json();
      if (r.ok) return showSent(guest.email, r);
      if (r.error) { $("quote").textContent = r.error; loadBooked(); return; }
    } catch { /* the script could not be reached: the guest sends the request by hand instead */ }
    finally { button.disabled = false; button.textContent = label; }
  }
  showRequest(b, q, guest);
});

// The Google script has emailed the quotation and the payment details.
function showSent(email, r) {
  $("sent-text").textContent = r.custom
    ? `We received your request and will email your quotation and the payment details to ${email} shortly.`
    : `We emailed your quotation and the payment details to ${email}. To secure your date, pay the ${peso(Number(r.downPayment))} down payment and reply to that email with your proof of payment. Check your spam folder if you cannot find it.`;
  $("sent").hidden = false;
  $("sent").focus();
}

// Without the Google script (not set up, or not reachable) the guest sends the request by Messenger or email.
function showRequest(b, q, guest) {
  const text = [
    `Hi ${CONFIG.name}! I would like to book:`,
    `Name: ${guest.name}`,
    `Mobile: ${guest.mobile}`,
    `Email: ${guest.email}`,
    `Check-in: ${niceDate(b.checkIn)}, ${CONFIG.checkIn}`,
    `Check-out: ${niceDate(addDays(b.checkIn, b.nights))}, ${CONFIG.checkOut}`,
    `Guests: ${b.pax}`,
    `Exclusive use: ${b.exclusive ? "Yes" : "No"}`,
    `Quoted total: ${q.custom ? "please quote me" : peso(q.total)}`,
    !q.custom && `Down payment (${CONFIG.downPaymentPercent}%, non-refundable): ${peso(downPayment(q.total, CONFIG.downPaymentPercent))}`,
    guest.notes && `Notes: ${guest.notes}`,
    "Please send me the payment details.",
  ].filter(Boolean).join("\n");
  $("request-text").textContent = text;
  const enc = encodeURIComponent(text);
  setLink("send-messenger", CONFIG.messenger && `https://m.me/${CONFIG.messenger}?text=${enc}`);
  setLink("send-email", CONFIG.email && `mailto:${CONFIG.email}?subject=${encodeURIComponent("Booking request, " + niceDate(b.checkIn))}&body=${enc}`);
  $("copied").hidden = true;
  $("request").hidden = false;
  $("request").focus();
}

const copyRequest = () => navigator.clipboard?.writeText($("request-text").textContent).then(() => { $("copied").hidden = false; }, () => {});
$("send-copy").onclick = copyRequest;
$("send-messenger").addEventListener("click", copyRequest); // Messenger does not always keep the pre-filled text

// ---- chat bot: fixed answers plus date and price lookups, no AI ----

const ANSWERS = [
  [/pay|deposit|gcash|down ?payment|refund|cancel|bank/, policy + (CONFIG.bookingEndpoint ? "\nSend a booking request on this page and we will email you the payment details." : "\nFor the payment details, please message us:\n" + contactText)],
  [/check.?in|check.?out|what time|oras|early|late/, `Check-in is ${CONFIG.checkIn} and check-out is ${CONFIG.checkOut}.`],
  [/exclusive|private|whole/, `Exclusive use of the whole guesthouse is ${peso(R.exclusivePrice)} per night for up to ${R.exclusivePax} guests.`],
  [/rate|price|how much|magkano|cost|bayad|hm\b|peak|season|weekend|weekday/, `Per night: ${peso(R.perPerson)} per person. In ${peakLabel} (peak season): ${peso(R.perPersonPeak)} on weekdays, ${peso(R.perPersonPeakWeekend)} on weekends (${weekendLabel}). Groups of ${R.groupMin}–${R.groupMax}: ${peso(R.groupPrice)} flat. Exclusive use: ${peso(R.exclusivePrice)} for up to ${R.exclusivePax} guests.\nTell me your date and number of guests for an exact price.`],
  [/night|how long|gabi/, `You can book 1 to ${form.nights.max} nights. Prices are per night. Check-in is ${CONFIG.checkIn} and check-out is ${CONFIG.checkOut}.\nTell me your dates, for example "January 1-2", and I will check them.`],
  [/max|\bmost\b|limit|capacity|kasya|ilan|how many.*(people|guest|pax|person|head|tao)/, `${tooMany}\n${roomList}`],
  [/avail|vacan|bakante|date|schedule|kailan/, `Tell me the date, for example "March 15", and I will check it. You can also see the calendar on this page.`],
  [/book|reserv/, "Use the booking form on this page: pick your date and number of guests, see your price, then send us the request. Or tell me your date and number of guests here.\n" + policy],
  [/where|location|address|saan|map|direction/, CONFIG.address ? `We are at: ${CONFIG.address}` : "Please message us for directions:\n" + contactText],
  [/rule|allowed|bawal|fined|penalt|drunk|litter/, "House rules:\n" + CONFIG.houseRules.map(rule => "• " + rule).join("\n") + "\n" + CONFIG.houseRulesNote],
  [/room|bed|sleep|accommodat/, roomsSummary + "\n" + roomList],
  [/pool|kitchen|cook|amenit|air.?con|parking|facilit|wi-?fi|internet|roof|deck|lounge|dining/, "We have a swimming pool, air-conditioned rooms, WiFi, a kitchen and dining area, a lounge, a roof deck and parking. See the photos on this page."],
  [/contact|phone|number|call|email|facebook|messenger|talk|owner|human/, "You can reach us here:\n" + contactText],
  [/thank|salamat/, "You're welcome! Anything else?"],
  [/\b(hi|hello|hey|kumusta|kamusta)\b|good (morning|afternoon|evening)/, "Hello! Ask me about rates, available dates, check-in times or how to book."],
];

const ctx = {}; // date, nights, guests and exclusive use mentioned so far in the chat
const PAX = new RegExp(`(\\d+)\\s*(?:${GUEST_WORDS})|^\\s*(\\d+)\\s*$`); // "25 pax", or just "25"
// A date of each kind (regular, peak weekday, peak weekend), for prices quoted without a date.
function sampleDate(peak, weekend) {
  for (let d = "2001-01-01"; d < "2002-01-01"; d = addDays(d, 1)) if (isPeak(d, R) === peak && isWeekend(d, R) === weekend) return d;
  return "2001-01-01";
}

function priceText(pax, date, nights) {
  const price = (d, n = 1) => quote({ checkIn: d, nights: n, pax, exclusive: !!ctx.exclusive }, R).total;
  const who = `${pax} guest${pax > 1 ? "s" : ""}${ctx.exclusive ? ", exclusive use" : ""}`;
  const regular = date ? price(date, nights) : price(sampleDate(false, false)), weekday = price(sampleDate(true, false)), weekend = price(sampleDate(true, true));
  if (regular == null) return `For exclusive stays of more than ${R.exclusivePax} guests we quote directly. Please message us:\n${contactText}`;
  if (date) return `${who}: ${peso(regular)} for ${plural(nights, "night")}.`;
  return (regular === weekday && regular === weekend ? `${who}: ${peso(regular)} per night.`
    : `${who}: ${peso(regular)} per night. In ${peakLabel} (peak season): ${peso(weekday)} on weekdays, ${peso(weekend)} on weekends.`)
    + "\nTell me your date and I will check if it is free.";
}

function reply(text) {
  const t = text.toLowerCase();
  ctx.offer = false; // set when the answer is about a free date and a number of guests, so ask() adds a booking link
  const stay = findStay(t, today); // "March 15", or a stay like "January 1-2"
  const pax = Number((t.match(PAX) || []).slice(1).find(Boolean)) || 0;
  const nights = Number((t.match(/(\d+)\s*(?:nights?|gabi)/) || [])[1]) || stay?.nights;
  if (stay) ctx.date = stay.checkIn;
  if (nights) ctx.nights = nights;
  if (pax) ctx.pax = pax;
  if (/not exclusive|shared|per (person|head)/.test(t)) ctx.exclusive = false;
  else if (/exclusive|whole (place|house)/.test(t)) ctx.exclusive = true;
  if (stay || pax || nights) {
    const n = ctx.nights || 1;
    if (ctx.pax > CONFIG.maxGuests) { delete ctx.pax; return tooMany; }
    if (n > form.nights.max) { delete ctx.nights; return `You can book up to ${form.nights.max} nights here. For a longer stay, please contact us:\n${contactText}`; }
    if (ctx.date && ctx.date < today) { delete ctx.date; return "That date has already passed. Which date would you like?"; }
    const clash = ctx.date && firstBooked(ctx.date, n, CONFIG.booked);
    if (clash) { delete ctx.date; return `Sorry, ${niceDate(clash)} is already booked. Tell me another date, or see the calendar on this page.`; }
    const free = ctx.date ? `${niceDate(ctx.date)} to ${niceDate(addDays(ctx.date, n))} (${plural(n, "night")}) is available. ` : "";
    if (!ctx.pax) return free + "How many guests are coming?";
    ctx.offer = !!ctx.date;
    return free + priceText(ctx.pax, ctx.date, n);
  }
  for (const [pattern, answer] of ANSWERS) if (pattern.test(t)) return answer;
  return "Sorry, I can only answer questions about rates, rooms, dates, check-in and booking. For anything else, please contact us:\n" + contactText;
}

const log = $("chat-log");
function say(text, who) {
  const p = document.createElement("p");
  p.className = who;
  p.textContent = text;
  log.append(p);
  log.scrollTop = p.offsetTop - log.offsetTop; // start of the new message, so a long one (like the welcome) is not cut off at the top
  return p;
}
// The link under a price answer: fills the booking form with the date and guests from the chat, then goes to it.
function bookLink({ date, pax, exclusive, nights = 1 }) {
  const a = document.createElement("a");
  a.href = "#book-form";
  a.className = "btn";
  a.textContent = "Book this date";
  a.onclick = () => {
    form.checkin.value = date;
    form.nights.value = nights;
    form.pax.value = pax;
    form.exclusive.checked = !!exclusive;
    view.setFullYear(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, 1); // show that month in the calendar
    update();
    toggleChat(false);
  };
  return a;
}
function ask(text) {
  if (!text.trim()) return;
  say(text, "me");
  const p = say(reply(text), "bot");
  if (ctx.offer) {
    p.append(bookLink(ctx));
    log.scrollTop = log.scrollHeight;
  }
}
const WELCOME = `Hello! And welcome to ${CONFIG.name} website, how may I assist you today?

I can help you with:
• Booking a date
• Checking if a date is available
• Rates and the price for your group
• Rooms and house rules
• Check-in and check-out times
• Payment and the down payment
• Our location and contact details`;

function toggleChat(open, focus = true) {
  $("chat").hidden = !open;
  $("chat-hello").hidden = true; // the phone greeting bubble has done its job once the chat is used
  $("chat-toggle").setAttribute("aria-expanded", open);
  if (!open) return $("chat-toggle").focus();
  if (!log.children.length) say(WELCOME, "bot");
  if (focus) $("chat-input").focus();
}
$("chat-toggle").onclick = () => toggleChat($("chat").hidden);
$("chat-close").onclick = () => toggleChat(false);
$("chat").onkeydown = e => { if (e.key === "Escape") toggleChat(false); };
$("chat-chips").onclick = e => { if (e.target.dataset.q) ask(e.target.dataset.q); };
$("chat-form").onsubmit = e => { e.preventDefault(); ask($("chat-input").value); $("chat-input").value = ""; };

// Greets the visitor as soon as the page loads: phones get a small bubble above the Chat button, wider screens the open chat.
$("chat-hello-open").textContent = WELCOME.split("\n")[0];
$("chat-hello-open").onclick = () => toggleChat(true);
$("chat-hello-close").onclick = () => { $("chat-hello").hidden = true; };
if (matchMedia("(max-width: 640px)").matches) $("chat-hello").hidden = false;
else toggleChat(true, false); // without focus, so the page does not jump to the chat's text box

// Page behaviour: rates, contact, calendar, booking form, chat bot. Settings live in config.js.

const $ = id => document.getElementById(id);
const R = CONFIG.rates;
const today = toStr(new Date());
const peso = n => "₱" + n.toLocaleString("en-PH");
const niceDate = s => toDate(s).toLocaleDateString("en-PH", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const peakLabel = R.peakMonths.map(m => new Date(2000, m - 1).toLocaleString("en", { month: "long" })).join(" and ");
const weekendLabel = R.weekendDays.map(d => new Date(2001, 0, 7 + d).toLocaleString("en", { weekday: "long" })).join(" and "); // 7 Jan 2001 was a Sunday

// ---- rates and contact, filled from config.js ----

$("rate-cards").innerHTML = [
  ["Regular season", R.perPerson, "per person, per night"],
  ["Peak weekdays", R.perPersonPeak, `per person, per night, in ${peakLabel}`],
  ["Peak weekends", R.perPersonPeakWeekend, `per person, per night, ${weekendLabel} in ${peakLabel}`],
  [`Group of ${R.groupMin}–${R.groupMax}`, R.groupPrice, "flat rate per night"],
  ["Exclusive use", R.exclusivePrice, `the whole guesthouse, up to ${R.exclusivePax} guests`],
].map(([name, price, note]) => `<article class="card"><h3>${name}</h3><p class="price">${peso(price)}</p><p>${note}</p></article>`).join("");

const fill = { checkIn: CONFIG.checkIn, checkOut: CONFIG.checkOut, from: peso(R.perPerson), address: CONFIG.address };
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
const readForm = () => ({ checkIn: form.checkin.value, nights: Number(form.nights.value), pax: Number(form.pax.value), exclusive: form.exclusive.checked });

// Shows the price (or the problem) and returns the quote when the stay can be requested.
function update() {
  const b = readForm(), out = $("quote");
  renderCal();
  $("request").hidden = true; // a request shown earlier no longer matches the form
  const clash = b.checkIn && b.nights >= 1 && b.nights <= 60 && firstBooked(b.checkIn, b.nights, CONFIG.booked);
  const problem = b.checkIn && b.checkIn < today ? "That date has already passed."
    : clash ? `Sorry, ${niceDate(clash)} is already booked. Please pick other dates.` : "";
  form.checkin.setCustomValidity(problem);
  if (problem) { out.textContent = problem; return null; }
  if (!b.checkIn || !form.pax.value) { out.textContent = "Pick a date and enter your number of guests to see your price."; return null; }
  const q = quote(b, R);
  if (q.error) { out.textContent = q.error; return null; }
  if (q.custom) out.textContent = `For exclusive stays of more than ${R.exclusivePax} guests, send your request and we will quote you directly.`;
  else out.innerHTML = q.lines.map(l => `<div><span>${niceDate(l.date)} · ${l.label}</span><b>${peso(l.amount)}</b></div>`).join("")
    + `<div class="total"><span>Total, ${b.nights} night${b.nights > 1 ? "s" : ""}</span><b>${peso(q.total)}</b></div>`;
  return q;
}
form.addEventListener("input", update);
update();

const setLink = (id, href) => { $(id).hidden = !href; if (href) $(id).href = href; };

form.addEventListener("submit", e => {
  e.preventDefault();
  const q = update();
  if (!q) return;
  const b = readForm(), notes = form.notes.value.trim();
  const text = [
    `Hi ${CONFIG.name}! I would like to book:`,
    `Name: ${form.guest.value.trim()}`,
    `Mobile: ${form.mobile.value.trim()}`,
    `Check-in: ${niceDate(b.checkIn)}, ${CONFIG.checkIn}`,
    `Check-out: ${niceDate(addDays(b.checkIn, b.nights))}, ${CONFIG.checkOut}`,
    `Guests: ${b.pax}`,
    `Exclusive use: ${b.exclusive ? "Yes" : "No"}`,
    `Quoted total: ${q.custom ? "please quote me" : peso(q.total)}`,
    notes && `Notes: ${notes}`,
  ].filter(Boolean).join("\n");
  $("request-text").textContent = text;
  const enc = encodeURIComponent(text);
  setLink("send-messenger", CONFIG.messenger && `https://m.me/${CONFIG.messenger}?text=${enc}`);
  setLink("send-email", CONFIG.email && `mailto:${CONFIG.email}?subject=${encodeURIComponent("Booking request, " + niceDate(b.checkIn))}&body=${enc}`);
  $("copied").hidden = true;
  $("request").hidden = false;
  $("request").focus();
});

const copyRequest = () => navigator.clipboard?.writeText($("request-text").textContent).then(() => { $("copied").hidden = false; }, () => {});
$("send-copy").onclick = copyRequest;
$("send-messenger").addEventListener("click", copyRequest); // Messenger does not always keep the pre-filled text

// ---- chat bot: fixed answers plus date and price lookups, no AI ----

const ANSWERS = [
  [/pay|deposit|gcash|down ?payment/, "For payment and deposit details, please message us:\n" + contactText],
  [/check.?in|check.?out|what time|oras|early|late/, `Check-in is ${CONFIG.checkIn} and check-out is ${CONFIG.checkOut}.`],
  [/exclusive|private|whole/, `Exclusive use of the whole guesthouse is ${peso(R.exclusivePrice)} per night for up to ${R.exclusivePax} guests.`],
  [/rate|price|how much|magkano|cost|bayad|hm\b/, `Per night: ${peso(R.perPerson)} per person. In ${peakLabel} (peak season): ${peso(R.perPersonPeak)} on weekdays, ${peso(R.perPersonPeakWeekend)} on weekends (${weekendLabel}). Groups of ${R.groupMin}–${R.groupMax}: ${peso(R.groupPrice)} flat. Exclusive use: ${peso(R.exclusivePrice)} for up to ${R.exclusivePax} guests.\nTell me your date and number of guests for an exact price.`],
  [/avail|vacan|bakante|date|schedule|kailan/, `Tell me the date, for example "March 15", and I will check it. You can also see the calendar on this page.`],
  [/book|reserv/, "Use the booking form on this page: pick your date and number of guests, see your price, then send us the request. Or tell me your date and number of guests here."],
  [/where|location|address|saan|map|direction/, CONFIG.address ? `We are at: ${CONFIG.address}` : "Please message us for directions:\n" + contactText],
  [/pool|room|bed|kitchen|cook|amenit|air.?con|parking|facilit/, "We have a swimming pool, air-conditioned bunk rooms, a kitchen and dining area, a lounge and a roof deck. See the photos on this page."],
  [/contact|phone|number|call|email|facebook|messenger|talk|owner|human/, "You can reach us here:\n" + contactText],
  [/thank|salamat/, "You're welcome! Anything else?"],
  [/\b(hi|hello|hey|kumusta|kamusta)\b|good (morning|afternoon|evening)/, "Hello! Ask me about rates, available dates, check-in times or how to book."],
];

const ctx = {}; // date, guests and exclusive use mentioned so far in the chat
// A date of each kind (regular, peak weekday, peak weekend), for prices quoted without a date.
function sampleDate(peak, weekend) {
  for (let d = "2001-01-01"; d < "2002-01-01"; d = addDays(d, 1)) if (isPeak(d, R) === peak && isWeekend(d, R) === weekend) return d;
  return "2001-01-01";
}

function priceText(pax, date) {
  const price = d => quote({ checkIn: d, nights: 1, pax, exclusive: !!ctx.exclusive }, R).total;
  const who = `${pax} guest${pax > 1 ? "s" : ""}${ctx.exclusive ? ", exclusive use" : ""}`;
  const regular = price(date || sampleDate(false, false)), weekday = price(sampleDate(true, false)), weekend = price(sampleDate(true, true));
  if (regular == null) return `For exclusive stays of more than ${R.exclusivePax} guests we quote directly. Please message us:\n${contactText}`;
  if (date) return `${who}: ${peso(regular)} for one night.\nTo book it, use the booking form on this page.`;
  return (regular === weekday && regular === weekend ? `${who}: ${peso(regular)} per night.`
    : `${who}: ${peso(regular)} per night. In ${peakLabel} (peak season): ${peso(weekday)} on weekdays, ${peso(weekend)} on weekends.`)
    + "\nTell me your date and I will check if it is free.";
}

function reply(text) {
  const t = text.toLowerCase();
  const date = findDate(t, today);
  const pax = Number((t.match(/(\d+)\s*(?:pax|people|persons?|guests?|adults?|heads?|katao|tao)|^\s*(\d+)\s*$/) || []).slice(1).find(Boolean)) || 0;
  if (date) ctx.date = date;
  if (pax) ctx.pax = pax;
  if (/not exclusive|shared|per (person|head)/.test(t)) ctx.exclusive = false;
  else if (/exclusive|whole (place|house)/.test(t)) ctx.exclusive = true;
  if (date || pax) {
    if (ctx.date && ctx.date < today) { delete ctx.date; return "That date has already passed. Which date would you like?"; }
    if (ctx.date && CONFIG.booked.includes(ctx.date)) { const d = ctx.date; delete ctx.date; return `Sorry, ${niceDate(d)} is already booked. Tell me another date, or see the calendar on this page.`; }
    const free = ctx.date ? `${niceDate(ctx.date)} is available. ` : "";
    if (!ctx.pax) return free + "How many guests are coming?";
    return free + priceText(ctx.pax, ctx.date);
  }
  for (const [pattern, answer] of ANSWERS) if (pattern.test(t)) return answer;
  return "Sorry, I can only answer questions about rates, dates, check-in and booking. For anything else, please contact us:\n" + contactText;
}

const log = $("chat-log");
function say(text, who) {
  const p = document.createElement("p");
  p.className = who;
  p.textContent = text;
  log.append(p);
  log.scrollTop = log.scrollHeight;
}
function ask(text) {
  if (!text.trim()) return;
  say(text, "me");
  say(reply(text), "bot");
}
function toggleChat(open) {
  $("chat").hidden = !open;
  $("chat-toggle").setAttribute("aria-expanded", open);
  if (!open) return $("chat-toggle").focus();
  if (!log.children.length) say(`Hi! I am the ${CONFIG.name} auto-reply bot. Ask me about rates, available dates, check-in times or how to book.`, "bot");
  $("chat-input").focus();
}
$("chat-toggle").onclick = () => toggleChat($("chat").hidden);
$("chat-close").onclick = () => toggleChat(false);
$("chat").onkeydown = e => { if (e.key === "Escape") toggleChat(false); };
$("chat-chips").onclick = e => { if (e.target.dataset.q) ask(e.target.dataset.q); };
$("chat-form").onsubmit = e => { e.preventDefault(); ask($("chat-input").value); $("chat-input").value = ""; };

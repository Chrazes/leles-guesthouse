// Page behaviour: language menu, rates, contact, calendar, booking form, chat bot. Settings live in config.js, translations in lang.js.
if (top !== self) document.documentElement.hidden = true; // another site showing this page in a frame (clickjacking): show nothing. GitHub Pages cannot send frame-ancestors.

const $ = id => document.getElementById(id);
const R = CONFIG.rates;
const today = toStr(new Date());
const peso = n => "₱" + n.toLocaleString("en-PH");

// ---- language: the one picked in the menu at the top of the page ----

let lang = "en";
try { lang = localStorage.getItem("lang") || lang; } catch {} // the browser may have storage switched off
if (!Object.keys(LANGUAGES).includes(lang)) lang = "en"; // not LANGUAGES[lang]: "constructor" would pass
let before = lang === "en" ? "" : "en"; // the language to go back to when a visitor tells the chat "switch back"
const left = new Set(); // the languages the visitor switched away from: writing in one does not switch the website back to it
const pageLocale = () => lang === "en" ? "en-PH" : lang; // for dates, months and weekdays, which the browser translates itself
const fillIn = (text, values = {}) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
const T = (text, values) => fillIn(TEXT[text]?.[lang] || text, values); // the text in the picked language; a text that is not in lang.js stays as it is

// Without a locale these are in English, for the chat bot and for the booking request that goes to the owner. "en" (own()'s English) is en-PH too.
const niceDate = (s, locale = "en-PH") => toDate(s).toLocaleDateString(locale === "en" ? "en-PH" : locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const listOf = (items, locale) => Intl.ListFormat ? new Intl.ListFormat(locale, { type: "conjunction" }).format(items) : items.join(", ");
const peakNames = (locale = "en") => listOf(R.peakMonths.map(m => new Date(2000, m - 1).toLocaleString(locale, { month: "long" })), locale);
const weekendNames = (locale = "en") => listOf(R.weekendDays.map(d => new Date(2001, 0, 7 + d).toLocaleString(locale, { weekday: "long" })), locale); // 7 Jan 2001 was a Sunday
const peakLabel = peakNames(), weekendLabel = weekendNames();

// Sentences the page shows in the picked language (t = T) and the chat bot uses in English (t = fillIn).
const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;
const roomCount = CONFIG.rooms.reduce((n, [rooms]) => n + rooms, 0);
const policyText = t => t("A {percent}% down payment is required to secure your date. The down payment is non-refundable. Online payment only.", { percent: CONFIG.downPaymentPercent });
const tooManyText = t => t("We can host up to {n} guests at a time.", { n: CONFIG.maxGuests });
const roomsText = t => t("{rooms} rooms for up to {guests} guests.", { rooms: roomCount, guests: CONFIG.maxGuests });
// The chat's lines never go to the public translator in Korean, Japanese or Chinese, nor about money or contacts (OURS_ONLY in quote.js). own() writes
// one in English and keeps our own Korean, Japanese and Chinese for it, from CHAT_TEXT and TEXT in lang.js. text: a text there, or make(t, code) like policyText.
const OWN = new Map(); // English line → { ko, ja, zh }
function own(text, values) {
  const make = typeof text === "function" ? text : t => t(text, values), english = make(fillIn, "en"), lines = english.split("\n");
  for (const code of ["ko", "ja", "zh"]) make((text, values) => fillIn(CHAT_TEXT[text]?.[code] || TEXT[text]?.[code] || text, values), code)
    .split("\n").forEach((line, i) => OWN.set(lines[i], { ...OWN.get(lines[i]), [code]: line }));
  return english;
}
const policy = own(policyText), tooMany = own(tooManyText), roomsSummary = own(roomsText);
const roomList = own(t => CONFIG.rooms.map(([rooms, guests]) => "• " + (rooms > 1 ? t("{rooms} rooms for {guests} guests each", { rooms, guests }) : t("{rooms} room for {guests} guests each", { rooms, guests }))).join("\n"));
const times = t => ({ checkIn: t(CONFIG.checkIn), checkOut: t(CONFIG.checkOut) });

const channels = [
  CONFIG.phone && ["Call or text", CONFIG.phone, "tel:" + CONFIG.phone.replace(/[^+\d]/g, "")],
  CONFIG.messenger && ["Messenger", "m.me/" + CONFIG.messenger, "https://m.me/" + CONFIG.messenger],
  CONFIG.email && ["Email", CONFIG.email, "mailto:" + CONFIG.email],
].filter(Boolean);
const contactText = channels.map(([label, text]) => `${label}: ${text}`).join("\n");

// Texts written in index.html (and its alt texts, labels and hints): each one that is in lang.js is swapped for the picked language.
// The English is remembered, so the page can switch again.
const english = new WeakMap();
function translateStatic() {
  const nodes = [...document.querySelectorAll("[alt], [aria-label], [placeholder]")].flatMap(el => ["alt", "aria-label", "placeholder"].map(name => el.getAttributeNode(name)).filter(Boolean));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest("#chat-log")) nodes.push(walker.currentNode); // chat messages stay as they were said
  for (const node of nodes) {
    const now = node.nodeValue.trim(), text = english.get(node) ?? now;
    if (!TEXT[text]) continue;
    english.set(node, text);
    node.nodeValue = node.nodeValue.replace(now, () => T(text));
  }
}

// Everything the page shows: built from config.js and lang.js, and again each time another language is picked.
function renderPage() {
  const locale = pageLocale(), peak = peakNames(locale), times = { checkIn: T(CONFIG.checkIn), checkOut: T(CONFIG.checkOut) };
  document.documentElement.lang = lang;
  $("rate-cards").innerHTML = [
    [T("Regular season"), R.perPerson, T("per person, per night")],
    [T("Peak weekdays"), R.perPersonPeak, T("per person, per night, in {peak}", { peak })],
    [T("Peak weekends"), R.perPersonPeakWeekend, T("per person, per night, {weekend} in {peak}", { weekend: weekendNames(locale), peak })],
    [T("Group of {min}–{max}", { min: R.groupMin, max: R.groupMax }), R.groupPrice, T("flat rate per night")],
    [T("Exclusive use"), R.exclusivePrice, T("the whole guesthouse, up to {n} guests", { n: R.exclusivePax })],
  ].map(([name, price, note]) => `<article class="card"><h3>${name}</h3><p class="price">${peso(price)}</p><p>${note}</p></article>`).join("");
  $("room-cards").innerHTML = CONFIG.rooms.map(([rooms, guests]) => `<article class="card"><h3>${rooms > 1 ? T("{n} rooms", { n: rooms }) : T("{n} room", { n: rooms })}</h3><p class="price">${guests}</p><p>${T("guests per room")}</p></article>`).join("");
  $("rules-list").innerHTML = CONFIG.houseRules.map(rule => `<li>${T(rule)}</li>`).join("");
  const fill = {
    ...times, address: CONFIG.address, policy: policyText(T), roomsSummary: roomsText(T), houseRulesNote: T(CONFIG.houseRulesNote),
    fromPrice: T("{price} per person", { price: peso(R.perPerson) }),
    ratesLead: T("Prices are per night. Check-in is {checkIn}, check-out is {checkOut}.", times),
  };
  for (const el of document.querySelectorAll("[data-fill]")) el.textContent = fill[el.dataset.fill];
  $("contact-list").innerHTML = channels.map(([label, text, href]) => `<li><span>${T(label)}</span><a href="${href}">${text}</a></li>`).join("");
  $("cal-days").innerHTML = [0, 1, 2, 3, 4, 5, 6].map(d => `<span>${new Date(2001, 0, 7 + d).toLocaleString(locale, { weekday: "short" })}</span>`).join("");
  translateStatic();
  update(); // the calendar and the price
  $("chat-hello-open").replaceChildren(...(lang === "en" ? languageQuestion() : [welcome().split("\n")[0]]));
  if (log.children.length) greet();
}

// ---- availability calendar ----

const form = $("book-form");
const view = new Date();
view.setDate(1);

function renderCal() {
  const y = view.getFullYear(), m = view.getMonth(), locale = pageLocale();
  $("cal-title").textContent = view.toLocaleString(locale, { month: "long", year: "numeric" });
  $("cal-prev").disabled = toStr(view).slice(0, 7) <= today.slice(0, 7);
  let html = "<span></span>".repeat(view.getDay());
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const s = toStr(new Date(y, m, d));
    const booked = CONFIG.booked.includes(s), past = s < today;
    const cls = [booked && "booked", isPeak(s, R) && "peak", s === form.checkin.value && "picked"].filter(Boolean).join(" ");
    html += `<button type="button" data-date="${s}" class="${cls}" ${booked || past ? "disabled" : ""} aria-label="${niceDate(s, locale)}, ${booked ? T("Booked") : past ? T("Past date") : T("Available")}">${d}</button>`;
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

// quote.js writes each price line in English (the booking script emails the same lines); the page puts it in the picked language here.
const lineLabel = label => label
  .replace(/^Exclusive use, up to (\d+) guests$/, (_, n) => T("Exclusive use, up to {n} guests", { n }))
  .replace(/^Group of (\d+)–(\d+)$/, (_, min, max) => T("Group of {min}–{max}", { min, max }))
  .replace(/ peak (weekend|weekday)$/, (_, days) => " " + (days === "weekend" ? T("peak weekend") : T("peak weekday")));

// Shows the price (or the problem) and returns the quote when the stay can be requested.
function update() {
  const b = readForm(), out = $("quote"), locale = pageLocale();
  renderCal();
  $("request").hidden = $("sent").hidden = true; // a request shown earlier no longer matches the form
  const clash = b.checkIn && b.nights >= 1 && b.nights <= 60 && firstBooked(b.checkIn, b.nights, CONFIG.booked);
  const problem = b.checkIn && b.checkIn < today ? T("That date has already passed.")
    : clash ? T("Sorry, {date} is already booked. Please pick other dates.", { date: niceDate(clash, locale) }) : "";
  form.checkin.setCustomValidity(problem);
  if (problem) { out.textContent = problem; return null; }
  if (b.pax > CONFIG.maxGuests) { out.textContent = tooManyText(T); return null; }
  if (!b.checkIn || !form.pax.value) { out.textContent = T("Pick a date and enter your number of guests to see your price."); return null; }
  const q = quote(b, R);
  if (q.error) { out.textContent = T(q.error); return null; }
  if (q.custom) out.textContent = T("For exclusive stays of more than {n} guests, send your request and we will quote you directly.", { n: R.exclusivePax });
  else out.innerHTML = q.lines.map(l => `<div><span>${niceDate(l.date, locale)} · ${lineLabel(l.label)}</span><b>${peso(l.amount)}</b></div>`).join("")
    + `<div class="total"><span>${b.nights > 1 ? T("Total, {n} nights", { n: b.nights }) : T("Total, {n} night", { n: b.nights })}</span><b>${peso(q.total)}</b></div>`
    + `<div><span>${T("{percent}% down payment to secure your date (non-refundable)", { percent: CONFIG.downPaymentPercent })}</span><b>${peso(downPayment(q.total, CONFIG.downPaymentPercent))}</b></div>`;
  return q;
}
form.addEventListener("input", update);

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
    const button = form.querySelector("[type=submit]"), text = button.firstChild, label = text.nodeValue; // the same text node is kept, so the language menu still finds it
    button.disabled = true;
    text.nodeValue = T("Sending…");
    try {
      // No JSON content type on purpose: it would make the browser ask Google's server for permission first, and that request is refused.
      const res = await fetch(CONFIG.bookingEndpoint, { method: "POST", body: JSON.stringify({ ...b, ...guest, shownTotal: q.total ?? null }), signal: AbortSignal.timeout(25000) });
      const r = await res.json();
      if (r.ok) return showSent(guest.email, r);
      if (r.error) { $("quote").textContent = r.error; loadBooked(); return; }
    } catch { /* the script could not be reached: the guest sends the request by hand instead */ }
    finally { button.disabled = false; text.nodeValue = label; }
  }
  showRequest(b, q, guest);
});

// The Google script has emailed the quotation and the payment details.
function showSent(email, r) {
  $("sent-text").textContent = r.custom
    ? T("We received your request and will email your quotation and the payment details to {email} shortly.", { email })
    : T("We emailed your quotation and the payment details to {email}. To secure your date, pay the {amount} down payment and reply to that email with your proof of payment. Check your spam folder if you cannot find it.", { email, amount: peso(Number(r.downPayment)) });
  $("sent").hidden = false;
  $("sent").focus();
}

// Without the Google script (not set up, or not reachable) the guest sends the request by Messenger or email.
// The request itself is always in English: the owner reads it.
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
// It understands English, Tagalog, Taglish and Filipino chat shorthand ("hm po", "mgkno", "san loc", "g"),
// and answers in Taglish when the guest writes in Tagalog. It does not learn by itself: new words are added below.
// Every other language goes through a free online translator (translate() further down): the message is turned into English
// for the rules here, and the answer is turned back into the guest's language.

const ctx = {}; // date, nights, guests, exclusive use and language (fil = Taglish, lang = any other language) so far in the chat
const L = (en, fil) => ctx.fil ? fil : en;
const FILIPINO = /\b(po|ba|ang|ng|sa|na|pa|hm|mgkno|mga|kung|para|buong|bahay|tao|araw|kami|kayo|nyo|niyo|ninyo|namin|magkano|ilan|ilang|pwede|pede|saan|kailan|kelan|meron|mayroon|wala|opo|oo|hindi|salamat|gabi|katao|kasya|bakante|lang|naman|yung|ano|anong|paano|pano|bukas|ngayon|magandang|kumusta|musta|sige|sabado|linggo|kwarto|presyo|bayad|bawal|oras|ko|din|rin|dyan|diyan|dito|nga|pag|yan|daw)\b/;
const SHARED = /\b(para|sa|na|pa|lang|ano|sabado|do|is|we)\b/g; // Filipino and English words that Spanish, Portuguese, Dutch, Polish and others use too
const ENGLISH = /\b(the|is|are|how|what|when|where|do|does|can|could|we|you|your|please|there|have|has|much|many|thanks|thank)\b/;
const HOME = /^(en|tl|fil)\b/i; // the languages the bot answers by itself
const OTHER_SCRIPT = /[^\P{L}\p{Script=Latin}]/u; // a letter outside the Latin alphabet: Korean, Japanese, Chinese, Arabic, Russian…
const NUMBER_WORDS = "zero one two three four five six seven eight nine ten eleven twelve".split(" "); // position = the number
const NUMBER = new RegExp(`\\b(${NUMBER_WORDS.join("|")})\\b`, "g");
const GREETING = /\b(?:good|gud|magandang|gandang)\s*(?:morning|am|afternoon|noon|pm|evening|eve|night|day|umaga|tanghali|hapon|gabi|araw)\b/g; // "magandang gabi" is a greeting, not a question about nights
const BOOK = /book|reserv|\bres\b|walk.?in|kukunin|kunin/;
const YES = /^\W*(g|go|game|sige|cge|ge|ok|okay|oks|okie|k|yes|yep|yup|sure|alright|all right|oo|opo|push|tara|noted)\b/; // "g" is chat shorthand for "game": let's go
// "25 pax", "25 po kami", "kami ay 25", or just "25"
const PAX = new RegExp(`(\\d+)\\s*(?:po\\s+)?(?:${GUEST_WORDS}|of us|kami(?:ng)?|kmi|ppl|pips|peeps|bisita)\\b|(?:kami ay|we are|we're|group of|good for)\\s*(\\d+)|^\\s*(\\d+)\\s*(?:po)?\\s*$`);

const policyFil = `Kailangan po ng ${CONFIG.downPaymentPercent}% down payment para ma-secure ang date ninyo. Non-refundable po ang down payment. Online payment lang po.`;
const tooManyFil = `Hanggang ${CONFIG.maxGuests} guests po ang kasya sa amin.`;
const rulesList = own(t => CONFIG.houseRules.map(rule => "• " + t(rule)).join("\n") + "\n" + t(CONFIG.houseRulesNote));

// Each line: [words in the guest's message, the answer in English, the answer in Taglish]. The first line that matches wins.
const ANSWERS = [
  [/pay|deposit|gcash|g-cash|\bmaya\b|down ?payment|\bdp\b|refund|cancel|bank|\bmop\b|cash|(paano|pano|saan|san).*bayad|mag-?bayad|bayaran|hulog|installment/,
    policy + "\n" + (CONFIG.bookingEndpoint ? own("Send a booking request on this page and we will email you the payment details.") : own("For the payment details, please message us:") + "\n" + contactText),
    policyFil + (CONFIG.bookingEndpoint ? "\nMag-send po ng booking request sa page na ito at i-e-email namin ang payment details." : "\nPara sa payment details, i-message po kami:\n" + contactText)],
  [/che[ck]+.?in|che[ck]+.?out|what time|oras|early|\blate\b|time ?in|time ?out/,
    own(t => t("Check-in is {checkIn} and check-out is {checkOut}.", times(t))),
    `Ang check-in po ay ${CONFIG.checkIn} at ang check-out ay ${CONFIG.checkOut}.`],
  [/exclusive|private|whole|buong|solo|pribado/,
    own("Exclusive use of the whole guesthouse is {price} per night for up to {n} guests.", { price: peso(R.exclusivePrice), n: R.exclusivePax }),
    `Ang exclusive use ng buong guesthouse ay ${peso(R.exclusivePrice)} per night po, para sa hanggang ${R.exclusivePax} guests.`],
  [/\brates?\b|pri[cz]e|pricing|how ?much|hw much|ma?g\s?ka?n[ou]|cost|bayad|\bhm\b|peak|season|weekend|weekday|presyo|singil|per head|entrance/,
    own((t, code) => t("Per night: {price} per person. In {peak} (peak season): {peakWeekday} on weekdays, {peakWeekend} on weekends ({weekend}). Groups of {min}–{max}: {group} flat. Exclusive use: {exclusive} for up to {n} guests.", {
      price: peso(R.perPerson), peak: peakNames(code), peakWeekday: peso(R.perPersonPeak), peakWeekend: peso(R.perPersonPeakWeekend), weekend: weekendNames(code),
      min: R.groupMin, max: R.groupMax, group: peso(R.groupPrice), exclusive: peso(R.exclusivePrice), n: R.exclusivePax,
    })) + "\n" + own("Tell me your date and number of guests for an exact price."),
    `Per night po: ${peso(R.perPerson)} per person. Sa ${peakLabel} (peak season): ${peso(R.perPersonPeak)} sa weekdays, ${peso(R.perPersonPeakWeekend)} sa weekends (${weekendLabel}). Groups of ${R.groupMin}–${R.groupMax}: ${peso(R.groupPrice)} flat. Exclusive use: ${peso(R.exclusivePrice)} para sa hanggang ${R.exclusivePax} guests.\nSabihin po ninyo ang date at kung ilan kayo para sa exact price.`],
  [/night|how long|gabi|gaano katagal|ilang araw/,
    own(t => t("You can book 1 to {max} nights. Prices are per night. Check-in is {checkIn} and check-out is {checkOut}.", { max: form.nights.max, ...times(t) }))
      + "\n" + own('Tell me your dates, for example "January 1-2", and I will check them.'),
    `Pwede po mag-book ng 1 hanggang ${form.nights.max} nights. Per night po ang presyo. Ang check-in ay ${CONFIG.checkIn} at ang check-out ay ${CONFIG.checkOut}.\nSabihin po ninyo ang dates, halimbawa "January 1-2", at iche-check ko.`],
  [/room|bed|sleep|accommodat|kwarto|kuwarto|kama\b|tulog|higaan/, roomsSummary + "\n" + roomList, `Meron po kaming ${roomCount} rooms para sa hanggang ${CONFIG.maxGuests} guests.\n${roomList}`],
  [/max|\bmost\b|limit|capacity|kasya|\bilan|how many.*(people|guest|pax|person|head|tao)|pinaka.?marami/, `${tooMany}\n${roomList}`, `${tooManyFil}\n${roomList}`],
  [/avail|vacan|bakante|date|\bsched|\bsked|kailan|kelan|slot|open|puno|fully/,
    own('Tell me the date, for example "March 15", and I will check it. You can also see the calendar on this page.'),
    `Sabihin po ninyo ang date, halimbawa "March 15", at iche-check ko. Makikita rin po ang calendar sa page na ito.`],
  [BOOK,
    own("Use the booking form on this page: pick your date and number of guests, see your price, then send us the request. Or tell me your date and number of guests here.") + "\n" + policy,
    "Gamitin po ang booking form sa page na ito: piliin ang date at ilang guests, makikita ang presyo, tapos i-send ang request. O sabihin po dito ang date at kung ilan kayo.\n" + policyFil],
  [/where|location|\bloc\b|address|saan|\bsan\b|map|direction|landmark|waze|pumunta|papunta|commute/,
    CONFIG.address ? own("We are at: {address}", { address: CONFIG.address }) : own("Please message us for directions:") + "\n" + contactText,
    CONFIG.address ? `Nasa ${CONFIG.address} po kami.` : "Para sa directions, i-message po kami:\n" + contactText],
  [/rule|allowed|bawal|fined|penalt|drunk|litter|patakaran|multa|lasing|inom|alak|kalat|basura/, own("House rules:") + "\n" + rulesList, "House rules po:\n" + rulesList],
  [/plate|plato|pinggan|glass|baso|spoon|fork|kutsara|tinidor|utensil|cutlery|kubyertos|pool|kitchen|cook|amenit|air.?con|parking|facilit|wi-?fi|internet|roof|deck|lounge|dining|swim|langoy|kusina|luto|erkon|paradahan|garahe|inclusion|included|kasali|ano.*meron/,
    own("We have a swimming pool, air-conditioned rooms, WiFi, a kitchen and dining area, a lounge, a roof deck and parking. Please bring your own plates, glasses, spoons and forks. See the photos on this page."),
    "Meron po kaming swimming pool, air-conditioned rooms, WiFi, kitchen at dining area, lounge, roof deck at parking. Magdala po kayo ng sariling plato, baso, kutsara at tinidor. Makikita po ang photos sa page na ito."],
  [/contact|phone|number|call|email|facebook|messenger|talk|owner|human|\bfb\b|\bpm\b|\bdm\b|message|msg|tawag|kausap|viber|whatsapp|resched|rebook|lipat/,
    own("You can reach us here:") + "\n" + contactText,
    "Pwede po ninyo kaming ma-contact dito:\n" + contactText],
  [/thank|salamat|slmt|\b(ty|tnx|thx|tysm|tenks|thnx|thanx)\b/, own("You're welcome! Anything else?"), "Walang anuman po! May iba pa po ba kayong tanong?"],
  [/\b(hi|hello|helo|hey|kumusta|kamusta|musta)\b|inquir|tanong|question/,
    own("Hello! Ask me about rates, available dates, check-in times or how to book."),
    "Hello po! Pwede po kayong magtanong tungkol sa rates, available dates, check-in times o kung paano mag-book."],
];

// A date of each kind (regular, peak weekday, peak weekend), for prices quoted without a date.
function sampleDate(peak, weekend) {
  for (let d = "2001-01-01"; d < "2002-01-01"; d = addDays(d, 1)) if (isPeak(d, R) === peak && isWeekend(d, R) === weekend) return d;
  return "2001-01-01";
}

function priceText(pax, date, nights) {
  const price = (d, n = 1) => quote({ checkIn: d, nights: n, pax, exclusive: !!ctx.exclusive }, R).total;
  const who = (t = fillIn) => t(pax > 1 ? "{n} guests" : "{n} guest", { n: pax }) + (ctx.exclusive ? t(", exclusive use") : "");
  const regular = date ? price(date, nights) : price(sampleDate(false, false)), weekday = price(sampleDate(true, false)), weekend = price(sampleDate(true, true));
  if (regular == null) return L(own("For exclusive stays of more than {n} guests we quote directly. Please message us:", { n: R.exclusivePax }) + "\n", `Para sa exclusive stays na higit sa ${R.exclusivePax} guests, kami po mismo ang magbibigay ng presyo. I-message po kami:\n`) + contactText;
  if (date) return L(own(t => t("{who}: {price} for {nights}.", { who: who(t), price: peso(regular), nights: t(nights > 1 ? "{n} nights" : "{n} night", { n: nights }) })),
    `${who()}: ${peso(regular)} po para sa ${plural(nights, "night")}.`);
  return (regular === weekday && regular === weekend ? L(own(t => t("{who}: {price} per night.", { who: who(t), price: peso(regular) })), `${who()}: ${peso(regular)} per night po.`)
    : L(own((t, code) => t("{who}: {price} per night. In {peak} (peak season): {peakWeekday} on weekdays, {peakWeekend} on weekends.", { who: who(t), price: peso(regular), peak: peakNames(code), peakWeekday: peso(weekday), peakWeekend: peso(weekend) })),
      `${who()}: ${peso(regular)} per night po. Sa ${peakLabel} (peak season): ${peso(weekday)} sa weekdays, ${peso(weekend)} sa weekends.`))
    + L("\n" + own("Tell me your date and I will check if it is free."), "\nSabihin po ang date at iche-check ko kung available.");
}

// The guest agrees to the date and price just quoted ("book ko na", "sige po", "g"): ask() adds the booking link.
function goBook() {
  ctx.offer = true;
  return L(own("Great! Tap the button below to open the booking form with your details filled in."), "Sige po! Pindutin ang button sa ibaba para buksan ang booking form na may laman na ang details ninyo.");
}

// The answer to a message in English or Filipino, or "" when the bot does not understand it. answer() below picks the language first.
function reply(text) {
  const t = text.toLowerCase().replace(GREETING, "hello").replace(NUMBER, word => NUMBER_WORDS.indexOf(word)); // "ten people" = "10 people"
  ctx.offer = false; // set when the answer is about a free date and a number of guests, so ask() adds a booking link
  const stay = findStay(t, today); // "March 15", "sa Sabado", or a stay like "January 1-2"
  const pax = Number((t.match(PAX) || []).slice(1).find(Boolean)) || 0;
  const nights = Number((t.match(/(\d+)\s*(?:nights?|gabi|n\b)/) || [])[1]) || stay?.nights || (/overnight/.test(t) ? 1 : 0); // "2 nights", "3d2n"
  if (stay) ctx.date = stay.checkIn;
  if (nights) ctx.nights = nights;
  if (pax) ctx.pax = pax;
  if (/(not|hindi|di) exclusive|shared|per (person|head)/.test(t)) ctx.exclusive = false;
  else if (/exclusive|whole (place|house)|buong (lugar|bahay|guesthouse|resort|place)/.test(t)) ctx.exclusive = true;
  if (stay || pax || nights) {
    const n = ctx.nights || 1;
    if (ctx.pax > CONFIG.maxGuests) { delete ctx.pax; return L(tooMany, tooManyFil); }
    if (n > form.nights.max) { delete ctx.nights; return L(own("You can book up to {n} nights here. For a longer stay, please contact us:", { n: form.nights.max }) + "\n", `Hanggang ${form.nights.max} nights po ang pwedeng i-book dito. Para sa mas mahabang stay, i-message po kami:\n`) + contactText; }
    if (ctx.date && ctx.date < today) { delete ctx.date; return L(own("That date has already passed. Which date would you like?"), "Lumipas na po ang date na iyan. Anong date po ang gusto ninyo?"); }
    const clash = ctx.date && firstBooked(ctx.date, n, CONFIG.booked);
    if (clash) { delete ctx.date; return L(own((t, code) => t("Sorry, {date} is already booked. Tell me another date, or see the calendar on this page.", { date: niceDate(clash, code) })),
      `Pasensya na po, booked na ang ${niceDate(clash)}. Sabihin po ang ibang date, o tingnan ang calendar sa page na ito.`); }
    const until = ctx.date && `${niceDate(addDays(ctx.date, n))} (${plural(n, "night")})`;
    const free = !ctx.date ? "" : L(own((t, code) => t("{from} to {until} ({nights}) is available.", { from: niceDate(ctx.date, code), until: niceDate(addDays(ctx.date, n), code), nights: t(n > 1 ? "{n} nights" : "{n} night", { n }) })) + "\n",
      `Available po ang ${niceDate(ctx.date)} hanggang ${until}.\n`); // its own line: the price line after it is one of own()'s
    if (!ctx.pax) return free + L(own("How many guests are coming?"), "Ilan po kayo?");
    ctx.offer = !!ctx.date;
    return free + priceText(ctx.pax, ctx.date, n);
  }
  if (ctx.date && ctx.pax && BOOK.test(t)) return goBook();
  for (const [pattern, en, fil] of ANSWERS) if (pattern.test(t)) return L(en, fil);
  if (YES.test(t)) return ctx.date && ctx.pax ? goBook() : L(own("Okay! Tell me your date and number of guests and I will give you the price."), "Sige po! Sabihin po ninyo ang date at kung ilan kayo, at ibibigay ko ang presyo.");
  return "";
}
const sorry = () => L(own("Sorry, I do not know that one yet. I can help with rates, rooms, available dates, check-in and booking. For anything else, please contact us:") + "\n",
  "Pasensya na po, hindi ko pa alam ang sagot diyan. Pwede po akong tumulong sa rates, rooms, available dates, check-in at booking. Para sa ibang tanong, i-message po kami:\n") + contactText;

const log = $("chat-log");
function say(text, who) {
  const p = document.createElement("p");
  p.className = who;
  p.dir = "auto"; // Arabic and Hebrew read from right to left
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
  a.textContent = T("Book this date");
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

// MyMemory, a free online translator. Returns { text, lang }: the translation and the language the message was in, or null when it cannot help.
// shortcut: free use is about 5,000 characters a day per visitor and the wording is a machine's; for more or better, put a paid translator or AI behind the booking script.
async function translate(text, from, to) {
  try {
    const res = await fetch("https://api.mymemory.translated.net/get", { method: "POST", body: new URLSearchParams({ q: text, langpair: `${from}|${to}` }), signal: AbortSignal.timeout(8000) });
    const { responseStatus, responseData: d } = await res.json();
    if (/DISTINCT LANGUAGES/.test(d.translatedText)) return { text, lang: to }; // its way of saying the message already is in English
    if (Number(responseStatus) === 200 && d.translatedText && !/^MYMEMORY WARNING/.test(d.translatedText)) return { text: d.translatedText, lang: d.detectedLanguage || to };
  } catch {} // offline, too slow or over the day's limit: the bot carries on in English
  return null;
}
// An answer, translated line by line (the translator only takes short texts). Korean, Japanese and Chinese, and a line about money or contacts, get our own
// translation (own() above) or stay in English; contact details, and lines it cannot translate, stay as they are.
const translateAnswer = async (text, to) => (await Promise.all(text.split("\n").map(async line => {
  const ours = OWN.get(line)?.[to.slice(0, 2)];
  if (ours || OURS_ONLY.test(line) || /^(ko|ja|zh)/.test(to)) return ours || line;
  const shown = !contactText.includes(line) && (await translate(line, "en", to))?.text;
  return shown && safeTranslation(line, shown) && readable(shown, to, line) ? shown : line;
}))).join("\n");

// question: the English behind one of the quick-question buttons, which needs no language guessing.
async function answer(text, question) {
  if (!question) {
    const asked = languageAsked(text, before), written = writtenIn(text, lang === "ja" || navigator.language.startsWith("ja"));
    if (asked === "ask") return askLanguage();
    if (asked === "other") return void (say(T("This website does not have that language, but you can write to me in it. I will answer through an online translator."), "bot").lang = lang);
    if (asked) return switchWebsite(asked, true);
    if (written && written !== lang && !left.has(written)) switchWebsite(written); // then the message is answered too
  }
  let out, p, translator = true; // translator: false when it has just failed, so the answer is not sent to it as well
  if (question) out = reply(question) || sorry();
  else {
    const t = text.toLowerCase(), letters = /\p{L}/u.test(text);
    if (FILIPINO.test(t)) ctx.fil = true; // answer in the language of the guest's last clear message
    else if (ENGLISH.test(t)) ctx.fil = false;
    const homeWords = FILIPINO.test(t.replace(SHARED, "")) || ENGLISH.test(t.replace(SHARED, "")); // words that only English or Filipino has
    // English and Filipino messages are answered right here and are never sent to the translator.
    const home = !ctx.lang && !OTHER_SCRIPT.test(text);
    out = home ? reply(text) || (homeWords ? sorry() : "") : "";
    if (!out) {
      p = say("…", "bot"); // the translator takes a moment
      const tr = letters ? await translate(text, "autodetect", "en") : null;
      if (tr) {
        // A short message is too little to tell its language ("hm po" comes back as German). So the chat only changes language on a message
        // in another alphabet, in the language of the guest's phone, or of four words or more without English or Filipino words.
        const sure = OTHER_SCRIPT.test(text) || tr.lang.slice(0, 2) === navigator.language.slice(0, 2)
          || text.trim().split(/\s+/).length > 3 && (HOME.test(tr.lang) || !homeWords);
        if (sure) ctx.lang = HOME.test(tr.lang) ? "" : tr.lang;
      }
      translator = !!tr || !letters;
      if (ctx.lang) ctx.fil = false;
      if (!home && !(ctx.lang && tr)) out = reply(text); // English or Filipino after all, only numbers, or no translator
      if (!out && tr) out = reply(tr.text); // the message in English
      out ||= sorry();
    }
  }
  let shown = out;
  if (ctx.lang && translator) {
    p ||= say("…", "bot");
    shown = await translateAnswer(out, ctx.lang);
  }
  if (p) p.textContent = shown;
  else p = say(shown, "bot");
  p.lang = shown !== out ? ctx.lang : ctx.fil ? "fil" : ""; // so screen readers pronounce the answer properly
  if (ctx.offer) p.append(bookLink(ctx));
  log.scrollTop = ctx.offer ? log.scrollHeight : p.offsetTop - log.offsetTop;
}
let turn = Promise.resolve(); // answers come one at a time and in order, even when the guest types fast
function ask(text, question) {
  if (!text.trim()) return;
  say(text, "me");
  turn = turn.then(() => answer(text, question)).catch(console.error);
}
const welcome = () => [
  T("Hello! And welcome to {name} website, how may I assist you today?", { name: CONFIG.name }),
  "",
  T("I can help you with:"),
  T("• Booking a date"),
  T("• Checking if a date is available"),
  T("• Rates and the price for your group"),
  T("• Rooms and house rules"),
  T("• Check-in and check-out times"),
  T("• Payment and the down payment"),
  T("• Our location and contact details"),
  "",
  T("You can chat in any language. Other languages go through an online translator."),
].join("\n");

// The question in every language, one line each.
const languageQuestion = () => Object.entries(ASK_LANGUAGE).map(([code, text]) => {
  const line = document.createElement("span");
  line.lang = code;
  line.textContent = text;
  return line;
});
// The question with a button for each language. A button is sent as the visitor's answer.
function askLanguage() {
  const p = say("", "bot"), buttons = document.createElement("span");
  buttons.className = "languages";
  buttons.setAttribute("role", "group");
  buttons.setAttribute("aria-label", ASK_LANGUAGE[lang]);
  for (const [code, name] of Object.entries(LANGUAGES)) {
    const button = document.createElement("button");
    button.type = "button";
    button.lang = code;
    button.textContent = name;
    button.onclick = () => ask(name);
    buttons.append(button);
  }
  p.append(...languageQuestion(), buttons);
  log.scrollTop = log.scrollHeight; // the buttons in view
}
// Switches the whole website from the chat, and says how to switch back.
function switchWebsite(code, asked) {
  setLanguage(code);
  say(T("This website is now in English. To change it, tell me the language you want, or use the language icon at the top of the page.") + (asked ? "\n" + T("How can I help you?") : ""), "bot").lang = lang;
}
// The first messages. Until the visitor writes, they are said again in a newly picked language.
function greet() {
  if (log.querySelector(".me")) return;
  log.replaceChildren();
  if (lang === "en") askLanguage(); // a visitor whose language is remembered is not asked again
  say(welcome(), "bot").lang = lang;
  log.scrollTop = 0;
}

function toggleChat(open, focus = true) {
  $("chat").hidden = !open;
  $("chat-hello").hidden = true; // the phone greeting bubble has done its job once the chat is used
  $("chat-toggle").setAttribute("aria-expanded", open);
  if (!open) return $("chat-toggle").focus();
  if (!log.children.length) greet();
  if (focus) $("chat-input").focus();
}
$("chat-toggle").onclick = () => toggleChat($("chat").hidden);
$("chat-close").onclick = () => toggleChat(false);
$("chat").onkeydown = e => { if (e.key === "Escape") toggleChat(false); };
$("chat-chips").onclick = e => { if (e.target.dataset.q) ask(T(e.target.dataset.q), e.target.dataset.q); };
$("chat-form").onsubmit = e => { e.preventDefault(); ask($("chat-input").value); $("chat-input").value = ""; };

// Greets the visitor: wider screens get the open chat as soon as the page loads, phones a small bubble above the Chat button once they scroll,
// so that it does not cover the first buttons.
$("chat-hello-open").onclick = () => toggleChat(true);
$("chat-hello-close").onclick = () => { $("chat-hello").hidden = true; };
if (matchMedia("(max-width: 640px)").matches) addEventListener("scroll", () => { $("chat-hello").hidden = log.children.length > 0; }, { once: true });
else toggleChat(true, false); // without focus, so the page does not jump to the chat's text box

// ---- language menu ----

function setLanguage(code) {
  if (code !== lang) { before = lang; left.add(lang); }
  lang = $("lang").value = code;
  try { localStorage.setItem("lang", lang); } catch {} // remembered for the guest's next visit
  // The chat follows the page: Taglish answers on the Filipino page, answers through the translator on the others.
  ctx.fil = lang === "fil";
  ctx.lang = HOME.test(lang) ? "" : lang === "zh" ? "zh-CN" : lang;
  renderPage();
}
$("lang").innerHTML = Object.entries(LANGUAGES).map(([code, name]) => `<option value="${code}">${name}</option>`).join("");
$("lang").onchange = e => setLanguage(e.target.value);
setLanguage(lang);

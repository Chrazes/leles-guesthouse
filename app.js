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
const roomCount = CONFIG.rooms.reduce((n, [rooms]) => n + rooms, 0);
const roomsSummary = `${roomCount} rooms for up to ${CONFIG.maxGuests} guests.`;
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
// It understands English, Tagalog, Taglish and Filipino chat shorthand ("hm po", "mgkno", "san loc", "g"),
// and answers in Taglish when the guest writes in Tagalog. It does not learn by itself: new words are added below.

const ctx = {}; // date, nights, guests, exclusive use and language (fil) mentioned so far in the chat
const L = (en, fil) => ctx.fil ? fil : en;
const FILIPINO = /\b(po|ba|ang|ng|sa|na|pa|hm|mgkno|mga|kung|para|buong|bahay|tao|araw|kami|kayo|nyo|niyo|ninyo|namin|magkano|ilan|ilang|pwede|pede|saan|kailan|kelan|meron|mayroon|wala|opo|oo|hindi|salamat|gabi|katao|kasya|bakante|lang|naman|yung|ano|anong|paano|pano|bukas|ngayon|magandang|kumusta|musta|sige|sabado|linggo|kwarto|presyo|bayad|bawal|oras)\b/;
const ENGLISH = /\b(the|is|are|how|what|when|where|do|does|can|could|we|you|your|please|there|have|has|much|many|thanks|thank)\b/;
const GREETING = /\b(?:good|gud|magandang|gandang)\s*(?:morning|am|afternoon|noon|pm|evening|eve|night|day|umaga|tanghali|hapon|gabi|araw)\b/g; // "magandang gabi" is a greeting, not a question about nights
const BOOK = /book|reserv|\bres\b|walk.?in|kukunin|kunin/;
const YES = /^\W*(g|go|game|sige|cge|ge|ok|okay|oks|okie|k|yes|yep|yup|oo|opo|push|tara|noted)\b/; // "g" is chat shorthand for "game": let's go
// "25 pax", "25 po kami", "kami ay 25", or just "25"
const PAX = new RegExp(`(\\d+)\\s*(?:po\\s+)?(?:${GUEST_WORDS}|kami(?:ng)?|kmi|ppl|pips|peeps|bisita)\\b|(?:kami ay|we are|we're|group of|good for)\\s*(\\d+)|^\\s*(\\d+)\\s*(?:po)?\\s*$`);

const policyFil = `Kailangan po ng ${CONFIG.downPaymentPercent}% down payment para ma-secure ang date ninyo. Non-refundable po ang down payment. Online payment lang po.`;
const tooManyFil = `Hanggang ${CONFIG.maxGuests} guests po ang kasya sa amin.`;
const rulesList = CONFIG.houseRules.map(rule => "• " + rule).join("\n") + "\n" + CONFIG.houseRulesNote;

// Each line: [words in the guest's message, the answer in English, the answer in Taglish]. The first line that matches wins.
const ANSWERS = [
  [/pay|deposit|gcash|g-cash|\bmaya\b|down ?payment|\bdp\b|refund|cancel|bank|\bmop\b|cash|(paano|pano|saan|san).*bayad|mag-?bayad|bayaran|hulog|installment/,
    policy + (CONFIG.bookingEndpoint ? "\nSend a booking request on this page and we will email you the payment details." : "\nFor the payment details, please message us:\n" + contactText),
    policyFil + (CONFIG.bookingEndpoint ? "\nMag-send po ng booking request sa page na ito at i-e-email namin ang payment details." : "\nPara sa payment details, i-message po kami:\n" + contactText)],
  [/che[ck]+.?in|che[ck]+.?out|what time|oras|early|late|time ?in|time ?out/,
    `Check-in is ${CONFIG.checkIn} and check-out is ${CONFIG.checkOut}.`,
    `Ang check-in po ay ${CONFIG.checkIn} at ang check-out ay ${CONFIG.checkOut}.`],
  [/exclusive|private|whole|buong|solo|pribado/,
    `Exclusive use of the whole guesthouse is ${peso(R.exclusivePrice)} per night for up to ${R.exclusivePax} guests.`,
    `Ang exclusive use ng buong guesthouse ay ${peso(R.exclusivePrice)} per night po, para sa hanggang ${R.exclusivePax} guests.`],
  [/\brates?\b|pri[cz]e|pricing|how ?much|hw much|ma?g\s?ka?n[ou]|cost|bayad|\bhm\b|peak|season|weekend|weekday|presyo|singil|per head|entrance/,
    `Per night: ${peso(R.perPerson)} per person. In ${peakLabel} (peak season): ${peso(R.perPersonPeak)} on weekdays, ${peso(R.perPersonPeakWeekend)} on weekends (${weekendLabel}). Groups of ${R.groupMin}–${R.groupMax}: ${peso(R.groupPrice)} flat. Exclusive use: ${peso(R.exclusivePrice)} for up to ${R.exclusivePax} guests.\nTell me your date and number of guests for an exact price.`,
    `Per night po: ${peso(R.perPerson)} per person. Sa ${peakLabel} (peak season): ${peso(R.perPersonPeak)} sa weekdays, ${peso(R.perPersonPeakWeekend)} sa weekends (${weekendLabel}). Groups of ${R.groupMin}–${R.groupMax}: ${peso(R.groupPrice)} flat. Exclusive use: ${peso(R.exclusivePrice)} para sa hanggang ${R.exclusivePax} guests.\nSabihin po ninyo ang date at kung ilan kayo para sa exact price.`],
  [/night|how long|gabi|gaano katagal|ilang araw/,
    `You can book 1 to ${form.nights.max} nights. Prices are per night. Check-in is ${CONFIG.checkIn} and check-out is ${CONFIG.checkOut}.\nTell me your dates, for example "January 1-2", and I will check them.`,
    `Pwede po mag-book ng 1 hanggang ${form.nights.max} nights. Per night po ang presyo. Ang check-in ay ${CONFIG.checkIn} at ang check-out ay ${CONFIG.checkOut}.\nSabihin po ninyo ang dates, halimbawa "January 1-2", at iche-check ko.`],
  [/room|bed|sleep|accommodat|kwarto|kuwarto|kama\b|tulog|higaan/, roomsSummary + "\n" + roomList, `Meron po kaming ${roomCount} rooms para sa hanggang ${CONFIG.maxGuests} guests.\n${roomList}`],
  [/max|\bmost\b|limit|capacity|kasya|\bilan|how many.*(people|guest|pax|person|head|tao)|pinaka.?marami/, `${tooMany}\n${roomList}`, `${tooManyFil}\n${roomList}`],
  [/avail|vacan|bakante|date|\bsched|\bsked|kailan|kelan|slot|open|puno|fully/,
    `Tell me the date, for example "March 15", and I will check it. You can also see the calendar on this page.`,
    `Sabihin po ninyo ang date, halimbawa "March 15", at iche-check ko. Makikita rin po ang calendar sa page na ito.`],
  [BOOK,
    "Use the booking form on this page: pick your date and number of guests, see your price, then send us the request. Or tell me your date and number of guests here.\n" + policy,
    "Gamitin po ang booking form sa page na ito: piliin ang date at ilang guests, makikita ang presyo, tapos i-send ang request. O sabihin po dito ang date at kung ilan kayo.\n" + policyFil],
  [/where|location|\bloc\b|address|saan|\bsan\b|map|direction|landmark|waze|pumunta|papunta|commute/,
    CONFIG.address ? `We are at: ${CONFIG.address}` : "Please message us for directions:\n" + contactText,
    CONFIG.address ? `Nasa ${CONFIG.address} po kami.` : "Para sa directions, i-message po kami:\n" + contactText],
  [/rule|allowed|bawal|fined|penalt|drunk|litter|patakaran|multa|lasing|inom|alak|kalat|basura/, "House rules:\n" + rulesList, "House rules po:\n" + rulesList],
  [/pool|kitchen|cook|amenit|air.?con|parking|facilit|wi-?fi|internet|roof|deck|lounge|dining|swim|langoy|kusina|luto|erkon|paradahan|garahe|inclusion|included|kasali|ano.*meron/,
    "We have a swimming pool, air-conditioned rooms, WiFi, a kitchen and dining area, a lounge, a roof deck and parking. See the photos on this page.",
    "Meron po kaming swimming pool, air-conditioned rooms, WiFi, kitchen at dining area, lounge, roof deck at parking. Makikita po ang photos sa page na ito."],
  [/contact|phone|number|call|email|facebook|messenger|talk|owner|human|\bfb\b|\bpm\b|\bdm\b|message|msg|tawag|kausap|viber|whatsapp|resched|rebook|lipat/,
    "You can reach us here:\n" + contactText,
    "Pwede po ninyo kaming ma-contact dito:\n" + contactText],
  [/thank|salamat|slmt|\b(ty|tnx|thx|tysm|tenks|thnx|thanx)\b/, "You're welcome! Anything else?", "Walang anuman po! May iba pa po ba kayong tanong?"],
  [/\b(hi|hello|helo|hey|kumusta|kamusta|musta)\b|inquir|tanong|question/,
    "Hello! Ask me about rates, available dates, check-in times or how to book.",
    "Hello po! Pwede po kayong magtanong tungkol sa rates, available dates, check-in times o kung paano mag-book."],
];

// A date of each kind (regular, peak weekday, peak weekend), for prices quoted without a date.
function sampleDate(peak, weekend) {
  for (let d = "2001-01-01"; d < "2002-01-01"; d = addDays(d, 1)) if (isPeak(d, R) === peak && isWeekend(d, R) === weekend) return d;
  return "2001-01-01";
}

function priceText(pax, date, nights) {
  const price = (d, n = 1) => quote({ checkIn: d, nights: n, pax, exclusive: !!ctx.exclusive }, R).total;
  const who = `${pax} guest${pax > 1 ? "s" : ""}${ctx.exclusive ? ", exclusive use" : ""}`;
  const regular = date ? price(date, nights) : price(sampleDate(false, false)), weekday = price(sampleDate(true, false)), weekend = price(sampleDate(true, true));
  if (regular == null) return L(`For exclusive stays of more than ${R.exclusivePax} guests we quote directly. Please message us:\n`, `Para sa exclusive stays na higit sa ${R.exclusivePax} guests, kami po mismo ang magbibigay ng presyo. I-message po kami:\n`) + contactText;
  if (date) return L(`${who}: ${peso(regular)} for ${plural(nights, "night")}.`, `${who}: ${peso(regular)} po para sa ${plural(nights, "night")}.`);
  return (regular === weekday && regular === weekend ? L(`${who}: ${peso(regular)} per night.`, `${who}: ${peso(regular)} per night po.`)
    : L(`${who}: ${peso(regular)} per night. In ${peakLabel} (peak season): ${peso(weekday)} on weekdays, ${peso(weekend)} on weekends.`,
      `${who}: ${peso(regular)} per night po. Sa ${peakLabel} (peak season): ${peso(weekday)} sa weekdays, ${peso(weekend)} sa weekends.`))
    + L("\nTell me your date and I will check if it is free.", "\nSabihin po ang date at iche-check ko kung available.");
}

// The guest agrees to the date and price just quoted ("book ko na", "sige po", "g"): ask() adds the booking link.
function goBook() {
  ctx.offer = true;
  return L("Great! Tap the button below to open the booking form with your details filled in.", "Sige po! Pindutin ang button sa ibaba para buksan ang booking form na may laman na ang details ninyo.");
}

function reply(text) {
  let t = text.toLowerCase();
  if (FILIPINO.test(t)) ctx.fil = true; // answer in the language of the guest's last clear message
  else if (ENGLISH.test(t)) ctx.fil = false;
  t = t.replace(GREETING, "hello");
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
    if (n > form.nights.max) { delete ctx.nights; return L(`You can book up to ${form.nights.max} nights here. For a longer stay, please contact us:\n`, `Hanggang ${form.nights.max} nights po ang pwedeng i-book dito. Para sa mas mahabang stay, i-message po kami:\n`) + contactText; }
    if (ctx.date && ctx.date < today) { delete ctx.date; return L("That date has already passed. Which date would you like?", "Lumipas na po ang date na iyan. Anong date po ang gusto ninyo?"); }
    const clash = ctx.date && firstBooked(ctx.date, n, CONFIG.booked);
    if (clash) { delete ctx.date; return L(`Sorry, ${niceDate(clash)} is already booked. Tell me another date, or see the calendar on this page.`, `Pasensya na po, booked na ang ${niceDate(clash)}. Sabihin po ang ibang date, o tingnan ang calendar sa page na ito.`); }
    const until = ctx.date && `${niceDate(addDays(ctx.date, n))} (${plural(n, "night")})`;
    const free = !ctx.date ? "" : L(`${niceDate(ctx.date)} to ${until} is available. `, `Available po ang ${niceDate(ctx.date)} hanggang ${until}. `);
    if (!ctx.pax) return free + L("How many guests are coming?", "Ilan po kayo?");
    ctx.offer = !!ctx.date;
    return free + priceText(ctx.pax, ctx.date, n);
  }
  if (ctx.date && ctx.pax && BOOK.test(t)) return goBook();
  for (const [pattern, en, fil] of ANSWERS) if (pattern.test(t)) return L(en, fil);
  if (YES.test(t)) return ctx.date && ctx.pax ? goBook() : L("Okay! Tell me your date and number of guests and I will give you the price.", "Sige po! Sabihin po ninyo ang date at kung ilan kayo, at ibibigay ko ang presyo.");
  return L("Sorry, I do not know that one yet. I can help with rates, rooms, available dates, check-in and booking. For anything else, please contact us:\n",
    "Pasensya na po, hindi ko pa alam ang sagot diyan. Pwede po akong tumulong sa rates, rooms, available dates, check-in at booking. Para sa ibang tanong, i-message po kami:\n") + contactText;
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
  if (ctx.fil) p.lang = "fil"; // so screen readers pronounce the Taglish answer properly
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

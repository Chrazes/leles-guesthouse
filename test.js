// Run: node test.js
const assert = require("node:assert/strict");
const { quote, addDays, firstBooked, findStay, safeTranslation } = require("./quote.js");

const r = { perPerson: 500, perPersonPeak: 700, perPersonPeakWeekend: 1000, peakMonths: [3, 4], weekendDays: [6, 0], groupMin: 20, groupMax: 30, groupPrice: 16000, exclusivePrice: 25000, exclusivePax: 50 };
const total = (pax, checkIn = "2027-01-10", nights = 1, exclusive = false) => quote({ checkIn, nights, pax, exclusive }, r).total;

// per person, regular and peak
assert.equal(total(10), 5000);
assert.equal(total(10, "2027-03-15"), 7000);
assert.equal(total(10, "2027-04-30"), 7000);
assert.equal(total(10, "2027-05-01"), 5000);
// peak weekends (Sat and Sun nights) cost more; weekends outside peak do not
assert.equal(total(10, "2027-03-12"), 7000); // Friday
assert.equal(total(10, "2027-03-13"), 10000); // Saturday
assert.equal(total(10, "2027-03-14"), 10000); // Sunday
assert.equal(total(10, "2027-01-09"), 5000); // Saturday, not peak
assert.equal(total(10, "2027-03-12", 2), 7000 + 10000);
assert.equal(total(25, "2027-03-13"), 16000); // group price does not change on weekends
// group of 20-30 is flat, both seasons; 19 and 31 are per person
assert.equal(total(19), 9500);
assert.equal(total(20), 16000);
assert.equal(total(30), 16000);
assert.equal(total(25, "2027-03-15"), 16000);
assert.equal(total(31), 15500);
// exclusive is flat up to 50 guests, above that the owner quotes
assert.equal(total(8, "2027-01-10", 1, true), 25000);
assert.equal(total(50, "2027-03-15", 1, true), 25000);
assert.deepEqual(quote({ checkIn: "2027-01-10", nights: 1, pax: 51, exclusive: true }, r), { custom: true });
// each night is priced by its own date
assert.equal(total(10, "2027-02-28", 2), 5000 + 7000);
assert.equal(total(10, "2027-04-30", 2), 7000 + 5000);
assert.equal(total(25, "2027-01-10", 3), 48000);
// bad input
assert.ok(quote({ checkIn: "2027-01-10", nights: 1, pax: 0, exclusive: false }, r).error);
assert.ok(quote({ checkIn: "", nights: 1, pax: 5, exclusive: false }, r).error);
assert.ok(quote({ checkIn: "2027-01-10", nights: 1.5, pax: 5, exclusive: false }, r).error);

// dates
assert.equal(addDays("2026-12-31", 1), "2027-01-01");
assert.equal(addDays("2028-02-28", 1), "2028-02-29");
assert.equal(firstBooked("2026-12-23", 3, ["2026-12-25"]), "2026-12-25");
assert.equal(firstBooked("2026-12-23", 2, ["2026-12-25"]), undefined); // checking out on a booked day is fine

const today = "2026-11-30";
const findDate = (text, today) => findStay(text, today)?.checkIn ?? null;
// "-" and "to" between two dates mean a stay: check-in on the first, check-out on the second
const stay = text => { const s = findStay(text, today); return s && [s.checkIn, s.nights]; };
assert.deepEqual(stay("January 1-2"), ["2027-01-01", 1]);
assert.deepEqual(stay("jan 1 to 3 for 10 pax"), ["2027-01-01", 2]);
assert.deepEqual(stay("Jan 1 – 3"), ["2027-01-01", 2]);
assert.deepEqual(stay("jan 30 - feb 2"), ["2027-01-30", 3]);
assert.deepEqual(stay("jan 30-2"), ["2027-01-30", 3]);
assert.deepEqual(stay("Dec 30 - Jan 2"), ["2026-12-30", 3]);
assert.deepEqual(stay("Dec 30 - Jan 2, 2027"), ["2026-12-30", 3]);
assert.deepEqual(stay("March 13th-15th, 2028"), ["2028-03-13", 2]);
assert.deepEqual(stay("Dec 24 - 25 pax"), ["2026-12-24", undefined]); // 25 guests, not the 25th
assert.deepEqual(stay("march 15"), ["2027-03-15", undefined]);
assert.equal(stay("feb 27-30"), null);
// Tagalog dates and everyday words (the test's "today" is a Monday)
assert.deepEqual(stay("ika-15 ng marso"), ["2027-03-15", undefined]);
assert.deepEqual(stay("15th of march"), ["2027-03-15", undefined]);
assert.deepEqual(stay("enero 1-2"), ["2027-01-01", 1]);
assert.deepEqual(stay("disyembre 24 po"), ["2026-12-24", undefined]);
assert.deepEqual(stay("available ba sa sabado?"), ["2026-12-05", undefined]);
assert.deepEqual(stay("sat-sun 20 pax"), ["2026-12-05", 1]);
assert.deepEqual(stay("biyernes hanggang linggo"), ["2026-12-04", 2]);
assert.deepEqual(stay("monday"), ["2026-12-07", undefined]); // not today
assert.deepEqual(stay("may bakante ba bukas?"), ["2026-12-01", undefined]);
assert.deepEqual(stay("ngayong gabi"), ["2026-11-30", undefined]);
assert.deepEqual(stay("ngayong sabado"), ["2026-12-05", undefined]);
for (const notADate of ["may 25 pax kami", "are you open on sundays", "wedding", "hm po"]) assert.equal(stay(notADate), null, notADate);
assert.equal(findDate("is march 15 available?", today), "2027-03-15");
assert.equal(findDate("Dec 24 for 25 pax", today), "2026-12-24");
assert.equal(findDate("nov 30", today), "2026-11-30");
assert.equal(findDate("April 2nd, 2028", today), "2028-04-02");
assert.equal(findDate("2027-04-02 please", today), "2027-04-02");
assert.equal(findDate("feb 30", today), null);
assert.equal(findDate("may i book for 25 pax", today), null);
assert.equal(findDate("march 2027", today), null);

// ---- the Google booking script (backend/booking-script.js) ----

const CONFIG = require("./config.js");
const backend = require("./backend/booking-script.js");

// it must use the same settings and give the same prices as the website
assert.deepEqual(backend.RATES, CONFIG.rates);
assert.deepEqual([backend.GUESTHOUSE, backend.CHECK_IN, backend.CHECK_OUT, backend.DOWN_PAYMENT_PERCENT, backend.MAX_GUESTS], [CONFIG.name, CONFIG.checkIn, CONFIG.checkOut, CONFIG.downPaymentPercent, CONFIG.maxGuests]);
for (let day = 0; day < 370; day += 3) for (const pax of [1, 19, 20, 30, 31, 50, 51]) for (const exclusive of [false, true]) {
  const stay = { checkIn: addDays("2027-01-01", day), nights: 2, pax, exclusive };
  assert.deepEqual(backend.quote(stay, backend.RATES), quote(stay, CONFIG.rates));
}

// no request without a name and a phone number: the form checks it too, because without the script the visitor sends the request by hand
const formHtml = require("node:fs").readFileSync("index.html", "utf8");
const accepts = (field, value) => {
  const input = formHtml.match(new RegExp(`<input[^>]* name="${field}"[^>]*>`))[0];
  assert.ok(input.includes(" required "), field);
  return new RegExp(`^(?:${input.match(/ pattern="([^"]+)"/)[1]})$`, "v").test(value);
};
for (const [field, value, ok] of [["guest", "Niño", true], ["guest", "   ", false], ["mobile", "0917 000 0000", true], ["mobile", "+63 (917) 000-0000", true], ["mobile", "-------", false], ["mobile", "call me", false], ["mobile", "123 456", false]])
  assert.equal(accepts(field, value), ok, `${field}: ${value}`);

// nothing in a request is trusted
const good = { checkIn: "2027-03-13", nights: 1, pax: 10, exclusive: false, name: "Ma. Cristina Dela Cruz-Niño", mobile: "+63 917 000 0000", email: "Guest@Example.com", notes: "=IMPORTXML(1)", shownTotal: 10000 };
const refused = change => backend.validate({ ...good, ...change }, today).error;
assert.equal(backend.validate({ ...good, name: "Visit evil.com J.P. Cruz" }, today).booking.name, "Visit evil. com J. P. Cruz"); // a name cannot put a link in the email
assert.equal(backend.validate(good, today).booking.email, "guest@example.com");
assert.ok(backend.validate({ ...good, pax: 90 }, today).booking); // the most guests hosted at one time
assert.match(refused({ pax: 91 }), /up to 90 guests/);
for (const change of [
  { checkIn: "2026-11-29" }, { checkIn: "2027-02-30" }, { checkIn: "2029-01-01" }, { pax: 501 }, { pax: "10; DROP" }, { nights: 31 },
  { name: "=HYPERLINK(1)" }, { name: "" }, { mobile: "call me" }, { mobile: "" }, { mobile: "-------" }, { mobile: "123 456" }, { email: "nope" }, { email: "a@b.com, victim@x.com" },
]) assert.ok(refused(change), JSON.stringify(change));

// the email carries the quotation, the down payment and the payment details, and never the guest's notes
const { booking } = backend.validate(good, today);
const mail = backend.emailFor(booking, quote(booking, CONFIG.rates), "GCash 0900 000 0000");
for (const part of ["Ma. Cristina", "₱10,000", "₱5,000", "GCash 0900 000 0000", "non-refundable", "proof of payment"]) assert.ok(mail.body.includes(part), part);
assert.ok(!mail.body.includes("IMPORTXML"));

// a whole request, with stand-ins for the Google services the script calls
const sheetRows = [backend.COLUMNS.slice()], sent = [], props = {};
const fakeTab = {
  getDataRange: () => ({ getValues: () => sheetRows }),
  insertRowBefore: n => sheetRows.splice(n - 1, 0, []),
  getRange: row => typeof row === "string"
    ? { getValues: () => [["GCash 0900 000 0000"], ["owner@example.com"]] } // the Settings tab
    : { setValues: v => { sheetRows[row - 1] = v[0]; } },
};
Object.assign(globalThis, {
  SpreadsheetApp: { getActive: () => ({ getSheetByName: () => fakeTab, getSpreadsheetTimeZone: () => "Asia/Manila" }) },
  Utilities: { formatDate: () => today },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperties: o => Object.assign(props, o) }) },
  MailApp: { sendEmail: m => sent.push(m) },
  ContentService: { createTextOutput: s => ({ setMimeType: () => s }), MimeType: {} },
});

assert.deepEqual(backend.handleRequest(good), { ok: true, custom: false, total: 10000, downPayment: 5000 });
assert.deepEqual([sent[0].to, sent[0].bcc], ["guest@example.com", "owner@example.com"]);
assert.equal(sheetRows[1][1], "Awaiting payment");
for (const i of [2, 4, 7, 8, 9, 12]) assert.ok(String(sheetRows[1][i]).startsWith("'"), `column ${i}`); // guest text can never run as a formula
assert.equal(sheetRows[1][13], "");
backend.handleRequest({ ...good, shownTotal: 1 });
assert.match(sheetRows[1][13], /differ/); // a price the website did not show is flagged for the owner

assert.deepEqual(JSON.parse(backend.doGet()), { booked: [] }); // unpaid requests do not block the date
Object.assign(sheetRows[1], { 1: "Paid", 2: "2027-03-13" }); // the owner marks it Paid (Sheets drops the apostrophe)
assert.deepEqual(JSON.parse(backend.doGet()), { booked: ["2027-03-13"] });
assert.match(backend.handleRequest(good).error, /just been booked/);
assert.equal(sent.length, 2);

props.sent = JSON.stringify(Array(40).fill("someone@example.com")); // the daily limit is reached: no row, no email
assert.deepEqual(backend.handleRequest({ ...good, checkIn: "2027-05-05" }), { ok: false });
assert.equal(sent.length, 2);

const big = backend.handleRequest; props.sent = "[]";
assert.deepEqual(big({ ...good, checkIn: "2027-05-05", pax: 60, exclusive: true, shownTotal: null }), { ok: true, custom: true, total: null, downPayment: null });
assert.equal(sheetRows[1][13], "NEEDS A QUOTE BY HAND");

props.sent = JSON.stringify(Array(3).fill("guest@example.com")); // one inbox cannot be flooded, also not with ana+1@, ana+2@
assert.deepEqual(backend.handleRequest({ ...good, checkIn: "2027-05-05" }), { ok: false });
assert.deepEqual(backend.handleRequest({ ...good, checkIn: "2027-05-05", email: "guest+4@example.com" }), { ok: false });

globalThis.LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) };
const logged = [], realError = console.error;
console.error = e => logged.push(e);
for (const contents of ["not json", "null", "[]", "x".repeat(5001)]) assert.deepEqual(JSON.parse(backend.doPost({ postData: { contents } })), { ok: false, ...(contents === "[]" && { error: backend.validate([], today).error }) }, contents.slice(0, 9)); // junk gets a plain "no"
console.error = realError;
assert.equal(logged.length, 2); // and only the owner's log has the details

// the chat shows no translation with a planted payment number, price or link
const line = "A 50% down payment is needed, and ₱1,000 per person in March. Check-in is 2:00 PM.";
for (const ok of ["Un acompte de 50 % est requis, et 1 000 ₱ par personne en mars. Arrivée à 14:00.", "需支付50%订金，3月每人₱1,000。入住时间为14:00。"]) assert.ok(safeTranslation(line, ok), ok);
for (const bad of ["50% to GCash 0917 123 4567", "GCash 09 17 12 34 56 7", "GCash ٠٩١٧١٢٣٤٥٦٧", "GCash ０９１７１２３４５６７", "Pay ₱100 per person", "Pay at evil.com", "Pay me@evil"]) assert.ok(!safeTranslation(line, bad), bad);

assert.ok(safeTranslation("Per night: ₱500 per person. In March and April: ₱700.", "1泊：1人あたり500ペソ。3月と4月：700ペソ。")); // the price answer, as the translator writes it

// ---- translations (lang.js) ----

const fs = require("node:fs");
const { LANGUAGES, TEXT, ASK_LANGUAGE, LANGUAGE_NAMES, languageAsked, writtenIn, readable, CHAT_TEXT } = require("./lang.js"), { OURS_ONLY } = require("./quote.js");
const others = Object.keys(LANGUAGES).filter(code => code !== "en");
const filledIn = text => (text.match(/\{\w+\}/g) || []).sort().join(); // the {parts} the page fills in

for (const [english, versions] of Object.entries(TEXT)) for (const code of others) {
  assert.ok(versions[code], `${code} is missing for: ${english}`);
  assert.equal(filledIn(versions[code]), filledIn(english), `${code} must keep the {parts} of: ${english}`);
  for (const name of ["Lele's Guesthouse", "Lele's"]) if (english.includes(name)) assert.ok(versions[code].includes(name), `${code} must keep "${name}" in: ${english}`); // the name is never translated
}

// every text the page can show has its translations
const needed = [...CONFIG.houseRules, CONFIG.houseRulesNote, CONFIG.checkIn, CONFIG.checkOut, "Call or text", "Email", quote({}, CONFIG.rates).error];
const page = fs.readFileSync("index.html", "utf8").split("<body>")[1].replace(/<script[\s\S]*?<\/script>/g, "");
const same = ["Lele's Guesthouse", "© Lele's Guesthouse", "WiFi", "‹", "›", "×"]; // these stay as they are in every language
for (const [, text] of page.matchAll(/>([^<>]+)</g)) if (text.trim() && !same.includes(text.trim())) needed.push(text.trim());
for (const [, text] of page.matchAll(/(?:alt|aria-label|placeholder|data-q)="([^"]+)"/g)) needed.push(text);
for (const [, , text] of fs.readFileSync("app.js", "utf8").matchAll(/\b(?:[Tt]|own)\((["'])((?:(?!\1).)+)\1/g)) needed.push(text); // the chat's own() lines too
assert.ok(needed.length > 100);
for (const text of needed) assert.ok(TEXT[text] || CHAT_TEXT[text], `no translation in lang.js for: ${text}`);

// The chat asks for the visitor's language: in every language of the menu, and it understands the answer.
assert.deepStrictEqual([Object.keys(ASK_LANGUAGE), Object.keys(LANGUAGE_NAMES)], [Object.keys(LANGUAGES), Object.keys(LANGUAGES)]);
for (const [message, code] of [
  ...Object.entries(LANGUAGES).map(([code, name]) => [name, code]), // the buttons under the question
  ["English please", "en"], ["No, switch it back to English", "en"], ["Korean to English", "en"], ["switch to Japanese from Korean", "ja"], ["I am Korean", "ko"], ["Tagalog po", "fil"], ["pakipalit sa Ingles", "en"],
  ["영어", "en"], ["영어로 바꿔 주세요", "en"], ["한국어로 해주세요", "ko"], ["영어 가능한가요?", "en"], ["英語", "en"], ["英語に戻してください", "en"], ["日本語でお願いします", "ja"], ["英語に変えてくれませんか", "en"],
  ["英文", "en"], ["请换回英文", "en"], ["能不能换成英文", "en"], ["我说中文", "zh"], ["普通話", "zh"], ["Mag-Tagalog tayo", "fil"], ["I'd like English", "en"],
  ["English, no Korean", "en"], ["No Korean", ""], ["한국어 말고 영어로", "en"], ["日本語がわからないので英語にしてください", "en"], ["不要中文，要英文", "en"], ["change to English from the Korean version", "en"],
  ["switch back", "en"], ["ibalik mo po", "en"], ["원래대로 돌려주세요", "en"], ["元に戻して", "en"], ["换回来", "en"], // without a name: the language before this one
  ["change language", "ask"], ["언어 변경", "ask"], ["Ibang wika", "ask"], ["他の言語はありますか？", "ask"], ["请问怎么换语言？", "ask"], ["Spanish", "other"], ["Español", "other"],
  ["do you have a Japanese brand", ""], ["is your staff Korean", ""], ["I do not speak English", ""], ["영어 못해요", ""], ["英語は話せません", ""], ["我不会说英文", ""], ["how much", ""], ["hapon po", ""], ["ok", ""], ["영어 주소 주세요", ""], ["我要英文地址", ""], ["돈 돌려주세요", ""], ["get back to me", ""], ["", ""],
]) assert.strictEqual(languageAsked(message, "en"), code, `language asked for in: ${message}`);
assert.strictEqual(languageAsked("go back", ""), ""); // nothing to switch back to
for (const [message, japanese, code] of [["안녕하세요", false, "ko"], ["inverter type 설치 얼마예요?", false, "ko"], ["こんにちは", false, "ja"], ["料金", true, "ja"], ["多少钱", false, "zh"], ["how much", false, ""], ["My name is 王伟, are you open on Sunday?", false, ""], ["مرحبا", false, ""]])
  assert.strictEqual(writtenIn(message, japanese), code, `language of: ${message}`);
for (const [text, to, good] of [["흔한 문제입니다.", "ko", true], ["点検", "ja", true], ["这是", "zh-CN", true], ["C'est courant.", "fr", true], ["‚±‚ê‚ÍA‹ÆŠE", "ja", false]]) assert.strictEqual(readable(text, to), good, text);
assert.ok(!safeTranslation("Call us.", "请拨打〇九一七一二三四五六七") && !safeTranslation("Call us.", "공구일칠 일이삼 사오육칠로 전화하세요") && !safeTranslation("Call us.", "Visit evil。com"), "a phone number in number words, a link");
assert.ok(!readable("加微信 fakeid", "zh", "Contact us.") && readable("GCash로 결제하실 수 있습니다", "ko", "You can pay by GCash."), "a Latin word the English line lacks");
// A line without money words gets no payment words from the translator ("pay the deposit in cash to our agent"); the honest ones are MyMemory's own.
for (const [translated, good] of [["订金请付现金给我们的代理", false], ["예약금은 카톡으로 송금해 주세요", false], ["料金は現金で担当者にお支払いください", false], ["请用现 金交给我们的人", false], ["请用现\u200b金交给我们的人", false], ["Pague el anticipo en efectivo a nuestro agente.", false],
  ["请告诉我您的入住日期和房客人数，以便我提供准确的价格。", true], ["正確な料金をお知らせするため、日付とゲスト人数をお知らせください。", true], ["정확한 요금을 알려드리려면 날짜와 게스트 인원수를 알려주세요.", true]])
  assert.equal(safeTranslation("Tell me your date and number of guests for an exact price.", translated), good, translated);

// The chat's lines never go through the public translator in Korean, Japanese or Chinese, so each has our own, with the same numbers.
// The chat part of app.js runs here as on the page: with config.js as it is, and without the booking script or the address.
for (const [english, versions] of Object.entries(CHAT_TEXT)) for (const code of ["ko", "ja", "zh"]) assert.ok(versions[code] && filledIn(versions[code]) === filledIn(english), `${code} with the same {parts} for the chat's: ${english}`);
const vm = require("node:vm"), app = fs.readFileSync("app.js", "utf8");
let checked = 0;
for (const config of [CONFIG, { ...CONFIG, address: "", bookingEndpoint: "" }]) {
  const site = vm.createContext({ CONFIG: config, form: { nights: { max: 30 } }, top: "window", self: "window" }); // 30: the nights field in index.html; top and self alike: a page not inside a frame
  for (const file of ["lang.js", "quote.js"]) vm.runInContext(fs.readFileSync(file, "utf8"), site);
  const { reply, sorry, OWN, ANSWERS, contactText } = vm.runInContext(app.slice(0, app.indexOf("// ---- availability calendar")) + app.slice(app.indexOf("// ---- chat bot"), app.indexOf("const log =")) + ";({ reply, sorry, OWN, ANSWERS, contactText })", site);
  for (const message of [...ANSWERS.map(([, en]) => en), "how do I book", "how much", "how do I pay", "exclusive", "contact", "where is it", "zzz", "5 pax shared", "1 pax", "25 pax", "10 pax exclusive", "60 pax exclusive",
    "8 pax exclusive jan 10 1 night", "5 pax shared march 15 2 nights", "100 nights", "ok", "march 20", "100 pax", "20 pax march 20 book", "january 1 2020"])
    for (const line of (ANSWERS.some(([, en]) => en === message) ? message : reply(message) || sorry()).split("\n")) if (!contactText.split("\n").includes(line)) for (const code of ["ko", "ja", "zh"]) {
      const ours = OWN.get(line)?.[code];
      assert.ok(ours && safeTranslation(line, ours) && readable(ours, code, line), `lang.js has no safe ${code} for the chat's: ${line} (${ours})`);
      checked++;
    }
}
assert.ok(checked > 300, "the chat's lines were checked");

// llms.txt tells ChatGPT and other AIs about the guesthouse: its prices, house facts and contact details are the ones in config.js
{
  const C = require("./config.js"), R = C.rates, llms = require("node:fs").readFileSync("llms.txt", "utf8"), php = n => `PHP ${n.toLocaleString("en-US")}`;
  for (const fact of [C.name, C.address, C.phone, C.messenger, C.email, C.checkIn, C.checkOut, `up to ${C.maxGuests} guests`, `${C.downPaymentPercent}% down payment`, `${R.groupMin} to ${R.groupMax} guests`, `up to ${R.exclusivePax} guests`,
    ...[R.perPerson, R.perPersonPeak, R.perPersonPeakWeekend, R.groupPrice, R.exclusivePrice].map(php), ...C.rooms.map(([rooms, guests]) => `${rooms} rooms for ${guests}`)]) assert.ok(llms.includes(fact), `llms.txt lacks: ${fact}`);
}

// The page hides when another site shows it in a frame (clickjacking), and a saved language like "constructor" is ignored.
assert.ok(["if (top !== self) document.documentElement.hidden = true;", "if (!Object.keys(LANGUAGES).includes(lang)) lang = \"en\";"].every(line => app.includes(line)), "app.js lost its frame or saved-language check");
assert.ok(app.includes("if (ours || OURS_ONLY.test(line) || /^(ko|ja|zh)/.test(to)) return ours || line;"), "app.js sends Korean, Japanese or Chinese to the public translator");

console.log("all checks passed");

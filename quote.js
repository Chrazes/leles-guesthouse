// Pricing and date rules. Pure functions: used by the page (app.js) and checked by test.js.

const pad = n => String(n).padStart(2, "0");
// Dates stay as local "YYYY-MM-DD" strings: toISOString() would shift the day in UTC+8.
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

// Returns { lines, total }, or { custom: true } when the owner must quote by hand, or { error }.
function quote({ checkIn, nights, pax, exclusive }, r) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !Number.isInteger(nights) || nights < 1 || nights > 60 || !Number.isInteger(pax) || pax < 1)
    return { error: "Please enter a check-in date, the number of nights and the number of guests." };
  if (exclusive && pax > r.exclusivePax) return { custom: true };
  const lines = stayNights(checkIn, nights).map(d => nightPrice(d, pax, exclusive, r));
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}

const GUEST_WORDS = "pax|people|persons?|guests?|adults?|heads?|katao|tao"; // also used by the chat bot in app.js
const TO = "-|–|—|to|till?|until|hanggang|hangang";
const MONTH = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+";
// A number followed by a word for guests or nights is not a day of the month: "may 25 pax kami", "Dec 24 - 25 pax".
const DAY = `(\\d{1,2})(?!\\d)(?:st|nd|rd|th)?(?!\\s*(?:${GUEST_WORDS}|nights?|gabi)\\b)`;
const YEAR = "(?:,?\\s+(\\d{4}))?";
// A date, optionally followed by "-" or "to" and a second date.
const STAY = new RegExp(`\\b${MONTH}${DAY}${YEAR}(?:\\s*(?:${TO})\\s*(?:${MONTH})?${DAY}${YEAR})?\\b`);
const TAGALOG_MONTHS = { enero: "jan", pebrero: "feb", abril: "apr", hunyo: "jun", hulyo: "jul", agosto: "aug", setyembre: "sep", oktubre: "oct", nobyembre: "nov", disyembre: "dec" }; // marso and mayo already start like the English names
const TAGALOG_MONTH = new RegExp(`\\b(${Object.keys(TAGALOG_MONTHS).join("|")})\\b`, "g");
const DAY_FIRST = /\b(?:ika-?|a-?)?(\d{1,2})(?:st|nd|rd|th)?\s+(?:of|ng)\s+((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)/g; // "15th of March", "ika-15 ng Marso"
const WEEKDAYS = ["sun linggo", "mon lunes", "tue martes", "wed miyerkules myerkules", "thu huwebes", "fri biyernes byernes", "sat sabado"]; // position = Date.getDay()
const WEEKDAY = "(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:rs?|rsday)?|fri(?:day)?|sat(?:urday)?|linggo|lunes|martes|mi?yerkules|huwebes|bi?yernes|sabado)";
const WEEKDAY_STAY = new RegExp(`\\b${WEEKDAY}\\b(?:\\s*(?:${TO})\\s*${WEEKDAY}\\b)?`);

// Finds a date or a stay in a chat message, in English or Tagalog:
// "2027-03-15", "March 15", "mar 15, 2027", "ika-15 ng Marso", "Jan 1-2", "Dec 30 - Jan 2", "sa Sabado", "sat-sun", "bukas".
// Returns { checkIn, nights }. nights is set only for a stay: its second date is the check-out day. No year means the next such date.
function findStay(text, today) {
  const iso = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  if (iso) return toStr(toDate(iso[0])) === iso[0] ? { checkIn: iso[0] } : null;
  const t = text.toLowerCase().replace(TAGALOG_MONTH, w => TAGALOG_MONTHS[w]).replace(DAY_FIRST, "$2 $1");
  const m = t.match(STAY);
  if (!m) {
    const dow = name => WEEKDAYS.findIndex(names => names.split(" ").some(n => name.startsWith(n)));
    const w = t.match(WEEKDAY_STAY), r = t.match(/\b(?:(today|tonight|ngayon(?:g (?:gabi|araw))?)|tomorrow|tmrw|bukas)\b/);
    // a weekday means the next one; "bukas" also means "open", and "are you open?" gets tomorrow's availability, which answers it too
    if (w) return { checkIn: addDays(today, (dow(w[1]) - toDate(today).getDay() + 7) % 7 || 7), nights: w[2] ? (dow(w[2]) - dow(w[1]) + 7) % 7 || 7 : undefined };
    return r && { checkIn: addDays(today, r[1] ? 0 : 1) };
  }
  const month = name => "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(name) / 3;
  const thisYear = Number(today.slice(0, 4)), year = Number(m[3] || m[6]);
  const d = new Date(year || thisYear, month(m[1]), m[2]);
  if (!year && toStr(d) < today) d.setFullYear(thisYear + 1);
  let nights;
  if (m[5]) {
    const out = new Date(d.getFullYear(), m[4] ? month(m[4]) : d.getMonth(), m[5]);
    if (out <= d) {
      if (m[4] && m[6] && !m[3]) d.setFullYear(d.getFullYear() - 1); // "Dec 30 - Jan 2, 2027": the year is the check-out day's
      else if (m[4]) out.setFullYear(out.getFullYear() + 1); // "Dec 30 - Jan 2"
      else out.setMonth(out.getMonth() + 1); // "Jan 30 - 2"
    }
    if (out.getDate() !== Number(m[5])) return null;
    nights = Math.round((out - d) / 864e5);
  }
  return d.getDate() === Number(m[2]) ? { checkIn: toStr(d), nights } : null; // rejects dates like Feb 30
}

// The chat's online translator learns from anyone, so a stranger could plant a false "translation" of one of the bot's answers there.
// A translated line with a link, or with a number its English line does not have (someone else's GCash, another price), is not shown.
// Up to three small numbers are fine: "March" becomes 3月 and 2:00 PM becomes 14:00. So is 1: "per person" becomes 1人.
const numbersIn = s => (s.normalize("NFKC").match(/\p{Nd}+(?:[.,\s]\p{Nd}{3})*(?!\p{Nd})/gu) || []).map(n => Number(n.replace(/[.,\s]/g, "")));
function safeTranslation(english, translated) {
  translated = translated.normalize("NFKC").replace(/\p{Cf}/gu, ""); // ｅｖｉｌ．ｃｏｍ is evil.com, and hidden characters go
  const known = [1, ...numbersIn(english)], extra = numbersIn(translated).filter(n => !known.includes(n));
  return extra.length <= 3 && extra.every(n => n <= 24) && !/https?:|www\.|@|\.[a-z]{2,}|[a-z\d]。[a-z]{2,}/i.test(translated) && !SPELLED.test(translated)
    && (OURS_ONLY.test(english) || !PAYMENT.test(translated.replace(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])\s+(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu, "$1"))); // 现 金 is 现金
}
const SPELLED = /(?:[〇零幺一二三四五六七八九两兩壹贰貳叁參肆伍陆陸柒捌玖][\s・、,，-]*){5}|(?:[공영일이삼사오육륙칠팔구][\s-]*){7}/u; // a phone number written in words: 〇九一七…
const OURS_ONLY = /₱|gcash|bank|\bpay|refund|reach us|contact us|message us/i; // lines about money or contacts: our own translation (own() in app.js) or English, never the public translator's
// Payment, bank and chat-app words. A translated line whose English has no money words may not have them: a planted line could tell guests to pay
// an agent in cash. Words that honest translations of our lines use are left out: 定金 (in 固定金额, a flat price), 예약금 (in 예약금액), 라인 and ライン (online).
// shortcut: a word list, so other wording or a word spelled apart still gets through; serving our own ko/ja/zh for every chat line would close that.
const PAYMENT = new RegExp([
  /결제|송금|입금|이체|지불|계좌|통장|은행|현금|선금|선불|보증금|수수료|카톡|카카오|위챗|텔레그램|왓츠앱|알리페이|큐알|대리인|에이전트/, // Korean
  /振込|振り込|払込|払い込|振替|送金|入金|現金|口座|支払|しはらい|ふりこみ|前金|手付金|保証金|デポジット|手数料|銀行|代理|エージェント|カカオ|ウィーチャット|テレグラム|ワッツアップ|アリペイ|ペイペイ/, // Japanese
  /付款|支付|订金|訂金|押金|预付|預付|首付|收款|打款|现金|現金|转账|轉賬|轉帳|转帐|汇款|匯款|账户|帳戶|賬戶|帐户|账号|帳號|賬號|帐号|银行|銀行|保证金|保證金|手续费|手續費|代理|中介|微信|电报|電報|二维码|二維碼|扫码|掃碼/, // Chinese
  /en efectivo|anticipo|paiement|payer|virement|en espèces|acompte|arrhes|zahlung|bezahl|überweis|bargeld|kaution|konto|оплат|наличн|задаток|залог|реквизит|телеграм|вотсап|โอนเงิน|เงินสด|มัดจำ|bayar|tunai|rekening|uang muka|chuyển khoản|tiền mặt|thanh toán|đặt cọc|tiền cọc|tài khoản/, // Spanish, French, German, Russian, Thai, Indonesian, Vietnamese
].map(words => words.source).join("|").normalize("NFKC"), "iu"); // NFKC like the translation: มัดจำ changes

if (typeof module !== "undefined") module.exports = { quote, addDays, firstBooked, findStay, downPayment, safeTranslation, OURS_ONLY };

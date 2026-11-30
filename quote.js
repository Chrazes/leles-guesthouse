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
const MONTH = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+";
const DAY = "(\\d{1,2})(?!\\d)(?:st|nd|rd|th)?";
const YEAR = "(?:,?\\s+(\\d{4}))?";
// A date, optionally followed by "-" or "to" and a second date. A number of guests or nights after the dash is not a date ("Dec 24 - 25 pax").
const STAY = new RegExp(`\\b${MONTH}${DAY}${YEAR}(?:\\s*(?:-|–|—|to|until|hanggang)\\s*(?:${MONTH})?${DAY}(?!\\s*(?:${GUEST_WORDS}|nights?|gabi))${YEAR})?\\b`);

// Finds a date ("2027-03-15", "March 15", "mar 15, 2027") or a stay ("Jan 1-2", "Jan 1 to 2", "Dec 30 - Jan 2") in a chat message.
// Returns { checkIn, nights }. nights is set only for a stay: its second date is the check-out day. No year means the next such date.
function findStay(text, today) {
  const iso = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  if (iso) return toStr(toDate(iso[0])) === iso[0] ? { checkIn: iso[0] } : null;
  const m = text.toLowerCase().match(STAY);
  if (!m) return null;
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

if (typeof module !== "undefined") module.exports = { quote, addDays, firstBooked, findStay, downPayment };

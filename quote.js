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

// Finds "2027-03-15" or "March 15" / "mar 15, 2027" in a chat message. No year means the next such date.
function findDate(text, today) {
  const iso = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  const m = text.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/);
  if (!iso && !m) return null;
  let s = iso && iso[0];
  if (!s) {
    const md = `${pad("janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[1]) / 3 + 1)}-${pad(m[2])}`;
    s = `${m[3] || today.slice(0, 4)}-${md}`;
    if (!m[3] && s < today) s = `${Number(today.slice(0, 4)) + 1}-${md}`;
  }
  return toStr(toDate(s)) === s ? s : null; // rejects dates like Feb 30
}

if (typeof module !== "undefined") module.exports = { quote, addDays, firstBooked, findDate, downPayment };

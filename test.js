// Run: node test.js
const assert = require("node:assert/strict");
const { quote, addDays, firstBooked, findDate } = require("./quote.js");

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
assert.equal(findDate("is march 15 available?", today), "2027-03-15");
assert.equal(findDate("Dec 24 for 25 pax", today), "2026-12-24");
assert.equal(findDate("nov 30", today), "2026-11-30");
assert.equal(findDate("April 2nd, 2028", today), "2028-04-02");
assert.equal(findDate("2027-04-02 please", today), "2027-04-02");
assert.equal(findDate("feb 30", today), null);
assert.equal(findDate("may i book for 25 pax", today), null);
assert.equal(findDate("march 2027", today), null);

console.log("all checks passed");

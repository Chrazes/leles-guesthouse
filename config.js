// The only file you need to edit. Change a value, save, upload again.
const CONFIG = {
  name: "Lele's Guesthouse",

  // Contact details. Set one to "" to hide it.
  phone: "+63 917 821 9560",
  messenger: "LelesGuestHouse", // the part after facebook.com/ in the page's link
  email: "leleguesthouse@gmail.com",
  address: "Lian, Philippines",

  checkIn: "2:00 PM",
  checkOut: "12:00 noon",

  rates: {
    perPerson: 500, // per person, per night, outside the peak months
    perPersonPeak: 700, // peak months, weekdays
    perPersonPeakWeekend: 1000, // peak months, weekends
    peakMonths: [3, 4], // March and April
    weekendDays: [6, 0], // nights that count as weekend: 0 = Sunday, 5 = Friday, 6 = Saturday
    groupMin: 20, // a group of 20 to 30 guests...
    groupMax: 30,
    groupPrice: 16000, // ...pays this flat price per night
    exclusivePrice: 25000, // the whole guesthouse, per night
    exclusivePax: 50, // exclusive price covers up to this many guests
  },

  // Nights that are already booked, as "YYYY-MM-DD". Example: ["2026-12-24", "2026-12-25"]
  // shortcut: a hand-edited list, move it to a Google Sheet when updating it by hand gets tiring.
  booked: [],
};

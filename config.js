// The only file you need to edit. Change a value, save, upload again.
const CONFIG = {
  name: "Lele's Guesthouse",

  // Contact details. Set one to "" to hide it.
  phone: "+63 917 821 9560",
  messenger: "LelesGuestHouse", // the part after facebook.com/ in the page's link
  email: "leles.guesthouse@gmail.com",
  address: "Lian, Batangas, Philippines",

  checkIn: "2:00 PM",
  checkOut: "12:00 noon",

  // Rooms, as [number of rooms, guests each room sleeps].
  rooms: [[2, 15], [4, 10], [4, 5], [2, 2]],
  maxGuests: 90, // the most guests hosted at one time; MAX_GUESTS in backend/booking-script.js must match

  houseRules: [
    "Bring your own plates, glasses, spoons and forks.",
    "No destruction of property.",
    "No running around the pool.",
    "No stealing.",
    "No littering.",
    "No swimming when too drunk.",
  ],
  houseRulesNote: "If a problem occurs, the guests responsible will be fined accordingly.",

  downPaymentPercent: 50, // share of the total a guest pays to secure a date; non-refundable

  // Web address of the Google booking script (Apps Script: Deploy > Web app). It emails quotations and keeps the owner's schedule.
  // While this is "", guests send their request by Messenger or email instead.
  bookingEndpoint: "https://script.google.com/macros/s/AKfycbzhwrpTj_RE31uSjdzAVCQfGI0mq7xX8XkJMs_F6BnOLaE64H2HXxrh_LQLkuM6ej_w/exec",

  // Changing a price? Change RATES in backend/booking-script.js and in the Google script too (node test.js checks they match).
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
  // Once bookingEndpoint is set, nights marked Paid in the Google Sheet are added to this list automatically.
  booked: [],
};

if (typeof module !== "undefined") module.exports = CONFIG; // lets test.js read the settings

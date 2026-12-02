// The trip itinerary shown on the home page.

// Dates and seats shown at the top of the home page.
export const tripInfo = {
  // The day range is kept apart so it can be shown left to right
  dates: { days: "10", month: "בדצמבר" },
  time: "12:00 - 21:00",
  departureLocation: "מדאר 31, לב לאחים, רחובות",
  seatsTotal: 50,
  seatsLeft: 50,
  bitPayment: "054-4968884",
  bitNote: "סיור בירושלים",
};

// Price and what it covers, shown in the "מה כלול" section.
export const pricing = {
  price: "₪30",
  per: "למבוגר • ₪20 לילד עד גיל 12",
  payments: "אפשר לשלם בביט או במזומן",
};

export type IncludedIcon = "plane" | "bed" | "bus" | "guide" | "food" | "ticket" | "museum";

// What's included in the trip
export const included: { icon: IncludedIcon; title: string; text: string; image?: string }[] = [
  { icon: "bus", title: "אוטובוס וסעות", text: "הסעה מרחובות לעיר העתיקה וחזרה." },
  { icon: "museum", title: "ביקור במוזיאון", text: "ביקור במוזיאון גבעת התחמושת." },
  { icon: "guide", title: "הדרכה", text: "מדריך בגבעת התחמושת." },
  { icon: "food", title: "הפסקה לארוחה", text: "זמן חופשי לסעודה עצמית בעיר העתיקה." },
  { icon: "ticket", title: "כניסות", text: "גבעת התחמושת וכל האתרים העיקריים." },
];

export const notIncluded = ["ארוחות"];

export type StopId = keyof typeof stops;

// Places marked on the map. lat/lon are real coordinates.
export const stops = {
  rahovot: { name: "רחובות", lat: 31.9089, lon: 34.8064 },
  ammunition_hill: { name: "גבעת התחמושת", lat: 31.8486, lon: 35.2286 },
  wailing_wall: { name: "הכותל המערבי", lat: 31.7769, lon: 35.2345 },
  dome: { name: "כיפת הסלע", lat: 31.7749, lon: 35.2353 },
  church: { name: "כנסיית הקדוש ספולכרו", lat: 31.7784, lon: 35.2292 },
} as const;

export type TripDay = {
  day: number;
  title: string;
  stops: StopId[];
  places: string[];
  text: string;
  image?: { src: string; alt: string; credit?: string; source?: string };
};

export const itinerary: TripDay[] = [
  {
    day: 1,
    title: "סיור חנוכיות - גבעת התחמושת והעיר העתיקה",
    stops: ["ammunition_hill", "wailing_wall", "church"],
    places: ["גבעת התחמושת", "הכותל המערבי", "זמן חופשי לתפילה"],
    text: "יציאה בשעה 12:00 ממנוחה ונחלה 3 ברחובות. הסעה לגבעת התחמושת - אתר היסטורי חשוב מלחמת השישה ימים. המשך לעיר העתיקה: סיור בכותל המערבי עם זמן חופשי לתפילה וארוחה עצמית בשוקי העיר. חזרה למנוחה ונחלה 3 בשעה 21:00.",
    image: {
      src: "/images/itinerary/ammunition-hill.jpg",
      alt: "גבעת התחמושת - אתר היסטורי בירושלים",
    },
  },
];

// Additional sites to include
export const additionalSites = [
  {
    id: "ammunition-hill",
    name: "גבעת התחמושת",
    image: "/images/itinerary/ammunition-hill.jpg",
    alt: "גבעת התחמושת - אתר היסטורי בירושלים",
    description: "אתר היסטורי חשוב מלחמת השישה ימים",
  },
];

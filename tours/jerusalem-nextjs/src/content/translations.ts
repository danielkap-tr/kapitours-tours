export type Locale = "he" | "ru";

export const translations: Record<Locale, any> = {
  he: {
    tripName: "סיעור חנוכיות בירושלים",
    description: "1 יום, סיור מקומות קדושים בירושלים. עיר העתיקה, הר הזיתים וכתלים היסטוריים.",
    dates: {
      days: "10",
      month: "בדצמבר",
    },
    time: "12:00 - 21:00",
    departureLocation: "מדאר 31, לב לאחים, רחובות",
    places: ["גבעת התחמושת", "הכותל המערבי", "זמן חופשי לתפילה"],
    pricing: {
      adult: "₪30",
      child: "₪20",
      childAge: "עד גיל 12",
    },
    payment: {
      bitNumber: "054-4968884",
      bitNote: "סיור בירושלים",
      methods: "ביט, העברה בנקאית או מזומן",
    },
    registrationForm: {
      adultsCount: (n: number) => `${n} ${n === 1 ? "מבוגר" : "מבוגרים"}`,
      childrenCount: (n: number) => `${n} ${n === 1 ? "ילד" : "ילדים"}`,
    },
  },
  ru: {
    tripName: "Экскурсия по Иерусалиму",
    description: "Один день праздничной поездки в Иерусалим. Старый город, Стена Плача и исторические памятники.",
    dates: {
      days: "10",
      month: "декабря",
    },
    time: "12:00 – 21:00",
    departureLocation: "ул. Мадар 31, лев леахим, Реховот",
    places: ["Музей Гиват ха-Тахмошет", "Стена Плача", "Свободное время для молитвы"],
    pricing: {
      adult: "₪30",
      child: "₪20",
      childAge: "до 12 лет",
    },
    payment: {
      bitNumber: "054-4968884",
      bitNote: "Экскурсия в Иерусалим",
      methods: "Bit, банковский перевод или наличные",
    },
    registrationForm: {
      adultsCount: (n: number) => `${n} ${n === 1 ? "взрослый" : "взрослых"}`,
      childrenCount: (n: number) => `${n} ${n === 1 ? "ребёнок" : "детей"}`,
    },
  },
};

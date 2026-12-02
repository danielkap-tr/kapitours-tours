// Business and trip details shown across the site.
export const site = {
  businessName: "KapiTours",
  tripName: "סיור חנוכיות בירושלים",
  description: "סיור חנוכיות בירושלים. גבעת התחמושת, העיר העתיקה והכותל המערבי.",
  // The live address; update it if the site moves to its own domain.
  url: "https://kapitours-tours.vercel.app",
  // Shown under the title when the link is shared on WhatsApp / Facebook.
  shareDescription: "סיור חנוכיות בירושלים: גבעת התחמושת, העיר העתיקה והכותל המערבי. 10 בדצמבר, 12:30-21:00. יציאה מרחובות. כל המשפחה מוזמנת!",
  logo: {
    src: "/kapitours-logo.webp",
    width: 500,
    height: 142,
  },
  contact: {
    phone: "058-325-7027",
    whatsapp: "972583257027",
    email: "booking@kapitours.co.il",
    facebook: "https://www.facebook.com/profile.php?id=61573499216488",
    bitPayment: "054-4968884",
  },
  // The agency's tagline, as on kapitours.co.il.
  tagline: "כי כל מסע מתחיל בחיוך, וממשיך בחוויה בלתי נשכחת",
  // Shown in the footer once known (consumer protection law asks online
  // sellers to publish them). TODO: get these from the agency.
  legal: {
    name: null as string | null,
    number: null as string | null,
    city: null as string | null,
  },
};

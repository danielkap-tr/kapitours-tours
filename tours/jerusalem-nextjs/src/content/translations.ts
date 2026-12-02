import type { IncludedIcon, StopId } from "./trip";

export type Locale = "he" | "ru";

export type Translation = {
  dir: "rtl" | "ltr";
  tripName: string;
  tagline: string;
  dates: { days: string; month: string };
  time: string;
  departureLocation: string;
  departurePrefix: string;
  atTime: string;
  payment: {
    bitNumber: string;
    bitNote: string;
  };
  nav: {
    mainLabel: string;
    footerNavLabel: string;
    footerInfoLabel: string;
    itinerary: string;
    lead: string;
    register: string;
    account: string;
    homeAria: string;
    whatsappAria: string;
    openMenuAria: string;
    closeMenuAria: string;
    menuLabel: string;
    sendWhatsapp: string;
    callUs: string;
  };
  hero: {
    registerCta: string;
    questionsCta: string;
  };
  itinerary: {
    heading: string;
    subtitle: string;
    photoCredit: string;
    stops: Record<StopId, string>;
    days: Array<{
      title: string;
      places: string[];
      text: string;
      imageAlt: string;
    }>;
  };
  included: {
    heading: string;
    subtitle: string;
    priceLabel: string;
    per: string;
    payments: string;
    notIncludedLabel: string;
    notIncluded: string[];
    items: Array<{ icon: IncludedIcon; title: string; text: string; image?: string }>;
  };
  registerSection: {
    heading: string;
    subtitle: string;
    orDirect: string;
  };
  registrationForm: {
    fullName: string;
    fullNamePlaceholder: string;
    phone: string;
    email: string;
    emailPlaceholder: string;
    adults: string;
    adultOption: (n: number) => string;
    children: string;
    childOption: (n: number) => string;
    notes: string;
    notesPlaceholder: string;
    submit: string;
    submitting: string;
    footerNote: string;
    errorSave: string;
    thankYouTitle: string;
    thankYouPrefix: string;
    thankYouSuffix: string;
    emailSentNotice: string;
    participantsLabel: string;
    adultsCount: (n: number) => string;
    childrenCount: (n: number) => string;
    totalLabel: string;
    registerAnother: string;
  };
  leadSection: {
    heading: string;
    subtitle: string;
    preferTalk: string;
  };
  leadForm: {
    nameError: string;
    phoneError: string;
    whatsappGreeting: (tripName: string, days: string, month: string) => string;
    waName: string;
    waPhone: string;
    waTravelers: string;
    waNote: string;
    almostDone: string;
    whatsappOpened: string;
    whatsappFallback: string;
    backToForm: string;
    fullName: string;
    phone: string;
    howMany: string;
    fiveOrMore: string;
    note: string;
    optional: string;
    submit: string;
    privacyNote: string;
  };
  footer: {
    navigation: string;
    info: string;
    terms: string;
    privacy: string;
    accessibility: string;
    rights: string;
    businessNumber: string;
    photoCredits: string;
    dayPrefix: string;
    social: {
      whatsapp: string;
      phone: string;
      email: string;
      facebook: string;
    };
  };
  admin: {
    dashboardLoginTitle: string;
    registrationsLoginTitle: string;
    passwordPlaceholder: string;
    wrongPassword: string;
    loadError: string;
    serverError: string;
    connecting: string;
    login: string;
    dashboardTitle: string;
    registrationsTitle: string;
    refresh: string;
    refreshing: string;
    viewTable: string;
    exportCsv: string;
    tripInfoTitle: string;
    dateLabel: string;
    hoursLabel: string;
    departureLabel: string;
    seatsStatusTitle: string;
    seatsFull: string;
    seatOneLeft: string;
    seatsLeft: (left: number) => string;
    fullWarningTitle: string;
    fullWarningText: string;
    fewLeftTitle: string;
    fewLeftText: (left: number) => string;
    exportTitle: string;
    exportDescription: (regs: number, participants: number) => string;
    openFullReport: string;
    logout: string;
    totalRegistrations: string;
    participants: string;
    totalRevenue: string;
    seatsAvailable: string;
    loading: string;
    noRegistrations: string;
    columns: {
      date: string;
      name: string;
      phone: string;
      email: string;
      adults: string;
      children: string;
      notes: string;
      amount: string;
    };
  };
};

function ruPlural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export const translations: Record<Locale, Translation> = {
  he: {
    dir: "rtl",
    tripName: "סיור חנוכיות בירושלים",
    tagline: "כי כל מסע מתחיל בחיוך, וממשיך בחוויה בלתי נשכחת",
    dates: { days: "10", month: "בדצמבר" },
    time: "12:30 - 21:00",
    departureLocation: "מדאר 31, לב לאחים, רחובות",
    departurePrefix: "יציאה מ",
    atTime: "בשעה",
    payment: {
      bitNumber: "054-4968884",
      bitNote: "סיור בירושלים",
    },
    nav: {
      mainLabel: "ניווט ראשי",
      footerNavLabel: "ניווט באתר",
      footerInfoLabel: "מידע",
      itinerary: "המסלול",
      lead: "השארת פרטים",
      register: "רישום למסע",
      account: "האזור האישי",
      homeAria: "דף הבית",
      whatsappAria: "שליחת הודעה ב-WhatsApp",
      openMenuAria: "פתיחת התפריט",
      closeMenuAria: "סגירת התפריט",
      menuLabel: "תפריט",
      sendWhatsapp: "שליחת הודעה ב-WhatsApp",
      callUs: "התקשרו:",
    },
    hero: {
      registerCta: "רישום ישיר",
      questionsCta: "שאלות?",
    },
    itinerary: {
      heading: "המסלול",
      subtitle: "סיור חנוכיות בירושלים. גבעת התחמושת, העיר העתיקה והכותל המערבי.",
      photoCredit: "צילום:",
      stops: {
        rahovot: "רחובות",
        ammunition_hill: "גבעת התחמושת",
        wailing_wall: "הכותל המערבי",
        dome: "כיפת הסלע",
        church: "כנסיית הקדוש ספולכרו",
      },
      days: [
        {
          title: "סיור חנוכיות - גבעת התחמושת והעיר העתיקה",
          places: ["גבעת התחמושת", "הכותל המערבי", "זמן חופשי לתפילה"],
          text: "יציאה בשעה 12:30 ממדאר 31, לב לאחים, רחובות. הסעה לגבעת התחמושת - אתר היסטורי חשוב ממלחמת ששת הימים. המשך לעיר העתיקה: סיור בכותל המערבי עם זמן חופשי לתפילה וארוחה עצמית בשוקי העיר. חזרה למדאר 31 בשעה 21:00.",
          imageAlt: "גבעת התחמושת - אתר היסטורי בירושלים",
        },
      ],
    },
    included: {
      heading: "מה כלול במחיר",
      subtitle: "דואגים לכל הפרטים, כדי שתוכלו להיות נוכחים במסע עצמו.",
      priceLabel: "מחיר המסע",
      per: "למבוגר • ₪20 לילד עד גיל 12",
      payments: "אפשר לשלם בביט (054-4968884) או במזומן",
      notIncludedLabel: "לא כלול:",
      notIncluded: ["ארוחות"],
      items: [
        { icon: "bus", title: "אוטובוס וסעות", text: "הסעה מרחובות לעיר העתיקה וחזרה." },
        { icon: "museum", title: "ביקור במוזיאון", text: "ביקור במוזיאון גבעת התחמושת." },
        { icon: "guide", title: "הדרכה", text: "מדריך בגבעת התחמושת." },
        { icon: "food", title: "הפסקה לארוחה", text: "זמן חופשי לסעודה עצמית בעיר העתיקה." },
        { icon: "ticket", title: "כניסות", text: "גבעת התחמושת וכל האתרים העיקריים." },
      ],
    },
    registerSection: {
      heading: "הרשמה ישירה",
      subtitle: "מלאו את הטופס ותקבלו אישור הרשמה ישירות למייל. קל ומהיר!",
      orDirect: "או שלחו הודעה ישירה:",
    },
    registrationForm: {
      fullName: "שם מלא *",
      fullNamePlaceholder: "שמך",
      phone: "טלפון *",
      email: 'דוא"ל *',
      emailPlaceholder: "דוא״ל@example.com",
      adults: "מבוגרים *",
      adultOption: (n) => `${n} ${n === 1 ? "מבוגר" : "מבוגרים"}`,
      children: "ילדים (עד גיל 12)",
      childOption: (n) =>
        `${n} ${n === 0 ? "אין ילדים" : n === 1 ? "ילד (עד גיל 12)" : "ילדים (עד גיל 12)"}`,
      notes: "הערות / שאלות",
      notesPlaceholder: "כל מה שרוצים שנדע...",
      submit: "הרשמה",
      submitting: "שולח...",
      footerNote: "* שדות חובה • מחיר: ₪30 מבוגר, ₪20 ילד עד גיל 12",
      errorSave: "שגיאה בשמירת הרישום. אנא נסו שוב.",
      thankYouTitle: "תודה על ההרשמה!",
      thankYouPrefix: "ההרשמה שלך ל",
      thankYouSuffix: "התקבלה בהצלחה.",
      emailSentNotice: "אישור הרשמה נשלח לכתובת",
      participantsLabel: "משתתפים:",
      adultsCount: (n) => `${n} מבוגרים`,
      childrenCount: (n) => `${n} ילדים (עד גיל 12)`,
      totalLabel: 'סה"כ לתשלום:',
      registerAnother: "להרשמה נוספת",
    },
    leadSection: {
      heading: "רוצים לשמוע עוד?",
      subtitle: "השאירו פרטים ונחזור אליכם עם כל המידע על המסע: המסלול המלא, המחיר ומה כלול.",
      preferTalk: "מעדיפים לדבר?",
    },
    leadForm: {
      nameError: "נא למלא שם מלא",
      phoneError: "נא למלא מספר טלפון תקין, למשל 050-1234567",
      whatsappGreeting: (tripName, days, month) =>
        `שלום, אשמח לשמוע פרטים על ${tripName} (${days} ${month}).`,
      waName: "שם:",
      waPhone: "טלפון:",
      waTravelers: "מספר משתתפים:",
      waNote: "הערה:",
      almostDone: "כמעט סיימנו",
      whatsappOpened: 'נפתח WhatsApp עם הודעה מוכנה ובה הפרטים שלך. נשאר רק ללחוץ על "שליחה", ונחזור אליך בהקדם.',
      whatsappFallback: "WhatsApp לא נפתח? לחצו כאן",
      backToForm: "חזרה לטופס",
      fullName: "שם מלא",
      phone: "טלפון",
      howMany: "כמה משתתפים?",
      fiveOrMore: "5 ומעלה",
      note: "הערה",
      optional: "(לא חובה)",
      submit: "שליחה ב-WhatsApp",
      privacyNote: "הפרטים נשלחים ישירות לסוכן ב-WhatsApp, ולא נשמרים באתר.",
    },
    footer: {
      navigation: "ניווט",
      info: "מידע",
      terms: "תקנון ומדיניות ביטולים",
      privacy: "מדיניות פרטיות",
      accessibility: "הצהרת נגישות",
      rights: "כל הזכויות שמורות.",
      businessNumber: "מס' עוסק",
      photoCredits: "קרדיט לתמונות (מתוך Wikimedia Commons)",
      dayPrefix: "יום",
      social: {
        whatsapp: "WhatsApp",
        phone: "טלפון",
        email: "מייל",
        facebook: "פייסבוק",
      },
    },
    admin: {
      dashboardLoginTitle: "ניהול המסע - כניסת אדמינים",
      registrationsLoginTitle: "דוח רשומים - כניסת אדמינים",
      passwordPlaceholder: "הכנס סיסמה",
      wrongPassword: "סיסמה שגויה",
      loadError: "שגיאה בטעינת הרשומים",
      serverError: "שגיאה בחיבור לשרת",
      connecting: "מתחבר...",
      login: "כניסה",
      dashboardTitle: "📊 לוח בקרה של מנהל",
      registrationsTitle: "דוח רשומים",
      refresh: "רענון",
      refreshing: "מרענן...",
      viewTable: "צפייה בטבלת הרשומים",
      exportCsv: "ייצוא רשימה ל-Excel (CSV)",
      tripInfoTitle: "📍 מידע על הטיול",
      dateLabel: "תאריך:",
      hoursLabel: "שעות:",
      departureLabel: "יציאה:",
      seatsStatusTitle: "🪑 סטטוס מקומות",
      seatsFull: "המסע מלא",
      seatOneLeft: "נותר מקום פנוי אחד",
      seatsLeft: (left) => `נותרו ${left} מקומות פנויים`,
      fullWarningTitle: "אזהרה:",
      fullWarningText: "הטיול מלא! אין עוד מקומות פנויים.",
      fewLeftTitle: "הערה:",
      fewLeftText: (left) => `רק ${left} מקום(ות) פנוי(ים) נשארו!`,
      exportTitle: "📥 ייצוא נתונים",
      exportDescription: (regs, participants) =>
        `ייצוא רשימת כל הרשומים (${regs} הרשמות, ${participants} משתתפים) לקובץ Excel / CSV`,
      openFullReport: "פתיחת דוח רשומים מלא",
      logout: "התנתקות",
      totalRegistrations: 'סה"כ הרשמות',
      participants: "משתתפים",
      totalRevenue: "הכנסה כוללת",
      seatsAvailable: "מקומות פנויים",
      loading: "טוען...",
      noRegistrations: "אין רשומים עדיין",
      columns: {
        date: "תאריך",
        name: "שם",
        phone: "טלפון",
        email: 'דוא"ל',
        adults: "מבוגרים",
        children: "ילדים (עד גיל 12)",
        notes: "הערות",
        amount: "סכום",
      },
    },
  },
  ru: {
    dir: "ltr",
    tripName: "Экскурсия по Иерусалиму",
    tagline: "Ведь каждое путешествие начинается с улыбки и продолжается незабываемым впечатлением",
    dates: { days: "10", month: "декабря" },
    time: "12:30 - 21:00",
    departureLocation: "ул. Мадар 31, Лев ле-Ахим, Реховот",
    departurePrefix: "Выезд от ",
    atTime: "в",
    payment: {
      bitNumber: "054-4968884",
      bitNote: "Экскурсия по Иерусалиму",
    },
    nav: {
      mainLabel: "Основная навигация",
      footerNavLabel: "Навигация по сайту",
      footerInfoLabel: "Информация",
      itinerary: "Маршрут",
      lead: "Оставить контакты",
      register: "Регистрация",
      account: "Личный кабинет",
      homeAria: "На главную",
      whatsappAria: "Написать в WhatsApp",
      openMenuAria: "Открыть меню",
      closeMenuAria: "Закрыть меню",
      menuLabel: "Меню",
      sendWhatsapp: "Написать в WhatsApp",
      callUs: "Позвонить:",
    },
    hero: {
      registerCta: "Прямая регистрация",
      questionsCta: "Есть вопросы?",
    },
    itinerary: {
      heading: "Маршрут",
      subtitle: "Экскурсия по Иерусалиму. Гиват ха-Тахмошет, Старый город и Стена Плача.",
      photoCredit: "Фото:",
      stops: {
        rahovot: "Реховот",
        ammunition_hill: "Гиват ха-Тахмошет",
        wailing_wall: "Стена Плача",
        dome: "Купол Скалы",
        church: "Храм Гроба Господня",
      },
      days: [
        {
          title: "Экскурсия по Иерусалиму — Гиват ха-Тахмошет и Старый город",
          places: ["Гиват ха-Тахмошет", "Стена Плача", "Свободное время для молитвы"],
          text: "Выезд в 12:30 от ул. Мадар 31, Лев ле-Ахим, Реховот. Трансфер на Гиват ха-Тахмошет (Арсенальную горку) — важный исторический мемориал Шестидневной войны. Далее переезд в Старый город: посещение Стены Плача со свободным временем для молитвы и самостоятельного обеда на рынках города. Возвращение на ул. Мадар 31 в 21:00.",
          imageAlt: "Гиват ха-Тахмошет — исторический мемориал в Иерусалиме",
        },
      ],
    },
    included: {
      heading: "Что включено в стоимость",
      subtitle: "Мы заботимся о каждой детали, чтобы вы могли просто наслаждаться поездкой.",
      priceLabel: "Стоимость экскурсии",
      per: "за взрослого • ₪20 за ребёнка до 12 лет",
      payments: "Оплата через Bit (054-4968884) или наличными",
      notIncludedLabel: "Не включено:",
      notIncluded: ["Питание"],
      items: [
        { icon: "bus", title: "Автобус и трансфер", text: "Трансфер из Реховота в Старый город и обратно." },
        { icon: "museum", title: "Посещение музея", text: "Посещение музея Гиват ха-Тахмошет." },
        { icon: "guide", title: "Экскурсовод", text: "Гид на Гиват ха-Тахмошет." },
        { icon: "food", title: "Перерыв на обед", text: "Свободное время для самостоятельного обеда в Старом городе." },
        { icon: "ticket", title: "Входные билеты", text: "Гиват ха-Тахмошет и основные достопримечательности." },
      ],
    },
    registerSection: {
      heading: "Прямая регистрация",
      subtitle: "Заполните форму и получите подтверждение регистрации прямо на почту. Просто и быстро!",
      orDirect: "Или напишите напрямую:",
    },
    registrationForm: {
      fullName: "Полное имя *",
      fullNamePlaceholder: "Ваше имя",
      phone: "Телефон *",
      email: "Эл. почта *",
      emailPlaceholder: "email@example.com",
      adults: "Взрослые *",
      adultOption: (n) => `${n} ${ruPlural(n, "взрослый", "взрослых", "взрослых")}`,
      children: "Дети (до 12 лет)",
      childOption: (n) =>
        n === 0
          ? "0 (без детей)"
          : `${n} ${ruPlural(n, "ребёнок", "ребёнка", "детей")} (до 12 лет)`,
      notes: "Комментарии / вопросы",
      notesPlaceholder: "Всё, что вы хотите сообщить...",
      submit: "Регистрация",
      submitting: "Отправка...",
      footerNote: "* Обязательные поля • Цена: ₪30 взрослый, ₪20 ребёнок до 12 лет",
      errorSave: "Ошибка при сохранении регистрации. Пожалуйста, попробуйте снова.",
      thankYouTitle: "Спасибо за регистрацию!",
      thankYouPrefix: "Ваша регистрация на «",
      thankYouSuffix: "» успешно принята.",
      emailSentNotice: "Подтверждение отправлено на адрес",
      participantsLabel: "Участники:",
      adultsCount: (n) => `${n} ${ruPlural(n, "взрослый", "взрослых", "взрослых")}`,
      childrenCount: (n) => `${n} ${ruPlural(n, "ребёнок", "ребёнка", "детей")} (до 12 лет)`,
      totalLabel: "Итого к оплате:",
      registerAnother: "Зарегистрировать ещё",
    },
    leadSection: {
      heading: "Хотите узнать больше?",
      subtitle: "Оставьте контакты, и мы свяжемся с вами со всей информацией о поездке: маршрут, стоимость и что включено.",
      preferTalk: "Предпочитаете поговорить?",
    },
    leadForm: {
      nameError: "Пожалуйста, укажите полное имя",
      phoneError: "Укажите корректный номер телефона, например 050-1234567",
      whatsappGreeting: (tripName, days, month) =>
        `Здравствуйте! Хотел(а) бы узнать подробности о «${tripName}» (${days} ${month}).`,
      waName: "Имя:",
      waPhone: "Телефон:",
      waTravelers: "Количество участников:",
      waNote: "Комментарий:",
      almostDone: "Почти готово",
      whatsappOpened: 'Открылся WhatsApp с готовым сообщением и вашими данными. Осталось только нажать «Отправить», и мы скоро свяжемся с вами.',
      whatsappFallback: "WhatsApp не открылся? Нажмите здесь",
      backToForm: "Вернуться к форме",
      fullName: "Полное имя",
      phone: "Телефон",
      howMany: "Сколько участников?",
      fiveOrMore: "5 и более",
      note: "Комментарий",
      optional: "(необязательно)",
      submit: "Отправить в WhatsApp",
      privacyNote: "Данные отправляются напрямую агенту в WhatsApp и не сохраняются на сайте.",
    },
    footer: {
      navigation: "Навигация",
      info: "Информация",
      terms: "Условия и политика отмены",
      privacy: "Политика конфиденциальности",
      accessibility: "Заявление о доступности",
      rights: "Все права защищены.",
      businessNumber: "№ предпринимателя",
      photoCredits: "Авторы фотографий (Wikimedia Commons)",
      dayPrefix: "День",
      social: {
        whatsapp: "WhatsApp",
        phone: "Телефон",
        email: "Почта",
        facebook: "Facebook",
      },
    },
    admin: {
      dashboardLoginTitle: "Управление туром — вход для админов",
      registrationsLoginTitle: "Список зарегистрированных — вход",
      passwordPlaceholder: "Введите пароль",
      wrongPassword: "Неверный пароль",
      loadError: "Ошибка загрузки списка",
      serverError: "Ошибка соединения с сервером",
      connecting: "Подключение...",
      login: "Войти",
      dashboardTitle: "📊 Панель администратора",
      registrationsTitle: "Список зарегистрированных",
      refresh: "Обновить",
      refreshing: "Обновление...",
      viewTable: "Открыть таблицу участников",
      exportCsv: "Экспорт в Excel (CSV)",
      tripInfoTitle: "📍 Информация о туре",
      dateLabel: "Дата:",
      hoursLabel: "Время:",
      departureLabel: "Выезд:",
      seatsStatusTitle: "🪑 Статус мест",
      seatsFull: "Мест нет",
      seatOneLeft: "Осталось 1 свободное место",
      seatsLeft: (left) =>
        `Осталось ${left} ${ruPlural(left, "свободное место", "свободных места", "свободных мест")}`,
      fullWarningTitle: "Внимание:",
      fullWarningText: "Тур заполнен! Свободных мест больше нет.",
      fewLeftTitle: "Примечание:",
      fewLeftText: (left) => `Осталось всего ${left} свободных мест!`,
      exportTitle: "📥 Экспорт данных",
      exportDescription: (regs, participants) =>
        `Экспорт списка всех участников (${regs} заявок, ${participants} чел.) в файл Excel / CSV`,
      openFullReport: "Открыть полный отчёт",
      logout: "Выйти",
      totalRegistrations: "Всего заявок",
      participants: "Участников",
      totalRevenue: "Общая сумма",
      seatsAvailable: "Свободно мест",
      loading: "Загрузка...",
      noRegistrations: "Пока нет регистраций",
      columns: {
        date: "Дата",
        name: "Имя",
        phone: "Телефон",
        email: "Эл. почта",
        adults: "Взрослые",
        children: "Дети (до 12 лет)",
        notes: "Комментарии",
        amount: "Сумма",
      },
    },
  },
};

# 🏖️ KapiTours - Tours Management System

**מערכת ניהול טיולים עם רישום ותשלום**

Система управления турами с регистрацией и оплатой

---

## 📁 מבנה הפרויקט

```
KapiTours-Tours/
├── tours/
│   ├── jerusalem/          🏛️ טיול לירושלים (Bilingual)
│   ├── poland-women/       👩 טיול לפולין - נשים
│   ├── poland-ski/         ⛷️ טיול לפולין - סקי
│   └── [tour-name]/        [other tours]
├── SETUP.md                📋 הוראות הטמעה
├── SUMMARY.md              📊 סיכום יישום
└── README.md               📖 קובץ זה
```

---

## ✨ תכונות כללי

### 🌐 ממשק דו-לשוני
- **עברית** (RTL) + **רוסית**
- בחירת שפה נשמרת בלוקל סטורייג'
- כל הטקסט באתר מתעדכן בבחירת השפה

### 📋 טופס רישום מלא
- שם + טלפון + אימייל
- מספר מבוגרים ו**ילדים עם גיל**
- חישוב עלויות אוטומטי
- בחירת שיטת תשלום (Bit / Cash)

### 💰 ניהול תשלום
- **ביט:** 054-4968884
- **מזומן:** בטיול
- סטטוס תשלום (שולם / ממתין)
- מעקב הכנסות

### 🎯 מקומות מוגבלים
- הגדרה של מכסה משתתפים (default: 20)
- כל הקודם זוכה
- טופס מכובה כאשר מלא

### 📊 דוח ניהול מלא
- טבלה עם כל הרשומים
- **יצוא ל-Excel**
- **הדפסה** מסודרת
- סיכום: משתתפים, הכנסות, סטטוס

---

## 🚀 התחלה מהירה

### 1️⃣ פיתוח מקומי

```bash
cd tours/jerusalem
npm install
npm run dev
```

פתח: **http://localhost:5173**

### 2️⃣ Build

```bash
npm run build
# Output ל: dist/
```

### 3️⃣ Deploy ל-Vercel

```bash
# Initialize Git
git init
git add .
git commit -m "Initial: Jerusalem tour"

# Push ל-GitHub
git remote add origin https://github.com/YOUR-USERNAME/jerusalem-tour.git
git push -u origin main
```

**ב-Vercel.com:**
- Import repository
- Deploy
- תקבל URL

---

## 📋 כל טיול - תכנים

| קובץ | תיאור |
|------|--------|
| `src/App.tsx` | הלוגיקה כולה (טופס, חישוב, דוח) |
| `src/App.css` | עיצוב (צבעים, responsive) |
| `package.json` | Dependencies |
| `vite.config.ts` | Vite configuration |

---

## 🎨 התאמה לטיול חדש

### Copy template
```bash
cp -r tours/jerusalem tours/[new-tour-name]
cd tours/[new-tour-name]
```

### Edit App.tsx
```typescript
// שנה:
// - שם הטיול (hero-title)
// - תאריך ושעות
// - תיאור תוכנית
// - מחירים (אם שונה)
// - מכסה משתתפים (אם צריך)
```

### Edit package.json
```json
{
  "name": "[new-tour-name]",
  "description": "..."
}
```

---

## 🌍 סקרי טיולים קיימים

### 🏛️ Jerusalem Tour
- **תיאור:** טיול בירושלים לדוברי רוסית + עברית
- **תאריך:** 10/12/2024
- **שעות:** 12:30 - 20:00
- **משתתפים:** 20
- **עלויות:** ₪30 מבוגרים, ₪20 ילדים
- **שפות:** עברית + רוסית

### 👩 Poland Women Tour
- **תיאור:** [כמו שנבנה על ידי אריאל]
- **URL:** https://kapitours-poland.vercel.app/

### ⛷️ Poland Ski Tour
- **תיאור:** [בנייה עתידית]

---

## 🔧 התאמות מתקדמות

### שמירת נתונים

כרגע: זכרון דפדפן בלבד  
אפשרויות:
- **Google Sheets** - שמירה מלא
- **Firebase** - Database בענן
- **Supabase** - PostgreSQL בענן

### תשלום אוטומטי

זמין עבור:
- **Bit API** - קבל webhook תשלום
- **Stripe** - Payment processor
- **PayPal** - Direct payment

### התראות

```typescript
// WhatsApp / SMS
// כשאדם נרשם
```

---

## 📱 Responsive Design

כל אתר:
- ✅ Desktop (1200px+)
- ✅ Tablet (768px - 1199px)
- ✅ Mobile (< 768px)
- ✅ RTL support (עברית)

---

## 🗺️ ארכיטקטורה סופית

```
kapitours.co.il/ (WordPress)
├─ טיולים נפתחים
│  └─ [קישורים לכל טיול]
│
├─ jerusalem-tour.kapitours.co.il
│  └─ React + Vite (Vercel)
│
├─ poland-women.kapitours.co.il
│  └─ React + Vite (Vercel)
│
└─ poland-ski.kapitours.co.il
   └─ React + Vite (Vercel)
```

---

## 📚 תיעוד נוסף

- **[SETUP.md](SETUP.md)** - הוראות הטמעה מלאות
- **[SUMMARY.md](SUMMARY.md)** - סיכום יישום + troubleshooting

---

## 🛠️ טכנולוגיה

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **CSS Modules** - Styling
- **LocalStorage** - Client-side persistence

---

## 💡 טיפים

1. **שמור backup** - של קובץ Excel יומי עם רשומים
2. **עדכן הודעות** - כל טיול חדש צריך עדכון בAnnouncement
3. **בדוק responsive** - לפני Deploy בנייד
4. **שמור git history** - commit לכל שינוי חשוב

---

## 📞 Support & Troubleshooting

### בעיות בפיתוח
```bash
# Clear cache
rm -rf node_modules dist
npm install
npm run dev
```

### בעיות בBuild
```bash
# Check TypeScript
npm run build
# כל shader errors - תקן ב-App.tsx
```

### בעיות בDeploy
- בדוק Vercel logs
- וודא environment variables
- בדוק Network tab בBrowser

---

## 📄 ליסנס

קנייני - KapiTours

---

**עדכון אחרון:** דצמבר 2024  
**גרסה:** 2.0  
**מצב:** ✅ Production Ready

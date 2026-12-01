# מערכת ניהול טיולים עם רישום מלא - הוראות הטמעה

**גרסה:** 2.0  
**תאריך עדכון:** דצמבר 2024

✅ **מה נוסף בגרסה זו:**
- טופס רישום מלא (מבוגרים, ילדים עם גיל)
- חישוב עלויות אוטומטי (₪30 מבוגר, ₪20 ילדים עד 13)
- אפשרויות תשלום: ביט (054-4968884) או מזומן
- מקומות מוגבלים - 20 משתתפים מקסימום
- דוח ניהול מלא עם יצוא Excel והדפסה
- סטטוס תשלום ומעקב

## סקירה כללית

המערכת מורכבת מ:
1. **אתר רשמי** (kapitours.co.il) - WordPress + Elementor - המרכז הראשי של הוראות ההוסף
2. **אתרי טיולים דינמיים** (Vercel) - כל טיול בתת-דומיין מיוחד עם form רישום
3. **תפריט טיולים** בעמוד הרשמי המחבר ללכל הטיולים הפתוחים

```
┌─────────────────────────────────────────────┐
│   kapitours.co.il (אתר הרשמי)              │
│   ├─ עמוד ראשי                             │
│   ├─ אודות                                 │
│   ├─ טיולים נפתחים לרישום ⭐ (חדש)        │
│   └─ צור קשר                              │
└─────────────────────────────────────────────┘
              ↓
   (קישורים לתת-דומיינים)
              ↓
┌────────────────────────────────────────────────────┐
│          אתרי טיולים דינמיים (Vercel)              │
├────────────────────────────────────────────────────┤
│ • jerusalem-tour.kapitours.co.il                   │
│ • poland-women.kapitours.co.il                     │
│ • poland-ski.kapitours.co.il                       │
│ • tabaria-shabbat.kapitours.co.il                  │
│ • etc...                                           │
└────────────────────────────────────────────────────┘
```

---

## שלב 1: הוספת עמוד "טיולים נפתחים" לאתר הרשמי

### א. צור עמוד חדש בWordPress

1. בעמוד הבית של WordPress (kapitours.co.il/wp-admin):
   - **Pages** → **Add New**
   - **Title:** "טיולים נפתחים לרישום" או "Upcoming Tours"
   - **Slug:** `tours` או `upcoming-tours`

### ב. תוכן העמוד (עברית)

```html
<h2>טיולים נפתחים לרישום</h2>

<div style="display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">

  <!-- כרטיס טיול 1 -->
  <div style="border: 2px solid #667eea; padding: 20px; border-radius: 8px;">
    <h3>🏛️ טיול לירושלים</h3>
    <p><strong>תאריך:</strong> 10/12/2024</p>
    <p><strong>שעות:</strong> 12:30 - 20:00</p>
    <p>חנוכה בעיר הקודש - גבעת אתחומשת, העיר העתיקה, התפילה בכותל</p>
    <p><strong>משתתפים:</strong> דוברי רוסית + עברית</p>
    <a href="https://jerusalem-tour.kapitours.co.il" style="display: inline-block; background: #667eea; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; margin-top: 10px;">
      📝 הצטרף לטיול
    </a>
  </div>

  <!-- כרטיס טיול 2 -->
  <div style="border: 2px solid #764ba2; padding: 20px; border-radius: 8px;">
    <h3>⛷️ טיול לפולין - סקי</h3>
    <p><strong>תאריך:</strong> [הוסף תאריך]</p>
    <p><strong>שעות:</strong> [הוסף שעות]</p>
    <p>[הוסף תיאור]</p>
    <a href="https://poland-ski.kapitours.co.il" style="display: inline-block; background: #764ba2; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; margin-top: 10px;">
      📝 הצטרף לטיול
    </a>
  </div>

  <!-- כרטיס טיול 3 -->
  <div style="border: 2px solid #667eea; padding: 20px; border-radius: 8px;">
    <h3>👩 טיול לפולין - נשים</h3>
    <p><strong>תאריך:</strong> [הוסף תאריך]</p>
    <p><strong>שעות:</strong> [הוסף שעות]</p>
    <p>[הוסף תיאור]</p>
    <a href="https://poland-women.kapitours.co.il" style="display: inline-block; background: #667eea; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; margin-top: 10px;">
      📝 הצטרף לטיול
    </a>
  </div>

</div>
```

### ג. הוספה לתפריט הראשי

1. **Appearance** → **Menus**
2. **Edit Menu**
3. **Add item** → **Custom Link**
   - **URL:** `https://www.kapitours.co.il/tours/`
   - **Link Text:** "טיולים נפתחים"
4. **Save**

---

## שלב 2: הוצאת אתר ירושלים ל-Vercel

### א. הכנת הפרויקט

```bash
# בתיקייה tours/jerusalem
cd c:\Users\DanielKaplan\business-agent\tours\jerusalem

# אתחול Git (אם עדיין לא עשית)
git init
git add .
git commit -m "Initial commit: Jerusalem tour registration site"
```

### ב. Upload ל-GitHub

1. הצור repository חדש ב-GitHub בשם `jerusalem-tour` (או `kapitours-tours`)
2. בTourminal:

```bash
git remote add origin https://github.com/YOUR-USERNAME/jerusalem-tour.git
git branch -M main
git push -u origin main
```

### ג. הוצאה ל-Vercel

**דרך 1: דרך Vercel Dashboard**
1. זוח ל [vercel.com](https://vercel.com)
2. **New Project** → בחר את repository
3. **Framework:** "Vite"
4. **Deploy**

**דרך 2: דרך Vercel CLI**
```bash
npm i -g vercel
vercel
# עקוב אחרי הנחיות
```

### ד. הגדרת Custom Domain

1. ב-Vercel Dashboard → Project Settings → Domains
2. **Add Domain**
3. הוסף: `jerusalem-tour.kapitours.co.il`
4. עקוב אחרי הנחיות ל-DNS

---

## שלב 3: יצירת אתרים נוספים (טיולים אחרים)

### For Polish Women Tour (כבר קיים)

אם אריאל כבר יצר את זה:
1. וודא שהוא hosted ב-`poland-women.kapitours.co.il` (או דומיין דומה)
2. הוסף קישור בעמוד הטיולים של האתר הרשמי

### For Other Tours

1. **Copy the Jerusalem tour project:**
```bash
cp -r tours/jerusalem tours/[tour-name]
cd tours/[tour-name]
```

2. **עדכן את App.tsx:**
   - שנה את שם הטיול
   - שנה את התאריכים ופרטים
   - שנה את הצבעים (gradient)

3. **Deploy ל-Vercel** עם אותה תהליך

---

## שלב 4: צפי הנתונים מטופסי הרישום

### א. שמירה ל-Google Sheets (מומלץ)

אפשר להוסיף Google Sheets integration ל-App.tsx:

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  // שלח ל-Google Sheets דרך Web App Script
  await fetch('https://script.google.com/macros/d/YOUR-SCRIPT-ID/usercontent', {
    method: 'POST',
    body: JSON.stringify(formData)
  })
  setSubmitted(true)
}
```

### ב. שימוש בEmail (פשוט יותר)

1. בApp.tsx, שנה את handleSubmit:

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  // שלח אימייל דרך Vercel Deployment
  await fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  })
  setSubmitted(true)
}
```

2. יצור `api/send-email.ts` בפרויקט עם שרות Email (Mailgun, SendGrid וכו')

---

## שלב 5: ניהול וודוגרציה

### א. עדכון הודעות/מידע

כל עדכון בטיול (תאריך חדש, מקום חדש וכו):
1. עדכן `App.tsx` בפרויקט המתאים
2. `git push` ל-GitHub
3. Vercel תדפלויید בעצמו אוטומטית

### ב. הוספת טיול חדש

1. Copy פרויקט קיים
2. בנה עם הפרטים החדשים
3. Deploy ל-Vercel
4. הוסף קישור לעמוד הטיולים באתר הרשמי

---

## Vercel Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Vercel connected to GitHub repository
- [ ] Project deployed successfully
- [ ] Custom domain configured (if needed)
- [ ] Site accessible at vercel URL
- [ ] Link added to main website
- [ ] Test form submission

---

## תבחן ומוטוריות

### בדיקה מקומית (לפני Deploy)

```bash
cd tours/jerusalem
npm run dev
# בדוק את הטופס בדפדפן
```

### לאחר Deploy

1. בדוק את ה-URL החדש
2. נסה לשלוח טופס רישום
3. וודא ש-RTL עובד בעברית
4. בדוק responsiveness בנייד

---

## Notes

- **RTL Support:** האתר תומך בעברית (RTL) ורוסית
- **Privacy:** אין שמירת נתונים על השרת כרגע (יצטרך Google Sheets או Email)
- **Updates:** כל עדכון כנראה צריך עדכון ידני בקוד

---

## תשובות לשאלות נפוצות

**Q: איפה נשמרים הנתונים מהטופס?**
A: כרגע רק בזכרון הדפדפן. צריך להוסיף Google Sheets / Email integration.

**Q: איך הוא זאות מה דומיינים תחת kapitours.co.il?**
A: צריך להוסיף DNS CNAME records. לדוגמה:
```
jerusalem-tour.kapitours.co.il CNAME vercel-domain.vercel.app
```

**Q: איך לשנות צבעים/סגנון?**
A: ערוך את `src/App.css` - כל הצבעים מוגדרים בראש הקובץ

---

## תמיכה

אם יש שאלות או בעיות:
1. בדוק את Vercel logs (Deployments tab)
2. בדוק את Browser console (F12)
3. וודא שכל dependencies מותקנות (`npm install`)

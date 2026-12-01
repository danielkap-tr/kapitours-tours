# 📝 איך להוסיף טיולים חדשים

מדריך פשוט להוסיף טיולים חדשים למערכת שלך

---

## 🚀 צעד 1: עדכן את tours.config.json

פתח את הקובץ: `tours.config.json`

הוסף טיול חדש לmassive "tours":

```json
{
  "id": "my-tour-2025",
  "name": "שם הטיול בעברית",
  "nameRu": "Название тура на русском",
  "description": "תיאור קצר של הטיול",
  "descriptionRu": "Краткое описание тура на русском",
  "date": "2025-06-15",
  "dateEnd": "2025-06-20",
  "time": "יציאה 08:00 מנתניה",
  "category": "summer",
  "languages": ["he", "ru"],
  "maxParticipants": 30,
  "pricing": {
    "adult": 2500,
    "childUnder13": 1800,
    "childOver13": 2200
  },
  "paymentMethods": ["bit", "bank_transfer"],
  "bitPhone": "054-4968884",
  "includes": [
    "טיסות roundtrip",
    "מלון 4 כוכבים",
    "כל הארוחות",
    "הסעות"
  ],
  "url": "https://my-tour.kapitours.co.il",
  "subdomain": "my-tour",
  "image": "https://images.unsplash.com/photo-...?w=400",
  "featured": true,
  "published": false
}
```

---

## 📋 שדות חובה

| שדה | סוג | דוגמה | הערה |
|------|------|---------|-------|
| `id` | string | `"my-tour-2025"` | ייחודי, בדרך כלל: `{name}-{year}-{month}` |
| `name` | string | `"טיול לאיטליה"` | בעברית |
| `nameRu` | string | `"Тур в Италию"` | ברוסית |
| `description` | string | `"טיול יפה..."` | קצר, 1-2 משפטים |
| `descriptionRu` | string | `"Красивый тур..."` | קצר ברוסית |
| `date` | string | `"2025-06-15"` | בפורמט YYYY-MM-DD |
| `category` | string | `"summer"` | ראה קטגוריות למטה |
| `languages` | array | `["he", "ru"]` | שפות שמדברות |
| `maxParticipants` | number | `30` | מכסה משתתפים |
| `pricing` | object | `{adult: 2500, ...}` | מחירים |
| `url` | string | `"https://..."` | URL מלא לאתר |
| `subdomain` | string | `"my-tour"` | תת-דומיין (ללא `.kapitours.co.il`) |
| `image` | string | `"https://..."` | תמונה באינטרנט (JPG/PNG) |
| `published` | boolean | `true`/`false` | הצג באתר? |

---

## 🏷️ קטגוריות זמינות

```json
"festivals"  // טיולי חגים (חנוכה, סוכות וכו')
"skiing"     // טיולי סקי
"holidays"   // חגים דתיים (פסח, ראש השנה וכו')
"summer"     // קיץ
"special"    // מיוחד (בחד המיני, משפחות וכו')
```

אם רוצה קטגוריה חדשה, הוסף ב"categories":

```json
"categories": {
  "new_category": {
    "name": "שם בעברית",
    "nameRu": "Название на русском",
    "icon": "🎯"
  }
}
```

---

## 💰 מבנה Pricing

```json
"pricing": {
  "adult": 100,           // מחיר מלא
  "childUnder13": 70,     // ילדים עד 13
  "childOver13": 90       // ילדים מעל 13
}
```

---

## 🔗 צעד 2: יצור אתר לטיול (Vercel)

בעבור כל טיול, צריך אתר נפרד בVercel.

### א. Copy Template

```bash
cd tours
cp -r jerusalem my-tour
cd my-tour
```

### ב. עדכן את App.tsx

```typescript
// שנה את הטקסטים:
// - שם הטיול
// - תאריך/שעות
// - תיאור
// - מחירים (אם שונה)
// - מקסימום משתתפים
```

### ג. Update package.json

```json
{
  "name": "my-tour",
  "description": "My Tour Registration - KapiTours"
}
```

### ד. Deploy ל-Vercel

```bash
npm install
npm run build

# או דרך Vercel CLI:
vercel deploy
```

---

## 📱 צעד 3: אתר ב-תת-דומיין (DNS)

כדי שהאתר יעבוד ב-`https://my-tour.kapitours.co.il`:

### דרך cPanel:

1. **Zone Editor**
2. בחר: `kapitours.co.il`
3. **Add Record**
4. סוג: `CNAME`
5. Name: `my-tour`
6. Value: `cname.vercel-dns.com`

### דרך Vercel:

1. Project Settings → Domains
2. Add Domain: `my-tour.kapitours.co.il`
3. עקוב אחרי הוראות

---

## 🌐 צעד 4: הוסף לאתר הרשמי

עדכן את `WORDPRESS_INTEGRATION.md` עם הטיול החדש

או לחץ **הצג בעמוד הטיולים** באתר הרשמי

---

## ✅ Checklist לטיול חדש

- [ ] הוסף ל-`tours.config.json`
- [ ] יצור אתר בVercel (copy from jerusalem)
- [ ] עדכן את App.tsx
- [ ] בדוק locally (`npm run dev`)
- [ ] Deploy ל-Vercel
- [ ] הגדר תת-דומיין (cPanel / Vercel)
- [ ] בדוק שהאתר פעיל ב-URL
- [ ] הוסף לאתר הרשמי
- [ ] בדוק ResponsiveDesign בנייד
- [ ] דחוף שינויים ל-GitHub

---

## 🧪 בדיקה מקומית

```bash
cd tours/my-tour
npm install
npm run dev
# פתח: http://localhost:5173
```

בדוק:
- [ ] טופס עובד
- [ ] עברית + רוסית
- [ ] חישוב מחירים נכון
- [ ] Export Excel עובד
- [ ] הדפסה עובדת

---

## 📤 צעד 5: Commit ל-GitHub

```bash
cd /path/to/KapiTours-Tours

git add tours/my-tour
git commit -m "Add new tour: My Tour 2025

- Tour registration site
- Bilingual (Hebrew/Russian)
- Max 30 participants
- Pricing: ₪2,500 adults"

git push
```

---

## 🎯 דוגמה מלאה: טיול חדש

### tours.config.json

```json
{
  "id": "bali-2025-08",
  "name": "טיול לבאלי",
  "nameRu": "Тур на Бали",
  "description": "10 ימים בגן העדן: חוף, טבע, קולטורה וספא. מלון יוקרה ישירות על הים",
  "descriptionRu": "10 дней в раю: пляж, природа, культура и спа. Роскошный отель прямо на берегу",
  "date": "2025-08-20",
  "dateEnd": "2025-08-30",
  "time": "טיסה מתל אביב 02:00 (לילה)",
  "category": "summer",
  "languages": ["he", "ru"],
  "maxParticipants": 25,
  "pricing": {
    "adult": 5500,
    "childUnder13": 4200,
    "childOver13": 5000
  },
  "paymentMethods": ["bit", "bank_transfer"],
  "bitPhone": "054-4968884",
  "includes": [
    "טיסות roundtrip",
    "מלון 5 כוכבים על הים",
    "14 ארוחות (ארוחת בוקר וערב)",
    "הסעות ותיול מלא",
    "טיול סקוב דיווינג",
    "טיול בטמפל",
    "ספא יום"
  ],
  "url": "https://bali-tour.kapitours.co.il",
  "subdomain": "bali-tour",
  "image": "https://images.unsplash.com/photo-1537225228614-b19e00dcae45?w=400",
  "featured": true,
  "published": false
}
```

---

## 🚨 שגיאות נפוצות

| שגיאה | פתרון |
|--------|--------|
| "TypeError: cannot read property" | בדוק שכל שדות חובה קיימים |
| תמונה לא טוענת | בדוק שה-URL של התמונה תקין |
| תת-דומיין לא עובד | בדוק DNS records, יכול להיות צריך 24-48 שעות |
| Vercel deploy failure | בדוק `npm run build` מקומית קודם |
| טופס לא שומר נתונים | בדוק Google Sheets credentials |

---

## 📞 צריך עזרה?

1. בדוק את המדריכים:
   - `INTEGRATION_GUIDE.md` - אינטגרציות
   - `WORDPRESS_INTEGRATION.md` - אתר הרשמי
   - `README.md` - סקירה כללית

2. בדוק GitHub issues

3. בדוק את קוד המדגם (jerusalem tour)

---

**עדכון אחרון:** דצמבר 2024

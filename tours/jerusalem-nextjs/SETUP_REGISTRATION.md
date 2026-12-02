# הגדרת מערכת הרישומים (Supabase + Google Sheets + מייל)

מערכת הרישומים שומרת כל הרשמה במקביל ב-**Supabase** (מוצגת בדוח `/admin/registrations`), ב-**Google Sheets**, ושולחת **מייל אישור לנרשם + מייל התראה לסוכנות**.

---

## שלב 1: Supabase (מסד נתונים ודוח `/admin/registrations`)

1. היכנס ל-https://supabase.com וצור פרויקט חדש (לדוגמה `KapiTours-Registrations`).
2. בתפריט הצד עבור ל-**SQL Editor**, העתק את התוכן של `sql_migrations.sql` והרץ (**Run**).
3. עבור ל-**Project Settings → API** והעתק:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

---

## שלב 2: Google Sheets (ללא Google Cloud / OAuth)

1. פתח גיליון חדש ב-https://sheets.google.com (לדוגמה `KapiTours - סיור חנוכיות`).
2. בשורה 1 הוסף את הכותרות:
   ```
   תאריך | שם | טלפון | דוא"ל | מבוגרים | ילדים (עד גיל 12) | סכום | הערות | סטטוס תשלום
   ```
3. בתפריט העליון לחץ **Extensions → Apps Script** (תוספים → Apps Script).
4. מחק את התוכן הקיים והדבק את הקוד הבא:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    data.date || new Date().toLocaleString("he-IL"),
    data.name || "",
    data.phone || "",
    data.email || "",
    data.adults || 0,
    data.children || 0,
    "₪" + (data.totalPrice || 0),
    data.notes || "",
    data.paymentStatus || "ממתין לתשלום"
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

5. לחץ **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. אשר הרשאות והעתק את ה-**Web App URL** → `GOOGLE_SHEETS_WEBHOOK_URL`.

---

## שלב 3: שליחת מיילים (Resend)

1. היכנס ל-https://resend.com וצור מפתח API חדש → `RESEND_API_KEY`.
2. אמת את הדומיין `kapitours.co.il` תחת **Domains** כדי לשלוח אישורים לכל כתובת מייל של נרשם.
3. הגדר:
   - `EMAIL_FROM` = `KapiTours <booking@kapitours.co.il>`
   - `REGISTRATION_NOTIFY_EMAIL` = `booking@kapitours.co.il`

---

## שלב 4: הזנת משתני הסביבה

### ב-Vercel (לאתר החי):
**Project Settings → Environment Variables** — הוסף את כל המשתנים מהשלבים למעלה ובצע **Redeploy**.

### מקומית (לבדיקה ב-`localhost:3000`):
צור קובץ `tours/jerusalem-nextjs/.env.local` עם אותם משתנים והפעל מחדש `npm run dev`.

---

## כתובות הדוח
- **באתר החי:** `https://kapitours-tours.vercel.app/admin/registrations`
- **מקומית:** `http://localhost:3000/admin/registrations`
- **סיסמת ברירת מחדל:** `KAPITOURS2024` (ניתן לשנות דרך `ADMIN_PASSWORD`)

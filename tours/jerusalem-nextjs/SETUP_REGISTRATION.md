# הגדרת מערכת הרישומים

מערכת הרישומים שומרת את הרשומים ב-Supabase ב-Google Sheets באותו הזמן.

## שלב 1: Supabase Setup

### 1.1 צור חשבון Supabase
- עבור ל-https://supabase.com
- צור חשבון חדש (או התחבר עם GitHub)

### 1.2 צור Project חדש
- לחץ על "New Project"
- בחר שם: "KapiTours-Registrations"
- בחר Region קרוב אליך

### 1.3 הוסף טבלת רישומים
- עבור ל-"SQL Editor" בתפריט
- העתק את הקוד מ-`sql_migrations.sql`
- הדבק והפעל את ה-SQL

### 1.4 קבל את המפתחות
- עבור ל-"Settings" → "API"
- העתק את:
  - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
  - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

## שלב 2: Google Sheets Setup

### 2.1 צור Google Sheet חדש
- עבור ל-Google Sheets: https://sheets.google.com
- צור גיליון חדש
- תן לו שם: "KapiTours Registrations"

### 2.2 הוסף כותרות
בשורה הראשונה, הוסף את הכותרות הבאות:
```
תאריך | שם | טלפון | דוא"ל | מבוגרים | ילדים | ילדים (שמות וגילים) | סכום | הערות
```

### 2.3 קבל את Sheet ID
- בעל את ה-URL של ה-sheet
- Sheet ID הוא החלק באמצע:
  ```
  https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit
  ```
- העתק את `SHEET_ID` → `GOOGLE_SHEET_ID`

### 2.4 קבל Google API Key
- עבור ל-Google Cloud Console: https://console.cloud.google.com
- צור Project חדש
- הפעל "Google Sheets API"
- צור "API Key" (Credentials)
- העתק את המפתח → `GOOGLE_API_KEY`

## שלב 3: הגדר Environment Variables

### 3.1 צור .env.local
בתיקיית הפרויקט `tours/jerusalem-nextjs/`, צור קובץ `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GOOGLE_SHEET_ID=your_google_sheet_id
GOOGLE_API_KEY=your_google_api_key
```

### 3.2 החלף את הערכים
- החלף כל `your_...` בערכים שקיבלת בשלבים לעיל

## שלב 4: בדוק שהכל עובד

### 4.1 הפעל את השרת
```bash
npm run dev
```

### 4.2 בדוק את דוח הרישומים
- גלוש ל-http://localhost:3000/admin/registrations
- הכנס סיסמה: `KAPITOURS2024`
- אתה צריך לראות דף ריק (עדיין אין רשומים)

### 4.3 בדוק רישום
- גלוש ל-http://localhost:3000
- לחץ על "רישום ישיר"
- מלא את הטופס וגש
- בדוק אם:
  - הרישום הופיע בדוח Supabase
  - שורה חדשה הופיעה ב-Google Sheet

## טיפול בבעיות

### הרישומים לא נשמרים ל-Supabase
- בדוק אם ה-URL וה-keys של Supabase נכונים
- בדוק את האם הטבלה "registrations" קיימת
- בדוק את Console logs בדפדפן

### הרישומים לא נשמרים ל-Google Sheets
- בדוק אם ה-API Key פעיל
- בדוק אם Google Sheets API מופעלת
- בדוק אם ה-Sheet ID נכון
- בדוק אם היו שגיאות ב-Server logs

### דוח הרישומים לא נטען
- בדוק אם הסיסמה נכונה (KAPITOURS2024)
- בדוק אם Supabase מחובר נכון

## Admin Dashboard URLs

- **עמוד ביתי**: http://localhost:3000
- **רישום ישיר**: http://localhost:3000#register
- **דוח רשומים**: http://localhost:3000/admin/registrations
- **ניהול מושבים**: http://localhost:3000/admin

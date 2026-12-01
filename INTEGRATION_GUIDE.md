# 🔗 Integration Guide - כל 4 התוספות

**מדריך מלא להטמעת:**
1. ✅ Google Sheets - שמירת נתונים
2. ✅ Bit API - קבלת תשלום
3. ✅ WhatsApp Bot - התראות
4. ✅ Admin Panel - דשבורד

---

## 1️⃣ Google Sheets Integration

### א. יצור Spreadsheet

1. זוח ל-[Google Sheets](https://sheets.google.com)
2. יצור גיליון חדש: "KapiTours - Jerusalem"
3. הוסף כותרות בשורה הראשונה:
   ```
   name | phone | email | adults | children | language | paymentMethod | paymentStatus | registeredAt
   ```

### ב. API Setup

1. זוח ל-[Google Cloud Console](https://console.cloud.google.com)
2. יצור Project חדש: "KapiTours"
3. הפעל APIs:
   - **Google Sheets API**
   - **Google Drive API**

4. יצור API Key:
   - Credentials → Create Credentials → API Key
   - העתק את המפתח

5. יצור Service Account:
   - Credentials → Create Service Account
   - Download JSON key
   - משתף את הגיליון עם email של Service Account

### ג. Environment Setup

```bash
cd tours/jerusalem
cp .env.example .env
```

edit `.env`:
```env
VITE_GOOGLE_SHEETS_ID=YOUR_SPREADSHEET_ID  # מה-URL: /d/[ID]/edit
VITE_GOOGLE_SHEETS_API_KEY=YOUR_API_KEY
VITE_GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercontent
```

### ד. Google Apps Script (Webhook)

1. זוח ל-[Google Apps Script](https://script.google.com)
2. יצור Project חדש
3. הדבק את הקוד:

```javascript
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSheet();
  
  sheet.appendRow([
    data.name,
    data.phone,
    data.email,
    data.adults,
    data.children,
    data.language,
    data.paymentMethod,
    data.paymentStatus,
    data.registeredAt
  ]);
  
  return ContentService.createTextOutput(JSON.stringify({success: true}))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. Deploy as Web App:
   - Deploy → New deployment
   - Type: Web app
   - Execute as: Your account
   - Execute by: Anyone
   - Copy the deployment URL

5. העתק את ה-URL ל-`.env`:
```env
VITE_GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercontent
```

### ה. בדוק

```bash
npm run dev
# מלא טופס
# בדוק ב-Google Sheets אם הנתונים הוכנסו
```

---

## 2️⃣ Bit API Integration

### א. יצור Bit Account

1. זוח ל-[Bit.co.il](https://bit.co.il)
2. התנתק עם עסק
3. הגדרות → API
4. ייצור API Key ומזהה סוחר

### ב. Environment Setup

```env
VITE_BIT_API_KEY=YOUR_BIT_API_KEY
VITE_BIT_MERCHANT_ID=YOUR_MERCHANT_ID
VITE_ADMIN_WHATSAPP_PHONE=972544968884
```

### ג. Webhook Setup (Optional)

אם רוצה קבל התראות כשמקבלים תשלום:

1. ב-Bit dashboard → Webhooks
2. הוסף URL: `https://your-domain.com/api/webhook/bit`
3. בחר Events: `payment.completed`

### ד. שרת Webhook (Node.js / Vercel)

יצור `api/webhook/bit.ts`:

```typescript
import { verifyBitWebhook } from '@/services/bitPayment'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const signature = req.headers['x-signature']
  const payload = JSON.stringify(req.body)

  const isValid = await verifyBitWebhook(signature, payload)
  if (!isValid) return res.status(401).json({ error: 'Invalid signature' })

  // Update participant payment status
  const { orderId, status, amount } = req.body
  
  if (status === 'completed') {
    // Update in database or Google Sheets
    console.log(`✅ Payment received: ${orderId} - ₪${amount}`)
    
    // Send WhatsApp confirmation
    // await sendPaymentConfirmation(...)
  }

  res.json({ ok: true })
}
```

### ה. בדוק

```bash
# יצור קישור תשלום
npm run dev
# טופס מלא
# בדוק ב-console לקישור Bit
```

---

## 3️⃣ WhatsApp Bot Integration

### א. יצור WhatsApp Business Account

1. זוח ל-[Meta Business Manager](https://business.facebook.com)
2. Apps → Create App
3. בחר: Business
4. הוסף: WhatsApp

### ב. Connect Phone Number

1. Settings → Phone Numbers
2. בחר: 054-4968884
3. סט Webhook URL: `https://your-domain.com/api/webhook/whatsapp`

### ג. Environment Setup

```env
VITE_WHATSAPP_API_URL=https://graph.instagram.com/v18.0
VITE_WHATSAPP_PHONE=972544968884
VITE_WHATSAPP_TOKEN=YOUR_BEARER_TOKEN
VITE_ADMIN_WHATSAPP_PHONE=0544968884
```

### ד. Webhook Handler

יצור `api/webhook/whatsapp.ts`:

```typescript
export default async function handler(req, res) {
  if (req.method === 'GET') {
    // Verify webhook
    const token = process.env.WHATSAPP_VERIFY_TOKEN
    const verify = req.query['hub.verify_token']
    const challenge = req.query['hub.challenge']

    if (verify === token) {
      return res.status(200).send(challenge)
    }
    return res.status(403).json({ error: 'Invalid verify token' })
  }

  if (req.method === 'POST') {
    // Handle incoming messages
    const { entry } = req.body
    
    entry.forEach(e => {
      e.changes.forEach(change => {
        const message = change.value.messages?.[0]
        if (message) {
          console.log(`📱 Message from ${message.from}: ${message.text.body}`)
          // Handle incoming message
        }
      })
    })

    res.status(200).json({ received: true })
  }
}
```

### ה. שימוש ב-API

```typescript
// שלח הודעה
async function sendWhatsAppMessage(phone: string, text: string) {
  const token = process.env.VITE_WHATSAPP_TOKEN
  const phoneId = process.env.VITE_WHATSAPP_PHONE_ID

  const response = await fetch(
    `${process.env.VITE_WHATSAPP_API_URL}/${phoneId}/messages`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone.replace(/[^0-9]/g, ''),
        type: 'text',
        text: { body: text }
      })
    }
  )

  return response.json()
}
```

### ו. בדוק

```bash
npm run dev
# טופס מלא
# בדוק ב-WhatsApp - אתה צריך להקבל הודעה
```

---

## 4️⃣ Admin Panel

### א. פתח Admin Panel

**Keyboard Shortcut:** `Ctrl+Shift+A`

או הוסף כפתור באתר:

```tsx
<button onClick={() => setShowAdminPanel(true)}>Admin Panel</button>
```

### ב. התחברות

1. לחץ: `Ctrl+Shift+A`
2. הכנס סיסמה: (default: `admin123`)
3. בדוק `.env`:

```env
VITE_ADMIN_PASSWORD=YOUR_SECURE_PASSWORD
```

### ג. תכונות Admin Panel

- 👥 **רישומים** - טבלה של כל המשתתפים
- 📊 **סטטיסטיקות** - משתתפים, הכנסות, סטטוסים
- 🔍 **סינון** - לפי סטטוס תשלום
- 📥 **יצוא** - Excel עם כל הנתונים
- 🖨️ **הדפסה** - דוח מסודר
- 🌐 **שתי שפות** - עברית + רוסית

### ד. API - שנה סטטוס תשלום

יצור `api/admin/update-status.ts`:

```typescript
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405)

  const { participantId, newStatus } = req.body

  // Update in database
  // await updateParticipantStatus(participantId, newStatus)

  // Send WhatsApp confirmation
  // await sendPaymentConfirmation(...)

  res.json({ ok: true })
}
```

---

## 🚀 Deployment Checklist

- [ ] Google Sheets API key ב-.env
- [ ] Google Apps Script webhook URL
- [ ] Bit API credentials
- [ ] WhatsApp Business Account setup
- [ ] WhatsApp token ו-phone ID
- [ ] Admin password בטוח
- [ ] כל environment variables מוגדרים
- [ ] Webhook URLs מוגדרים ב-Bit ו-WhatsApp
- [ ] בדוק כל integration בלוקלי
- [ ] Deploy ל-Vercel

---

## 📱 Testing URLs

```bash
# Local
http://localhost:5173

# Vercel
https://jerusalem-tour.kapitours.co.il

# Admin Panel
Ctrl+Shift+A
```

---

## 🛠️ Troubleshooting

### Google Sheets לא שומר נתונים
- [ ] בדוק API Key תקין
- [ ] בדוק Spreadsheet ID נכון
- [ ] בדוק Webhook URL פעיל
- [ ] בדוק Service Account משותף לגיליון

### WhatsApp לא שולח
- [ ] בדוק Bearer Token תקין
- [ ] בדוק Phone Number ID
- [ ] בדוק מספר טלפון בפורמט בינלאומי (+972...)
- [ ] בדוק Webhook URL רשום ב-Meta

### Bit API לא עובד
- [ ] בדוק API Key תקין
- [ ] בדוק Merchant ID נכון
- [ ] בדוק טלפון בפורמט תקין
- [ ] בדוק סכום חיובי

### Admin Panel סיסמה
- [ ] סיסמה default: `admin123`
- [ ] אם לא מקובל, בדוק `.env`
- [ ] בדוק `VITE_ADMIN_PASSWORD` בהגדרות Vercel

---

## 📞 Support

אם יש בעיות:
1. בדוק את Browser Console (`F12`)
2. בדוק ב-Vercel Logs
3. וודא כל environment variables מוגדרים
4. בדוק firewall / CORS issues

---

**עדכון אחרון:** דצמבר 2024

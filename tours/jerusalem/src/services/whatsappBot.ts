interface WhatsAppMessage {
  to: string
  message: string
  type?: 'text' | 'template'
}

/**
 * שלח הודעת WhatsApp לרשום חדש
 * משתמש בWhatsApp Business API
 */
export async function sendWhatsAppNotification(
  phone: string,
  participantName: string,
  amount: number,
  language: 'he' | 'ru'
): Promise<boolean> {
  try {
    const whatsappPhone = import.meta.env.VITE_WHATSAPP_PHONE

    // סטר מחקיקה בלבד - בפועל היית צריך WhatsApp Business API
    if (language === 'he') {
      console.log(`📱 WhatsApp message to ${phone}:`)
      console.log(`
✅ ${participantName}, נרשמת בהצלחה לטיול בירושלים!

📋 פרטים:
- עלות: ₪${amount}
- אופן תשלום: ביט (054-4968884)
- תאריך: 10/12/2024

📞 שאלות? התקשרו ל-${whatsappPhone}
      `)
    } else {
      console.log(`📱 WhatsApp message to ${phone}:`)
      console.log(`
✅ ${participantName}, вы успешно зарегистрировались на экскурсию в Иерусалим!

📋 Детали:
- Стоимость: ₪${amount}
- Способ оплаты: Переводом (054-4968884)
- Дата: 10/12/2024

📞 Вопросы? Позвоните ${whatsappPhone}
      `)
    }

    // בפועל, היית משדר ל-WhatsApp API
    // const response = await fetch('https://graph.instagram.com/v18.0/YOUR_PHONE_ID/messages', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${import.meta.env.VITE_WHATSAPP_TOKEN}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     messaging_product: 'whatsapp',
    //     to: phone.replace(/[^0-9]/g, ''),
    //     type: 'text',
    //     text: {
    //       body: message
    //     }
    //   })
    // })

    return true
  } catch (error) {
    console.error('❌ Error sending WhatsApp notification:', error)
    return false
  }
}

/**
 * שלח הודעה לאדמין כשנרשם אדם חדש
 */
export async function notifyAdminNewRegistration(
  participantName: string,
  phone: string,
  amount: number,
  language: 'he' | 'ru'
): Promise<boolean> {
  try {
    const adminPhone = import.meta.env.VITE_ADMIN_WHATSAPP_PHONE || '972544968884'

    if (language === 'he') {
      console.log(`📢 Admin notification:`)
      console.log(`
🔔 רישום חדש - ${participantName}

👤 פרטים:
- שם: ${participantName}
- טלפון: ${phone}
- עלות: ₪${amount}
- סטטוס: ממתין לתשלום

👉 בדוק ב-Dashboard: https://admin.kapitours.co.il
      `)
    } else {
      console.log(`📢 Admin notification:`)
      console.log(`
🔔 Новая регистрация - ${participantName}

👤 Детали:
- Имя: ${participantName}
- Телефон: ${phone}
- Сумма: ₪${amount}
- Статус: Ожидание платежа

👉 Проверьте Dashboard: https://admin.kapitours.co.il
      `)
    }

    // בפועל, היית שולח אל מקום האדמין
    return true
  } catch (error) {
    console.error('❌ Error notifying admin:', error)
    return false
  }
}

/**
 * שלח תזכורת תשלום
 */
export async function sendPaymentReminder(
  phone: string,
  participantName: string,
  amount: number,
  paymentUrl: string,
  language: 'he' | 'ru'
): Promise<boolean> {
  try {
    if (language === 'he') {
      console.log(`📱 Payment reminder to ${phone}:`)
      console.log(`
⏰ ${participantName}, בואו נשלימ את התשלום!

💰 עלות: ₪${amount}
💳 לחץ כאן: ${paymentUrl}

⏳ אנחנו ממתינים לתשלום שלך...
      `)
    } else {
      console.log(`📱 Payment reminder to ${phone}:`)
      console.log(`
⏰ ${participantName}, давайте завершим платеж!

💰 Сумма: ₪${amount}
💳 Нажмите здесь: ${paymentUrl}

⏳ Мы ждем вашей оплаты...
      `)
    }

    return true
  } catch (error) {
    console.error('❌ Error sending payment reminder:', error)
    return false
  }
}

/**
 * שלח הודעת תשלום מאושר
 */
export async function sendPaymentConfirmation(
  phone: string,
  participantName: string,
  orderId: string,
  language: 'he' | 'ru'
): Promise<boolean> {
  try {
    if (language === 'he') {
      console.log(`📱 Payment confirmed to ${phone}:`)
      console.log(`
✅ ${participantName}, התשלום שלך התקבל!

🎉 המקום שלך שמור לטיול בירושלים
📌 מזהה הזמנה: ${orderId}

👉 צפה במידע נוסף: https://jerusalem-tour.kapitours.co.il
      `)
    } else {
      console.log(`📱 Payment confirmed to ${phone}:`)
      console.log(`
✅ ${participantName}, ваш платеж получен!

🎉 Ваше место зарезервировано на экскурсию в Иерусалим
📌 Номер заказа: ${orderId}

👉 Подробнее: https://jerusalem-tour.kapitours.co.il
      `)
    }

    return true
  } catch (error) {
    console.error('❌ Error sending payment confirmation:', error)
    return false
  }
}

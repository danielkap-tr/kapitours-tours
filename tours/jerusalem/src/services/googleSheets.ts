interface Participant {
  name: string
  phone: string
  email: string
  adults: number
  children: { age: number }[]
  language: 'he' | 'ru'
  paymentStatus: 'pending' | 'paid'
  paymentMethod: 'bit' | 'cash'
  registeredAt: string
}

/**
 * שמור משתתף ל-Google Sheets
 * דורש Google Sheets API ו-Web Apps Script
 */
export async function saveToGoogleSheets(participant: Participant) {
  try {
    const webhookUrl = import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL

    if (!webhookUrl) {
      console.warn('⚠️ Google Sheets webhook URL not configured')
      return false
    }

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: participant.name,
        phone: participant.phone,
        email: participant.email,
        adults: participant.adults,
        children: participant.children.map(c => `${c.age}y`).join(', ') || 'אין',
        language: participant.language === 'he' ? 'עברית' : 'רוסית',
        paymentMethod: participant.paymentMethod === 'bit' ? 'ביט' : 'מזומן',
        paymentStatus: participant.paymentStatus === 'paid' ? '✓ שולם' : 'ממתין',
        registeredAt: participant.registeredAt,
        timestamp: new Date().toISOString(),
      })
    })

    if (response.ok) {
      console.log('✅ Participant saved to Google Sheets')
      return true
    } else {
      console.error('❌ Failed to save to Google Sheets:', response.status)
      return false
    }
  } catch (error) {
    console.error('❌ Error saving to Google Sheets:', error)
    return false
  }
}

/**
 * קבל את הרשומים מ-Google Sheets
 */
export async function getParticipantsFromSheets(): Promise<Participant[]> {
  try {
    const sheetId = import.meta.env.VITE_GOOGLE_SHEETS_ID
    const apiKey = import.meta.env.VITE_GOOGLE_SHEETS_API_KEY

    if (!sheetId || !apiKey) {
      console.warn('⚠️ Google Sheets credentials not configured')
      return []
    }

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/A1:Z1000?key=${apiKey}`
    const response = await fetch(url)
    const data = await response.json()

    if (!data.values) return []

    // Parse rows into objects
    const headers = data.values[0]
    const participants = data.values.slice(1).map((row: string[]) => {
      const obj: Record<string, any> = {}
      headers.forEach((header: string, idx: number) => {
        obj[header] = row[idx]
      })
      return obj as Participant
    })

    return participants
  } catch (error) {
    console.error('❌ Error fetching from Google Sheets:', error)
    return []
  }
}

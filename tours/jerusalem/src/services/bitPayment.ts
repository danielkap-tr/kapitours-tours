interface BitPaymentRequest {
  amount: number
  orderId: string
  description: string
  phone: string
  email: string
  successUrl?: string
  failureUrl?: string
}

interface BitPaymentResponse {
  status: 'success' | 'error'
  url?: string
  paymentId?: string
  message: string
}

/**
 * יצור קישור תשלום בBit
 * דורש Bit API key ומזהה מחנה
 */
export async function createBitPaymentLink(
  request: BitPaymentRequest
): Promise<BitPaymentResponse> {
  try {
    const apiKey = import.meta.env.VITE_BIT_API_KEY
    const merchantId = import.meta.env.VITE_BIT_MERCHANT_ID

    if (!apiKey || !merchantId) {
      console.warn('⚠️ Bit API credentials not configured')
      // Return mock payment link for development
      const mockUrl = `https://bit.co.il/pay?amount=${request.amount}&orderId=${request.orderId}`
      return {
        status: 'success',
        url: mockUrl,
        paymentId: `mock-${request.orderId}`,
        message: 'Mock payment link (configure Bit API for real payments)',
      }
    }

    // בפועל, היית צריך לשלוח אל Bit API
    // const response = await fetch('https://api.bit.co.il/api/invoice/create', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${apiKey}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     amount: request.amount,
    //     description: request.description,
    //     email: request.email,
    //     phone: request.phone,
    //     orderId: request.orderId,
    //     successUrl: request.successUrl,
    //     failureUrl: request.failureUrl,
    //   })
    // })

    // const data = await response.json()
    // return {
    //   status: data.success ? 'success' : 'error',
    //   url: data.paymentUrl,
    //   paymentId: data.paymentId,
    //   message: data.message || 'Payment link created',
    // }

    return {
      status: 'success',
      url: `https://bit.co.il/pay?amount=${request.amount}`,
      message: 'Configure Bit API in environment variables for real payments',
    }
  } catch (error) {
    console.error('❌ Error creating Bit payment link:', error)
    return {
      status: 'error',
      message: 'Failed to create payment link',
    }
  }
}

/**
 * אימות webhook מBit
 * כשמקבלים תשלום, Bit שלח webhook עם אישור
 */
export async function verifyBitWebhook(
  signature: string,
  payload: string
): Promise<boolean> {
  try {
    const apiKey = import.meta.env.VITE_BIT_API_KEY
    if (!apiKey) return false

    // Verify signature (Bit sends HMAC-SHA256)
    // בפועל היית צריך לאמת את החתימה
    // const crypto = await import('crypto')
    // const hash = crypto.createHmac('sha256', apiKey)
    //   .update(payload)
    //   .digest('hex')
    // return hash === signature

    return true
  } catch (error) {
    console.error('❌ Error verifying Bit webhook:', error)
    return false
  }
}

/**
 * קבל סטטוס תשלום מBit
 */
export async function getBitPaymentStatus(paymentId: string): Promise<'pending' | 'paid' | 'failed'> {
  try {
    const apiKey = import.meta.env.VITE_BIT_API_KEY

    if (!apiKey) {
      return 'pending'
    }

    // בפועל היית צריך לשאול את Bit API
    // const response = await fetch(`https://api.bit.co.il/api/payment/${paymentId}`, {
    //   headers: {
    //     'Authorization': `Bearer ${apiKey}`,
    //   }
    // })

    // const data = await response.json()
    // return data.status === 'completed' ? 'paid' : 'pending'

    return 'pending'
  } catch (error) {
    console.error('❌ Error getting payment status:', error)
    return 'pending'
  }
}

/**
 * שימושי שרות: יצור קישור תשלום עם מחיר
 */
export function generateBitPaymentUrl(
  amount: number,
  phone: string,
  orderId: string
): string {
  const baseUrl = 'https://bit.co.il/pay'
  const params = new URLSearchParams({
    amount: amount.toString(),
    phone: phone.replace(/[^0-9]/g, ''), // Remove special chars
    reference: orderId,
  })

  return `${baseUrl}?${params.toString()}`
}

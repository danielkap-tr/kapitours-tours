import { useState } from 'react'
import './App.css'
import logo from './assets/kapitours-logo.png'
import { saveToGoogleSheets } from './services/googleSheets'
import { generateBitPaymentUrl } from './services/bitPayment'
import { sendWhatsAppNotification as sendWhatsApp, notifyAdminNewRegistration as notifyAdmin } from './services/whatsappBot'
import { AdminPanel } from './components/AdminPanel'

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

const MAX_PARTICIPANTS = 20

function App() {
  // שמירת בחירת השפה בלוקל סטורייג'
  const [siteLanguage, setSiteLanguage] = useState<'he' | 'ru'>(() => {
    const saved = localStorage.getItem('kapitours-language')
    return (saved as 'he' | 'ru') || 'he'
  })

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    adults: 1,
    children: [] as { age: number }[],
    language: siteLanguage,
    paymentMethod: 'bit' as 'bit' | 'cash',
  })
  const [submitted, setSubmitted] = useState(false)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [showAdminPanel, setShowAdminPanel] = useState(false)
  const availableSpots = MAX_PARTICIPANTS - participants.length
  const isFull = availableSpots <= 0

  // Keyboard shortcut: Ctrl+Shift+A ל-Admin Panel
  useState(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.code === 'KeyA') {
        setShowAdminPanel(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // עדכון השפה בכל הטופס כשהמשתמש משנה את בחירת הסקר
  const handleLanguageChange = (lang: 'he' | 'ru') => {
    setSiteLanguage(lang)
    localStorage.setItem('kapitours-language', lang)
    setFormData({ ...formData, language: lang })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === 'adults') {
      setFormData({ ...formData, adults: parseInt(value) })
    } else if (name === 'paymentMethod') {
      setFormData({ ...formData, paymentMethod: value as 'bit' | 'cash' })
    } else {
      setFormData({ ...formData, [name]: value })
    }
  }

  const addChild = () => {
    setFormData({
      ...formData,
      children: [...formData.children, { age: 1 }]
    })
  }

  const removeChild = (index: number) => {
    setFormData({
      ...formData,
      children: formData.children.filter((_, i) => i !== index)
    })
  }

  const updateChildAge = (index: number, age: number) => {
    const newChildren = [...formData.children]
    newChildren[index].age = age
    setFormData({ ...formData, children: newChildren })
  }

  const calculatePrice = () => {
    const adultPrice = formData.adults * 30
    const childPrice = formData.children.reduce((sum, child) => {
      return sum + (child.age <= 13 ? 20 : 30)
    }, 0)
    return { adultPrice, childPrice, total: adultPrice + childPrice }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { adultPrice, childPrice, total } = calculatePrice()

    const newParticipant: Participant = {
      ...formData,
      paymentStatus: 'pending',
      registeredAt: new Date().toLocaleString('he-IL')
    }

    setParticipants([...participants, newParticipant])

    // 1. שמור ל-Google Sheets
    await saveToGoogleSheets(newParticipant)

    // 2. שלח הודעה ל-WhatsApp למשתתף
    await sendWhatsApp(newParticipant.phone, newParticipant.name, total, newParticipant.language)

    // 3. הודע לאדמין
    await notifyAdmin(newParticipant.name, newParticipant.phone, total, newParticipant.language)

    // 4. צור קישור תשלום Bit
    if (newParticipant.paymentMethod === 'bit') {
      const orderId = `ORD-${Date.now()}`
      const bitUrl = generateBitPaymentUrl(total, newParticipant.phone, orderId)
      console.log('💳 Bit Payment URL:', bitUrl)
    }

    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
    setFormData({ name: '', phone: '', email: '', adults: 1, children: [], language: 'he', paymentMethod: 'bit' })
  }

  const exportToCSV = () => {
    const headers = ['שם', 'טלפון', 'אימייל', 'מבוגרים', 'ילדים', 'עלות כוללת', 'סטטוס', 'אופן תשלום', 'תאריך רישום']
    const rows = participants.map(p => {
      const { total } = calculatePrice()
      return [
        p.name,
        p.phone,
        p.email,
        p.adults,
        p.children.map(c => `${c.age}y`).join(', ') || 'אין',
        total,
        p.paymentStatus === 'paid' ? '✓ שולם' : 'ממתין',
        p.paymentMethod === 'bit' ? 'ביט' : 'מזומן',
        p.registeredAt
      ]
    })

    let csv = headers.join(',') + '\n'
    rows.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(',') + '\n'
    })

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `registrations_${new Date().getTime()}.csv`)
    link.click()
  }

  const printReport = () => {
    const printWindow = window.open('', '', 'height=600,width=800')
    if (!printWindow) return

    let content = '<h1>דוח רישום טיול בירושלים</h1>'
    content += `<p>תאריך: ${new Date().toLocaleString('he-IL')}</p>`
    content += '<table border="1" cellpadding="10" style="border-collapse: collapse; width: 100%;">'
    content += '<thead><tr><th>שם</th><th>טלפון</th><th>אימייל</th><th>מבוגרים</th><th>ילדים</th><th>עלות</th><th>סטטוס</th><th>אופן תשלום</th></tr></thead>'
    content += '<tbody>'

    let totalRevenue = 0
    participants.forEach(p => {
      const { total } = calculatePrice()
      totalRevenue += total
      content += `<tr>
        <td>${p.name}</td>
        <td>${p.phone}</td>
        <td>${p.email}</td>
        <td>${p.adults}</td>
        <td>${p.children.map(c => `${c.age}שנים`).join(', ') || 'אין'}</td>
        <td>₪${total}</td>
        <td>${p.paymentStatus === 'paid' ? '✓ שולם' : 'ממתין'}</td>
        <td>${p.paymentMethod === 'bit' ? 'ביט' : 'מזומן'}</td>
      </tr>`
    })

    content += '</tbody></table>'
    content += `<h3>סיכום: ${participants.length} משתתפים | הכנסות: ₪${totalRevenue}</h3>`

    printWindow.document.write(content)
    printWindow.document.close()
    setTimeout(() => printWindow.print(), 250)
  }

  const isHebrew = siteLanguage === 'he'

  return (
    <div className="app" dir={isHebrew ? 'rtl' : 'ltr'}>
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <img src={logo} alt="KAPITOURS" className="logo-image" />
          </div>

          <div className="header-controls">
            {/* Language Toggle */}
            <div className="language-toggle-header">
              <button
                type="button"
                className={`lang-btn-header ${siteLanguage === 'he' ? 'active' : ''}`}
                onClick={() => handleLanguageChange('he')}
              >
                עברית
              </button>
              <button
                type="button"
                className={`lang-btn-header ${siteLanguage === 'ru' ? 'active' : ''}`}
                onClick={() => handleLanguageChange('ru')}
              >
                Русский
              </button>
            </div>

            <nav className="nav">
              <a href="https://www.kapitours.co.il/" target="_blank" rel="noopener noreferrer">
                {isHebrew ? 'חזור לאתר הרשמי' : 'На основной сайт'}
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h2 className="hero-title">
            {isHebrew ? 'טיול לירושלים' : 'Тур в Иерусалим'}
          </h2>
          <p className="hero-subtitle">
            {isHebrew
              ? 'חנוכה בעיר הקודש'
              : 'Ханука в Святом городе'}
          </p>
        </div>
      </section>

      {/* Announcement */}
      <section className="announcement">
        <div className="container">
          {isHebrew ? (
            <div className="announcement-content">
              <h3>🎉 טיול לירושלים - הרפובליקה</h3>
              <p>
                <strong>תאריך:</strong> 10 בדצמבר 2024
              </p>
              <p>
                <strong>שעות:</strong> 12:30 עד 20:00
              </p>
              <p>
                אנחנו שמחים להזמין אתכם לטיול מיוחד בעיר הקודש. טיול זה כולל סיור בעיר העתיקה, בקור בנקודות היסטוריות חשובות, וחוויה בלתי נשכחת עם המשפחה.
              </p>
              <p className="highlight">
                ✨ זהו טיול משפחתי מחוברב המתאים לכל הגילאים!
              </p>
              <div style={{ marginTop: '15px', padding: '12px', background: isFull ? '#ffe0e0' : '#e3f2fd', borderRadius: '8px', textAlign: 'center', border: `2px solid ${isFull ? '#d32f2f' : '#1976d2'}` }}>
                <strong style={{ color: isFull ? '#d32f2f' : '#1976d2', fontSize: '16px' }}>
                  {isFull
                    ? '❌ אין מקומות פנויים כרגע'
                    : `✅ ${availableSpots} מקומות פנויים מתוך ${MAX_PARTICIPANTS}`}
                </strong>
              </div>
            </div>
          ) : (
            <div className="announcement-content">
              <h3>🎉 Тур в Иерусалим - Республика</h3>
              <p>
                <strong>Дата:</strong> 10 декабря 2024
              </p>
              <p>
                <strong>Время:</strong> 12:30 - 20:00
              </p>
              <p>
                Мы рады пригласить вас на особенный тур в Святой город. Этот тур включает прогулку по Старому городу, посещение важных исторических мест и незабываемые впечатления с семьей.
              </p>
              <p className="highlight">
                ✨ Это семейный тур, подходящий для всех возрастов!
              </p>
              <div style={{ marginTop: '15px', padding: '12px', background: isFull ? '#ffe0e0' : '#e3f2fd', borderRadius: '8px', textAlign: 'center', border: `2px solid ${isFull ? '#d32f2f' : '#1976d2'}` }}>
                <strong style={{ color: isFull ? '#d32f2f' : '#1976d2', fontSize: '16px' }}>
                  {isFull
                    ? '❌ Мест больше нет'
                    : `✅ ${availableSpots} мест свободно из ${MAX_PARTICIPANTS}`}
                </strong>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Program Section */}
      <section className="program">
        <div className="container">
          <h3>{isHebrew ? 'תוכנית הטיול' : 'Программа тура'}</h3>
          <ul className="program-list">
            {isHebrew ? (
              <>
                <li>🏛️ גבעת אתחומשת: מוזיאון והיסטוריה של קרבות על ירושלים</li>
                <li>🕯️ העיר העתיקה עם חנוכיות</li>
                <li>🕯️ התפילה בכותל</li>
              </>
            ) : (
              <>
                <li>🏛️ Гиват Атахмошет: музей и история боёв за Иерусалим</li>
                <li>🕯️ Старый город с ханукиет</li>
                <li>🕯️ Молитва на Котеле</li>
              </>
            )}
          </ul>
        </div>
      </section>

      {/* Registration Form */}
      <section className="registration">
        <div className="container">
          <h3>{isHebrew ? 'הצטרף לטיול' : 'Присоединиться к туру'}</h3>

          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="name">
                {isHebrew ? 'שם מלא' : 'ФИО'}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder={isHebrew ? 'הכנס שם' : 'Введите имя'}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">
                {isHebrew ? 'טלפון' : 'Телефон'}
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder={isHebrew ? '05X-XXXXXXX' : '+7-9XX-XXX-XX-XX'}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">
                {isHebrew ? 'דוא"ל' : 'Email'}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder={isHebrew ? 'your@email.com' : 'your@email.com'}
              />
            </div>

            <div className="form-group">
              <label htmlFor="adults">
                {isHebrew ? 'מספר מבוגרים' : 'Количество взрослых'}
              </label>
              <input
                type="number"
                id="adults"
                name="adults"
                value={formData.adults}
                onChange={handleChange}
                min="1"
                max="20"
              />
            </div>

            <div className="children-section">
              <label>{isHebrew ? 'ילדים' : 'Дети'}</label>
              {formData.children.map((child, idx) => (
                <div key={idx} className="child-input">
                  <label>
                    {isHebrew ? `ילד ${idx + 1} - גיל:` : `Ребенок ${idx + 1} - Возраст:`}
                  </label>
                  <input
                    type="number"
                    value={child.age}
                    onChange={(e) => updateChildAge(idx, parseInt(e.target.value))}
                    min="1"
                    max="18"
                  />
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => removeChild(idx)}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="add-child-btn"
                onClick={addChild}
              >
                {isHebrew ? '➕ הוסף ילד' : '➕ Добавить ребенка'}
              </button>
            </div>

            <div className="price-summary">
              <div>
                <span>{isHebrew ? 'מבוגרים:' : 'Взрослые:'}</span>
                <strong>₪{calculatePrice().adultPrice}</strong>
              </div>
              <div>
                <span>{isHebrew ? 'ילדים:' : 'Дети:'}</span>
                <strong>₪{calculatePrice().childPrice}</strong>
              </div>
              <div className="total">
                <span>{isHebrew ? 'סה"כ:' : 'Итого:'}</span>
                <strong>₪{calculatePrice().total}</strong>
              </div>
              <div>
                <label>{isHebrew ? '💳 אופן תשלום:' : '💳 Способ оплаты:'}</label>
                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px' }}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bit"
                      checked={formData.paymentMethod === 'bit'}
                      onChange={handleChange}
                    />
                    {isHebrew ? 'ביט' : 'Переводом'}
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px' }}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={formData.paymentMethod === 'cash'}
                      onChange={handleChange}
                    />
                    {isHebrew ? 'מזומן' : 'Наличным'}
                  </label>
                </div>
              </div>
              {formData.paymentMethod === 'bit' && (
                <p className="payment-note">
                  📱 ביט: <strong>054-4968884</strong>
                </p>
              )}
              {formData.paymentMethod === 'cash' && (
                <p className="payment-note">
                  {isHebrew ? '💵 תשלום במזומן בטיול' : '💵 Оплата наличными на туре'}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={isFull}
              style={{
                opacity: isFull ? 0.5 : 1,
                cursor: isFull ? 'not-allowed' : 'pointer'
              }}
            >
              {isFull
                ? (isHebrew ? '❌ אין מקומות' : '❌ Нет мест')
                : (isHebrew ? 'רשום לטיול' : 'Зарегистрироваться')}
            </button>

            {submitted && (
              <div className="success-message">
                {isHebrew
                  ? '✓ תודה! נשמרו הפרטים שלך - המקום שמור לך!'
                  : '✓ Спасибо! Ваши данные сохранены - место за вами!'}
              </div>
            )}

            {isFull && !submitted && (
              <div style={{
                marginTop: '15px',
                padding: '15px',
                background: '#ffe0e0',
                border: '2px solid #d32f2f',
                borderRadius: '6px',
                textAlign: 'center',
                color: '#d32f2f',
                fontWeight: 'bold'
              }}>
                ❌ {isHebrew ? 'סלח, אין מקומות פנויים' : 'Извините, мест больше нет'}
              </div>
            )}
          </form>

          <div className="form-note" style={{ marginTop: '20px', padding: '10px', background: '#fff9e6', borderRadius: '5px', borderLeft: '4px solid #ffc107' }}>
            <strong>💳 {isHebrew ? 'דרישה חשובה:' : 'Важное условие:'}</strong>
            <p>{isHebrew
              ? 'המקום נשמר רק לאחר ביצוע התשלום. הודעת אישור התשלום תשלח ל-WhatsApp או Email'
              : 'Место зарезервировано только после оплаты. Подтверждение платежа придет на WhatsApp или Email'}</p>
          </div>
        </div>
      </section>

      {/* Admin Panel (מוסתר - כנס עם Ctrl+Shift+A) */}
      {participants.length > 0 && (
        <section className="admin-panel" style={{ marginTop: '40px', borderTop: '2px solid #667eea' }}>
          <div className="container">
            <h3 style={{ color: '#667eea', marginBottom: '20px' }}>
              {isHebrew ? '📊 דוח רישומים' : '📊 Отчет о регистрациях'}
            </h3>

            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={exportToCSV}
                style={{
                  padding: '10px 20px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                📥 {isHebrew ? 'יצוא ל-Excel' : 'Экспорт в Excel'}
              </button>
              <button
                onClick={printReport}
                style={{
                  padding: '10px 20px',
                  background: '#764ba2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                🖨️ {isHebrew ? 'הדפסה' : 'Печать'}
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ background: '#f8f9ff', borderBottom: '2px solid #667eea' }}>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'שם' : 'Имя'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'טלפון' : 'Телефон'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'אימייל' : 'Email'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'מבוגרים' : 'Взрослые'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'ילדים' : 'Дети'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'עלות' : 'Стоимость'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'סטטוס' : 'Статус'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'אופן תשלום' : 'Способ'}</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>{isHebrew ? 'רישום' : 'Дата'}</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((p, idx) => {
                    const { total } = calculatePrice()
                    return (
                      <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '10px' }}>{p.name}</td>
                        <td style={{ padding: '10px' }}>{p.phone}</td>
                        <td style={{ padding: '10px' }}>{p.email}</td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>{p.adults}</td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          {p.children.length > 0
                            ? p.children.map(c => `${c.age}y`).join(', ')
                            : '-'}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>₪{total}</td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '12px',
                            background: p.paymentStatus === 'paid' ? '#d4edda' : '#fff3cd',
                            color: p.paymentStatus === 'paid' ? '#155724' : '#856404',
                            fontSize: '12px'
                          }}>
                            {p.paymentStatus === 'paid' ? '✓ Paid' : '⏳ Pending'}
                          </span>
                        </td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          {p.paymentMethod === 'bit' ? '📱 ביט' : '💵 מזומן'}
                        </td>
                        <td style={{ padding: '10px', fontSize: '11px' }}>{p.registeredAt}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9ff', borderRadius: '8px' }}>
              <strong>{isHebrew ? 'סיכום:' : 'Итого:'}</strong>
              <div style={{ marginTop: '10px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div>
                  <span>{isHebrew ? 'משתתפים:' : 'Участников:'}</span>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea' }}>{participants.length}</div>
                </div>
                <div>
                  <span>{isHebrew ? 'מקומות נשארו:' : 'Мест осталось:'}</span>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: availableSpots <= 0 ? '#d32f2f' : '#4caf50' }}>
                    {Math.max(0, availableSpots)}/{MAX_PARTICIPANTS}
                  </div>
                </div>
                <div>
                  <span>{isHebrew ? 'הכנסות כוללות:' : 'Общая выручка:'}</span>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#764ba2' }}>
                    ₪{participants.reduce((sum) => sum + calculatePrice().total, 0)}
                  </div>
                </div>
                <div>
                  <span>{isHebrew ? 'שולמו:' : 'Оплачено:'}</span>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>
                    {participants.filter(p => p.paymentStatus === 'paid').length}
                  </div>
                </div>
                <div>
                  <span>{isHebrew ? 'ממתינים לתשלום:' : 'В ожидании платежа:'}</span>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffc107' }}>
                    {participants.filter(p => p.paymentStatus === 'pending').length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Admin Panel - Open with Ctrl+Shift+A */}
      <AdminPanel
        participants={participants}
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
        onExportCSV={exportToCSV}
        onPrint={printReport}
      />

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>
            {isHebrew ? '© 2024 KapiTours - כל הזכויות שמורות' : '© 2024 KapiTours - Все права защищены'}
          </p>
          <p>
            <a href="https://www.kapitours.co.il/" target="_blank" rel="noopener noreferrer">
              {isHebrew ? 'לאתר הרשמי' : 'На основной сайт'}
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App

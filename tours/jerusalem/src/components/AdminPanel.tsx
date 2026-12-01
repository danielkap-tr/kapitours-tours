import { useState } from 'react'

interface AdminPanelProps {
  participants: any[]
  isOpen: boolean
  onClose: () => void
  onExportCSV?: () => void
  onPrint?: () => void
}

export function AdminPanel({
  participants,
  isOpen,
  onClose,
  onExportCSV,
  onPrint,
}: AdminPanelProps) {
  const [adminPassword, setAdminPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState<'he' | 'ru'>('he')
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending'>('all')

  const isHebrew = selectedLanguage === 'he'

  // בדוק סיסמה
  const handleLogin = () => {
    const correctPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'
    if (adminPassword === correctPassword) {
      setIsAuthenticated(true)
      setAdminPassword('')
    } else {
      alert(isHebrew ? '❌ סיסמה שגויה' : '❌ Неверный пароль')
    }
  }

  // סנן משתתפים לפי סטטוס
  const filteredParticipants = participants.filter(p => {
    if (filterStatus === 'all') return true
    return p.paymentStatus === filterStatus
  })

  // חישוב סיכום
  const totalRevenue = filteredParticipants.reduce((sum: number, p: any) => {
    const adultPrice = p.adults * 30
    const childPrice = p.children.reduce((s: number, c: any) => s + (c.age <= 13 ? 20 : 30), 0)
    return sum + adultPrice + childPrice
  }, 0)

  if (!isOpen) return null

  if (!isAuthenticated) {
    return (
      <div className="admin-modal-overlay" onClick={onClose}>
        <div className="admin-modal" onClick={e => e.stopPropagation()}>
          <div className="admin-header">
            <h2>{isHebrew ? '🔐 Admin Panel - כניסה' : '🔐 Admin Panel - Вход'}</h2>
            <button className="admin-close-btn" onClick={onClose}>✕</button>
          </div>

          <div className="admin-login">
            <input
              type="password"
              placeholder={isHebrew ? 'הכנס סיסמה' : 'Введите пароль'}
              value={adminPassword}
              onChange={e => setAdminPassword(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleLogin()}
            />
            <button onClick={handleLogin} className="admin-login-btn">
              {isHebrew ? 'כניסה' : 'Вход'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose} dir={isHebrew ? 'rtl' : 'ltr'}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="admin-header">
          <h2>📊 {isHebrew ? 'דוח ניהול מלא' : 'Полный отчет администратора'}</h2>
          <div className="admin-header-buttons">
            <select
              value={selectedLanguage}
              onChange={e => setSelectedLanguage(e.target.value as 'he' | 'ru')}
              className="admin-lang-select"
            >
              <option value="he">עברית</option>
              <option value="ru">Русский</option>
            </select>
            <button className="admin-close-btn" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Filters & Actions */}
        <div className="admin-toolbar">
          <div className="admin-filters">
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as any)}
              className="admin-filter-select"
            >
              <option value="all">{isHebrew ? 'כל הרישומים' : 'Все'}</option>
              <option value="paid">{isHebrew ? 'שולמו' : 'Оплачено'}</option>
              <option value="pending">{isHebrew ? 'ממתינים' : 'В ожидании'}</option>
            </select>
          </div>

          <div className="admin-actions">
            <button onClick={onExportCSV} className="admin-btn admin-btn-export">
              📥 {isHebrew ? 'יצוא Excel' : 'Экспорт в Excel'}
            </button>
            <button onClick={onPrint} className="admin-btn admin-btn-print">
              🖨️ {isHebrew ? 'הדפסה' : 'Печать'}
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-label">{isHebrew ? 'משתתפים' : 'Участников'}</div>
            <div className="stat-value">{filteredParticipants.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{isHebrew ? 'הכנסות' : 'Выручка'}</div>
            <div className="stat-value">₪{totalRevenue}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{isHebrew ? 'שולמו' : 'Оплачено'}</div>
            <div className="stat-value" style={{ color: '#28a745' }}>
              {filteredParticipants.filter(p => p.paymentStatus === 'paid').length}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{isHebrew ? 'ממתינים' : 'Ожидание'}</div>
            <div className="stat-value" style={{ color: '#ffc107' }}>
              {filteredParticipants.filter(p => p.paymentStatus === 'pending').length}
            </div>
          </div>
        </div>

        {/* Participants Table */}
        <div className="admin-table-wrapper">
          {filteredParticipants.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{isHebrew ? 'שם' : 'Имя'}</th>
                  <th>{isHebrew ? 'טלפון' : 'Телефон'}</th>
                  <th>{isHebrew ? 'אימייל' : 'Email'}</th>
                  <th>{isHebrew ? 'מבוגרים' : 'Взрослые'}</th>
                  <th>{isHebrew ? 'ילדים' : 'Дети'}</th>
                  <th>{isHebrew ? 'עלות' : 'Стоимость'}</th>
                  <th>{isHebrew ? 'סטטוס' : 'Статус'}</th>
                  <th>{isHebrew ? 'תשלום' : 'Платеж'}</th>
                  <th>{isHebrew ? 'רישום' : 'Дата'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.map((p, idx) => {
                  const adultPrice = p.adults * 30
                  const childPrice = p.children.reduce((s: number, c: any) => s + (c.age <= 13 ? 20 : 30), 0)
                  const total = adultPrice + childPrice

                  return (
                    <tr key={idx}>
                      <td>{p.name}</td>
                      <td>{p.phone}</td>
                      <td>{p.email}</td>
                      <td style={{ textAlign: 'center' }}>{p.adults}</td>
                      <td style={{ textAlign: 'center' }}>
                        {p.children.length > 0 ? p.children.map(c => `${c.age}y`).join(', ') : '-'}
                      </td>
                      <td style={{ textAlign: 'center' }}>₪{total}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`status-badge status-${p.paymentStatus}`}>
                          {p.paymentStatus === 'paid' ? '✓ שולם' : '⏳ ממתין'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {p.paymentMethod === 'bit' ? '📱 ביט' : '💵 מזומן'}
                      </td>
                      <td style={{ fontSize: '11px' }}>{p.registeredAt}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty">
              {isHebrew ? 'אין רישומים' : 'Нет записей'}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .admin-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
        }

        .admin-modal {
          background: white;
          border-radius: 10px;
          max-width: 95vw;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 2px solid #667eea;
          background: #f8f9ff;
        }

        .admin-header h2 {
          margin: 0;
          color: #667eea;
        }

        .admin-header-buttons {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .admin-lang-select {
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 5px;
          cursor: pointer;
        }

        .admin-close-btn {
          background: #ff6b6b;
          color: white;
          border: none;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          cursor: pointer;
          font-size: 18px;
        }

        .admin-login {
          padding: 30px;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .admin-login input {
          padding: 12px;
          border: 2px solid #667eea;
          border-radius: 5px;
          font-size: 16px;
        }

        .admin-login-btn {
          padding: 12px;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          font-weight: 600;
        }

        .admin-toolbar {
          padding: 15px 20px;
          display: flex;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          border-bottom: 1px solid #eee;
        }

        .admin-filters {
          display: flex;
          gap: 10px;
        }

        .admin-filter-select {
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 5px;
          cursor: pointer;
        }

        .admin-actions {
          display: flex;
          gap: 10px;
        }

        .admin-btn {
          padding: 8px 15px;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
        }

        .admin-btn-export {
          background: #667eea;
          color: white;
        }

        .admin-btn-print {
          background: #764ba2;
          color: white;
        }

        .admin-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 15px;
          padding: 20px;
          background: #f8f9ff;
        }

        .stat-card {
          background: white;
          padding: 15px;
          border-radius: 8px;
          border-left: 4px solid #667eea;
        }

        .stat-label {
          font-size: 12px;
          color: #666;
          margin-bottom: 5px;
        }

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #667eea;
        }

        .admin-table-wrapper {
          padding: 20px;
          overflow-x: auto;
          max-height: 400px;
          overflow-y: auto;
        }

        .admin-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .admin-table th {
          background: #f8f9ff;
          padding: 10px;
          text-align: right;
          border-bottom: 2px solid #667eea;
          font-weight: 600;
        }

        .admin-table td {
          padding: 10px;
          border-bottom: 1px solid #eee;
        }

        .status-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
        }

        .status-paid {
          background: #d4edda;
          color: #155724;
        }

        .status-pending {
          background: #fff3cd;
          color: #856404;
        }

        .admin-empty {
          padding: 40px;
          text-align: center;
          color: #666;
        }

        @media (max-width: 768px) {
          .admin-modal {
            max-width: 95vw;
            max-height: 95vh;
          }

          .admin-toolbar {
            flex-direction: column;
          }

          .admin-table {
            font-size: 11px;
          }

          .admin-table th,
          .admin-table td {
            padding: 8px 5px;
          }
        }
      `}</style>
    </div>
  )
}

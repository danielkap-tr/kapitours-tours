import toursConfig from '../tours.config.json'

interface ToursShowcaseProps {
  language?: 'he' | 'ru'
  limit?: number
  featured?: boolean
}

export function ToursShowcase({
  language = 'he',
  limit = undefined,
  featured = false
}: ToursShowcaseProps) {
  const isHebrew = language === 'he'

  // סנן טיולים
  let tours = toursConfig.tours.filter(t => t.published)

  if (featured) {
    tours = tours.filter(t => t.featured)
  }

  if (limit) {
    tours = tours.slice(0, limit)
  }

  return (
    <div className="tours-showcase" dir={isHebrew ? 'rtl' : 'ltr'}>
      <h2 className="tours-title">
        {isHebrew ? '🌍 טיולים נפתחים לרישום' : '🌍 Доступные туры для регистрации'}
      </h2>

      <div className="tours-grid">
        {tours.map((tour) => {
          const name = isHebrew ? tour.name : tour.nameRu
          const description = isHebrew ? tour.description : tour.descriptionRu
          const category = toursConfig.categories[tour.category as keyof typeof toursConfig.categories]

          return (
            <div key={tour.id} className="tour-card">
              <div className="tour-image">
                <img src={tour.image} alt={name} />
                <div className="tour-badge">
                  {category.icon} {isHebrew ? category.name : category.nameRu}
                </div>
              </div>

              <div className="tour-content">
                <h3 className="tour-name">{name}</h3>

                <p className="tour-description">{description}</p>

                <div className="tour-details">
                  <div className="tour-detail">
                    <span className="detail-icon">📅</span>
                    <span>
                      {new Date(tour.date).toLocaleDateString(isHebrew ? 'he-IL' : 'ru-RU')}
                      {tour.dateEnd && ` - ${new Date(tour.dateEnd).toLocaleDateString(isHebrew ? 'he-IL' : 'ru-RU')}`}
                    </span>
                  </div>

                  <div className="tour-detail">
                    <span className="detail-icon">⏰</span>
                    <span>{tour.time}</span>
                  </div>

                  <div className="tour-detail">
                    <span className="detail-icon">👥</span>
                    <span>
                      {isHebrew ? 'עד' : 'До'} {tour.maxParticipants} {isHebrew ? 'משתתפים' : 'участников'}
                    </span>
                  </div>

                  <div className="tour-detail">
                    <span className="detail-icon">💰</span>
                    <span>
                      {isHebrew ? 'מ-' : 'От'} ₪{tour.pricing.adult}
                    </span>
                  </div>
                </div>

                {tour.includes && tour.includes.length > 0 && (
                  <div className="tour-includes">
                    <h4>{isHebrew ? '✓ כולל' : '✓ Включено'}</h4>
                    <ul>
                      {tour.includes.slice(0, 3).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                      {tour.includes.length > 3 && (
                        <li>+ {tour.includes.length - 3} {isHebrew ? 'נוסף' : 'ещё'}</li>
                      )}
                    </ul>
                  </div>
                )}

                <a href={tour.url} className="tour-button">
                  {isHebrew ? '📝 הרשם לטיול' : '📝 Зарегистрироваться'}
                </a>
              </div>
            </div>
          )
        })}
      </div>

      <style>{`
        .tours-showcase {
          padding: 40px 20px;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }

        .tours-title {
          text-align: center;
          font-size: 32px;
          margin-bottom: 40px;
          color: #333;
        }

        .tours-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 25px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .tour-card {
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .tour-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }

        .tour-image {
          position: relative;
          height: 200px;
          overflow: hidden;
        }

        .tour-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .tour-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(0, 0, 0, 0.7);
          color: white;
          padding: 8px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .tour-content {
          padding: 20px;
        }

        .tour-name {
          font-size: 20px;
          font-weight: bold;
          margin: 0 0 10px 0;
          color: #333;
        }

        .tour-description {
          font-size: 14px;
          color: #666;
          margin: 0 0 15px 0;
          line-height: 1.5;
        }

        .tour-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin: 15px 0;
          padding: 15px;
          background: #f8f9ff;
          border-radius: 8px;
        }

        .tour-detail {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #555;
        }

        .detail-icon {
          font-size: 16px;
        }

        .tour-includes {
          margin: 15px 0;
          padding: 10px;
          background: #e8f5e9;
          border-radius: 5px;
        }

        .tour-includes h4 {
          margin: 0 0 8px 0;
          font-size: 13px;
          color: #2e7d32;
        }

        .tour-includes ul {
          margin: 0;
          padding-left: 20px;
          font-size: 12px;
          color: #555;
        }

        .tour-includes li {
          margin-bottom: 4px;
        }

        .tour-button {
          display: block;
          width: 100%;
          padding: 12px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
          border-radius: 6px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s;
          margin-top: 15px;
        }

        .tour-button:hover {
          transform: scale(1.02);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        @media (max-width: 768px) {
          .tours-grid {
            grid-template-columns: 1fr;
          }

          .tours-title {
            font-size: 24px;
          }
        }
      `}</style>
    </div>
  )
}

/**
 * דוגמה שימוש באתר הרשמי:
 *
 * import { ToursShowcase } from './components/ToursShowcase'
 *
 * // הצג כל טיולים שפורסמו
 * <ToursShowcase language="he" />
 *
 * // הצג רק טיולים מיוחדים (featured)
 * <ToursShowcase language="he" featured={true} limit={3} />
 *
 * // טיולים ברוסית
 * <ToursShowcase language="ru" />
 */

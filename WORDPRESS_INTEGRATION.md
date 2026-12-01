# WordPress Integration - אתר הרשמי

מדריך להוסיף טיולים פתוחים לאתר הרשמי שלך: **kapitours.co.il**

---

## 📋 שיטה 1: Elementor (המלצה)

### צעד 1: יצור עמוד חדש

1. בAdmin: **Pages → Add New**
2. Title: **"טיולים נפתחים לרישום"**
3. Slug: **tours** (לא חובה, אבל טוב עבור SEO)
4. Edit with Elementor

### צעד 2: הוסף תוכן

```html
<!-- Header -->
<h1 style="text-align: center; font-size: 36px; margin-bottom: 30px;">
  🌍 טיולים נפתחים לרישום
</h1>

<p style="text-align: center; font-size: 16px; color: #666; margin-bottom: 40px;">
  בחר את הטיול שאתה מעוניין וקרא המידע, זמינות ומחירים
</p>

<!-- Tours Grid -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 25px; margin: 40px 0;">

  <!-- Tile 1: Jerusalem -->
  <div style="border: 2px solid #667eea; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
    <img src="https://images.unsplash.com/photo-1570144611937-46a1c6261dab?w=400" alt="Jerusalem" style="width: 100%; height: 200px; object-fit: cover;">
    
    <div style="padding: 20px;">
      <h3 style="color: #333; margin: 0 0 10px 0;">🏛️ טיול לירושלים</h3>
      <p style="color: #666; font-size: 14px; margin: 0 0 15px 0;">
        חנוכה בעיר הקודש - גבעת אתחומשת, העיר העתיקה, התפילה בכותל
      </p>
      
      <div style="background: #f8f9ff; padding: 15px; border-radius: 8px; font-size: 13px; margin-bottom: 15px;">
        <p><strong>📅 תאריך:</strong> 10 בדצמבר 2024</p>
        <p><strong>⏰ שעות:</strong> 12:30 - 20:00</p>
        <p><strong>💰 מחיר:</strong> מ-₪30 מבוגר</p>
        <p><strong>👥 מקומות:</strong> עד 20 משתתפים</p>
      </div>

      <a href="https://jerusalem-tour.kapitours.co.il" 
         style="display: block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-align: center; padding: 12px; border-radius: 6px; text-decoration: none; font-weight: 600; transition: transform 0.3s;">
        📝 הרשם לטיול
      </a>
    </div>
  </div>

  <!-- Tile 2: Ski Tour -->
  <div style="border: 2px solid #667eea; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
    <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400" alt="Ski" style="width: 100%; height: 200px; object-fit: cover;">
    
    <div style="padding: 20px;">
      <h3 style="color: #333; margin: 0 0 10px 0;">⛷️ טיול סקי לפולין</h3>
      <p style="color: #666; font-size: 14px; margin: 0 0 15px 0;">
        5 ימים של סקי וטאלים ביער המושלח בפולין. מלון כוכב 4, טיסות כלולות
      </p>
      
      <div style="background: #f8f9ff; padding: 15px; border-radius: 8px; font-size: 13px; margin-bottom: 15px;">
        <p><strong>📅 תאריך:</strong> 15-20 בינואר 2025</p>
        <p><strong>⏰ שעות:</strong> יציאה מנתניה 06:00</p>
        <p><strong>💰 מחיר:</strong> מ-₪2,500 מבוגר</p>
        <p><strong>✓ כולל:</strong> טיסות, מלון, סקי 5 ימים</p>
      </div>

      <a href="https://ski-tour.kapitours.co.il" 
         style="display: block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-align: center; padding: 12px; border-radius: 6px; text-decoration: none; font-weight: 600; transition: transform 0.3s;">
        📝 הרשם לטיול
      </a>
    </div>
  </div>

  <!-- Tile 3: Pesach Tour -->
  <div style="border: 2px solid #667eea; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
    <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400" alt="Pesach" style="width: 100%; height: 200px; object-fit: cover;">
    
    <div style="padding: 20px;">
      <h3 style="color: #333; margin: 0 0 10px 0;">✡️ פסח בים התיכון</h3>
      <p style="color: #666; font-size: 14px; margin: 0 0 15px 0;">
        7 ימי פסח יוקרתי באי יווני עם מלון כוכב וכל הישר
      </p>
      
      <div style="background: #f8f9ff; padding: 15px; border-radius: 8px; font-size: 13px; margin-bottom: 15px;">
        <p><strong>📅 תאריך:</strong> 14-21 באפריל 2025</p>
        <p><strong>⏰ שעות:</strong> טיסה מתל אביב</p>
        <p><strong>💰 מחיר:</strong> מ-₪4,500 מבוגר</p>
        <p><strong>✓ כולל:</strong> טיסות, מלון 5*, כל הארוחות</p>
      </div>

      <a href="https://pesach-tour.kapitours.co.il" 
         style="display: block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-align: center; padding: 12px; border-radius: 6px; text-decoration: none; font-weight: 600; transition: transform 0.3s;">
        📝 הרשם לטיול
      </a>
    </div>
  </div>

  <!-- Tile 4: Summer Tour -->
  <div style="border: 2px solid #667eea; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
    <img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400" alt="Summer" style="width: 100%; height: 200px; object-fit: cover;">
    
    <div style="padding: 20px;">
      <h3 style="color: #333; margin: 0 0 10px 0;">☀️ קיץ באירופה - 10 ימים</h3>
      <p style="color: #666; font-size: 14px; margin: 0 0 15px 0;">
        טור של 4 ערים - פריז, אמסטרדם, זיורייך וברן
      </p>
      
      <div style="background: #f8f9ff; padding: 15px; border-radius: 8px; font-size: 13px; margin-bottom: 15px;">
        <p><strong>📅 תאריך:</strong> 20-30 ביולי 2025</p>
        <p><strong>⏰ שעות:</strong> יציאה 05:00 מנתניה</p>
        <p><strong>💰 מחיר:</strong> מ-₪3,200 מבוגר</p>
        <p><strong>✓ כולל:</strong> טיסות, מלונות, טאלים מלאים</p>
      </div>

      <a href="https://summer-tour.kapitours.co.il" 
         style="display: block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-align: center; padding: 12px; border-radius: 6px; text-decoration: none; font-weight: 600; transition: transform 0.3s;">
        📝 הרשם לטיול
      </a>
    </div>
  </div>

</div>

<!-- FAQ Section -->
<div style="margin-top: 50px; padding: 30px; background: #f8f9ff; border-radius: 10px;">
  <h2 style="text-align: center; color: #333; margin-bottom: 30px;">❓ שאלות נפוצות</h2>
  
  <div style="max-width: 800px; margin: 0 auto;">
    <details style="margin-bottom: 15px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #667eea;">
      <summary style="font-weight: 600; cursor: pointer; color: #333;">איך אני מזמין טיול?</summary>
      <p style="margin-top: 10px; color: #666;">
        1. בחר את הטיול שמעניין אותך<br>
        2. לחץ על "הרשם לטיול"<br>
        3. מלא את הטופס עם הפרטים שלך<br>
        4. בחר שיטת תשלום (ביט או מזומן)<br>
        5. תקבל אישור בוואטסאפ ובאימייל
      </p>
    </details>

    <details style="margin-bottom: 15px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #667eea;">
      <summary style="font-weight: 600; cursor: pointer; color: #333;">כמה עלות הטיול?</summary>
      <p style="margin-top: 10px; color: #666;">
        המחירים תלויים בטיול:<br>
        • טיולים מקומיים: ₪30-100 למבוגר<br>
        • טיולים בחו"ל קצרים: ₪2,000-3,000<br>
        • טיולים בחו"ל ארוכים: ₪3,000-5,000<br>
        <strong>ילדים עד 13:</strong> הנחה של 30%
      </p>
    </details>

    <details style="margin-bottom: 15px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #667eea;">
      <summary style="font-weight: 600; cursor: pointer; color: #333;">איך אני משלם?</summary>
      <p style="margin-top: 10px; color: #666;">
        אנחנו מקבלים:<br>
        • <strong>ביט:</strong> 054-4968884 (תשלום מיידי)<br>
        • <strong>מזומן:</strong> בטיול<br>
        • <strong>העברה בנקאית:</strong> לטיולים גדולים
      </p>
    </details>

    <details style="margin-bottom: 15px; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #667eea;">
      <summary style="font-weight: 600; cursor: pointer; color: #333;">מה אם אני צריך עזרה?</summary>
      <p style="margin-top: 10px; color: #666;">
        <strong>צור קשר:</strong><br>
        📞 טלפון: 054-4968884<br>
        💬 וואטסאפ: 054-4968884<br>
        📧 אימייל: info@kapitours.co.il
      </p>
    </details>
  </div>
</div>
```

---

## 📂 שיטה 2: Custom HTML Block

אם אתה משתמש בblock editor (Gutenberg):

1. **Add Block → Custom HTML**
2. הדבק את הקוד מעל

---

## 🔄 שיטה 3: תוסף קוד

אם יש לך תוסף כמו **Code Snippets**:

```php
function display_kapitours_tours() {
  $tours = [
    [
      'name' => 'טיול לירושלים',
      'url' => 'https://jerusalem-tour.kapitours.co.il',
      'date' => '10 בדצמבר 2024',
      'price' => '₪30+'
    ],
    [
      'name' => 'טיול סקי לפולין',
      'url' => 'https://ski-tour.kapitours.co.il',
      'date' => '15-20 בינואר 2025',
      'price' => '₪2,500+'
    ],
    // ... more tours
  ];
  
  // Output HTML
  echo '<div class="tours-list">';
  foreach ($tours as $tour) {
    echo '<a href="' . $tour['url'] . '" class="tour-link">';
    echo $tour['name'] . ' - ' . $tour['date'] . ' (' . $tour['price'] . ')';
    echo '</a>';
  }
  echo '</div>';
}

add_shortcode('kapitours_tours', 'display_kapitours_tours');
```

ואז בעמוד:
```
[kapitours_tours]
```

---

## 🎨 CSS Styling (Optional)

הוסף לـ **Custom CSS** של Elementor:

```css
.tour-card {
  transition: transform 0.3s, box-shadow 0.3s;
}

.tour-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.tour-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 12px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  display: block;
  text-align: center;
  transition: transform 0.3s;
}

.tour-button:hover {
  transform: scale(1.02);
}
```

---

## 📱 תוסף: עמוד בתפריט ראשי

אם רוצה עמוד "טיולים" בתפריט:

1. **Appearance → Menus**
2. בחר את התפריט הראשי
3. **Add items → Pages**
4. בחר: **"טיולים נפתחים לרישום"**
5. Save

---

## 🔗 קישורים דינמיים

אם אתה עדכון טיולים לעתים קרובות, שקול:

1. **יצור JSON feed** של הטיולים
2. **JavaScript fetch** לטעינה דינמית
3. **Update tours.config.json** בGitHub
4. **הדף מתעדכן אוטומטית**

---

## 📝 טיפים

1. **תמונות:** השתמש בתמונות באיכות גבוהה
2. **עדכון:**תעדכן כל פעם שיש טיול חדש
3. **SEO:** הוסף meta description לעמוד
4. **Mobile:** בדוק שהעמוד נראה טוב בנייד

---

## ❓ שאלות?

אם יש בעיות בהוספת הטיולים לאתר:
1. בדוק את הקישורים - הם צריכים להיות פעילים
2. ודא שהתמונות טוענות
3. בדוק responsive בנייד

---

**עדכון אחרון:** דצמבר 2024

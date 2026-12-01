# KapiTours - Jerusalem Tour Registration

אתר רישום מלא לטיול בירושלים עבור KapiTours

Полный сайт регистрации для тура в Иерусалим от KapiTours

## Features

- 🌐 Bilingual interface (Hebrew & Russian)
- 📋 Full registration form with kids ages and adults count
- 💰 Automatic price calculation (₪30 adults, ₪20 kids up to age 13)
- 💳 Payment methods: Bit (054-4968884) or Cash
- 📊 Admin dashboard with:
  - Participant list with all details
  - Export to Excel
  - Print-friendly reports
  - Available spots counter (max 20 people)
  - Revenue tracking
  - Payment status monitoring
- 🔒 Limited spots - First come, first served
- 📱 Responsive design
- 🎨 Modern gradient UI
- ⚠️ Payment required to confirm reservation

## Running Locally

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## Building

```bash
npm run build
```

Output will be in the `dist/` folder

## Deploying to Vercel

1. Push the project to GitHub
2. Import the repository in [Vercel](https://vercel.com/new)
3. Click "Deploy"

The site will be live at `https://jerusalem-tour.vercel.app` (or your custom domain)

## Project Structure

```
src/
├── App.tsx       # Main component with form and content
├── App.css       # Styling
├── index.css     # Global styles
└── main.tsx      # Entry point
```

## Customization

To modify:
- **Tour details**: Edit `App.tsx` announcement section
- **Colors**: Update the gradient colors in `App.css`
- **Form fields**: Modify the `formData` state and form fields in `App.tsx`

---

**Next steps:**
1. Deploy to Vercel
2. Add link in main website (kapitours.co.il)
3. Configure custom domain (e.g., jerusalem-tour.kapitours.co.il)

"use client";

import { useState } from "react";
import { site } from "@/content/site";

type Confirmation = {
  name: string;
  email: string;
  adults: number;
  children: number;
  totalPrice: number;
};

export function RegistrationForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    adults: "1",
    children: "0",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    const adultsCount = parseInt(formData.adults);
    const childrenCount = parseInt(formData.children);
    const totalPrice = adultsCount * 30 + childrenCount * 20;

    try {
      // Submit to backend API
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          adults: adultsCount,
          children: childrenCount,
          childrenDetails: [],
          notes: formData.notes,
          totalPrice,
        }),
      });

      if (!response.ok) throw new Error("Failed to save registration");

      setConfirmation({
        name: formData.name,
        email: formData.email,
        adults: adultsCount,
        children: childrenCount,
        totalPrice,
      });
      setFormData({ name: "", phone: "", email: "", adults: "1", children: "0", notes: "" });
    } catch (error) {
      console.error("Registration error:", error);
      setErrorMessage("שגיאה בשמירת הרישום. אנא נסו שוב.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 rounded-3xl bg-white/10 p-6 ring-1 ring-brand-cyan/40 backdrop-blur-sm md:p-8"
      >
        <p className="text-3xl font-bold text-brand-cyan">תודה על ההרשמה!</p>
        <p className="text-white/90 leading-relaxed">
          {confirmation.name}, ההרשמה שלך ל<strong>{site.tripName}</strong> התקבלה בהצלחה.
        </p>
        <p className="text-sm text-white/75 leading-relaxed">
          אישור הרשמה נשלח לכתובת{" "}
          <span dir="ltr" className="font-bold text-white">
            {confirmation.email}
          </span>
          .
        </p>
        <div className="w-full rounded-xl bg-white/5 p-4 text-sm text-white/80 space-y-1">
          <p>
            משתתפים: {confirmation.adults} מבוגרים
            {confirmation.children > 0 ? ` · ${confirmation.children} ילדים (עד גיל 12)` : ""}
          </p>
          <p className="font-bold text-white">סה&quot;כ לתשלום: ₪{confirmation.totalPrice}</p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmation(null)}
          className="mt-2 text-sm text-brand-cyan underline underline-offset-4 hover:text-white"
        >
          להרשמה נוספת
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-bold text-white mb-2">
          שם מלא *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none"
          placeholder="שמך"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-bold text-white mb-2">
          טלפון *
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none"
          placeholder="050-1234567"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-bold text-white mb-2">
          דוא"ל *
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none"
          placeholder="דוא״ל@example.com"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="adults" className="block text-sm font-bold text-white mb-2">
            מבוגרים *
          </label>
          <select
            id="adults"
            name="adults"
            value={formData.adults}
            onChange={handleChange}
            className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white focus:border-brand-cyan focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n} className="bg-ink">
                {n} {n === 1 ? "מבוגר" : "מבוגרים"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="children" className="block text-sm font-bold text-white mb-2">
            ילדים (עד גיל 12)
          </label>
          <select
            id="children"
            name="children"
            value={formData.children}
            onChange={handleChange}
            className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white focus:border-brand-cyan focus:outline-none"
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n} className="bg-ink">
                {n} {n === 0 ? "אין ילדים" : n === 1 ? "ילד (עד גיל 12)" : "ילדים (עד גיל 12)"}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-bold text-white mb-2">
          הערות / שאלות
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={2}
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none resize-none"
          placeholder="כל מה שרוצים שנדע..."
        />
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm text-red-300 text-center">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-brand-cyan px-6 py-3 font-bold text-ink transition-colors hover:bg-white mt-6 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? "שולח..." : "הרשמה"}
      </button>

      <p className="text-xs text-white/60 text-center">
        * שדות חובה • מחיר: ₪30 מבוגר, ₪20 ילד עד גיל 12
      </p>
    </form>
  );
}

"use client";

import { useState } from "react";
import { site } from "@/content/site";

export function RegistrationForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    participants: "1",
    notes: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Create WhatsApp message
    const message = `שלום! אני רוצה להירשם לסיעור חנוכיות בירושלים

שם: ${formData.name}
טלפון: ${formData.phone}
דוא"ל: ${formData.email}
מספר משתתפים: ${formData.participants}
הערות: ${formData.notes || "אין"}`;

    const whatsappUrl = `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");

    setSubmitted(true);
    setTimeout(() => {
      setFormData({ name: "", phone: "", email: "", participants: "1", notes: "" });
      setSubmitted(false);
    }, 2000);
  };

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
          דוא"ל
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none"
          placeholder="your@email.com"
        />
      </div>

      <div>
        <label htmlFor="participants" className="block text-sm font-bold text-white mb-2">
          מספר משתתפים *
        </label>
        <select
          id="participants"
          name="participants"
          value={formData.participants}
          onChange={handleChange}
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white focus:border-brand-cyan focus:outline-none"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <option key={n} value={n} className="bg-ink">
              {n} {n === 1 ? "משתתף" : "משתתפים"}
            </option>
          ))}
        </select>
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
          rows={3}
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none resize-none"
          placeholder="כל מה שרוצים שנדע..."
        />
      </div>

      <button
        type="submit"
        className="w-full rounded-full bg-brand-cyan px-6 py-3 font-bold text-ink transition-colors hover:bg-white mt-6"
      >
        {submitted ? "✅ נשלח!" : "שלח הרשמה ל-WhatsApp"}
      </button>

      <p className="text-xs text-white/60 text-center">
        * שדות חובה
      </p>
    </form>
  );
}

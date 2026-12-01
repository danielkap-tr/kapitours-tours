"use client";

import { useState } from "react";
import { site } from "@/content/site";

type Child = {
  name: string;
  age: string;
};

export function RegistrationForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    adults: "1",
    children: "0",
    childrenDetails: [] as Child[],
    notes: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === "children") {
      const newCount = parseInt(value);
      const currentCount = formData.childrenDetails.length;

      let updated = [...formData.childrenDetails];
      if (newCount > currentCount) {
        for (let i = currentCount; i < newCount; i++) {
          updated.push({ name: "", age: "" });
        }
      } else {
        updated = updated.slice(0, newCount);
      }

      setFormData((prev) => ({ ...prev, [name]: value, childrenDetails: updated }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleChildChange = (index: number, field: "name" | "age", value: string) => {
    const updated = [...formData.childrenDetails];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, childrenDetails: updated }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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
          childrenDetails: formData.childrenDetails,
          notes: formData.notes,
          totalPrice,
        }),
      });

      if (!response.ok) throw new Error("Failed to save registration");

      // Build WhatsApp message
      let childrenList = "";
      if (formData.childrenDetails.length > 0) {
        childrenList = "\n\nילדים:\n";
        formData.childrenDetails.forEach((child, i) => {
          childrenList += `${i + 1}. ${child.name} - גיל ${child.age}\n`;
        });
      }

      const message = `שלום! אני רוצה להירשם לסיעור חנוכיות בירושלים

👤 פרטי המרשם:
שם: ${formData.name}
טלפון: ${formData.phone}

👨‍👩‍👧‍👦 משתתפים:
${adultsCount} מבוגר(ים) × ₪30 = ₪${adultsCount * 30}
${childrenCount} ילד(ים) × ₪20 = ₪${childrenCount * 20}${childrenList}

💰 סכום כללי: ₪${totalPrice}

${formData.notes ? `\n📝 הערות: ${formData.notes}` : ""}`;

      const whatsappUrl = `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank");

      setSubmitted(true);
      setTimeout(() => {
        setFormData({ name: "", phone: "", email: "", adults: "1", children: "0", childrenDetails: [], notes: "" });
        setSubmitted(false);
      }, 2000);
    } catch (error) {
      console.error("Registration error:", error);
      alert("שגיאה בשמירת הרישום. אנא נסה שוב.");
    }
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
          דוא"ל (אופציונלי)
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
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
            ילדים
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
                {n} {n === 0 ? "אין ילדים" : n === 1 ? "ילד" : "ילדים"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {formData.childrenDetails.length > 0 && (
        <div className="bg-white/5 p-3 rounded space-y-3">
          <p className="text-sm font-bold text-brand-cyan">פרטי הילדים:</p>
          {formData.childrenDetails.map((child, index) => (
            <div key={index} className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder={`שם ילד ${index + 1}`}
                value={child.name}
                onChange={(e) => handleChildChange(index, "name", e.target.value)}
                className="px-3 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none text-sm"
                required
              />
              <input
                type="number"
                placeholder="גיל"
                min="0"
                max="18"
                value={child.age}
                onChange={(e) => handleChildChange(index, "age", e.target.value)}
                className="px-3 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none text-sm"
                required
              />
            </div>
          ))}
        </div>
      )}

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

      <button
        type="submit"
        className="w-full rounded-full bg-brand-cyan px-6 py-3 font-bold text-ink transition-colors hover:bg-white mt-6"
      >
        {submitted ? "✅ נשלח!" : "שלח הרשמה ל-WhatsApp"}
      </button>

      <p className="text-xs text-white/60 text-center">
        * שדות חובה • מחיר: ₪30 מבוגר, ₪20 ילד
      </p>
    </form>
  );
}

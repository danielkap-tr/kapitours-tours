"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n";

type Confirmation = {
  name: string;
  email: string;
  adults: number;
  children: number;
  totalPrice: number;
};

export function RegistrationForm() {
  const { locale, t } = useLanguage();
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
          locale,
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
      setErrorMessage(t.registrationForm.errorSave);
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
        <p className="text-3xl font-bold text-brand-cyan">{t.registrationForm.thankYouTitle}</p>
        <p className="text-white/90 leading-relaxed">
          {confirmation.name}, {t.registrationForm.thankYouPrefix}
          <strong>{t.tripName}</strong>
          {locale === "he" ? " " : ""}
          {t.registrationForm.thankYouSuffix}
        </p>
        <p className="text-sm text-white/75 leading-relaxed">
          {t.registrationForm.emailSentNotice}{" "}
          <span dir="ltr" className="font-bold text-white">
            {confirmation.email}
          </span>
          .
        </p>
        <div className="w-full rounded-xl bg-white/5 p-4 text-sm text-white/80 space-y-1">
          <p>
            {t.registrationForm.participantsLabel} {t.registrationForm.adultsCount(confirmation.adults)}
            {confirmation.children > 0 ? ` · ${t.registrationForm.childrenCount(confirmation.children)}` : ""}
          </p>
          <p className="font-bold text-white">
            {t.registrationForm.totalLabel} ₪{confirmation.totalPrice}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmation(null)}
          className="mt-2 text-sm text-brand-cyan underline underline-offset-4 hover:text-white"
        >
          {t.registrationForm.registerAnother}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-bold text-white mb-2">
          {t.registrationForm.fullName}
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none"
          placeholder={t.registrationForm.fullNamePlaceholder}
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-bold text-white mb-2">
          {t.registrationForm.phone}
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          required
          dir="ltr"
          className={`w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none ${
            locale === "he" ? "text-right" : "text-left"
          }`}
          placeholder="050-1234567"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-bold text-white mb-2">
          {t.registrationForm.email}
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          dir="ltr"
          className={`w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none ${
            locale === "he" ? "text-right" : "text-left"
          }`}
          placeholder={t.registrationForm.emailPlaceholder}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="adults" className="block text-sm font-bold text-white mb-2">
            {t.registrationForm.adults}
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
                {t.registrationForm.adultOption(n)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="children" className="block text-sm font-bold text-white mb-2">
            {t.registrationForm.children}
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
                {t.registrationForm.childOption(n)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-bold text-white mb-2">
          {t.registrationForm.notes}
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={2}
          className="w-full px-4 py-2 rounded bg-white/10 border border-white/20 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none resize-none"
          placeholder={t.registrationForm.notesPlaceholder}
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
        {submitting ? t.registrationForm.submitting : t.registrationForm.submit}
      </button>

      <p className="text-xs text-white/60 text-center">{t.registrationForm.footerNote}</p>
    </form>
  );
}

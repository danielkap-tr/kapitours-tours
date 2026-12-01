"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/content/site";
import { tripInfo } from "@/content/trip";

// Israeli phone numbers: 05X-XXXXXXX for mobiles, 0X-XXXXXXX for landlines.
const PHONE_RE = /^0\d{8,9}$/;

type Errors = Partial<Record<"name" | "phone", string>>;

// "Leave your details" form. There is no backend yet, so submitting opens
// WhatsApp with a ready message to the agent; the visitor only taps Send.
export function LeadForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sentHref, setSentHref] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").replace(/[\s-]/g, "");
    const travelers = String(data.get("travelers") ?? "");
    const note = String(data.get("note") ?? "").trim();

    const next: Errors = {};
    if (name.length < 2) next.name = "נא למלא שם מלא";
    if (!PHONE_RE.test(phone)) next.phone = "נא למלא מספר טלפון תקין, למשל 050-1234567";
    setErrors(next);
    if (Object.keys(next).length) return;

    const message = [
      `שלום, אשמח לשמוע פרטים על ${site.tripName} (${tripInfo.dates.days} ${tripInfo.dates.month}).`,
      "",
      `שם: ${name}`,
      `טלפון: ${phone}`,
      `מספר משתתפים: ${travelers}`,
      ...(note ? [`הערה: ${note}`] : []),
    ].join("\n");
    const href = `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(href, "_blank", "noopener");
    setSentHref(href);
  };

  if (sentHref) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-3xl bg-white/5 p-8 ring-1 ring-white/10">
        <p className="text-2xl font-bold">כמעט סיימנו</p>
        <p className="text-white/75">
          נפתח WhatsApp עם הודעה מוכנה ובה הפרטים שלך. נשאר רק ללחוץ על &quot;שליחה&quot;, ונחזור
          אליך בהקדם.
        </p>
        <a
          href={sentHref}
          target="_blank"
          rel="noopener"
          className="rounded-full bg-[#25d366] px-6 py-3 font-bold text-white transition-transform hover:scale-[1.03]"
        >
          WhatsApp לא נפתח? לחצו כאן
        </a>
        <button
          type="button"
          onClick={() => setSentHref(null)}
          className="text-sm text-white/60 underline underline-offset-4 hover:text-white"
        >
          חזרה לטופס
        </button>
      </div>
    );
  }

  const field =
    "w-full rounded-xl bg-white/10 px-3.5 py-2.5 text-[15px] text-white ring-1 ring-white/15 outline-none transition placeholder:text-white/40 focus:bg-white/15 focus:ring-2 focus:ring-brand-cyan aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-400";
  const label = "text-sm font-bold";

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="grid w-full max-w-md gap-4 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur-sm md:justify-self-end md:p-6"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="grid content-start gap-1.5">
          <label htmlFor="lead-name" className={label}>
            שם מלא
          </label>
          <input
            id="lead-name"
            name="name"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "lead-name-error" : undefined}
            className={field}
          />
          {errors.name && (
            <p id="lead-name-error" className="text-sm text-red-300">
              {errors.name}
            </p>
          )}
        </div>

        <div className="grid content-start gap-1.5">
          <label htmlFor="lead-phone" className={label}>
            טלפון
          </label>
          <input
            id="lead-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            required
            placeholder="050-1234567"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "lead-phone-error" : undefined}
            className={`${field} text-right`}
          />
          {errors.phone && (
            <p id="lead-phone-error" className="text-sm text-red-300">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="lead-travelers" className={label}>
          כמה משתתפים?
        </label>
        <select id="lead-travelers" name="travelers" defaultValue="1" className={field}>
          {["1", "2", "3", "4", "5 ומעלה"].map((n) => (
            <option key={n} value={n} className="text-ink">
              {n}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="lead-note" className={label}>
          הערה <span className="font-normal text-white/50">(לא חובה)</span>
        </label>
        <textarea id="lead-note" name="note" rows={2} className={`${field} resize-none`} />
      </div>

      <button
        type="submit"
        className="mt-1 flex items-center justify-center gap-2 rounded-full bg-brand-cyan px-7 py-3 font-bold text-ink transition-colors hover:bg-white"
      >
        שליחה ב-WhatsApp
      </button>
      <p className="text-center text-xs text-white/50">
        הפרטים נשלחים ישירות לסוכן ב-WhatsApp, ולא נשמרים באתר.
      </p>
    </form>
  );
}

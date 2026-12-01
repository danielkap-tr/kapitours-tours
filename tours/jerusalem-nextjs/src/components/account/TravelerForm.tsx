"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  PASSPORT_MONTHS_AFTER_TRIP,
  TRAVELER_FIELDS,
  passportExpiresTooSoon,
  toTravelerRow,
  validateTraveler,
  type Traveler,
  type TravelerField,
  type TravelerValues,
} from "@/lib/travelers";

const EMPTY = Object.fromEntries(TRAVELER_FIELDS.map((f) => [f.name, ""])) as TravelerValues;

function valuesOf(t?: Traveler): TravelerValues {
  if (!t) return EMPTY;
  return Object.fromEntries(TRAVELER_FIELDS.map((f) => [f.name, t[f.name] ?? ""])) as TravelerValues;
}

// Add or edit one traveler. Row-level security limits the write to the
// signed-in customer's own booking.
export function TravelerForm({
  bookingId,
  traveler,
  tripEndsOn,
  onDone,
  onCancel,
}: {
  bookingId: string;
  traveler?: Traveler;
  tripEndsOn: string;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<TravelerValues>(() => valuesOf(traveler));
  const [errors, setErrors] = useState<Partial<Record<TravelerField, string>>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateTraveler(values);
    setErrors(found);
    const first = TRAVELER_FIELDS.find((f) => found[f.name]);
    if (first) {
      document.getElementById(`${traveler?.id ?? "new"}-${first.name}`)?.focus();
      return;
    }

    setBusy(true);
    setSaveError(null);
    const row = toTravelerRow(values);
    const supabase = createClient();
    const { error } = traveler
      ? await supabase.from("travelers").update(row).eq("id", traveler.id)
      : await supabase.from("travelers").insert({ ...row, booking_id: bookingId });
    setBusy(false);
    if (error) {
      setSaveError(
        error.message.includes("no_seats_left")
          ? "אין יותר מקומות פנויים במסע, ולכן אי אפשר להוסיף נוסע להזמנה מאושרת. צרו איתנו קשר."
          : "השמירה נכשלה. נסו שוב בעוד רגע.",
      );
      return;
    }
    onDone();
  };

  const expiringSoon = passportExpiresTooSoon(values.passport_expiry || null, tripEndsOn);
  const field =
    "w-full rounded-xl bg-white/10 px-3.5 py-2.5 text-white ring-1 ring-white/15 outline-none transition placeholder:text-white/40 focus:bg-white/15 focus:ring-2 focus:ring-brand-cyan aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-400";

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {TRAVELER_FIELDS.map((f) => {
          const id = `${traveler?.id ?? "new"}-${f.name}`;
          const dir = "dir" in f ? f.dir : undefined;
          return (
            <div key={f.name} className={`grid content-start gap-1.5 ${f.name === "passport_name" ? "sm:col-span-2" : ""}`}>
              <label htmlFor={id} className="text-sm font-bold">
                {f.label}
                {!f.required && <span className="font-normal text-white/45"> (אפשר להשלים אחר כך)</span>}
              </label>
              <input
                id={id}
                type={f.type}
                dir={dir}
                inputMode={f.type === "tel" ? "tel" : undefined}
                autoComplete={f.name === "phone" ? "tel" : "off"}
                value={values[f.name]}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                aria-invalid={Boolean(errors[f.name])}
                aria-describedby={errors[f.name] ? `${id}-error` : undefined}
                className={`${field} ${dir === "ltr" ? "text-right" : ""}`}
              />
              {errors[f.name] && (
                <p id={`${id}-error`} className="text-sm text-red-300">
                  {errors[f.name]}
                </p>
              )}
              {f.name === "passport_expiry" && expiringSoon && (
                <p className="text-sm text-amber-300">
                  שימו לב: הדרכון צריך להיות בתוקף לפחות {PASSPORT_MONTHS_AFTER_TRIP} חודשים אחרי החזרה
                  מהמסע. כדאי לחדש אותו.
                </p>
              )}
            </div>
          );
        })}
      </div>

      {saveError && (
        <p role="alert" className="rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {saveError}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-brand-cyan px-7 py-3 font-bold text-ink transition-colors hover:bg-white disabled:opacity-60"
        >
          {busy ? "שומרים..." : traveler ? "שמירת השינויים" : "הוספת הנוסע"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-6 py-3 font-bold ring-1 ring-white/30 transition-colors hover:bg-white/10"
          >
            ביטול
          </button>
        )}
      </div>
    </form>
  );
}

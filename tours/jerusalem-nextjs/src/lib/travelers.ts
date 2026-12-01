import type { Tables } from "@/lib/supabase/database.types";

export type Traveler = Tables<"travelers">;
export type DocumentRow = Tables<"documents">;

// The editable traveler fields, in form order, with Hebrew labels.
export const TRAVELER_FIELDS = [
  { name: "passport_name", label: "שם מלא כמו בדרכון (באנגלית)", type: "text", required: true, dir: "ltr" },
  { name: "birth_date", label: "תאריך לידה", type: "date", required: true },
  { name: "phone", label: "טלפון נייד", type: "tel", required: true, dir: "ltr" },
  { name: "id_number", label: "מספר תעודת זהות", type: "text", required: false, dir: "ltr" },
  { name: "passport_number", label: "מספר דרכון", type: "text", required: false, dir: "ltr" },
  { name: "passport_expiry", label: "תוקף הדרכון", type: "date", required: false },
  { name: "emergency_contact_name", label: "איש קשר לחירום: שם", type: "text", required: false },
  { name: "emergency_contact_phone", label: "איש קשר לחירום: טלפון", type: "tel", required: false, dir: "ltr" },
  { name: "insurance_company", label: "ביטוח נסיעות: חברה", type: "text", required: false },
  { name: "insurance_policy", label: "ביטוח נסיעות: מספר פוליסה", type: "text", required: false, dir: "ltr" },
] as const;

export type TravelerField = (typeof TRAVELER_FIELDS)[number]["name"];
export type TravelerValues = Record<TravelerField, string>;

// Israeli ID: 9 digits (shorter ones are left-padded) with a check digit.
export function isValidIsraeliId(raw: string) {
  const id = raw.replace(/\D/g, "");
  if (id.length < 5 || id.length > 9) return false;
  const digits = id.padStart(9, "0");
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let n = Number(digits[i]) * ((i % 2) + 1);
    if (n > 9) n -= 9;
    sum += n;
  }
  return sum % 10 === 0;
}

// Returns a Hebrew error per invalid field (empty when all is well).
export function validateTraveler(values: TravelerValues): Partial<Record<TravelerField, string>> {
  const errors: Partial<Record<TravelerField, string>> = {};
  const name = values.passport_name.trim();
  if (!name) errors.passport_name = "נא למלא שם כמו בדרכון";
  else if (!/^[A-Za-z][A-Za-z' -]*[A-Za-z]$/.test(name))
    errors.passport_name = "באותיות באנגלית בלבד, בדיוק כמו בדרכון";
  if (!values.birth_date) errors.birth_date = "נא למלא תאריך לידה";
  else if (new Date(values.birth_date) > new Date()) errors.birth_date = "תאריך הלידה עוד לא הגיע";
  if (!/^0\d{8,9}$/.test(values.phone.replace(/[\s-]/g, "")))
    errors.phone = "נא למלא מספר טלפון תקין, למשל 050-1234567";
  if (values.id_number.trim() && !isValidIsraeliId(values.id_number))
    errors.id_number = "מספר תעודת הזהות לא תקין";
  if (values.emergency_contact_phone.trim() && !/^0\d{8,9}$/.test(values.emergency_contact_phone.replace(/[\s-]/g, "")))
    errors.emergency_contact_phone = "מספר הטלפון לא תקין";
  return errors;
}

// Normalises the form values for saving: trimmed, empty optional fields as null.
export function toTravelerRow(values: TravelerValues) {
  const clean = (v: string) => v.trim() || null;
  return {
    passport_name: values.passport_name.trim().toUpperCase().replace(/\s+/g, " "),
    birth_date: values.birth_date,
    phone: values.phone.replace(/[\s-]/g, ""),
    id_number: clean(values.id_number.replace(/\D/g, "")),
    passport_number: clean(values.passport_number.toUpperCase()),
    passport_expiry: clean(values.passport_expiry),
    emergency_contact_name: clean(values.emergency_contact_name),
    emergency_contact_phone: clean(values.emergency_contact_phone.replace(/[\s-]/g, "")),
    insurance_company: clean(values.insurance_company),
    insurance_policy: clean(values.insurance_policy),
  };
}

// Months a passport must stay valid after the trip ends.
export const PASSPORT_MONTHS_AFTER_TRIP = 6;

export function passportExpiresTooSoon(expiry: string | null, tripEndsOn: string) {
  if (!expiry) return false;
  const limit = new Date(tripEndsOn);
  limit.setMonth(limit.getMonth() + PASSPORT_MONTHS_AFTER_TRIP);
  return new Date(expiry) < limit;
}

// What a traveler still has to provide before the trip.
export function missingItems(t: Traveler, docs: DocumentRow[]) {
  const missing: string[] = [];
  if (!t.id_number) missing.push("תעודת זהות");
  if (!t.passport_number || !t.passport_expiry) missing.push("פרטי דרכון");
  if (!t.emergency_contact_name || !t.emergency_contact_phone) missing.push("איש קשר לחירום");
  if (!t.insurance_company || !t.insurance_policy) missing.push("פרטי ביטוח");
  if (!docs.some((d) => d.traveler_id === t.id && d.kind === "passport")) missing.push("צילום דרכון");
  if (!docs.some((d) => d.traveler_id === t.id && d.kind === "insurance")) missing.push("פוליסת ביטוח");
  return missing;
}

export const DOCUMENT_KINDS = {
  passport: "צילום דרכון",
  insurance: "פוליסת ביטוח",
  payment_receipt: "אישור תשלום",
  other: "מסמך אחר",
} as const;

export const ACCEPTED_FILES = "image/jpeg,image/png,image/heic,image/webp,application/pdf";
export const MAX_FILE_MB = 10;

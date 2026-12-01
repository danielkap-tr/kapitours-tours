"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/client";
import { site } from "@/content/site";
import { missingItems, type DocumentRow, type Traveler } from "@/lib/travelers";
import { TravelerForm } from "./TravelerForm";
import { DocumentList, UploadButton } from "./Documents";

export type BookingWithDetails = Tables<"bookings"> & {
  travelers: Traveler[];
  documents: DocumentRow[];
  payments: Tables<"payments">[];
};

const STATUS: Record<string, { text: string; tone: string }> = {
  pending: {
    text: "ההרשמה נפתחה. המקום נשמר אחרי התשלום הראשון.",
    tone: "bg-amber-400/10 text-amber-200 ring-amber-300/30",
  },
  confirmed: { text: "ההרשמה אושרה, המקום שמור.", tone: "bg-emerald-400/10 text-emerald-200 ring-emerald-300/30" },
  waitlist: {
    text: "המסע מלא כרגע וההזמנה ברשימת ההמתנה. נעדכן כשיתפנה מקום.",
    tone: "bg-sky-400/10 text-sky-200 ring-sky-300/30",
  },
  cancelled: { text: "ההזמנה בוטלה.", tone: "bg-white/5 text-white/70 ring-white/15" },
};

const ils = (n: number) => `₪${n.toLocaleString("he-IL")}`;
const heDate = (d: string) => new Date(d).toLocaleDateString("he-IL");
const METHOD = { bit: "ביט", bank_transfer: "העברה בנקאית", other: "אחר" } as Record<string, string>;

const card = "rounded-3xl bg-white/5 p-5 ring-1 ring-white/10 md:p-8";

export function AccountDashboard({
  userId,
  trip,
  booking,
}: {
  userId: string;
  trip: Tables<"trip">;
  booking: BookingWithDetails | null;
}) {
  const router = useRouter();
  const refresh = () => router.refresh();

  if (!booking) return <StartBooking userId={userId} trip={trip} onDone={refresh} />;

  const status = STATUS[booking.status] ?? STATUS.pending;
  return (
    <div className="grid gap-6">
      <p className={`rounded-2xl px-5 py-4 font-bold ring-1 ${status.tone}`}>{status.text}</p>
      <Travelers userId={userId} trip={trip} booking={booking} onChange={refresh} />
      <Payment userId={userId} trip={trip} booking={booking} onChange={refresh} />
    </div>
  );
}

function StartBooking({ userId, trip, onDone }: { userId: string; trip: Tables<"trip">; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!trip.registration_open) {
    return (
      <section className={card}>
        <h2 className="font-sans text-xl font-bold">ההרשמה סגורה כרגע</h2>
        <p className="mt-2 text-white/70">אפשר להשאיר פרטים ונעדכן כשתיפתח.</p>
      </section>
    );
  }

  const start = async () => {
    setBusy(true);
    setError(null);
    const { error } = await createClient().from("bookings").insert({ user_id: userId });
    setBusy(false);
    if (error) setError("לא הצלחנו לפתוח הרשמה. נסו שוב בעוד רגע.");
    else onDone();
  };

  return (
    <section className={card}>
      <h2 className="font-sans text-2xl font-bold">מתחילים הרשמה ל{trip.name}</h2>
      <p className="mt-3 leading-relaxed text-white/75">
        ממלאים את פרטי הנוסע הראשי ושל כל מי שמצטרף, מעלים צילומי דרכון ופוליסת ביטוח, ומשלמים בביט או
        בהעברה בנקאית. המקום נשמר אחרי התשלום הראשון. אפשר לעצור באמצע ולהמשיך מתי שנוח.
      </p>
      <button
        type="button"
        onClick={start}
        disabled={busy}
        className="mt-5 rounded-full bg-brand-cyan px-7 py-3 font-bold text-ink transition-colors hover:bg-white disabled:opacity-60"
      >
        {busy ? "פותחים..." : "מתחילים הרשמה"}
      </button>
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
    </section>
  );
}

function Travelers({
  userId,
  trip,
  booking,
  onChange,
}: {
  userId: string;
  trip: Tables<"trip">;
  booking: BookingWithDetails;
  onChange: () => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const travelers = [...booking.travelers].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const showNewForm = adding || travelers.length === 0;

  const remove = async (t: Traveler) => {
    if (!window.confirm(`להסיר את ${t.passport_name} מההזמנה?`)) return;
    const supabase = createClient();
    const files = booking.documents.filter((d) => d.traveler_id === t.id).map((d) => d.storage_path);
    if (files.length) await supabase.storage.from("documents").remove(files);
    await supabase.from("travelers").delete().eq("id", t.id);
    onChange();
  };

  return (
    <section className={card}>
      <h2 className="font-sans text-2xl font-bold">הנוסעים</h2>
      <p className="mt-1 text-sm text-white/60">הנוסע הראשי וכל מי שמצטרף אליו בהזמנה הזו.</p>

      <ul className="mt-5 grid gap-4">
        {travelers.map((t, i) => {
          const docs = booking.documents.filter((d) => d.traveler_id === t.id);
          const missing = missingItems(t, booking.documents);
          return (
            <li key={t.id} className="rounded-2xl bg-white/[.04] p-4 ring-1 ring-white/10 md:p-5">
              {editing === t.id ? (
                <TravelerForm
                  bookingId={booking.id}
                  traveler={t}
                  tripEndsOn={trip.ends_on}
                  onCancel={() => setEditing(null)}
                  onDone={() => {
                    setEditing(null);
                    onChange();
                  }}
                />
              ) : (
                <div className="grid gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-white/50">{i === 0 ? "נוסע ראשי" : `מלווה ${i}`}</p>
                      <p dir="ltr" className="text-right text-lg font-bold">
                        {t.passport_name}
                      </p>
                      <p className="text-sm text-white/60">
                        נולד/ה ב-{heDate(t.birth_date)} · <bdi>{t.phone}</bdi>
                      </p>
                    </div>
                    <div className="flex gap-3 text-sm">
                      <button type="button" onClick={() => setEditing(t.id)} className="underline underline-offset-4 hover:text-brand-cyan">
                        עריכה
                      </button>
                      <button type="button" onClick={() => remove(t)} className="text-white/60 underline underline-offset-4 hover:text-red-300">
                        הסרה
                      </button>
                    </div>
                  </div>

                  {missing.length > 0 ? (
                    <p className="rounded-xl bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
                      חסר עדיין: {missing.join(", ")}
                    </p>
                  ) : (
                    <p className="rounded-xl bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200">כל הפרטים והמסמכים התקבלו.</p>
                  )}

                  <DocumentList documents={docs} onChange={onChange} />
                  <div className="flex flex-wrap gap-2">
                    <UploadButton userId={userId} bookingId={booking.id} travelerId={t.id} kind="passport" label="העלאת צילום דרכון" onDone={onChange} />
                    <UploadButton userId={userId} bookingId={booking.id} travelerId={t.id} kind="insurance" label="העלאת פוליסת ביטוח" onDone={onChange} />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {showNewForm ? (
        <div className="mt-5 rounded-2xl bg-white/[.04] p-4 ring-1 ring-brand-cyan/30 md:p-5">
          <p className="mb-4 font-bold">{travelers.length === 0 ? "פרטי הנוסע הראשי" : "נוסע נוסף"}</p>
          <TravelerForm
            bookingId={booking.id}
            tripEndsOn={trip.ends_on}
            onCancel={travelers.length ? () => setAdding(false) : undefined}
            onDone={() => {
              setAdding(false);
              onChange();
            }}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mt-5 rounded-full px-6 py-3 font-bold ring-1 ring-white/30 transition-colors hover:bg-white/10"
        >
          + הוספת נוסע
        </button>
      )}
    </section>
  );
}

function Payment({
  userId,
  trip,
  booking,
  onChange,
}: {
  userId: string;
  trip: Tables<"trip">;
  booking: BookingWithDetails;
  onChange: () => void;
}) {
  const count = booking.travelers.length;
  const total = trip.price_ils * count;
  const paid = booking.payments.reduce((sum, p) => sum + p.amount_ils, 0);
  const left = Math.max(0, total - paid);
  const receipts = booking.documents.filter((d) => d.kind === "payment_receipt");
  const whatsapp = `https://wa.me/${site.contact.whatsapp}`;

  return (
    <section className={card}>
      <h2 className="font-sans text-2xl font-bold">תשלום</h2>
      {count === 0 ? (
        <p className="mt-2 text-white/70">הסכום לתשלום יופיע אחרי שתוסיפו את הנוסעים.</p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/5 p-3">
              <dt className="text-xs text-white/55">סה&quot;כ ({count} × {ils(trip.price_ils)})</dt>
              <dd dir="ltr" className="mt-1 text-xl font-bold">{ils(total)}</dd>
            </div>
            <div className="rounded-2xl bg-white/5 p-3">
              <dt className="text-xs text-white/55">שולם</dt>
              <dd dir="ltr" className="mt-1 text-xl font-bold text-emerald-300">{ils(paid)}</dd>
            </div>
            <div className="rounded-2xl bg-white/5 p-3">
              <dt className="text-xs text-white/55">נותר</dt>
              <dd dir="ltr" className="mt-1 text-xl font-bold text-amber-200">{ils(left)}</dd>
            </div>
          </dl>

          {booking.payments.length > 0 && (
            <ul className="mt-4 grid gap-1 text-sm text-white/70">
              {booking.payments.map((p, i) => (
                <li key={p.id}>
                  תשלום {i + 1}: <bdi dir="ltr">{ils(p.amount_ils)}</bdi> ב{METHOD[p.method] ?? p.method}, {heDate(p.paid_on)}
                </li>
              ))}
            </ul>
          )}

          {left > 0 && (
            <div className="mt-5 grid gap-3 rounded-2xl bg-white/[.04] p-4 ring-1 ring-white/10">
              <p className="font-bold">איך משלמים</p>
              <p className="text-sm text-white/70">
                אפשר לשלם עד {trip.max_payments} תשלומים. המקום נשמר אחרי התשלום הראשון.
              </p>
              {trip.bit_phone || trip.bank_details ? (
                <ul className="grid gap-2 text-sm">
                  {trip.bit_phone && (
                    <li>
                      <span className="font-bold">ביט:</span> <bdi dir="ltr">{trip.bit_phone}</bdi>
                    </li>
                  )}
                  {trip.bank_details && (
                    <li className="whitespace-pre-line">
                      <span className="font-bold">העברה בנקאית:</span> {trip.bank_details}
                    </li>
                  )}
                </ul>
              ) : (
                <p className="text-sm text-white/70">
                  פרטי התשלום יעודכנו כאן בקרוב. בינתיים אפשר{" "}
                  <a href={whatsapp} target="_blank" rel="noopener" className="font-bold text-brand-cyan underline underline-offset-4">
                    לפנות אלינו ב-WhatsApp
                  </a>
                  .
                </p>
              )}
              <p className="text-sm text-white/70">אחרי התשלום, העלו כאן צילום של האישור כדי שנוכל לאשר מהר.</p>
              <div>
                <UploadButton userId={userId} bookingId={booking.id} travelerId={null} kind="payment_receipt" label="העלאת אישור תשלום" onDone={onChange} />
              </div>
            </div>
          )}
          <div className="mt-4">
            <DocumentList documents={receipts} onChange={onChange} />
          </div>
        </>
      )}
    </section>
  );
}

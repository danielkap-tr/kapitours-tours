import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { site } from "@/content/site";
import { tripInfo } from "@/content/trip";
import { translations, type Locale } from "@/content/translations";

type RegistrationData = {
  name: string;
  phone: string;
  email: string;
  adults: number;
  children: number;
  childrenDetails?: Array<{ name?: string; age: string }>;
  notes: string;
  totalPrice: number;
  locale?: Locale;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendResendEmail(payload: {
  apiKey: string;
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
}) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${payload.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: payload.from,
      to: [payload.to],
      ...(payload.replyTo ? { reply_to: payload.replyTo } : {}),
      subject: payload.subject,
      html: payload.html,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errorText}`);
  }
}

export async function POST(request: NextRequest) {
  try {
    const data: RegistrationData = await request.json();

    if (!data.name?.trim() || !data.phone?.trim() || !data.email?.trim()) {
      return NextResponse.json(
        { success: false, error: "Name, phone, and email are required" },
        { status: 400 }
      );
    }

    const childrenDetails = Array.isArray(data.childrenDetails) ? data.childrenDetails : [];
    const childrenStr = childrenDetails
      .map((c) => (c.name ? `${c.name} (${c.age})` : `גיל ${c.age}`))
      .join(", ");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    const sheetsWebhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || "";
    const resendApiKey = process.env.RESEND_API_KEY || "";

    if (!supabaseUrl && !sheetsWebhookUrl && !resendApiKey) {
      console.error("Registration failed: no storage or email destination configured.");
      return NextResponse.json(
        {
          success: false,
          error: "Registration backend is not configured yet (Supabase / Google Sheets / Email)",
        },
        { status: 503 }
      );
    }

    let savedToSupabase = false;
    let savedToSheets = false;
    let emailSent = false;

    // 1. Save to Supabase
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { error: supabaseError } = await supabase.from("registrations").insert([
        {
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: data.email.trim(),
          adults: data.adults,
          children: data.children,
          children_details: childrenDetails,
          notes: data.notes?.trim() || "",
          total_price: data.totalPrice,
          created_at: new Date().toISOString(),
        },
      ]);

      if (supabaseError) {
        console.error("Supabase error:", supabaseError);
      } else {
        savedToSupabase = true;
      }
    }

    // 2. Append to Google Sheets via Apps Script Webhook
    if (sheetsWebhookUrl) {
      try {
        const sheetRes = await fetch(sheetsWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date: new Date().toLocaleString("he-IL"),
            name: data.name.trim(),
            phone: data.phone.trim(),
            email: data.email.trim(),
            adults: data.adults,
            children: data.children,
            totalPrice: data.totalPrice,
            notes: data.notes?.trim() || "",
            paymentStatus: "ממתין לתשלום",
          }),
        });
        if (!sheetRes.ok) {
          console.error("Google Sheets webhook error:", sheetRes.status, await sheetRes.text());
        } else {
          savedToSheets = true;
        }
      } catch (sheetError) {
        console.error("Google Sheets webhook error:", sheetError);
      }
    }

    // 3. Send emails via Resend
    if (resendApiKey) {
      const emailFrom = process.env.EMAIL_FROM || `${site.businessName} <onboarding@resend.dev>`;
      const notifyEmail = process.env.REGISTRATION_NOTIFY_EMAIL || site.contact.email;

      const safeName = escapeHtml(data.name.trim());
      const safePhone = escapeHtml(data.phone.trim());
      const safeEmail = escapeHtml(data.email.trim());
      const safeNotes = data.notes?.trim() ? escapeHtml(data.notes.trim()) : "";
      const safeChildren = childrenStr ? escapeHtml(childrenStr) : "";

      const agencyHtml = `
        <div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.7; color: #111827;">
          <h2 style="margin-bottom: 12px;">הרשמה חדשה ל${escapeHtml(site.tripName)}</h2>
          <p><strong>שם מלא:</strong> ${safeName}</p>
          <p><strong>טלפון:</strong> <span dir="ltr">${safePhone}</span></p>
          <p><strong>דוא&quot;ל:</strong> <span dir="ltr">${safeEmail}</span></p>
          <p><strong>מבוגרים:</strong> ${data.adults}</p>
          <p><strong>ילדים (עד גיל 12):</strong> ${data.children}${safeChildren ? ` (${safeChildren})` : ""}</p>
          <p><strong>סה&quot;כ לתשלום:</strong> ₪${data.totalPrice}</p>
          ${safeNotes ? `<p><strong>הערות:</strong> ${safeNotes}</p>` : ""}
        </div>
      `;

      const customerLocale: Locale = data.locale === "ru" ? "ru" : "he";
      const ct = translations[customerLocale];
      const customerSubject =
        customerLocale === "ru"
          ? `Подтверждение регистрации — ${ct.tripName}`
          : `אישור הרשמה - ${ct.tripName}`;

      const customerHtml =
        customerLocale === "ru"
          ? `
        <div dir="ltr" style="font-family: Arial, sans-serif; line-height: 1.7; color: #111827;">
          <h2 style="margin-bottom: 12px;">Спасибо за регистрацию на «${escapeHtml(ct.tripName)}»!</h2>
          <p>Здравствуйте, ${safeName}!</p>
          <p>Мы получили вашу заявку и будем рады видеть вас на экскурсии.</p>
          <div style="background: #f3f4f6; padding: 16px; border-radius: 12px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Дата:</strong> ${ct.dates.days} ${ct.dates.month}</p>
            <p style="margin: 4px 0;"><strong>Время:</strong> ${tripInfo.time}</p>
            <p style="margin: 4px 0;"><strong>Выезд:</strong> от ${escapeHtml(ct.departureLocation)}</p>
            <p style="margin: 4px 0;"><strong>Участники:</strong> ${ct.registrationForm.adultsCount(data.adults)}${data.children > 0 ? `, ${ct.registrationForm.childrenCount(data.children)}` : ""}</p>
            <p style="margin: 4px 0;"><strong>Итого к оплате:</strong> ₪${data.totalPrice}</p>
          </div>
          <p>По любым вопросам обращайтесь по телефону <span dir="ltr">${site.contact.phone}</span> или по почте ${site.contact.email}.</p>
          <p style="margin-top: 16px;">С уважением,<br />Команда ${escapeHtml(site.businessName)}</p>
        </div>
      `
          : `
        <div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.7; color: #111827;">
          <h2 style="margin-bottom: 12px;">תודה על ההרשמה ל${escapeHtml(site.tripName)}!</h2>
          <p>שלום ${safeName},</p>
          <p>קיבלנו את ההרשמה שלך ונשמח לראותך בטיול.</p>
          <div style="background: #f3f4f6; padding: 16px; border-radius: 12px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>תאריך:</strong> ${tripInfo.dates.days} ${tripInfo.dates.month}</p>
            <p style="margin: 4px 0;"><strong>שעות:</strong> ${tripInfo.time}</p>
            <p style="margin: 4px 0;"><strong>יציאה:</strong> מ${escapeHtml(tripInfo.departureLocation)}</p>
            <p style="margin: 4px 0;"><strong>משתתפים:</strong> ${data.adults} מבוגרים${data.children > 0 ? `, ${data.children} ילדים (עד גיל 12)` : ""}</p>
            <p style="margin: 4px 0;"><strong>סה&quot;כ לתשלום:</strong> ₪${data.totalPrice}</p>
          </div>
          <p>לכל שאלה ניתן לפנות אלינו בטלפון <span dir="ltr">${site.contact.phone}</span> או במייל ${site.contact.email}.</p>
          <p style="margin-top: 16px;">בברכה,<br />צוות ${escapeHtml(site.businessName)}</p>
        </div>
      `;

      const results = await Promise.allSettled([
        sendResendEmail({
          apiKey: resendApiKey,
          from: emailFrom,
          to: notifyEmail,
          replyTo: data.email.trim(),
          subject: `הרשמה חדשה: ${data.name.trim()} - ${site.tripName}`,
          html: agencyHtml,
        }),
        sendResendEmail({
          apiKey: resendApiKey,
          from: emailFrom,
          to: data.email.trim(),
          replyTo: site.contact.email,
          subject: customerSubject,
          html: customerHtml,
        }),
      ]);

      results.forEach((result, idx) => {
        if (result.status === "rejected") {
          console.error(`Email ${idx === 0 ? "agency" : "customer"} failed:`, result.reason);
        } else {
          emailSent = true;
        }
      });
    }

    if (!savedToSupabase && !savedToSheets && !emailSent) {
      return NextResponse.json(
        { success: false, error: "Failed to save or send registration" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        savedToSupabase,
        savedToSheets,
        emailSent,
        message: "Registration saved successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save registration" },
      { status: 500 }
    );
  }
}

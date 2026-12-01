import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { site } from "@/content/site";
import { tripInfo } from "@/content/trip";

type RegistrationData = {
  name: string;
  phone: string;
  email: string;
  adults: number;
  children: number;
  childrenDetails: Array<{ name?: string; age: string }>;
  notes: string;
  totalPrice: number;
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

    // Save to Supabase (if configured)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { error: supabaseError } = await supabase.from("registrations").insert([
        {
          name: data.name,
          phone: data.phone,
          email: data.email,
          adults: data.adults,
          children: data.children,
          children_details: childrenDetails,
          notes: data.notes,
          total_price: data.totalPrice,
          created_at: new Date().toISOString(),
        },
      ]);

      if (supabaseError) {
        console.error("Supabase error:", supabaseError);
      }
    }

    // Save to Google Sheets (if configured)
    const googleSheetId = process.env.GOOGLE_SHEET_ID || "";
    const googleApiKey = process.env.GOOGLE_API_KEY || "";
    if (googleSheetId && googleApiKey) {
      const values = [
        [
          new Date().toLocaleString("he-IL"),
          data.name,
          data.phone,
          data.email,
          data.adults,
          data.children,
          childrenStr || "-",
          `₪${data.totalPrice}`,
          data.notes,
        ],
      ];

      try {
        await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${googleSheetId}/values/A1:append?valueInputOption=USER_ENTERED&key=${googleApiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ values }),
          }
        );
      } catch (sheetError) {
        console.error("Google Sheets error:", sheetError);
      }
    }

    // Send emails via Resend (if configured)
    const resendApiKey = process.env.RESEND_API_KEY || "";
    const emailFrom = process.env.EMAIL_FROM || `${site.businessName} <onboarding@resend.dev>`;
    const notifyEmail = process.env.REGISTRATION_NOTIFY_EMAIL || site.contact.email;
    let emailSent = false;

    if (resendApiKey) {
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

      const customerHtml = `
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
          subject: `אישור הרשמה - ${site.tripName}`,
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
    } else {
      console.warn("RESEND_API_KEY is not configured; skipping email delivery");
    }

    return NextResponse.json(
      { success: true, emailSent, message: "Registration saved successfully" },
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

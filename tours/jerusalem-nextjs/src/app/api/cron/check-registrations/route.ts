import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

async function sendResendEmail(payload: {
  apiKey: string;
  from: string;
  to: string;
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
      subject: payload.subject,
      html: payload.html,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errorText}`);
  }
}

export async function GET(request: NextRequest) {
  // Read headers outside try/catch so Next.js 16 cacheComponents can cleanly mark this route dynamic.
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  try {
    // Verify the request is from Vercel Cron
    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    const resendApiKey = process.env.RESEND_API_KEY || "";
    const notifyEmail = process.env.REGISTRATION_NOTIFY_EMAIL || "";

    if (!supabaseUrl || !supabaseKey || !resendApiKey || !notifyEmail) {
      return NextResponse.json(
        { error: "Missing environment variables" },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get registrations from the last hour that haven't been notified yet
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    const { data: registrations, error: queryError } = await supabase
      .from("registrations")
      .select("*")
      .gte("created_at", oneHourAgo)
      .eq("notification_sent", false)
      .order("created_at", { ascending: false });

    if (queryError) {
      console.error("Supabase query error:", queryError);
      return NextResponse.json(
        { error: "Database query failed" },
        { status: 500 }
      );
    }

    if (!registrations || registrations.length === 0) {
      return NextResponse.json(
        { message: "No new registrations", count: 0 },
        { status: 200 }
      );
    }

    // Format email
    const registrationsList = registrations
      .map(
        (reg) =>
          `<tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${reg.name}</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;"><a href="tel:${reg.phone}">${reg.phone}</a></td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;"><a href="mailto:${reg.email}">${reg.email}</a></td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${reg.adults}</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${reg.children}</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">₪${reg.total_price}</td>
          </tr>`
      )
      .join("");

    const html = `
      <div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.7; color: #111827;">
        <h2 style="margin-bottom: 20px; color: #0C4DA2;">🎉 רישומים חדשים לטיול!</h2>
        <p style="font-size: 16px; margin-bottom: 20px;">
          <strong>${registrations.length}</strong> רישומים חדשים בשעה האחרונה
        </p>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #e5e7eb;">
          <thead>
            <tr style="background-color: #f3f4f6;">
              <th style="padding: 12px; text-align: right; border: 1px solid #e5e7eb; font-weight: bold;">שם</th>
              <th style="padding: 12px; text-align: right; border: 1px solid #e5e7eb; font-weight: bold;">טלפון</th>
              <th style="padding: 12px; text-align: right; border: 1px solid #e5e7eb; font-weight: bold;">דוא"ל</th>
              <th style="padding: 12px; text-align: center; border: 1px solid #e5e7eb; font-weight: bold;">מבוגרים</th>
              <th style="padding: 12px; text-align: center; border: 1px solid #e5e7eb; font-weight: bold;">ילדים</th>
              <th style="padding: 12px; text-align: right; border: 1px solid #e5e7eb; font-weight: bold;">סכום</th>
            </tr>
          </thead>
          <tbody>
            ${registrationsList}
          </tbody>
        </table>

        <p style="font-size: 14px; color: #666; margin-top: 20px;">
          <strong>סה"כ משתתפים:</strong> ${registrations.reduce((sum, r) => sum + r.adults + r.children, 0)}<br>
          <strong>סה"כ הכנסה:</strong> ₪${registrations.reduce((sum, r) => sum + r.total_price, 0)}
        </p>

        <p style="font-size: 12px; color: #999; margin-top: 30px;">
          בדוק את דוח המנהל המלא: <a href="https://kapitours-tours.vercel.app/admin/registrations" style="color: #0C4DA2;">דוח הרישומים</a>
        </p>
      </div>
    `;

    // Send email
    await sendResendEmail({
      apiKey: resendApiKey,
      from: "KapiTours <booking@kapitours.co.il>",
      to: notifyEmail,
      subject: `🎉 ${registrations.length} רישומים חדשים לטיול`,
      html,
    });

    // Mark registrations as notified
    const registrationIds = registrations.map((r) => r.id);
    const { error: updateError } = await supabase
      .from("registrations")
      .update({ notification_sent: true })
      .in("id", registrationIds);

    if (updateError) {
      console.error("Failed to mark notifications as sent:", updateError);
      // Don't fail the cron job, just log the error
    }

    return NextResponse.json(
      {
        message: "Email sent successfully",
        count: registrations.length,
        ids: registrationIds,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

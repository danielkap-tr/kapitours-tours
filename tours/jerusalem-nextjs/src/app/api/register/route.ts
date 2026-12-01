import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const googleSheetId = process.env.GOOGLE_SHEET_ID || "";
const googleApiKey = process.env.GOOGLE_API_KEY || "";

const supabase = createClient(supabaseUrl, supabaseKey);

type RegistrationData = {
  name: string;
  phone: string;
  email: string;
  adults: number;
  children: number;
  childrenDetails: Array<{ name: string; age: string }>;
  notes: string;
  totalPrice: number;
};

export async function POST(request: NextRequest) {
  try {
    const data: RegistrationData = await request.json();

    // Save to Supabase
    const { error: supabaseError } = await supabase.from("registrations").insert([
      {
        name: data.name,
        phone: data.phone,
        email: data.email,
        adults: data.adults,
        children: data.children,
        children_details: data.childrenDetails,
        notes: data.notes,
        total_price: data.totalPrice,
        created_at: new Date().toISOString(),
      },
    ]);

    if (supabaseError) {
      console.error("Supabase error:", supabaseError);
    }

    // Save to Google Sheets
    if (googleSheetId && googleApiKey) {
      const childrenStr = data.childrenDetails
        .map((c) => `${c.name} (${c.age})`)
        .join(", ");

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
        // Don't fail if sheets update fails
      }
    }

    return NextResponse.json(
      { success: true, message: "Registration saved successfully" },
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

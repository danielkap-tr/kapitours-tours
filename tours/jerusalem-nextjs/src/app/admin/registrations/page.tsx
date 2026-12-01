"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

type Registration = {
  id: string;
  name: string;
  phone: string;
  email: string;
  adults: number;
  children: number;
  children_details: Array<{ name?: string; age: string }>;
  notes: string;
  total_price: number;
  created_at: string;
};

export default function RegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const ADMIN_PASSWORD = "KAPITOURS2024";

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchRegistrations = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching registrations:", error);
      } else {
        setRegistrations(data || []);
      }
      setLoading(false);
    };

    fetchRegistrations();
  }, [isAuthenticated]);

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert("סיסמה שגויה");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-ink to-[#0a3a5a]">
        <div className="rounded-lg bg-white/10 p-8 shadow-lg backdrop-blur">
          <h1 className="mb-6 text-2xl font-bold text-white">דוח רשומים - כניסת אדמינים</h1>
          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="הכנס סיסמה"
              className="w-full rounded border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-white/50"
              onKeyPress={(e) => e.key === "Enter" && handleLogin()}
            />
            <button
              onClick={handleLogin}
              className="w-full rounded bg-brand-cyan px-4 py-2 font-bold text-ink hover:bg-white"
            >
              כניסה
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalAdults = registrations.reduce((sum, r) => sum + r.adults, 0);
  const totalChildren = registrations.reduce((sum, r) => sum + r.children, 0);
  const totalParticipants = totalAdults + totalChildren;
  const totalRevenue = registrations.reduce((sum, r) => sum + r.total_price, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-ink to-[#0a3a5a] p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-4xl font-bold text-white">📊 דוח רשומים</h1>

        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">סה"כ רשומים</p>
            <p className="text-3xl font-bold text-brand-cyan">{registrations.length}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">משתתפים</p>
            <p className="text-3xl font-bold text-brand-cyan">{totalParticipants}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">הכנסה כוללת</p>
            <p className="text-3xl font-bold text-green-400">₪{totalRevenue}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">מקומות פנויים</p>
            <p className="text-3xl font-bold text-yellow-400">{25 - totalParticipants}</p>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-white">טוען...</p>
        ) : registrations.length === 0 ? (
          <p className="text-center text-white">אין רשומים עדיין</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse rounded-lg bg-white/5 backdrop-blur">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="px-4 py-3 text-right text-white">תאריך</th>
                  <th className="px-4 py-3 text-right text-white">שם</th>
                  <th className="px-4 py-3 text-right text-white">טלפון</th>
                  <th className="px-4 py-3 text-right text-white">דוא"ל</th>
                  <th className="px-4 py-3 text-right text-white">מבוגרים</th>
                  <th className="px-4 py-3 text-right text-white">ילדים (עד גיל 12)</th>
                  <th className="px-4 py-3 text-right text-white">ילדים - שמות וגילים</th>
                  <th className="px-4 py-3 text-right text-white">סכום</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => (
                  <tr key={reg.id} className="border-b border-white/10 hover:bg-white/5">
                    <td className="px-4 py-3 text-white/80 text-sm">
                      {new Date(reg.created_at).toLocaleDateString("he-IL")}
                    </td>
                    <td className="px-4 py-3 text-white font-semibold">{reg.name}</td>
                    <td className="px-4 py-3 text-white/80 dir-ltr">{reg.phone}</td>
                    <td className="px-4 py-3 text-white/80 text-sm">{reg.email || "-"}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="rounded-full bg-brand-cyan/20 px-2 py-1 text-brand-cyan">
                        {reg.adults}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="rounded-full bg-yellow-500/20 px-2 py-1 text-yellow-400">
                        {reg.children}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/80 text-sm">
                      {reg.children_details && reg.children_details.length > 0
                        ? reg.children_details.map((c) => (c.name ? `${c.name} (${c.age})` : `גיל ${c.age}`)).join(", ")
                        : "-"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-bold text-green-400">₪{reg.total_price}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          onClick={() => setIsAuthenticated(false)}
          className="mt-8 rounded bg-red-500 px-4 py-2 font-bold text-white hover:bg-red-600"
        >
          התנתקות
        </button>
      </div>
    </div>
  );
}

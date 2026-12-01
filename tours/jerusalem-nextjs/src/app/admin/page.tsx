"use client";

import { useState } from "react";
import { tripInfo } from "@/content/trip";

export default function AdminDashboard() {
  const [adminPassword, setAdminPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const ADMIN_PASSWORD = "KAPITOURS2024"; // TODO: Change this password

  const handleLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert("סיסמה שגויה");
    }
  };

  const seatsLeftText = (left: number) =>
    left <= 0 ? "המסע מלא" : left === 1 ? "נותר מקום פנוי אחד" : `נותרו ${left} מקומות פנויים`;

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-lg bg-surface p-8 shadow-lg">
          <h1 className="mb-6 text-2xl font-bold text-ink">ניהול המסע - כניסת אדמינים</h1>
          <div className="space-y-4">
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="הכנס סיסמה"
              className="w-full rounded border border-border px-4 py-2"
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

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-4xl font-bold text-ink">📊 לוח בקרה של מנהל</h1>

        <div className="grid gap-6">
          {/* Seats Info Card */}
          <div className="rounded-lg bg-surface p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold text-ink">📍 מידע על הטיול</h2>
            <div className="space-y-3">
              <p className="text-lg">
                <strong>תאריך:</strong> {tripInfo.dates.days} {tripInfo.dates.month}
              </p>
              <p className="text-lg">
                <strong>שעות:</strong> {tripInfo.time}
              </p>
              <p className="text-lg">
                <strong>יציאה מ:</strong> {tripInfo.departureLocation}
              </p>
            </div>
          </div>

          {/* Seats Status Card */}
          <div className="rounded-lg bg-surface p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold text-ink">🪑 סטטוס מקומות</h2>
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-lg font-bold text-brand-cyan">
                  {seatsLeftText(tripInfo.seatsLeft)}
                </p>
                <div className="flex items-center gap-4">
                  <div className="relative h-8 w-full overflow-hidden rounded bg-border">
                    <div
                      className="h-full bg-brand-cyan transition-all"
                      style={{
                        width: `${((tripInfo.seatsTotal - tripInfo.seatsLeft) / tripInfo.seatsTotal) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-lg font-bold text-ink">
                    {tripInfo.seatsTotal - tripInfo.seatsLeft}/{tripInfo.seatsTotal}
                  </span>
                </div>
              </div>

              {tripInfo.seatsLeft === 0 && (
                <div className="rounded bg-red-100 p-4 text-red-800">
                  ⚠️ <strong>אזהרה:</strong> הטיול מלא! אין עוד מקומות פנויים.
                </div>
              )}

              {tripInfo.seatsLeft <= 3 && tripInfo.seatsLeft > 0 && (
                <div className="rounded bg-yellow-100 p-4 text-yellow-800">
                  ⚠️ <strong>הערה:</strong> רק {tripInfo.seatsLeft} מקום(ות) פנוי(ים) נשארו!
                </div>
              )}
            </div>
          </div>

          {/* Export Data Card */}
          <div className="rounded-lg bg-surface p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold text-ink">📥 ייצוא נתונים</h2>
            <p className="mb-4 text-gray-600">
              בעתיד: יהיה אפשר לייצא את רשימת הרשומים ל-CSV או Excel
            </p>
            <button
              disabled
              className="rounded bg-gray-300 px-4 py-2 font-bold text-gray-500 cursor-not-allowed"
            >
              ייצוא רשימה (בקרוב)
            </button>
          </div>
        </div>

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

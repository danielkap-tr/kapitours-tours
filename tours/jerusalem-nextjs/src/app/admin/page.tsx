"use client";

import { useState } from "react";
import Link from "next/link";
import { tripInfo } from "@/content/trip";
import { useLanguage } from "@/lib/i18n";

type Registration = {
  id: string;
  name: string;
  phone: string;
  email: string;
  adults: number;
  children: number;
  notes: string;
  total_price: number;
  created_at: string;
};

export default function AdminDashboard() {
  const { locale, t } = useLanguage();
  const [adminPassword, setAdminPassword] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRegistrations = async (pwd: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/registrations", {
        headers: { "x-admin-password": pwd },
      });

      if (res.status === 401) {
        setError(t.admin.wrongPassword);
        setIsAuthenticated(false);
        return;
      }

      const body = await res.json();
      if (!res.ok) {
        setError(body.error || t.admin.loadError);
        setIsAuthenticated(true);
        setAuthPassword(pwd);
        return;
      }

      setRegistrations(body.registrations || []);
      setIsAuthenticated(true);
      setAuthPassword(pwd);
    } catch {
      setError(t.admin.serverError);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loadRegistrations(adminPassword);
  };

  const handleExportCsv = () => {
    const c = t.admin.columns;
    const headers = [c.date, c.name, c.phone, c.email, c.adults, c.children, c.amount, c.notes];
    const dateLocale = locale === "ru" ? "ru-RU" : "he-IL";
    const rows = registrations.map((r) => [
      new Date(r.created_at).toLocaleString(dateLocale),
      r.name,
      r.phone,
      r.email || "",
      String(r.adults),
      String(r.children),
      `₪${r.total_price}`,
      r.notes || "",
    ]);

    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kapitours-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const seatsLeftText = (left: number) =>
    left <= 0 ? t.admin.seatsFull : left === 1 ? t.admin.seatOneLeft : t.admin.seatsLeft(left);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm rounded-lg bg-surface p-8 shadow-lg">
          <h1 className="mb-6 text-2xl font-bold text-ink">{t.admin.dashboardLoginTitle}</h1>
          <div className="space-y-4">
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder={t.admin.passwordPlaceholder}
              required
              className="w-full rounded border border-border px-4 py-2"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-brand-cyan px-4 py-2 font-bold text-ink hover:opacity-90 disabled:opacity-60"
            >
              {loading ? t.admin.connecting : t.admin.login}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const totalParticipants = registrations.reduce((sum, r) => sum + r.adults + r.children, 0);
  const seatsLeft = Math.max(0, tripInfo.seatsTotal - totalParticipants);
  const filledPercent = Math.min(100, (totalParticipants / tripInfo.seatsTotal) * 100);

  return (
    <div className="min-h-screen bg-background p-8 pt-24">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-bold text-ink">{t.admin.dashboardTitle}</h1>
          <div className="flex gap-3">
            <button
              onClick={() => loadRegistrations(authPassword)}
              disabled={loading}
              className="rounded border border-border bg-surface px-4 py-2 text-sm font-bold text-ink hover:bg-gray-100"
            >
              {loading ? t.admin.refreshing : t.admin.refresh}
            </button>
            <Link
              href="/admin/registrations"
              className="rounded bg-ink px-4 py-2 text-sm font-bold text-white hover:opacity-90"
            >
              {t.admin.viewTable}
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-800">{error}</div>
        )}

        <div className="grid gap-6">
          {/* Seats Info Card */}
          <div className="rounded-lg bg-surface p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold text-ink">{t.admin.tripInfoTitle}</h2>
            <div className="space-y-3">
              <p className="text-lg">
                <strong>{t.admin.dateLabel}</strong> {t.dates.days} {t.dates.month}
              </p>
              <p className="text-lg">
                <strong>{t.admin.hoursLabel}</strong> <span dir="ltr">{tripInfo.time}</span>
              </p>
              <p className="text-lg">
                <strong>{t.admin.departureLabel}</strong> {t.departureLocation}
              </p>
            </div>
          </div>

          {/* Seats Status Card */}
          <div className="rounded-lg bg-surface p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold text-ink">{t.admin.seatsStatusTitle}</h2>
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-lg font-bold text-brand-cyan">{seatsLeftText(seatsLeft)}</p>
                <div className="flex items-center gap-4">
                  <div className="relative h-8 w-full overflow-hidden rounded bg-border">
                    <div
                      className="h-full bg-brand-cyan transition-all"
                      style={{ width: `${filledPercent}%` }}
                    />
                  </div>
                  <span className="text-lg font-bold text-ink">
                    {totalParticipants}/{tripInfo.seatsTotal}
                  </span>
                </div>
              </div>

              {seatsLeft === 0 && (
                <div className="rounded bg-red-100 p-4 text-red-800">
                  ⚠️ <strong>{t.admin.fullWarningTitle}</strong> {t.admin.fullWarningText}
                </div>
              )}

              {seatsLeft <= 3 && seatsLeft > 0 && (
                <div className="rounded bg-yellow-100 p-4 text-yellow-800">
                  ⚠️ <strong>{t.admin.fewLeftTitle}</strong> {t.admin.fewLeftText(seatsLeft)}
                </div>
              )}
            </div>
          </div>

          {/* Export Data Card */}
          <div className="rounded-lg bg-surface p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold text-ink">{t.admin.exportTitle}</h2>
            <p className="mb-4 text-gray-600">
              {t.admin.exportDescription(registrations.length, totalParticipants)}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleExportCsv}
                disabled={registrations.length === 0}
                className="rounded bg-brand-cyan px-4 py-2 font-bold text-ink hover:opacity-90 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                {t.admin.exportCsv}
              </button>
              <Link
                href="/admin/registrations"
                className="rounded border border-border px-4 py-2 font-bold text-ink hover:bg-gray-100"
              >
                {t.admin.openFullReport}
              </Link>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            setIsAuthenticated(false);
            setAuthPassword("");
            setAdminPassword("");
            setRegistrations([]);
          }}
          className="mt-8 rounded bg-red-500 px-4 py-2 font-bold text-white hover:bg-red-600"
        >
          {t.admin.logout}
        </button>
      </div>
    </div>
  );
}

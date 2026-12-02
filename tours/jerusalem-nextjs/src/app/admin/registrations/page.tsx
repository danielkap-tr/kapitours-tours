"use client";

import { useState } from "react";
import { tripInfo } from "@/content/trip";
import { useLanguage } from "@/lib/i18n";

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
  const { locale, t } = useLanguage();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateLocale = locale === "ru" ? "ru-RU" : "he-IL";

  const fetchRegistrations = async (pwd: string) => {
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
    fetchRegistrations(password);
  };

  const handleExportCsv = () => {
    const c = t.admin.columns;
    const headers = [c.date, c.name, c.phone, c.email, c.adults, c.children, c.amount, c.notes];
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

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-ink to-[#0a3a5a] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl bg-white/10 p-8 shadow-lg backdrop-blur"
        >
          <h1 className="mb-6 text-2xl font-bold text-white">{t.admin.registrationsLoginTitle}</h1>
          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.admin.passwordPlaceholder}
              required
              className="w-full rounded border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-white/50 focus:border-brand-cyan focus:outline-none"
            />
            {error && <p className="text-sm text-red-300">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-brand-cyan px-4 py-2 font-bold text-ink hover:bg-white disabled:opacity-60"
            >
              {loading ? t.admin.connecting : t.admin.login}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const totalAdults = registrations.reduce((sum, r) => sum + r.adults, 0);
  const totalChildren = registrations.reduce((sum, r) => sum + r.children, 0);
  const totalParticipants = totalAdults + totalChildren;
  const totalRevenue = registrations.reduce((sum, r) => sum + r.total_price, 0);
  const alignClass = locale === "he" ? "text-right" : "text-left";

  return (
    <div className="min-h-screen bg-gradient-to-b from-ink to-[#0a3a5a] p-6 pt-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-bold text-white">{t.admin.registrationsTitle}</h1>
          <div className="flex gap-3">
            <button
              onClick={() => fetchRegistrations(authPassword)}
              disabled={loading}
              className="rounded-lg bg-white/15 px-4 py-2 text-sm font-bold text-white hover:bg-white/25"
            >
              {loading ? t.admin.refreshing : t.admin.refresh}
            </button>
            <button
              onClick={handleExportCsv}
              disabled={registrations.length === 0}
              className="rounded-lg bg-brand-cyan px-4 py-2 text-sm font-bold text-ink hover:bg-white disabled:opacity-50"
            >
              {t.admin.exportCsv}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-500/20 p-4 text-sm text-red-200 ring-1 ring-red-400/40">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">{t.admin.totalRegistrations}</p>
            <p className="text-3xl font-bold text-brand-cyan">{registrations.length}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">{t.admin.participants}</p>
            <p className="text-3xl font-bold text-brand-cyan">{totalParticipants}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">{t.admin.totalRevenue}</p>
            <p className="text-3xl font-bold text-green-400">₪{totalRevenue}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
            <p className="text-white/60">{t.admin.seatsAvailable}</p>
            <p className="text-3xl font-bold text-yellow-400">
              {Math.max(0, tripInfo.seatsTotal - totalParticipants)}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-white">{t.admin.loading}</p>
        ) : registrations.length === 0 ? (
          <p className="text-center text-white/80">{t.admin.noRegistrations}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse rounded-lg bg-white/5 backdrop-blur">
              <thead>
                <tr className="border-b border-white/20">
                  <th className={`px-4 py-3 ${alignClass} text-white`}>{t.admin.columns.date}</th>
                  <th className={`px-4 py-3 ${alignClass} text-white`}>{t.admin.columns.name}</th>
                  <th className={`px-4 py-3 ${alignClass} text-white`}>{t.admin.columns.phone}</th>
                  <th className={`px-4 py-3 ${alignClass} text-white`}>{t.admin.columns.email}</th>
                  <th className="px-4 py-3 text-center text-white">{t.admin.columns.adults}</th>
                  <th className="px-4 py-3 text-center text-white">{t.admin.columns.children}</th>
                  <th className={`px-4 py-3 ${alignClass} text-white`}>{t.admin.columns.notes}</th>
                  <th className={`px-4 py-3 ${alignClass} text-white`}>{t.admin.columns.amount}</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => (
                  <tr key={reg.id} className="border-b border-white/10 hover:bg-white/5">
                    <td className="px-4 py-3 text-white/80 text-sm whitespace-nowrap">
                      {new Date(reg.created_at).toLocaleString(dateLocale)}
                    </td>
                    <td className="px-4 py-3 text-white font-semibold">{reg.name}</td>
                    <td className="px-4 py-3 text-white/80" dir="ltr">
                      {reg.phone}
                    </td>
                    <td className="px-4 py-3 text-white/80 text-sm" dir="ltr">
                      {reg.email || "-"}
                    </td>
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
                    <td className="px-4 py-3 text-white/80 text-sm">{reg.notes || "-"}</td>
                    <td className={`px-4 py-3 ${alignClass}`}>
                      <span className="font-bold text-green-400">₪{reg.total_price}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          onClick={() => {
            setIsAuthenticated(false);
            setAuthPassword("");
            setPassword("");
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

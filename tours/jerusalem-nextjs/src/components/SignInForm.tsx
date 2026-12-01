"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { AuthError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

// Seconds before another code can be requested (matches the project's
// auth.email.max_frequency).
const RESEND_AFTER = 60;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function errorText(error: AuthError) {
  switch (error.code) {
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "נשלח קוד לפני רגע. אפשר לבקש קוד חדש בעוד דקה.";
    case "otp_expired":
      return "הקוד שגוי או שפג תוקפו. נסו שוב, או בקשו קוד חדש.";
    case "email_address_invalid":
      return "כתובת המייל לא תקינה.";
    // Until our own email sender is connected, Supabase only mails the
    // project's team members.
    case "email_address_not_authorized":
      return "כרגע לא ניתן לשלוח קוד לכתובת הזו. נסו שוב מאוחר יותר או צרו קשר בוואטסאפ.";
    default:
      return "משהו השתבש. נסו שוב בעוד רגע.";
  }
}

// Passwordless sign-in: the customer enters an email, gets a 6-digit code by
// email and types it here. A new account is created on the first sign-in.
export function SignInForm() {
  const router = useRouter();
  const linkFailed = useSearchParams().get("error") === "link";
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(
    linkFailed ? "הקישור מהמייל לא תקין או שפג תוקפו. בקשו קוד חדש." : null,
  );
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const sendCode = async (address: string) => {
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email: address,
      options: {
        shouldCreateUser: true,
        // Used when the email carries a link instead of (or as well as) the code.
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });
    setBusy(false);
    if (error) {
      setError(errorText(error));
      return false;
    }
    setWait(RESEND_AFTER);
    return true;
  };

  const onEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!EMAIL_RE.test(address)) {
      setError("נא למלא כתובת מייל תקינה.");
      return;
    }
    setEmail(address);
    if (await sendCode(address)) setStep("code");
  };

  const onCode = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\D/g, "");
    if (token.length !== 6) {
      setError("הקוד מורכב מ-6 ספרות.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.verifyOtp({ email, token, type: "email" });
    if (error) {
      setBusy(false);
      setError(errorText(error));
      return;
    }
    router.replace("/account");
    router.refresh();
  };

  const field =
    "w-full rounded-xl bg-white/10 px-4 py-3 text-white ring-1 ring-white/15 outline-none transition placeholder:text-white/40 focus:bg-white/15 focus:ring-2 focus:ring-brand-cyan";
  const button =
    "w-full rounded-full bg-brand-cyan px-7 py-3.5 font-bold text-ink transition-colors hover:bg-white disabled:opacity-60";

  return (
    <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 md:p-8">
      {step === "email" ? (
        <form noValidate onSubmit={onEmail} className="grid gap-4">
          <label htmlFor="signin-email" className="font-bold">
            כתובת מייל
          </label>
          <input
            id="signin-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={`${field} text-right`}
          />
          <button type="submit" disabled={busy} className={button}>
            {busy ? "שולחים..." : "שליחת קוד כניסה"}
          </button>
        </form>
      ) : (
        <form noValidate onSubmit={onCode} className="grid gap-4">
          <p className="text-white/80">
            שלחנו קוד בן 6 ספרות ל-<bdi className="font-bold text-white">{email}</bdi>. הקלידו אותו
            כאן:
          </p>
          <label htmlFor="signin-code" className="sr-only">
            קוד כניסה
          </label>
          <input
            id="signin-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            dir="ltr"
            autoFocus
            required
            placeholder="••••••"
            className={`${field} text-center text-2xl tracking-[0.5em]`}
          />
          <button type="submit" disabled={busy} className={button}>
            {busy ? "בודקים..." : "כניסה"}
          </button>
          <div className="flex items-center justify-between text-sm text-white/60">
            <button
              type="button"
              disabled={busy || wait > 0}
              onClick={() => sendCode(email)}
              className="underline underline-offset-4 hover:text-white disabled:no-underline disabled:opacity-60"
            >
              {wait > 0 ? `קוד חדש בעוד ${wait} שניות` : "שליחת קוד חדש"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError(null);
              }}
              className="underline underline-offset-4 hover:text-white"
            >
              מייל אחר
            </button>
          </div>
          <p className="text-xs text-white/45">
            לא מוצאים את המייל? כדאי לבדוק גם בתיקיית הספאם או בקידומי מכירות.
          </p>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}

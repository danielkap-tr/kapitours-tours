"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await createClient().auth.signOut();
        router.replace("/");
        router.refresh();
      }}
      className="rounded-full px-5 py-2.5 text-sm font-bold ring-1 ring-white/30 transition-colors hover:bg-white/10"
    >
      יציאה
    </button>
  );
}

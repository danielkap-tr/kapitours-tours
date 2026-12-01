import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";

// Supabase client for Client Components. The URL and publishable key are
// public by design; the data is protected by row-level security in the
// database, not by keeping these secret.
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

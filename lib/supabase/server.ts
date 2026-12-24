import { createClient } from "@supabase/supabase-js";

/** Server-side Supabase client for API routes (no browser cookies needed). */
export function createServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }

  // Always use service role key for API routes — bypasses RLS entirely.
  // This is safe because API routes run server-side only (never exposed to clients).
  const key = serviceRoleKey || anonKey;

  if (!key) {
    throw new Error(
      "Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_ANON_KEY (and optionally SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  return createClient(url, key);
}

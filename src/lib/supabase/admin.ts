import { createClient } from "@supabase/supabase-js";

// SERVER-ONLY client using the service role key. This bypasses
// Row Level Security by design — it is the trusted backend.
// NEVER import this file from a "use client" component; the
// service role key must never reach the browser bundle.
export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Supabase env vars missing. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"
    );
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

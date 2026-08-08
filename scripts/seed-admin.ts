// Run with: npm run seed:admin -- --clerk-id user_XXXX --email you@example.com --name "Your Name"
//
// Usage:
//   1. Deploy / run the app and sign in once via /sign-in with an email
//      that's in your ADMIN_EMAILS env var. You'll land on /not-admin —
//      that's expected, the `admins` table is still empty.
//   2. Grab your Clerk user id from the Clerk dashboard → Users.
//   3. Run this script with that id + your email to insert the row that
//      powers per-admin lead assignment / audit trail.
//
// This does NOT grant dashboard access by itself — access is controlled
// by ADMIN_EMAILS (see src/lib/auth/isAdmin.ts). This script only backs
// the `admins` table used for assignment + activity attribution.

import { config } from "dotenv";
config({ path: ".env.local" });

import { createClient } from "@supabase/supabase-js";

function arg(name: string): string | undefined {
  const idx = process.argv.indexOf(`--${name}`);
  return idx !== -1 ? process.argv[idx + 1] : undefined;
}

async function main() {
  const clerkId = arg("clerk-id");
  const email = arg("email");
  const name = arg("name") ?? email;
  const role = arg("role") ?? "super_admin";

  if (!clerkId || !email) {
    console.error("Usage: npm run seed:admin -- --clerk-id user_XXXX --email you@example.com [--name \"Your Name\"]");
    process.exit(1);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in your environment (.env.local).");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  const { data, error } = await supabase
    .from("admins")
    .upsert(
      { clerk_user_id: clerkId, email: email.toLowerCase(), full_name: name, role },
      { onConflict: "clerk_user_id" }
    )
    .select()
    .single();

  if (error) {
    console.error("Failed to seed admin:", error.message);
    process.exit(1);
  }

  console.log("✅ Admin row ready:", data);
  console.log("Make sure this email is also listed in ADMIN_EMAILS in your environment variables.");
}

main();

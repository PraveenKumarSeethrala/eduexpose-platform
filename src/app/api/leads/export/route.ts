import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/isAdmin";
import { leadsToCsv } from "@/lib/utils/csv";
import type { Lead } from "@/types/lead";

export const runtime = "nodejs";

// GET /api/leads/export?status=&domain=&q=&range=
// Same filters as the list endpoint, but streams every matching row
// (no pagination cap) as a downloadable CSV — used by the "Export CSV"
// button in the admin dashboard. Excel export reuses this same file
// (a .csv opens natively in Excel with the UTF-8 BOM already applied
// in leadsToCsv), avoiding a second binary-format code path for now.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const domain = searchParams.get("domain");
  const q = searchParams.get("q");

  const supabase = getSupabaseAdmin();
  let query = supabase.from("leads").select("*").order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  if (domain) query = query.eq("interested_domain", domain);
  if (q) {
    query = query.or(
      `full_name.ilike.%${q}%,email.ilike.%${q}%,mobile_number.ilike.%${q}%,lead_code.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const csv = leadsToCsv((data ?? []) as Lead[]);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="eduexpose-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

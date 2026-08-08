import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/isAdmin";
import { LEAD_STATUSES } from "@/types/lead";

export const runtime = "nodejs";

const statusValues = LEAD_STATUSES.map((s) => s.value) as [string, ...string[]];

const patchSchema = z.object({
  status: z.enum(statusValues).optional(),
  full_name: z.string().min(2).max(100).optional(),
  mobile_number: z.string().min(6).max(15).optional(),
  email: z.string().email().optional(),
  college_name: z.string().min(2).max(150).optional(),
  branch: z.string().min(2).max(100).optional(),
  career_goal: z.string().max(200).nullable().optional(),
  assigned_admin_id: z.string().uuid().nullable().optional(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();

  const [{ data: lead, error }, { data: notes }, { data: activity }] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).single(),
    supabase.from("lead_notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("lead_activity").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
  ]);

  if (error || !lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  return NextResponse.json({ lead, notes: notes ?? [], activity: activity ?? [] });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload", issues: parsed.error.flatten() }, { status: 422 });
  }
  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: adminRow } = await supabase
    .from("admins")
    .select("id")
    .eq("clerk_user_id", admin.clerkUserId)
    .maybeSingle();

  const { data: updated, error } = await supabase
    .from("leads")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: error?.message ?? "Update failed" }, { status: 500 });
  }

  // Status changes are auto-logged by a DB trigger; log everything else
  // (edits, assignment) explicitly here so the activity feed is complete.
  const nonStatusFields = Object.keys(parsed.data).filter((k) => k !== "status");
  if (nonStatusFields.length > 0) {
    await supabase.from("lead_activity").insert({
      lead_id: id,
      admin_id: adminRow?.id ?? null,
      activity_type: "edited",
      details: { fields: nonStatusFields },
    });
  }

  return NextResponse.json({ lead: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("leads").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

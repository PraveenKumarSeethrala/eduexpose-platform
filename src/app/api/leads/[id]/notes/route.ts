import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/isAdmin";

export const runtime = "nodejs";

const noteSchema = z.object({ body: z.string().trim().min(1, "Note can't be empty").max(2000) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Note text is required" }, { status: 422 });
  }

  const supabase = getSupabaseAdmin();
  const { data: adminRow } = await supabase
    .from("admins")
    .select("id")
    .eq("clerk_user_id", admin.clerkUserId)
    .maybeSingle();

  const { data: note, error } = await supabase
    .from("lead_notes")
    .insert({ lead_id: id, admin_id: adminRow?.id ?? null, body: parsed.data.body })
    .select()
    .single();

  if (error || !note) {
    return NextResponse.json({ error: error?.message ?? "Could not save note" }, { status: 500 });
  }

  await supabase.from("lead_activity").insert({
    lead_id: id,
    admin_id: adminRow?.id ?? null,
    activity_type: "note_added",
    details: { note_id: note.id },
  });

  return NextResponse.json({ note }, { status: 201 });
}

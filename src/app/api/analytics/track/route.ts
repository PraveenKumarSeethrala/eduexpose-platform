import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const ALLOWED_EVENTS = new Set(["page_view", "form_view", "form_start", "form_submit", "form_error"]);

// Deliberately permissive and best-effort: this powers admin-dashboard
// funnel charts, not anything security- or billing-sensitive, so a
// failure here should never surface an error to the visitor.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventName = typeof body.event_name === "string" ? body.event_name : "";

    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    await supabase.from("analytics_events").insert({
      event_name: eventName,
      page_path: typeof body.page_path === "string" ? body.page_path.slice(0, 300) : null,
      session_id: typeof body.session_id === "string" ? body.session_id.slice(0, 100) : null,
      metadata: typeof body.metadata === "object" && body.metadata !== null ? body.metadata : {},
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

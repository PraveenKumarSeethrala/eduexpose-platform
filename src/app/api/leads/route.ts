import { NextRequest, NextResponse } from "next/server";
import { leadFormSchema } from "@/lib/validations/lead";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { generateLeadCode } from "@/lib/utils/leadId";
import { detectDevice } from "@/lib/utils/utm";
import { checkRateLimit } from "@/lib/utils/rateLimit";
import { triggerLeadWebhook } from "@/lib/webhook/trigger";
import { sendConfirmationEmail } from "@/lib/email/sendConfirmation";
import { requireAdmin } from "@/lib/auth/isAdmin";
import type { Lead } from "@/types/lead";

export const runtime = "nodejs";

// ----------------------------------------------------------------------
// GET /api/leads — admin-only, paginated + filterable lead listing.
// Powers the /admin/leads table: search, status filter, domain filter,
// date range, pagination. Every field an AI agent or automation would
// also need is returned here, so this same endpoint can later back a
// voice-agent "who should I call next" query (Phase 4).
// ----------------------------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 20)));
  const status = searchParams.get("status");
  const domain = searchParams.get("domain");
  const q = searchParams.get("q");
  const range = searchParams.get("range"); // 'today' | 'week' | 'month'

  const supabase = getSupabaseAdmin();
  let query = supabase.from("leads").select("*", { count: "exact" }).order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  if (domain) query = query.eq("interested_domain", domain);
  if (q) {
    query = query.or(
      `full_name.ilike.%${q}%,email.ilike.%${q}%,mobile_number.ilike.%${q}%,lead_code.ilike.%${q}%,college_name.ilike.%${q}%`
    );
  }
  if (range) {
    const now = new Date();
    const since = new Date(now);
    if (range === "today") since.setHours(0, 0, 0, 0);
    if (range === "week") since.setDate(now.getDate() - 7);
    if (range === "month") since.setDate(now.getDate() - 30);
    query = query.gte("created_at", since.toISOString());
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ leads: data, total: count ?? 0, page, pageSize });
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  const { success } = checkRateLimit(ip);
  if (!success) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = leadFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form for errors.", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const values = parsed.data;

  // Honeypot tripped — silently pretend success so bots don't learn
  // anything, but never actually store the submission.
  if (values.website) {
    return NextResponse.json({ leadCode: generateLeadCode() }, { status: 201 });
  }

  const supabase = getSupabaseAdmin();
  const userAgent = req.headers.get("user-agent");
  const leadCode = generateLeadCode();

  const { data: inserted, error } = await supabase
    .from("leads")
    .insert({
      lead_code: leadCode,
      full_name: values.full_name,
      mobile_number: values.mobile_number,
      email: values.email,
      college_name: values.college_name,
      branch: values.branch,
      current_year: values.current_year,
      interested_domain: values.interested_domain,
      preferred_language: values.preferred_language,
      career_goal: values.career_goal || null,
      preferred_contact_time: values.preferred_contact_time || null,
      message: values.message || null,
      consent_given: values.consent_given,
      ip_address: ip,
      user_agent: userAgent,
      device_type: detectDevice(userAgent),
      referral_source: values.referral_source || null,
      utm_source: values.utm_source || null,
      utm_medium: values.utm_medium || null,
      utm_campaign: values.utm_campaign || null,
      utm_term: values.utm_term || null,
      utm_content: values.utm_content || null,
      landing_page: values.landing_page || null,
      status: "new",
    })
    .select()
    .single<Lead>();

  if (error || !inserted) {
    console.error("Failed to insert lead:", error);
    return NextResponse.json(
      { error: "We couldn't save your application. Please try again in a moment." },
      { status: 500 }
    );
  }

  await supabase.from("lead_activity").insert({
    lead_id: inserted.id,
    activity_type: "created",
    details: { source: "website_form" },
  });

  // Fire-and-forget: neither of these should block or fail the user's
  // submission response. Both are logged internally for debugging.
  const [webhookOk, emailResult] = await Promise.all([
    triggerLeadWebhook(inserted),
    sendConfirmationEmail(values, leadCode),
  ]);

  await supabase
    .from("leads")
    .update({
      webhook_delivered: webhookOk,
      confirmation_email_sent: emailResult.sent,
    })
    .eq("id", inserted.id);

  await supabase.from("analytics_events").insert({
    event_name: "form_submit",
    page_path: values.landing_page ?? null,
    metadata: { domain: values.interested_domain, utm_source: values.utm_source ?? null },
  });

  return NextResponse.json({ leadCode }, { status: 201 });
}

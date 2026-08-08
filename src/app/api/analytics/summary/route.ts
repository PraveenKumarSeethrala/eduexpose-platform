import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/isAdmin";
import type { Lead, LeadStatus } from "@/types/lead";

export const runtime = "nodejs";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);

  const [{ count: todayCount }, { count: weekCount }, { count: monthCount }, { count: totalCount }, { data: recent }, { data: funnel }] =
    await Promise.all([
      supabase.from("leads").select("*", { count: "exact", head: true }).gte("created_at", startOfToday.toISOString()),
      supabase.from("leads").select("*", { count: "exact", head: true }).gte("created_at", sevenDaysAgo.toISOString()),
      supabase.from("leads").select("*", { count: "exact", head: true }).gte("created_at", thirtyDaysAgo.toISOString()),
      supabase.from("leads").select("*", { count: "exact", head: true }),
      supabase
        .from("leads")
        .select("status,interested_domain,created_at")
        .gte("created_at", thirtyDaysAgo.toISOString()),
      supabase
        .from("analytics_events")
        .select("event_name")
        .gte("created_at", thirtyDaysAgo.toISOString()),
    ]);

  const byStatus: Record<string, number> = {};
  const byDomain: Record<string, number> = {};
  const byDay: Record<string, number> = {};

  (recent as Pick<Lead, "status" | "interested_domain" | "created_at">[] | null)?.forEach((lead) => {
    byStatus[lead.status] = (byStatus[lead.status] ?? 0) + 1;
    byDomain[lead.interested_domain] = (byDomain[lead.interested_domain] ?? 0) + 1;
    const day = lead.created_at.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + 1;
  });

  const funnelCounts: Record<string, number> = {};
  (funnel as { event_name: string }[] | null)?.forEach((e) => {
    funnelCounts[e.event_name] = (funnelCounts[e.event_name] ?? 0) + 1;
  });

  return NextResponse.json({
    today: todayCount ?? 0,
    last7Days: weekCount ?? 0,
    last30Days: monthCount ?? 0,
    total: totalCount ?? 0,
    byStatus: Object.entries(byStatus).map(([status, count]) => ({ status: status as LeadStatus, count })),
    byDomain: Object.entries(byDomain)
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    byDay: Object.entries(byDay)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    funnel: {
      views: funnelCounts.form_view ?? 0,
      submits: funnelCounts.form_submit ?? 0,
    },
  });
}

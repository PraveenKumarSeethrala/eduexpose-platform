"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Users, CalendarDays, CalendarRange, Layers } from "lucide-react";
import { StatCard } from "@/components/admin/stat-card";

interface Summary {
  today: number;
  last7Days: number;
  last30Days: number;
  total: number;
  byStatus: { status: string; count: number }[];
  byDomain: { domain: string; count: number }[];
  byDay: { date: string; count: number }[];
  funnel: { views: number; submits: number };
}

const PIE_COLORS = ["#3B2FD4", "#FF6A2B", "#17A673", "#0EA5E9", "#F59E0B", "#EF4444", "#8B5CF6", "#64748B", "#10B981"];

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/summary")
      .then((r) => r.json())
      .then(setSummary)
      .finally(() => setLoading(false));
  }, []);

  const conversionRate =
    summary && summary.funnel.views > 0
      ? ((summary.funnel.submits / summary.funnel.views) * 100).toFixed(1)
      : null;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink dark:text-white">Dashboard</h1>
      <p className="mt-1 text-sm text-ink/50 dark:text-white/40">
        Live view of every lead captured from the website — updates as soon as someone applies.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Today" value={loading ? "…" : summary?.today ?? 0} icon={CalendarDays} tone="indigo" />
        <StatCard label="Last 7 days" value={loading ? "…" : summary?.last7Days ?? 0} icon={CalendarRange} tone="signal" />
        <StatCard label="Last 30 days" value={loading ? "…" : summary?.last30Days ?? 0} icon={Layers} tone="mint" />
        <StatCard label="All time" value={loading ? "…" : summary?.total ?? 0} icon={Users} tone="indigo" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-bold text-ink dark:text-white">Leads over last 30 days</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.byDay ?? []}>
                <CartesianGrid vertical={false} stroke="#E4E6F5" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={28} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B2FD4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-bold text-ink dark:text-white">Status distribution (30d)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={summary?.byStatus ?? []} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {(summary?.byStatus ?? []).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-bold text-ink dark:text-white">Top domains (30d)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.byDomain ?? []} layout="vertical" margin={{ left: 12 }}>
                <CartesianGrid horizontal={false} stroke="#E4E6F5" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="domain" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#FF6A2B" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-bold text-ink dark:text-white">Form funnel (30d)</h2>
          <div className="mt-6 space-y-4">
            <FunnelRow label="Form views" value={summary?.funnel.views ?? 0} max={summary?.funnel.views ?? 1} />
            <FunnelRow label="Submissions" value={summary?.funnel.submits ?? 0} max={summary?.funnel.views ?? 1} />
          </div>
          {conversionRate && (
            <p className="mt-5 text-sm text-ink/60 dark:text-white/40">
              Conversion rate: <span className="font-bold text-ink dark:text-white">{conversionRate}%</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function FunnelRow({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.max(4, (value / max) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-ink/50 dark:text-white/40">
        <span>{label}</span>
        <span className="font-semibold text-ink dark:text-white">{value}</span>
      </div>
      <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-indigo transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

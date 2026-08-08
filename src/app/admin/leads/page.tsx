"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, Download, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/types/lead";
import { domains as domainConfig } from "@/data/site-content";
import { Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/stat-card";

const PAGE_SIZE = 20;

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [domain, setDomain] = useState("");
  const [range, setRange] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (domain) params.set("domain", domain);
    if (range) params.set("range", range);

    const res = await fetch(`/api/leads?${params.toString()}`);
    const data = await res.json();
    setLeads(data.leads ?? []);
    setTotal(data.total ?? 0);
    setLoading(false);
  }, [page, q, status, domain, range]);

  useEffect(() => {
    const t = setTimeout(load, 300); // debounce search/filter changes
    return () => clearTimeout(t);
  }, [load]);

  const updateStatus = async (id: string, newStatus: LeadStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
  };

  const exportCsv = () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (domain) params.set("domain", domain);
    window.open(`/api/leads/export?${params.toString()}`, "_blank");
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink dark:text-white">Leads</h1>
          <p className="mt-1 text-sm text-ink/50 dark:text-white/40">{total} total</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button size="sm" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
          <Input
            placeholder="Search name, email, mobile, lead code…"
            className="pl-9"
            value={q}
            onChange={(e) => { setPage(1); setQ(e.target.value); }}
          />
        </div>
        <Select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </Select>
        <Select value={domain} onChange={(e) => { setPage(1); setDomain(e.target.value); }}>
          <option value="">All domains</option>
          {domainConfig.map((d) => (
            <option key={d.slug} value={d.title}>{d.title}</option>
          ))}
        </Select>
        <div className="sm:col-span-4">
          <div className="flex gap-2">
            {[
              { label: "All time", value: "" },
              { label: "Today", value: "today" },
              { label: "7 days", value: "week" },
              { label: "30 days", value: "month" },
            ].map((r) => (
              <button
                key={r.value}
                onClick={() => { setPage(1); setRange(r.value); }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  range === r.value ? "bg-ink text-white" : "bg-slate-100 text-ink/60 hover:bg-slate-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-ink/40 dark:border-slate-800">
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Domain</th>
                <th className="px-4 py-3">College</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Applied</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ink/40">Loading…</td>
                </tr>
              )}
              {!loading && leads.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ink/40">No leads match these filters.</td>
                </tr>
              )}
              {!loading &&
                leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/leads/${lead.id}`} className="font-semibold text-ink hover:text-indigo dark:text-white">
                        {lead.full_name}
                      </Link>
                      <p className="text-xs text-ink/40">{lead.email} · {lead.mobile_number}</p>
                    </td>
                    <td className="px-4 py-3 text-ink/70 dark:text-white/60">{lead.interested_domain}</td>
                    <td className="px-4 py-3 text-ink/70 dark:text-white/60">{lead.college_name}</td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.status}
                        onChange={(e) => updateStatus(lead.id, e.target.value as LeadStatus)}
                        className="rounded-lg border-0 bg-transparent text-xs font-semibold focus-ring"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                      <div className="mt-1"><StatusBadge status={lead.status} /></div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-ink/40">
                      {new Date(lead.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="text-xs text-ink/40">Page {page} of {totalPages}</span>
          <div className="flex gap-1.5">
            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Trash2, Send, Mail, Phone, GraduationCap, Globe, MonitorSmartphone } from "lucide-react";
import type { Lead, LeadNote, LeadActivity, LeadStatus } from "@/types/lead";
import { LEAD_STATUSES } from "@/types/lead";
import { Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/stat-card";

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<Lead | null>(null);
  const [notes, setNotes] = useState<LeadNote[]>([]);
  const [activity, setActivity] = useState<LeadActivity[]>([]);
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch(`/api/leads/${id}`);
    if (res.ok) {
      const data = await res.json();
      setLead(data.lead);
      setNotes(data.notes);
      setActivity(data.activity);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (status: LeadStatus) => {
    setLead((prev) => (prev ? { ...prev, status } : prev));
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const addNote = async () => {
    if (!noteText.trim()) return;
    setSavingNote(true);
    const res = await fetch(`/api/leads/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: noteText }),
    });
    if (res.ok) {
      setNoteText("");
      load();
    }
    setSavingNote(false);
  };

  const deleteLead = async () => {
    if (!confirm("Delete this lead permanently? This cannot be undone.")) return;
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    window.location.href = "/admin/leads";
  };

  if (loading) return <p className="text-sm text-ink/40">Loading…</p>;
  if (!lead) return <p className="text-sm text-ink/40">Lead not found.</p>;

  return (
    <div className="max-w-4xl">
      <Link href="/admin/leads" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/50 hover:text-indigo dark:text-white/40">
        <ArrowLeft className="h-4 w-4" /> All leads
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink dark:text-white">{lead.full_name}</h1>
          <p className="mt-1 font-mono text-xs text-ink/40">{lead.lead_code}</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={lead.status} onChange={(e) => updateStatus(e.target.value as LeadStatus)} className="w-40">
            {LEAD_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
          <Button variant="outline" size="sm" onClick={deleteLead} className="border-signal/30 text-signal-dark hover:bg-signal-light">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-sm font-bold text-ink dark:text-white">Applicant details</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <Field icon={Mail} label="Email" value={lead.email} />
              <Field icon={Phone} label="Mobile" value={lead.mobile_number} />
              <Field icon={GraduationCap} label="College" value={lead.college_name} />
              <Field icon={GraduationCap} label="Branch / Year" value={`${lead.branch} · ${lead.current_year}`} />
              <Field icon={Globe} label="Domain" value={lead.interested_domain} />
              <Field icon={Globe} label="Language" value={lead.preferred_language} />
              {lead.career_goal && <Field icon={GraduationCap} label="Career Goal" value={lead.career_goal} span />}
              {lead.message && <Field icon={Mail} label="Message" value={lead.message} span />}
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-sm font-bold text-ink dark:text-white">Capture metadata</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <Field icon={MonitorSmartphone} label="Device" value={lead.device_type ?? "—"} />
              <Field icon={Globe} label="IP" value={lead.ip_address ?? "—"} />
              <Field icon={Globe} label="Referral" value={lead.referral_source ?? "direct"} />
              <Field icon={Globe} label="UTM Source" value={lead.utm_source ?? "—"} />
              <Field icon={Globe} label="UTM Campaign" value={lead.utm_campaign ?? "—"} />
              <Field icon={Globe} label="Landing Page" value={lead.landing_page ?? "—"} />
            </dl>
            <div className="mt-4 flex gap-4 text-xs text-ink/40">
              <span>Webhook: {lead.webhook_delivered ? "✅ delivered" : "⏳ pending / not configured"}</span>
              <span>Email: {lead.confirmation_email_sent ? "✅ sent" : "⏳ pending / not configured"}</span>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-sm font-bold text-ink dark:text-white">Activity timeline</h2>
            <ul className="mt-4 space-y-3">
              {activity.length === 0 && <li className="text-sm text-ink/40">No activity yet.</li>}
              {activity.map((a) => (
                <li key={a.id} className="flex items-start gap-3 text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo" />
                  <div>
                    <p className="text-ink dark:text-white/80">
                      <span className="font-semibold capitalize">{a.activity_type.replace("_", " ")}</span>
                      {a.activity_type === "status_changed" && (
                        <> — {String((a.details as { from?: string }).from)} → {String((a.details as { to?: string }).to)}</>
                      )}
                    </p>
                    <p className="text-xs text-ink/40">{new Date(a.created_at).toLocaleString("en-IN")}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-sm font-bold text-ink dark:text-white">Notes</h2>
            <div className="mt-3 space-y-3">
              <Textarea
                placeholder="Add a note about this lead…"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="min-h-[80px]"
              />
              <Button size="sm" onClick={addNote} loading={savingNote} className="w-full">
                <Send className="h-3.5 w-3.5" /> Add note
              </Button>
            </div>

            <ul className="mt-5 space-y-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              {notes.length === 0 && <li className="text-sm text-ink/40">No notes yet.</li>}
              {notes.map((n) => (
                <li key={n.id} className="text-sm">
                  <p className="text-ink/80 dark:text-white/70">{n.body}</p>
                  <p className="mt-1 text-xs text-ink/35">{new Date(n.created_at).toLocaleString("en-IN")}</p>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 p-5 text-xs text-ink/40 dark:border-slate-700">
            <StatusBadge status={lead.status} /> is stored the same way this whole record is — so a future
            voice agent or WhatsApp automation reads and updates leads through this exact API, not a separate
            system.
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  value,
  span,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  span?: boolean;
}) {
  return (
    <div className={span ? "col-span-2" : undefined}>
      <dt className="flex items-center gap-1.5 text-xs text-ink/40">
        <Icon className="h-3.5 w-3.5" /> {label}
      </dt>
      <dd className="mt-0.5 break-words text-ink dark:text-white/80">{value}</dd>
    </div>
  );
}

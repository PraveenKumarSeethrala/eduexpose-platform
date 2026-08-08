import { cn } from "@/lib/utils/cn";
import type { LeadStatus } from "@/types/lead";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "indigo",
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "indigo" | "signal" | "mint";
}) {
  const toneClasses = {
    indigo: "bg-indigo-light text-indigo-dark",
    signal: "bg-signal-light text-signal-dark",
    mint: "bg-mint-light text-mint",
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", toneClasses)}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-4 font-display text-2xl font-extrabold text-ink dark:text-white">{value}</p>
      <p className="text-sm text-ink/50 dark:text-white/40">{label}</p>
    </div>
  );
}

const statusStyles: Record<LeadStatus, string> = {
  new: "bg-slate-100 text-slate-700",
  hot: "bg-red-50 text-red-700",
  warm: "bg-orange-50 text-orange-700",
  cold: "bg-sky-50 text-sky-700",
  interested: "bg-mint-light text-mint",
  follow_up: "bg-amber-50 text-amber-700",
  not_interested: "bg-slate-100 text-slate-500",
  call_later: "bg-indigo-light text-indigo-dark",
  enrolled: "bg-emerald-100 text-emerald-800",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize", statusStyles[status])}>
      {status.replace("_", " ")}
    </span>
  );
}

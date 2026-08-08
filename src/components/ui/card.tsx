import { cn } from "@/lib/utils/cn";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[0_1px_2px_rgba(17,18,26,0.04)] transition-all duration-300",
        className
      )}
      {...props}
    />
  );
}

const badgeTones = {
  neutral: "bg-slate-100 text-slate-700",
  indigo: "bg-indigo-light text-indigo-dark",
  signal: "bg-signal-light text-signal-dark",
  mint: "bg-mint-light text-mint",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        badgeTones[tone],
        className
      )}
      {...props}
    />
  );
}

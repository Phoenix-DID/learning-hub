import { LucideIcon } from "lucide-react";

type StatTone = "emerald" | "amber" | "sky" | "violet" | "rose";

const toneStyles: Record<StatTone, { bg: string; text: string; ring: string }> = {
  emerald: {
    bg: "bg-emerald-500/12",
    text: "text-emerald-600 dark:text-emerald-400",
    ring: "ring-emerald-500/20",
  },
  amber: {
    bg: "bg-amber-500/12",
    text: "text-amber-600 dark:text-amber-400",
    ring: "ring-amber-500/20",
  },
  sky: {
    bg: "bg-sky-500/12",
    text: "text-sky-600 dark:text-sky-400",
    ring: "ring-sky-500/20",
  },
  violet: {
    bg: "bg-violet-500/12",
    text: "text-violet-600 dark:text-violet-400",
    ring: "ring-violet-500/20",
  },
  rose: {
    bg: "bg-rose-500/12",
    text: "text-rose-600 dark:text-rose-400",
    ring: "ring-rose-500/20",
  },
};

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: StatTone;
  subtitle?: string;
  testId?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "emerald",
  subtitle,
  testId,
}: StatCardProps) {
  const style = toneStyles[tone];

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md"
      data-testid={testId ?? `stat-${label.toLowerCase().replace(/\s/g, "-")}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${style.bg} ${style.text} ${style.ring} transition-transform duration-200 group-hover:scale-105`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

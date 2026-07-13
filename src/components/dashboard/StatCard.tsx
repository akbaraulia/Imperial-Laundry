import type { ReactNode } from "react";

type Variant = "default" | "blue" | "green" | "amber" | "red" | "gold" | "violet";

const variantStyles: Record<
  Variant,
  { border: string; iconBg: string; valueColor: string; noteColor: string }
> = {
  default: {
    border: "stat-card-blue",
    iconBg: "bg-blue-50 text-blue-600",
    valueColor: "text-slate-900",
    noteColor: "text-blue-600",
  },
  blue: {
    border: "stat-card-blue",
    iconBg: "bg-blue-50 text-blue-600",
    valueColor: "text-blue-700",
    noteColor: "text-blue-600",
  },
  green: {
    border: "stat-card-green",
    iconBg: "bg-emerald-50 text-emerald-600",
    valueColor: "text-emerald-700",
    noteColor: "text-emerald-600",
  },
  amber: {
    border: "stat-card-amber",
    iconBg: "bg-amber-50 text-amber-600",
    valueColor: "text-amber-700",
    noteColor: "text-amber-600",
  },
  red: {
    border: "stat-card-red",
    iconBg: "bg-red-50 text-red-600",
    valueColor: "text-red-700",
    noteColor: "text-red-600",
  },
  gold: {
    border: "stat-card-gold",
    iconBg: "bg-amber-50 text-amber-700",
    valueColor: "text-amber-800",
    noteColor: "text-amber-700",
  },
  violet: {
    border: "stat-card-violet",
    iconBg: "bg-violet-50 text-violet-600",
    valueColor: "text-violet-700",
    noteColor: "text-violet-600",
  },
};

export function StatCard({
  label,
  value,
  note,
  icon,
  variant = "default",
}: {
  label: string;
  value?: number;
  note?: string;
  icon?: ReactNode;
  variant?: Variant;
}) {
  const styles = variantStyles[variant];

  return (
    <div
      className={`group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-200/60 ${styles.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        {icon ? (
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} transition group-hover:scale-110`}>
            {icon}
          </span>
        ) : null}
      </div>
      {typeof value === "number" ? (
        <p className={`mt-3 text-3xl font-extrabold tabular-nums ${styles.valueColor}`}>{value}</p>
      ) : null}
      {note ? (
        <p className={`mt-2 text-sm font-bold ${styles.noteColor}`}>{note}</p>
      ) : null}
    </div>
  );
}

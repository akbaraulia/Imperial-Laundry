import type { UserRole } from "@/generated/prisma/client";

type BadgeVariant =
  | "active"
  | "inactive"
  | "owner"
  | "admin"
  | "cashier"
  | "operator"
  | "regular"
  | "express"
  | "kilogram"
  | "piece"
  | "default";

const styles: Record<BadgeVariant, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
  owner: "bg-blue-50 text-blue-700 ring-blue-200",
  admin: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  cashier: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  operator: "bg-amber-50 text-amber-700 ring-amber-200",
  regular: "bg-slate-100 text-slate-700 ring-slate-200",
  express: "bg-red-50 text-red-700 ring-red-200",
  kilogram: "bg-violet-50 text-violet-700 ring-violet-200",
  piece: "bg-teal-50 text-teal-700 ring-teal-200",
  default: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: BadgeVariant }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${styles[variant]}`}>
      {children}
    </span>
  );
}

export function roleBadgeVariant(role: UserRole): BadgeVariant {
  return role.toLowerCase() as BadgeVariant;
}

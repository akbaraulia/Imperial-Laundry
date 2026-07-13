import { LogOut } from "lucide-react";
import type { UserRole } from "@/generated/prisma/client";
import { logoutAction } from "@/app/actions/auth-actions";
import { getRoleLabel } from "@/lib/auth/permissions";

const roleColors: Partial<Record<UserRole, string>> = {
  ADMIN: "bg-violet-100 text-violet-700",
  OWNER: "bg-amber-100 text-amber-700",
  CASHIER: "bg-blue-100 text-blue-700",
  OPERATOR: "bg-emerald-100 text-emerald-700",
};

const avatarGradients: Partial<Record<UserRole, string>> = {
  ADMIN: "from-violet-500 to-purple-600",
  OWNER: "from-amber-500 to-orange-500",
  CASHIER: "from-blue-500 to-indigo-600",
  OPERATOR: "from-emerald-500 to-teal-600",
};

export function UserMenu({ name, role }: { name: string; role: UserRole }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const gradient = avatarGradients[role] ?? "from-slate-500 to-slate-600";
  const roleColor = roleColors[role] ?? "bg-slate-100 text-slate-600";

  return (
    <div className="flex items-center gap-3">
      {/* Avatar */}
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-xs font-bold text-white shadow-md`}
      >
        {initials}
      </div>

      {/* Name + role */}
      <div className="hidden text-left sm:block">
        <p className="text-sm font-semibold text-slate-900">{name}</p>
        <span className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${roleColor}`}>
          {getRoleLabel(role)}
        </span>
      </div>

      {/* Logout */}
      <form action={logoutAction}>
        <button
          type="submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
        >
          <LogOut size={14} aria-hidden />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </form>
    </div>
  );
}

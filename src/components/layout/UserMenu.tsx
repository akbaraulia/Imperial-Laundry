import { LogOut } from "lucide-react";
import type { UserRole } from "@/generated/prisma/client";
import { logoutAction } from "@/app/actions/auth-actions";
import { getRoleLabel } from "@/lib/auth/permissions";

export function UserMenu({ name, role }: { name: string; role: UserRole }) {
  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold text-slate-950">{name}</p>
        <p className="text-xs text-slate-500">{getRoleLabel(role)}</p>
      </div>
      <form action={logoutAction}>
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <LogOut size={16} aria-hidden />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </form>
    </div>
  );
}

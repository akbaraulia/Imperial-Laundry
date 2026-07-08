import { UserMenu } from "@/components/layout/UserMenu";
import type { UserRole } from "@/generated/prisma/client";

export function Topbar({ user }: { user: { name: string; role: UserRole } }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Operasional Internal</p>
        <h1 className="text-base font-semibold text-slate-950">Laundry Management System</h1>
      </div>
      <UserMenu name={user.name} role={user.role} />
    </header>
  );
}

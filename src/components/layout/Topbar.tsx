import { UserMenu } from "@/components/layout/UserMenu";
import type { UserRole } from "@/generated/prisma/client";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { hasPermission, PERMISSIONS } from "@/lib/auth/permissions";
import { NotificationService } from "@/services/NotificationService";

export async function Topbar({ user }: { user: { id: number; name: string; role: UserRole } }) {
  const notificationService = new NotificationService();
  const canViewNotifications = hasPermission(user, PERMISSIONS.VIEW_NOTIFICATIONS);
  if (canViewNotifications) await notificationService.dispatchOverdueOrderNotifications();
  const latest = canViewNotifications ? await notificationService.getLatest(user.id, 5) : [];
  const unreadCount = canViewNotifications ? await notificationService.getUnreadCount(user.id) : 0;
  const latestWithHref = latest.map((item) => ({
    ...item,
    href: notificationService.getReferencePath(item.referenceType, item.referenceId),
  }));

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Operasional Internal</p>
        <h1 className="text-base font-semibold text-slate-950">Laundry Management System</h1>
      </div>
      <div className="flex items-center gap-3">
        {canViewNotifications ? <NotificationBell unreadCount={unreadCount} latest={latestWithHref} /> : null}
        <UserMenu name={user.name} role={user.role} />
      </div>
    </header>
  );
}

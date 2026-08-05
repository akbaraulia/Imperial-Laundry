import { UserMenu } from "@/components/layout/UserMenu";
import { brandConfig } from "@/config/brand";
import type { UserRole } from "@/generated/prisma/client";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { hasPermission, PERMISSIONS } from "@/lib/auth/permissions";
import { NotificationService } from "@/services/NotificationService";

interface BrandInfo {
  name: string;
  shortName: string;
  logoPath?: string | null;
}

export async function Topbar({
  user,
  brandInfo,
}: {
  user: { id: number; name: string; role: UserRole };
  brandInfo?: BrandInfo;
}) {
  const notificationService = new NotificationService();
  const canViewNotifications = hasPermission(user, PERMISSIONS.VIEW_NOTIFICATIONS);
  if (canViewNotifications) await notificationService.dispatchOverdueOrderNotifications();
  const latest = canViewNotifications ? await notificationService.getLatest(user.id, 5) : [];
  const unreadCount = canViewNotifications ? await notificationService.getUnreadCount(user.id) : 0;
  const latestWithHref = latest.map((item) => ({
    ...item,
    href: notificationService.getReferencePath(item.referenceType, item.referenceId),
  }));

  const name = brandInfo?.name || brandConfig.productName;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm shadow-slate-200/50 backdrop-blur-xl lg:px-6">
      {/* Left: title */}
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
          Operasional Internal
        </p>
        <h1 className="text-sm font-bold text-slate-900 sm:text-base">
          {name}
        </h1>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {canViewNotifications ? (
          <NotificationBell unreadCount={unreadCount} latest={latestWithHref} />
        ) : null}
        <UserMenu name={user.name} role={user.role} />
      </div>
    </header>
  );
}

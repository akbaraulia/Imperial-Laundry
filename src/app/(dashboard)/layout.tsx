import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { hasPermission } from "@/lib/auth/permissions";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { navigationItems } from "@/components/layout/navigation";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import { getDictionary } from "@/lib/i18n";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireCurrentUser();
  let profile = null;
  try {
    profile = await new BusinessProfileService().getProfile();
  } catch {
    // Fallback if db initializing
  }

  const locale = (profile?.locale as "id" | "en") || "id";
  const dict = getDictionary(locale);

  const navLabelMap: Record<string, string> = {
    "/dashboard": dict.nav.dashboard,
    "/orders": dict.nav.orders,
    "/complaints": dict.nav.complaints,
    "/notifications": dict.nav.notifications,
    "/reports": dict.nav.reports,
    "/customers": dict.nav.customers,
    "/services": dict.nav.services,
    "/business-profile": dict.nav.businessProfile,
    "/users": dict.nav.users,
    "/audit-logs": dict.nav.auditLogs,
  };

  const items = navigationItems
    .filter((item) => hasPermission(user, item.permission))
    .map((item) => ({ ...item, label: navLabelMap[item.href] ?? item.label }));

  const brandInfo = {
    name: profile?.businessName || "LaundryFlow",
    shortName: profile?.shortName || "LF",
    logoPath: profile?.logoPath || null,
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar items={items} brandInfo={brandInfo} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} brandInfo={brandInfo} />
        <main className="flex-1 px-4 py-6 pb-28 lg:px-8 lg:py-8 lg:pb-8">{children}</main>
      </div>
      <MobileNavigation items={items} />
    </div>
  );
}

import { PERMISSIONS, type Permission } from "@/lib/auth/permissions";

export type NavigationItem = {
  label: string;
  href: string;
  permission: Permission;
  iconKey: "dashboard" | "orders" | "customers" | "services" | "business" | "users" | "audit" | "complaints" | "reports" | "notifications";
};

export const navigationItems: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", permission: PERMISSIONS.VIEW_DASHBOARD, iconKey: "dashboard" },
  { label: "Pesanan", href: "/orders", permission: PERMISSIONS.VIEW_ORDERS, iconKey: "orders" },
  { label: "Komplain", href: "/complaints", permission: PERMISSIONS.VIEW_COMPLAINTS, iconKey: "complaints" },
  { label: "Notifikasi", href: "/notifications", permission: PERMISSIONS.VIEW_NOTIFICATIONS, iconKey: "notifications" },
  { label: "Laporan", href: "/reports", permission: PERMISSIONS.VIEW_REPORTS, iconKey: "reports" },
  { label: "Pelanggan", href: "/customers", permission: PERMISSIONS.VIEW_CUSTOMERS, iconKey: "customers" },
  { label: "Layanan Laundry", href: "/services", permission: PERMISSIONS.VIEW_SERVICES, iconKey: "services" },
  { label: "Profil Bisnis", href: "/business-profile", permission: PERMISSIONS.MANAGE_BUSINESS_PROFILE, iconKey: "business" },
  { label: "Pengguna", href: "/users", permission: PERMISSIONS.MANAGE_USERS, iconKey: "users" },
  { label: "Audit Log", href: "/audit-logs", permission: PERMISSIONS.VIEW_AUDIT_LOG, iconKey: "audit" },
];

import type { UserRole } from "@/generated/prisma/client";

export const PERMISSIONS = {
  MANAGE_USERS: "MANAGE_USERS",
  MANAGE_BUSINESS_PROFILE: "MANAGE_BUSINESS_PROFILE",
  MANAGE_CUSTOMERS: "MANAGE_CUSTOMERS",
  VIEW_CUSTOMERS: "VIEW_CUSTOMERS",
  MANAGE_SERVICES: "MANAGE_SERVICES",
  VIEW_SERVICES: "VIEW_SERVICES",
  VIEW_AUDIT_LOG: "VIEW_AUDIT_LOG",
  VIEW_DASHBOARD: "VIEW_DASHBOARD",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const rolePermissions: Record<UserRole, Permission[]> = {
  OWNER: Object.values(PERMISSIONS),
  ADMIN: [
    PERMISSIONS.MANAGE_CUSTOMERS,
    PERMISSIONS.VIEW_CUSTOMERS,
    PERMISSIONS.MANAGE_SERVICES,
    PERMISSIONS.VIEW_SERVICES,
    PERMISSIONS.MANAGE_BUSINESS_PROFILE,
    PERMISSIONS.VIEW_AUDIT_LOG,
    PERMISSIONS.VIEW_DASHBOARD,
  ],
  CASHIER: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.MANAGE_CUSTOMERS,
    PERMISSIONS.VIEW_CUSTOMERS,
    PERMISSIONS.VIEW_SERVICES,
  ],
  OPERATOR: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_CUSTOMERS,
    PERMISSIONS.VIEW_SERVICES,
  ],
};

export function hasPermission(user: { role: UserRole }, permission: Permission) {
  return rolePermissions[user.role].includes(permission);
}

export function getRoleLabel(role: UserRole) {
  const labels: Record<UserRole, string> = {
    OWNER: "Pemilik",
    ADMIN: "Admin",
    CASHIER: "Kasir",
    OPERATOR: "Operator",
  };
  return labels[role];
}

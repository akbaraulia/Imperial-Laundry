import "server-only";

import { redirect } from "next/navigation";
import type { UserRole } from "@/generated/prisma/client";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { AuthorizationError } from "@/lib/errors/AppError";
export { getRoleLabel, hasPermission, PERMISSIONS, type Permission } from "@/lib/auth/permission-definitions";
import { hasPermission, type Permission } from "@/lib/auth/permission-definitions";

export async function requirePermission(permission: Permission) {
  const user = await requireCurrentUser();
  if (!hasPermission(user, permission)) {
    redirect("/dashboard");
  }
  return user;
}

export function assertPermission(user: { role: UserRole }, permission: Permission) {
  if (!hasPermission(user, permission)) {
    throw new AuthorizationError();
  }
}

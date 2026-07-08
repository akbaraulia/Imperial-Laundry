import type { UserRole } from "@/generated/prisma/client";

export function canAlterTargetUser(actorRole: UserRole, actorId: number, target: { id: number; role: UserRole }) {
  void actorId;
  if (actorRole === "OWNER") return true;
  if (target.role === "OWNER") return false;
  return true;
}

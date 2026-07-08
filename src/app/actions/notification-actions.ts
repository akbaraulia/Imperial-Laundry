"use server";

import { revalidatePath } from "next/cache";
import { AuditAction } from "@/generated/prisma/client";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { AuditLogService } from "@/services/AuditLogService";
import { NotificationService } from "@/services/NotificationService";

export async function markNotificationReadAction(notificationId: number) {
  const actor = await requirePermission(PERMISSIONS.VIEW_NOTIFICATIONS);
  await new NotificationService().markAsRead(idSchema.parse(notificationId), actor.id);
  await new AuditLogService().log({
    userId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "Notification",
    entityId: notificationId,
    description: "Menandai notifikasi sebagai dibaca.",
  });
  revalidatePath("/notifications");
}

export async function markAllNotificationsReadAction() {
  const actor = await requirePermission(PERMISSIONS.VIEW_NOTIFICATIONS);
  await new NotificationService().markAllAsRead(actor.id);
  await new AuditLogService().log({
    userId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "Notification",
    entityId: actor.id,
    description: "Menandai semua notifikasi sebagai dibaca.",
  });
  revalidatePath("/notifications");
}

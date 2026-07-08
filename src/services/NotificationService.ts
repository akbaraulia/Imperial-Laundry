import "server-only";

import type { NotificationReferenceType, NotificationType, UserRole } from "@/generated/prisma/client";
import { UserStatus } from "@/generated/prisma/client";
import { getNotificationReferencePath } from "@/domain/notifications/NotificationReference";
import { prisma } from "@/lib/prisma";

type NotificationInput = {
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  referenceType?: NotificationReferenceType | null;
  referenceId?: number | null;
};

export class NotificationService {
  async notifyUser(input: NotificationInput) {
    const existing = await prisma.notification.findFirst({
      where: {
        userId: input.userId,
        type: input.type,
        referenceType: input.referenceType ?? null,
        referenceId: input.referenceId ?? null,
        isRead: false,
      },
    });
    if (existing) return existing;
    return prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        referenceType: input.referenceType ?? null,
        referenceId: input.referenceId ?? null,
      },
    });
  }

  async notifyUsers(userIds: number[], input: Omit<NotificationInput, "userId">) {
    const uniqueIds = [...new Set(userIds)];
    return Promise.all(uniqueIds.map((userId) => this.notifyUser({ ...input, userId })));
  }

  async notifyRole(roles: UserRole[], input: Omit<NotificationInput, "userId">) {
    const users = await prisma.user.findMany({
      where: { role: { in: roles }, status: UserStatus.ACTIVE },
      select: { id: true },
    });
    return this.notifyUsers(users.map((user) => user.id), input);
  }

  async markAsRead(notificationId: number, userId: number) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: number) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async getUnreadCount(userId: number) {
    return prisma.notification.count({ where: { userId, isRead: false } });
  }

  async getLatest(userId: number, take = 5) {
    return prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take });
  }

  getReferencePath(referenceType: NotificationReferenceType | null, referenceId: number | null) {
    return getNotificationReferencePath(referenceType, referenceId);
  }

  async dispatchOverdueOrderNotifications() {
    const now = new Date();
    const overdueOrders = await prisma.order.findMany({
      where: {
        estimatedCompletionAt: { lt: now },
        status: { notIn: ["COMPLETED", "CANCELLED"] },
      },
      select: { id: true, invoiceNumber: true },
      take: 25,
    });

    for (const order of overdueOrders) {
      await this.notifyRole(["OWNER", "ADMIN"], {
        type: "ORDER_OVERDUE",
        title: "Pesanan terlambat",
        message: `Pesanan ${order.invoiceNumber} melewati estimasi selesai.`,
        referenceType: "ORDER",
        referenceId: order.id,
      });
    }
  }
}

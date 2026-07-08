import type { NotificationReferenceType } from "@/generated/prisma/client";

export function getNotificationReferencePath(referenceType: NotificationReferenceType | null, referenceId: number | null) {
  if (!referenceType || !referenceId) return "/notifications";
  if (referenceType === "ORDER") return `/orders/${referenceId}`;
  if (referenceType === "COMPLAINT") return `/complaints/${referenceId}`;
  if (referenceType === "CUSTOMER") return `/customers/${referenceId}`;
  if (referenceType === "SERVICE") return `/services/${referenceId}`;
  if (referenceType === "USER") return `/users/${referenceId}`;
  return "/notifications";
}

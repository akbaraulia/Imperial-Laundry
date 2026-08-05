import type { OrderStatus } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/Badge";
import { orderStatusLabel } from "@/lib/labels";
import type { Locale } from "@/lib/i18n";

export function OrderStatusBadge({ status, locale = "id" }: { status: OrderStatus; locale?: Locale }) {
  const variant = status === "COMPLETED" ? "active" : status === "CANCELLED" ? "inactive" : status === "READY" ? "express" : "default";
  return <Badge variant={variant}>{orderStatusLabel(status, locale)}</Badge>;
}

import type { OrderStatus } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/Badge";
import { orderStatusLabel } from "@/lib/labels";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const variant = status === "COMPLETED" ? "active" : status === "CANCELLED" ? "inactive" : status === "READY" ? "express" : "default";
  return <Badge variant={variant}>{orderStatusLabel(status)}</Badge>;
}

import type { OrderPaymentStatus } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/Badge";
import { orderPaymentStatusLabel } from "@/lib/labels";

export function PaymentStatusBadge({ status }: { status: OrderPaymentStatus }) {
  const variant = status === "PAID" ? "active" : status === "PARTIALLY_PAID" ? "regular" : "inactive";
  return <Badge variant={variant}>{orderPaymentStatusLabel(status)}</Badge>;
}

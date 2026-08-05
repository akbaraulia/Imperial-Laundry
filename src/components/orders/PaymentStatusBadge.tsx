import type { OrderPaymentStatus } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/Badge";
import { orderPaymentStatusLabel } from "@/lib/labels";
import type { Locale } from "@/lib/i18n";

export function PaymentStatusBadge({ status, locale = "id" }: { status: OrderPaymentStatus; locale?: Locale }) {
  const variant = status === "PAID" ? "active" : status === "PARTIALLY_PAID" ? "regular" : "inactive";
  return <Badge variant={variant}>{orderPaymentStatusLabel(status, locale)}</Badge>;
}

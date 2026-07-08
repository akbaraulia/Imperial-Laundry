import type { DiscountType } from "@/generated/prisma/client";
import { getStringValue } from "@/app/actions/action-utils";

export function parseOrderFormData(formData: FormData) {
  const itemCount = Number(getStringValue(formData, "itemCount") || "0");
  const discountType = getStringValue(formData, "discountType");
  const items = Array.from({ length: itemCount }, (_, index) => ({
    serviceId: getStringValue(formData, `items.${index}.serviceId`),
    quantity: getStringValue(formData, `items.${index}.quantity`) || undefined,
    weightKg: getStringValue(formData, `items.${index}.weightKg`) || undefined,
    description: getStringValue(formData, `items.${index}.description`),
    notes: getStringValue(formData, `items.${index}.notes`),
  })).filter((item) => item.serviceId);

  return {
    customerId: getStringValue(formData, "customerId"),
    receivedAt: getStringValue(formData, "receivedAt"),
    notes: getStringValue(formData, "notes"),
    discountType: discountType ? (discountType as DiscountType) : null,
    discountValue: getStringValue(formData, "discountValue") || undefined,
    items,
  };
}

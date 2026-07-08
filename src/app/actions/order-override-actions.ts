"use server";

import { revalidatePath } from "next/cache";
import { getStringValue } from "@/app/actions/action-utils";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { orderCompletionOverrideSchema } from "@/lib/validation/override";
import { LaundryOrderService } from "@/services/LaundryOrderService";

export async function completeOrderWithOverrideAction(orderId: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.OVERRIDE_ORDER_RULES);
  const parsedId = idSchema.parse(orderId);
  const data = orderCompletionOverrideSchema.parse({ overrideReason: getStringValue(formData, "overrideReason") });
  await new LaundryOrderService().updateStatus(parsedId, "COMPLETED", "Pesanan diselesaikan dengan override.", actor, data.overrideReason);
  revalidatePath(`/orders/${parsedId}`);
  revalidatePath("/orders");
  revalidatePath("/dashboard");
}

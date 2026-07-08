"use server";

import { revalidatePath } from "next/cache";
import { OrderStatus } from "@/generated/prisma/client";
import { getStringValue } from "@/app/actions/action-utils";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { statusTransitionSchema } from "@/lib/validation/status-transition";
import { LaundryOrderService } from "@/services/LaundryOrderService";

export async function updateOrderStatusAction(id: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.UPDATE_ORDER_STATUS);
  const parsedId = idSchema.parse(id);
  const data = statusTransitionSchema.parse({
    nextStatus: getStringValue(formData, "nextStatus"),
    notes: getStringValue(formData, "notes"),
  });
  await new LaundryOrderService().updateStatus(parsedId, data.nextStatus as OrderStatus, data.notes, actor);
  revalidatePath("/orders");
  revalidatePath(`/orders/${parsedId}`);
  revalidatePath("/dashboard");
}

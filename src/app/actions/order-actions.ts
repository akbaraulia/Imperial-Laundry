"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { LaundryOrderService } from "@/services/LaundryOrderService";
import { parseOrderFormData } from "@/app/actions/order-form-parser";
import { redirectWithError } from "@/app/actions/action-utils";

export async function createOrderAction(formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.CREATE_ORDERS);
  let orderId: number | null = null;
  try {
    const order = await new LaundryOrderService().create(parseOrderFormData(formData), actor);
    orderId = order.id;
  } catch (error) {
    redirectWithError("/orders/create", error);
  }
  revalidatePath("/orders");
  revalidatePath("/dashboard");
  redirect(`/orders/${orderId}`);
}

export async function updateOrderAction(id: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.UPDATE_ORDERS);
  const parsedId = idSchema.parse(id);
  try {
    await new LaundryOrderService().update(parsedId, parseOrderFormData(formData), actor);
  } catch (error) {
    redirectWithError(`/orders/${parsedId}/edit`, error);
  }
  revalidatePath("/orders");
  revalidatePath(`/orders/${parsedId}`);
  revalidatePath("/dashboard");
  redirect(`/orders/${parsedId}`);
}

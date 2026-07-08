"use server";

import { revalidatePath } from "next/cache";
import { getOptionalFile, getStringValue } from "@/app/actions/action-utils";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { PaymentService } from "@/services/PaymentService";

export async function recordPaymentAction(orderId: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.MANAGE_PAYMENTS);
  const parsedId = idSchema.parse(orderId);
  await new PaymentService().record(
    parsedId,
    {
      method: getStringValue(formData, "method"),
      amount: getStringValue(formData, "amount"),
      referenceNumber: getStringValue(formData, "referenceNumber"),
      notes: getStringValue(formData, "notes"),
    },
    getOptionalFile(formData, "paymentProof"),
    actor,
  );
  revalidatePath(`/orders/${parsedId}`);
  revalidatePath("/orders");
  revalidatePath("/dashboard");
}

export async function verifyPaymentAction(paymentId: number, orderId: number) {
  const actor = await requirePermission(PERMISSIONS.VERIFY_PAYMENTS);
  await new PaymentService().verify(idSchema.parse(paymentId), actor);
  revalidatePath(`/orders/${idSchema.parse(orderId)}`);
  revalidatePath("/dashboard");
}

export async function rejectPaymentAction(paymentId: number, orderId: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.VERIFY_PAYMENTS);
  await new PaymentService().reject(idSchema.parse(paymentId), { rejectionReason: getStringValue(formData, "rejectionReason") }, actor);
  revalidatePath(`/orders/${idSchema.parse(orderId)}`);
  revalidatePath("/dashboard");
}

export async function cancelPaymentAction(paymentId: number, orderId: number) {
  const actor = await requirePermission(PERMISSIONS.MANAGE_PAYMENTS);
  await new PaymentService().cancel(idSchema.parse(paymentId), actor);
  revalidatePath(`/orders/${idSchema.parse(orderId)}`);
  revalidatePath("/dashboard");
}

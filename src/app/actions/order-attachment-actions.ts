"use server";

import { revalidatePath } from "next/cache";
import { getOptionalFile, getStringValue } from "@/app/actions/action-utils";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { OrderAttachmentService } from "@/services/OrderAttachmentService";

export async function uploadOrderAttachmentAction(orderId: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.UPLOAD_ORDER_ATTACHMENTS);
  const parsedId = idSchema.parse(orderId);
  await new OrderAttachmentService().upload(
    parsedId,
    {
      category: getStringValue(formData, "category"),
      description: getStringValue(formData, "description"),
    },
    getOptionalFile(formData, "file"),
    actor.id,
  );
  revalidatePath(`/orders/${parsedId}`);
}

export async function deleteOrderAttachmentAction(attachmentId: number, orderId: number) {
  const actor = await requirePermission(PERMISSIONS.UPLOAD_ORDER_ATTACHMENTS);
  await new OrderAttachmentService().delete(idSchema.parse(attachmentId), actor.id);
  revalidatePath(`/orders/${idSchema.parse(orderId)}`);
}

"use server";

import { revalidatePath } from "next/cache";
import { getOptionalFile, getStringValue } from "@/app/actions/action-utils";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { ComplaintAttachmentService } from "@/services/ComplaintAttachmentService";

export async function uploadComplaintAttachmentAction(complaintId: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.UPLOAD_COMPLAINT_ATTACHMENTS);
  const parsedId = idSchema.parse(complaintId);
  await new ComplaintAttachmentService().upload(
    parsedId,
    {
      category: getStringValue(formData, "category"),
      description: getStringValue(formData, "description"),
    },
    getOptionalFile(formData, "attachment"),
    actor.id,
  );
  revalidatePath(`/complaints/${parsedId}`);
  revalidatePath("/complaints");
}

export async function deleteComplaintAttachmentAction(attachmentId: number, complaintId: number) {
  const actor = await requirePermission(PERMISSIONS.UPLOAD_COMPLAINT_ATTACHMENTS);
  await new ComplaintAttachmentService().delete(idSchema.parse(attachmentId), actor.id);
  revalidatePath(`/complaints/${idSchema.parse(complaintId)}`);
}

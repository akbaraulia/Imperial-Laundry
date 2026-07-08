"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ComplaintStatus } from "@/generated/prisma/client";
import { getStringValue, redirectWithError } from "@/app/actions/action-utils";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { complaintAssignmentSchema, complaintStatusChangeSchema, compensationApprovalSchema } from "@/lib/validation/complaint";
import { ComplaintService } from "@/services/ComplaintService";

function parseComplaintFormData(formData: FormData) {
  return {
    orderId: getStringValue(formData, "orderId"),
    category: getStringValue(formData, "category"),
    priority: getStringValue(formData, "priority"),
    title: getStringValue(formData, "title"),
    description: getStringValue(formData, "description"),
    compensationAmount: getStringValue(formData, "compensationAmount") || "0",
  };
}

export async function createComplaintAction(formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.CREATE_COMPLAINTS);
  let complaintId: number | null = null;
  try {
    const complaint = await new ComplaintService().createComplaint(parseComplaintFormData(formData), actor);
    complaintId = complaint.id;
  } catch (error) {
    redirectWithError("/complaints/create", error);
  }
  revalidatePath("/complaints");
  revalidatePath("/dashboard");
  redirect(`/complaints/${complaintId}`);
}

export async function updateComplaintAction(id: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.UPDATE_COMPLAINTS);
  const parsedId = idSchema.parse(id);
  try {
    await new ComplaintService().updateComplaint(parsedId, parseComplaintFormData(formData), actor);
  } catch (error) {
    redirectWithError(`/complaints/${parsedId}/edit`, error);
  }
  revalidatePath("/complaints");
  revalidatePath(`/complaints/${parsedId}`);
  redirect(`/complaints/${parsedId}`);
}

export async function assignComplaintAction(id: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.ASSIGN_COMPLAINTS);
  const parsedId = idSchema.parse(id);
  const data = complaintAssignmentSchema.parse({
    assignedToId: getStringValue(formData, "assignedToId"),
    notes: getStringValue(formData, "notes"),
  });
  await new ComplaintService().assignComplaint(parsedId, data.assignedToId, data.notes, actor);
  revalidatePath("/complaints");
  revalidatePath(`/complaints/${parsedId}`);
  revalidatePath("/notifications");
}

export async function changeComplaintStatusAction(id: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.RESOLVE_COMPLAINTS);
  const parsedId = idSchema.parse(id);
  const data = complaintStatusChangeSchema.parse({
    nextStatus: getStringValue(formData, "nextStatus"),
    notes: getStringValue(formData, "notes"),
    resolution: getStringValue(formData, "resolution"),
  });
  await new ComplaintService().changeStatus(parsedId, data.nextStatus as ComplaintStatus, data.notes, data.resolution, actor);
  revalidatePath("/complaints");
  revalidatePath(`/complaints/${parsedId}`);
  revalidatePath("/dashboard");
}

export async function approveCompensationAction(id: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.APPROVE_COMPENSATION);
  const parsedId = idSchema.parse(id);
  const data = compensationApprovalSchema.parse({ compensationAmount: getStringValue(formData, "compensationAmount") });
  await new ComplaintService().approveCompensation(parsedId, data.compensationAmount, actor);
  revalidatePath("/complaints");
  revalidatePath(`/complaints/${parsedId}`);
}

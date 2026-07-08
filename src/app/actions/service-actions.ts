"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { LaundryServiceService } from "@/services/LaundryServiceService";
import { getStringValue, redirectWithError } from "@/app/actions/action-utils";

function serviceInput(formData: FormData) {
  return {
    name: getStringValue(formData, "name"),
    serviceType: getStringValue(formData, "serviceType"),
    unit: getStringValue(formData, "unit"),
    price: getStringValue(formData, "price"),
    durationHours: getStringValue(formData, "durationHours"),
    description: getStringValue(formData, "description"),
    isActive: getStringValue(formData, "isActive") === "true",
  };
}

export async function createLaundryServiceAction(formData: FormData) {
  const user = await requirePermission(PERMISSIONS.MANAGE_SERVICES);
  let serviceId: number | null = null;
  try {
    const service = await new LaundryServiceService().create(serviceInput(formData), user.id);
    serviceId = service.id;
  } catch (error) {
    redirectWithError("/services/create", error);
  }
  revalidatePath("/services");
  redirect(`/services/${serviceId}`);
}

export async function updateLaundryServiceAction(id: number, formData: FormData) {
  const user = await requirePermission(PERMISSIONS.MANAGE_SERVICES);
  const parsedId = idSchema.parse(id);
  try {
    await new LaundryServiceService().update(parsedId, serviceInput(formData), user.id);
  } catch (error) {
    redirectWithError(`/services/${parsedId}/edit`, error);
  }
  revalidatePath("/services");
  redirect(`/services/${parsedId}`);
}

export async function setLaundryServiceActiveAction(id: number, isActive: boolean) {
  const user = await requirePermission(PERMISSIONS.MANAGE_SERVICES);
  const parsedId = idSchema.parse(id);
  await new LaundryServiceService().setActive(parsedId, isActive, user.id);
  revalidatePath("/services");
}

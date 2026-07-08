"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { CustomerService } from "@/services/CustomerService";
import { getStringValue, redirectWithError } from "@/app/actions/action-utils";

function customerInput(formData: FormData) {
  return {
    name: getStringValue(formData, "name"),
    phone: getStringValue(formData, "phone"),
    email: getStringValue(formData, "email"),
    address: getStringValue(formData, "address"),
    notes: getStringValue(formData, "notes"),
    isActive: getStringValue(formData, "isActive") === "true",
  };
}

export async function createCustomerAction(formData: FormData) {
  const user = await requirePermission(PERMISSIONS.MANAGE_CUSTOMERS);
  let customerId: number | null = null;
  try {
    const customer = await new CustomerService().create(customerInput(formData), user.id);
    customerId = customer.id;
  } catch (error) {
    redirectWithError("/customers/create", error);
  }
  revalidatePath("/customers");
  redirect(`/customers/${customerId}`);
}

export async function updateCustomerAction(id: number, formData: FormData) {
  const user = await requirePermission(PERMISSIONS.MANAGE_CUSTOMERS);
  const parsedId = idSchema.parse(id);
  try {
    await new CustomerService().update(parsedId, customerInput(formData), user.id);
  } catch (error) {
    redirectWithError(`/customers/${parsedId}/edit`, error);
  }
  revalidatePath("/customers");
  redirect(`/customers/${parsedId}`);
}

export async function setCustomerActiveAction(id: number, isActive: boolean) {
  const user = await requirePermission(PERMISSIONS.MANAGE_CUSTOMERS);
  const parsedId = idSchema.parse(id);
  await new CustomerService().setActive(parsedId, isActive, user.id);
  revalidatePath("/customers");
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { UserStatus } from "@/generated/prisma/client";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { idSchema } from "@/lib/validation/common";
import { UserService } from "@/services/UserService";
import { getStringValue, redirectWithError } from "@/app/actions/action-utils";

function createInput(formData: FormData) {
  return {
    name: getStringValue(formData, "name"),
    email: getStringValue(formData, "email"),
    password: getStringValue(formData, "password"),
    passwordConfirmation: getStringValue(formData, "passwordConfirmation"),
    role: getStringValue(formData, "role"),
    status: getStringValue(formData, "status"),
  };
}

function updateInput(formData: FormData) {
  return {
    ...createInput(formData),
    password: getStringValue(formData, "password") || undefined,
    passwordConfirmation: getStringValue(formData, "passwordConfirmation") || undefined,
  };
}

export async function createUserAction(formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.MANAGE_USERS);
  let userId: number | null = null;
  try {
    const user = await new UserService().create(createInput(formData), actor);
    userId = user.id;
  } catch (error) {
    redirectWithError("/users/create", error);
  }
  revalidatePath("/users");
  redirect(`/users/${userId}`);
}

export async function updateUserAction(id: number, formData: FormData) {
  const actor = await requirePermission(PERMISSIONS.MANAGE_USERS);
  const parsedId = idSchema.parse(id);
  try {
    await new UserService().update(parsedId, updateInput(formData), actor);
  } catch (error) {
    redirectWithError(`/users/${parsedId}/edit`, error);
  }
  revalidatePath("/users");
  redirect(`/users/${parsedId}`);
}

export async function setUserStatusAction(id: number, status: UserStatus) {
  const actor = await requirePermission(PERMISSIONS.MANAGE_USERS);
  const parsedId = idSchema.parse(id);
  await new UserService().setActive(parsedId, status, actor);
  revalidatePath("/users");
}

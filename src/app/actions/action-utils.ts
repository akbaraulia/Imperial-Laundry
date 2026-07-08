import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { getUserSafeErrorMessage } from "@/lib/errors/AppError";

export type ActionState = {
  message?: string;
  success?: boolean;
};

export const initialActionState: ActionState = {};

export function getStringValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function getOptionalFile(formData: FormData, key: string) {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

export function getFormErrorMessage(error: unknown) {
  if (error instanceof ZodError) {
    return error.issues[0]?.message ?? "Data tidak valid.";
  }
  return getUserSafeErrorMessage(error);
}

export function redirectWithError(path: string, error: unknown) {
  redirect(`${path}?error=${encodeURIComponent(getFormErrorMessage(error))}`);
}

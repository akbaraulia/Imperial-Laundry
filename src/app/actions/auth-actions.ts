"use server";

import { redirect } from "next/navigation";
import { AuthService } from "@/services/AuthService";
import { clearSessionCookie, getSessionCookie, setSessionCookie } from "@/lib/auth/session";
import { getCurrentUser } from "@/lib/auth/current-user";
import type { ActionState } from "@/app/actions/action-utils";
import { getFormErrorMessage } from "@/app/actions/action-utils";

export async function loginAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const authService = new AuthService();
  try {
    const session = await authService.login({
      email: formData.get("email"),
      password: formData.get("password"),
    });
    await setSessionCookie(session.token, session.expiresAt);
  } catch (error) {
    return { message: getFormErrorMessage(error), success: false };
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  const user = await getCurrentUser();
  const token = await getSessionCookie();
  await new AuthService().logout(token, user?.id);
  await clearSessionCookie();
  redirect("/login");
}

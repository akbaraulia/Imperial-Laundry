"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth-actions";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { Field, Input } from "@/components/ui/Input";
import { brandConfig } from "@/config/brand";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, {});

  return (
    <form action={formAction} className="grid gap-4">
      <FormError message={state.message} />
      <Field label="Email">
        <Input name="email" type="email" autoComplete="email" required placeholder={brandConfig.demoLoginEmail} />
      </Field>
      <Field label="Kata sandi">
        <Input name="password" type="password" autoComplete="current-password" required placeholder="Masukkan kata sandi" />
      </Field>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memeriksa..." : "Masuk"}
      </Button>
    </form>
  );
}

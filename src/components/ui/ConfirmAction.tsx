"use client";

import { Button } from "@/components/ui/Button";

export function ConfirmAction({
  action,
  label,
  confirmMessage,
  variant = "secondary",
}: {
  action: () => Promise<void>;
  label: string;
  confirmMessage: string;
  variant?: "secondary" | "danger";
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      <Button type="submit" variant={variant}>
        {label}
      </Button>
    </form>
  );
}

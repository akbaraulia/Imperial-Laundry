import type { ComponentPropsWithoutRef } from "react";

export function Select({ className = "", ...props }: ComponentPropsWithoutRef<"select">) {
  return (
    <select
      className={`h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${className}`}
      {...props}
    />
  );
}

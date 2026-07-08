"use server";

import { redirect } from "next/navigation";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";

export async function exportReportAction(formData: FormData) {
  await requirePermission(PERMISSIONS.EXPORT_REPORTS);
  const type = String(formData.get("type") ?? "orders");
  const params = new URLSearchParams();
  for (const key of ["dateFrom", "dateTo", "serviceId", "orderStatus", "paymentMethod", "customerId"]) {
    const value = formData.get(key);
    if (typeof value === "string" && value) params.set(key, value);
  }
  redirect(`/reports/export/${encodeURIComponent(type)}?${params.toString()}`);
}

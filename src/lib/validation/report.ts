import { z } from "zod";
import { OrderStatus, PaymentMethod } from "@/generated/prisma/client";

function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

const optionalDate = z.string().optional().transform((value) => {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
});

export const reportFilterSchema = z.object({
  dateFrom: optionalDate,
  dateTo: optionalDate,
  serviceId: z.coerce.number().int().positive().optional().catch(undefined),
  orderStatus: z.enum(OrderStatus).optional(),
  paymentMethod: z.enum(PaymentMethod).optional(),
  customerId: z.coerce.number().int().positive().optional().catch(undefined),
}).transform((value) => {
  const from = value.dateFrom ?? startOfMonth();
  const toBase = value.dateTo ?? endOfMonth();
  const to = new Date(toBase);
  to.setHours(23, 59, 59, 999);
  return { ...value, dateFrom: from, dateTo: to };
}).refine((value) => value.dateFrom <= value.dateTo, {
  message: "Tanggal awal tidak boleh melebihi tanggal akhir.",
  path: ["dateFrom"],
});

export type ReportFilters = z.infer<typeof reportFilterSchema>;

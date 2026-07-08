import { z } from "zod";
import { OrderStatus } from "@/generated/prisma/client";

export const statusTransitionSchema = z.object({
  nextStatus: z.enum(OrderStatus, "Status tujuan tidak valid."),
  notes: z.string().trim().max(500, "Catatan status maksimal 500 karakter.").optional(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(3, "Alasan pembatalan wajib diisi."),
});

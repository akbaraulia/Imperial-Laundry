import { z } from "zod";
import { DiscountType } from "@/generated/prisma/client";
import { idSchema } from "@/lib/validation/common";

export const orderItemSchema = z.object({
  serviceId: idSchema,
  quantity: z.coerce.number().int("Jumlah harus angka bulat.").positive("Jumlah harus lebih dari nol.").optional().nullable(),
  weightKg: z.coerce.number().positive("Berat harus lebih dari nol.").optional().nullable(),
  description: z.string().trim().max(200, "Deskripsi maksimal 200 karakter.").optional(),
  notes: z.string().trim().max(500, "Catatan item maksimal 500 karakter.").optional(),
});

export const orderSchema = z.object({
  customerId: idSchema,
  receivedAt: z.coerce.date("Tanggal diterima tidak valid."),
  notes: z.string().trim().max(1000, "Catatan maksimal 1000 karakter.").optional(),
  discountType: z.enum(DiscountType).optional().nullable(),
  discountValue: z.coerce.number().int("Nilai diskon harus angka.").min(0, "Diskon tidak boleh negatif.").optional().nullable(),
  items: z.array(orderItemSchema).min(1, "Minimal satu item layanan wajib ditambahkan."),
});

export type OrderInput = z.infer<typeof orderSchema>;

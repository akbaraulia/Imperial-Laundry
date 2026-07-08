import { z } from "zod";
import { PaymentMethod } from "@/generated/prisma/client";

export const paymentSchema = z.object({
  method: z.enum(PaymentMethod, "Metode pembayaran tidak valid."),
  amount: z.coerce.number().int("Jumlah pembayaran harus angka.").positive("Jumlah pembayaran harus lebih dari nol."),
  referenceNumber: z.string().trim().max(100, "Nomor referensi terlalu panjang.").optional(),
  notes: z.string().trim().max(500, "Catatan pembayaran maksimal 500 karakter.").optional(),
});

export const rejectPaymentSchema = z.object({
  rejectionReason: z.string().trim().min(3, "Alasan penolakan wajib diisi."),
});

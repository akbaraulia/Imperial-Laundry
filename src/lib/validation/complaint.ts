import { z } from "zod";
import { ComplaintCategory, ComplaintPriority, ComplaintStatus } from "@/generated/prisma/client";

const positiveId = z.coerce.number().int("ID tidak valid.").positive("ID tidak valid.");
const optionalText = z.string().trim().optional().transform((value) => (value ? value : undefined));

export const complaintSchema = z.object({
  orderId: positiveId,
  category: z.enum(ComplaintCategory, { error: "Kategori komplain tidak valid." }),
  priority: z.enum(ComplaintPriority, { error: "Prioritas komplain tidak valid." }).default("MEDIUM"),
  title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(120, "Judul maksimal 120 karakter."),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter.").max(2000, "Deskripsi maksimal 2000 karakter."),
  compensationAmount: z.coerce.number().int("Kompensasi harus angka.").min(0, "Kompensasi tidak boleh negatif.").default(0),
});

export const complaintUpdateSchema = complaintSchema.omit({ orderId: true }).extend({
  compensationAmount: z.coerce.number().int("Kompensasi harus angka.").min(0, "Kompensasi tidak boleh negatif.").default(0),
});

export const complaintAssignmentSchema = z.object({
  assignedToId: positiveId,
  notes: optionalText,
});

export const complaintStatusChangeSchema = z.object({
  nextStatus: z.enum(ComplaintStatus, { error: "Status komplain tidak valid." }),
  notes: optionalText,
  resolution: optionalText,
});

export const compensationApprovalSchema = z.object({
  compensationAmount: z.coerce.number().int("Kompensasi harus angka.").min(1, "Kompensasi harus lebih dari nol."),
});

export type ComplaintInput = z.infer<typeof complaintSchema>;
export type ComplaintUpdateInput = z.infer<typeof complaintUpdateSchema>;

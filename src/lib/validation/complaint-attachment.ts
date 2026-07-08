import { z } from "zod";
import { ComplaintAttachmentCategory } from "@/generated/prisma/client";

export const complaintAttachmentSchema = z.object({
  category: z.enum(ComplaintAttachmentCategory, { error: "Kategori lampiran tidak valid." }),
  description: z.string().trim().max(300, "Deskripsi maksimal 300 karakter.").optional().transform((value) => (value ? value : undefined)),
});

import { z } from "zod";
import { OrderAttachmentCategory } from "@/generated/prisma/client";

export const orderAttachmentSchema = z.object({
  category: z.enum(OrderAttachmentCategory, "Kategori lampiran tidak valid."),
  description: z.string().trim().max(300, "Deskripsi maksimal 300 karakter.").optional(),
});

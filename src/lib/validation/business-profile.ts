import { z } from "zod";
import { optionalEmailSchema, optionalUrlSchema, requiredText } from "@/lib/validation/common";

export const businessProfileSchema = z.object({
  businessName: requiredText("Nama bisnis", 2),
  tagline: z.string().trim().optional(),
  address: requiredText("Alamat", 5),
  phone: requiredText("Telepon", 6).max(30, "Telepon terlalu panjang."),
  email: optionalEmailSchema,
  website: optionalUrlSchema,
  taxNumber: z.string().trim().optional(),
  receiptFooter: z.string().trim().optional(),
});

import { z } from "zod";
import { optionalEmailSchema, requiredText } from "@/lib/validation/common";

export const customerSchema = z.object({
  name: requiredText("Nama", 2),
  phone: requiredText("Telepon", 6).max(30, "Telepon terlalu panjang."),
  email: optionalEmailSchema,
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  isActive: z.coerce.boolean().default(true),
});

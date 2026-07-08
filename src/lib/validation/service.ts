import { z } from "zod";
import { ServiceType, ServiceUnit } from "@/generated/prisma/client";
import { requiredText } from "@/lib/validation/common";

export const laundryServiceSchema = z.object({
  name: requiredText("Nama layanan", 2),
  serviceType: z.enum(ServiceType, "Tipe layanan tidak valid."),
  unit: z.enum(ServiceUnit, "Satuan layanan tidak valid."),
  price: z.coerce.number().int("Harga harus berupa angka.").positive("Harga harus lebih dari nol."),
  durationHours: z.coerce.number().int("Durasi harus berupa angka.").positive("Durasi harus lebih dari nol."),
  description: z.string().trim().optional(),
  isActive: z.coerce.boolean().default(true),
});

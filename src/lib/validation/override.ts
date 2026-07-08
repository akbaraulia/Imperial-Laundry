import { z } from "zod";

export const orderCompletionOverrideSchema = z.object({
  overrideReason: z.string().trim().min(10, "Alasan override minimal 10 karakter.").max(500, "Alasan override maksimal 500 karakter."),
});

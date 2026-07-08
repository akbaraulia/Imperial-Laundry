import { z } from "zod";

export const idSchema = z.coerce.number().int("ID tidak valid.").positive("ID tidak valid.");

export const optionalEmailSchema = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : value))
  .pipe(z.email("Format email tidak valid.").optional());

export const optionalUrlSchema = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : value))
  .pipe(z.url("Format website tidak valid.").optional());

export function requiredText(field: string, minimum = 1) {
  return z.string().trim().min(minimum, `${field} wajib diisi.`);
}

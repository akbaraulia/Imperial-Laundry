import { z } from "zod";
import { optionalEmailSchema, optionalUrlSchema, requiredText } from "@/lib/validation/common";

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val === "" ? undefined : val));

// For non-nullable DB fields with @default — never produce undefined, always pass a string
function requiredStringWithDefault(defaultValue: string) {
  return z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === "" || val === undefined ? defaultValue : val));
}

const hexColorSchema = (defaultColor: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === "" || val === undefined ? defaultColor : val))
    .refine(
      (val) => /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(val),
      "Format warna hex tidak valid (contoh: #1D4ED8)",
    );

export const businessProfileSchema = z.object({
  businessName: requiredText("Nama bisnis", 2),
  shortName: optionalString,
  tagline: optionalString,
  address: requiredText("Alamat", 5),
  phone: requiredText("Telepon", 6).max(30, "Telepon terlalu panjang."),
  email: optionalEmailSchema,
  website: optionalUrlSchema,
  taxNumber: optionalString,
  receiptFooter: optionalString,
  // Non-nullable DB fields — always return a string with fallback default
  primaryColor: hexColorSchema("#1D4ED8"),
  secondaryColor: hexColorSchema("#0B1736"),
  accentColor: hexColorSchema("#C4A052"),
  backgroundColor: hexColorSchema("#F8F6F0"),
  surfaceColor: hexColorSchema("#FFFFFF"),
  textColor: hexColorSchema("#0F172A"),
  themePreset: requiredStringWithDefault("LAUNDRYFLOW_BLUE"),
  locale: requiredStringWithDefault("id"),
  currency: requiredStringWithDefault("IDR"),
  timezone: requiredStringWithDefault("Asia/Jakarta"),
  dateFormat: requiredStringWithDefault("DD/MM/YYYY"),
  timeFormat: requiredStringWithDefault("24h"),
});

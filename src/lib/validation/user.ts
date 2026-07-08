import { z } from "zod";
import { UserRole, UserStatus } from "@/generated/prisma/client";
import { requiredText } from "@/lib/validation/common";

export const createUserSchema = z
  .object({
    name: requiredText("Nama", 2),
    email: z.email("Email tidak valid.").trim().toLowerCase(),
    password: z.string().min(8, "Kata sandi minimal 8 karakter."),
    passwordConfirmation: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
    role: z.enum(UserRole, "Role tidak valid."),
    status: z.enum(UserStatus, "Status tidak valid."),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["passwordConfirmation"],
  });

export const updateUserSchema = z
  .object({
    name: requiredText("Nama", 2),
    email: z.email("Email tidak valid.").trim().toLowerCase(),
    password: z.string().optional(),
    passwordConfirmation: z.string().optional(),
    role: z.enum(UserRole, "Role tidak valid."),
    status: z.enum(UserStatus, "Status tidak valid."),
  })
  .refine((data) => !data.password || data.password.length >= 8, {
    message: "Kata sandi minimal 8 karakter.",
    path: ["password"],
  })
  .refine((data) => !data.password || data.password === data.passwordConfirmation, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["passwordConfirmation"],
  });

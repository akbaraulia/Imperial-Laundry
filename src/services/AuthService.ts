import "server-only";

import { AuditAction } from "@/generated/prisma/client";
import { loginSchema } from "@/lib/validation/auth";
import { prisma } from "@/lib/prisma";
import { generateSessionToken, getSessionExpiry, hashSessionToken } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { AuthenticationError } from "@/lib/errors/AppError";
import { AuditLogService } from "@/services/AuditLogService";

export class AuthService {
  private auditLogService = new AuditLogService();

  async login(input: unknown) {
    const credentials = loginSchema.parse(input);
    const genericMessage = "Email atau kata sandi tidak valid.";

    const user = await prisma.user.findUnique({
      where: { email: credentials.email },
    });

    if (!user) {
      throw new AuthenticationError(genericMessage);
    }

    const validPassword = await verifyPassword(credentials.password, user.passwordHash);
    if (!validPassword || user.status !== "ACTIVE") {
      await this.auditLogService.log({
        userId: user.id,
        action: AuditAction.LOGIN,
        entityType: "User",
        entityId: user.id,
        description: "Percobaan login ditolak.",
      });
      throw new AuthenticationError(genericMessage);
    }

    const token = generateSessionToken();
    const expiresAt = getSessionExpiry();

    await prisma.$transaction([
      prisma.session.create({
        data: {
          tokenHash: hashSessionToken(token),
          userId: user.id,
          expiresAt,
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
    ]);

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      entityType: "User",
      entityId: user.id,
      description: "Pengguna berhasil masuk.",
    });

    return { token, expiresAt };
  }

  async logout(token: string | null, userId?: number | null) {
    if (token) {
      await prisma.session.deleteMany({
        where: { tokenHash: hashSessionToken(token) },
      });
    }

    await this.auditLogService.log({
      userId: userId ?? null,
      action: AuditAction.LOGOUT,
      entityType: "Session",
      description: "Pengguna keluar dari sistem.",
    });
  }
}

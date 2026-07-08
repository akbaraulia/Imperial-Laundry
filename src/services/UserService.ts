import "server-only";

import type { UserRole, UserStatus } from "@/generated/prisma/client";
import { AuditAction } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { createUserSchema, updateUserSchema } from "@/lib/validation/user";
import { hashPassword } from "@/lib/auth/password";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors/AppError";
import { AuditLogService } from "@/services/AuditLogService";
import { canAlterTargetUser } from "@/services/user-rules";
export { canAlterTargetUser } from "@/services/user-rules";

export class UserService {
  private auditLogService = new AuditLogService();

  async create(input: unknown, actor: { id: number; role: UserRole }) {
    const data = createUserSchema.parse(input);
    if (data.role === "OWNER" && actor.role !== "OWNER") {
      throw new ValidationError("Hanya pemilik yang dapat membuat akun OWNER.");
    }

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new ConflictError("Email sudah digunakan.");

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: await hashPassword(data.password),
        role: data.role,
        status: data.status,
      },
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.CREATE,
      entityType: "User",
      entityId: user.id,
      description: `Membuat pengguna ${user.email}.`,
      metadata: { role: user.role, status: user.status },
    });

    return user;
  }

  async update(id: number, input: unknown, actor: { id: number; role: UserRole }) {
    const data = updateUserSchema.parse(input);
    const target = await this.getExisting(id);

    if (!canAlterTargetUser(actor.role, actor.id, target)) {
      throw new ValidationError("Anda tidak dapat mengubah akun OWNER lain.");
    }

    if (data.role === "OWNER" && actor.role !== "OWNER") {
      throw new ValidationError("Hanya OWNER yang dapat menetapkan role OWNER.");
    }

    await this.ensureOwnerStillExists(id, data.role, data.status);

    const emailOwner = await prisma.user.findUnique({ where: { email: data.email } });
    if (emailOwner && emailOwner.id !== id) throw new ConflictError("Email sudah digunakan.");

    const user = await prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        role: data.role,
        status: data.status,
        ...(data.password ? { passwordHash: await hashPassword(data.password) } : {}),
      },
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.UPDATE,
      entityType: "User",
      entityId: id,
      description: `Memperbarui pengguna ${user.email}.`,
      metadata: { role: user.role, status: user.status, passwordReset: Boolean(data.password) },
    });

    return user;
  }

  async setActive(id: number, status: UserStatus, actor: { id: number; role: UserRole }) {
    const target = await this.getExisting(id);
    if (!canAlterTargetUser(actor.role, actor.id, target)) {
      throw new ValidationError("Anda tidak dapat mengubah akun OWNER lain.");
    }

    await this.ensureOwnerStillExists(id, target.role, status);
    const user = await prisma.user.update({ where: { id }, data: { status } });
    await this.auditLogService.log({
      userId: actor.id,
      action: status === "ACTIVE" ? AuditAction.ACTIVATE : AuditAction.DEACTIVATE,
      entityType: "User",
      entityId: id,
      description: `${status === "ACTIVE" ? "Mengaktifkan" : "Menonaktifkan"} pengguna ${user.email}.`,
    });
    return user;
  }

  private async getExisting(id: number) {
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true, status: true } });
    if (!user) throw new NotFoundError("Pengguna tidak ditemukan.");
    return user;
  }

  private async ensureOwnerStillExists(id: number, role: UserRole, status: UserStatus) {
    if (role !== "OWNER" || status !== "INACTIVE") return;
    const activeOwners = await prisma.user.count({
      where: { role: "OWNER", status: "ACTIVE", NOT: { id } },
    });
    if (activeOwners === 0) {
      throw new ValidationError("Minimal harus ada satu OWNER aktif.");
    }
  }
}

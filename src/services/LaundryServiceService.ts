import "server-only";

import { AuditAction } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { laundryServiceSchema } from "@/lib/validation/service";
import { NotFoundError } from "@/lib/errors/AppError";
import { AuditLogService } from "@/services/AuditLogService";
import { generateSequentialCode } from "@/services/CustomerService";

export class LaundryServiceService {
  private auditLogService = new AuditLogService();

  async generateServiceCode() {
    const latest = await prisma.laundryService.findFirst({
      orderBy: { id: "desc" },
      select: { serviceCode: true },
    });
    return generateSequentialCode("SRV", latest?.serviceCode);
  }

  async create(input: unknown, actorId: number) {
    const data = laundryServiceSchema.parse(input);
    const service = await prisma.laundryService.create({
      data: {
        ...data,
        serviceCode: await this.generateServiceCode(),
      },
    });

    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.CREATE,
      entityType: "LaundryService",
      entityId: service.id,
      description: `Membuat layanan ${service.serviceCode}.`,
      metadata: { serviceCode: service.serviceCode },
    });

    return service;
  }

  async update(id: number, input: unknown, actorId: number) {
    const data = laundryServiceSchema.parse(input);
    await this.ensureExists(id);
    const service = await prisma.laundryService.update({ where: { id }, data });
    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.UPDATE,
      entityType: "LaundryService",
      entityId: id,
      description: `Memperbarui layanan ${service.serviceCode}.`,
    });
    return service;
  }

  async setActive(id: number, isActive: boolean, actorId: number) {
    await this.ensureExists(id);
    const service = await prisma.laundryService.update({ where: { id }, data: { isActive } });
    await this.auditLogService.log({
      userId: actorId,
      action: isActive ? AuditAction.ACTIVATE : AuditAction.DEACTIVATE,
      entityType: "LaundryService",
      entityId: id,
      description: `${isActive ? "Mengaktifkan" : "Menonaktifkan"} layanan ${service.serviceCode}.`,
    });
    return service;
  }

  private async ensureExists(id: number) {
    const service = await prisma.laundryService.findUnique({ where: { id }, select: { id: true } });
    if (!service) throw new NotFoundError("Layanan laundry tidak ditemukan.");
  }
}

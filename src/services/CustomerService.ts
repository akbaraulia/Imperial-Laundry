import "server-only";

import { AuditAction } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { customerSchema } from "@/lib/validation/customer";
import { NotFoundError } from "@/lib/errors/AppError";
import { AuditLogService } from "@/services/AuditLogService";
import { generateSequentialCode } from "@/lib/code-generation";
export { generateSequentialCode } from "@/lib/code-generation";

export class CustomerService {
  private auditLogService = new AuditLogService();

  async generateCustomerCode() {
    const latest = await prisma.customer.findFirst({
      orderBy: { id: "desc" },
      select: { customerCode: true },
    });
    return generateSequentialCode("CUS", latest?.customerCode);
  }

  async create(input: unknown, actorId: number) {
    const data = customerSchema.parse(input);
    const customer = await prisma.customer.create({
      data: {
        ...data,
        customerCode: await this.generateCustomerCode(),
      },
    });

    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.CREATE,
      entityType: "Customer",
      entityId: customer.id,
      description: `Membuat pelanggan ${customer.customerCode}.`,
      metadata: { customerCode: customer.customerCode },
    });

    return customer;
  }

  async update(id: number, input: unknown, actorId: number) {
    const data = customerSchema.parse(input);
    await this.ensureExists(id);
    const customer = await prisma.customer.update({ where: { id }, data });
    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.UPDATE,
      entityType: "Customer",
      entityId: id,
      description: `Memperbarui pelanggan ${customer.customerCode}.`,
    });
    return customer;
  }

  async setActive(id: number, isActive: boolean, actorId: number) {
    await this.ensureExists(id);
    const customer = await prisma.customer.update({ where: { id }, data: { isActive } });
    await this.auditLogService.log({
      userId: actorId,
      action: isActive ? AuditAction.ACTIVATE : AuditAction.DEACTIVATE,
      entityType: "Customer",
      entityId: id,
      description: `${isActive ? "Mengaktifkan" : "Menonaktifkan"} pelanggan ${customer.customerCode}.`,
    });
    return customer;
  }

  private async ensureExists(id: number) {
    const customer = await prisma.customer.findUnique({ where: { id }, select: { id: true } });
    if (!customer) throw new NotFoundError("Pelanggan tidak ditemukan.");
  }
}

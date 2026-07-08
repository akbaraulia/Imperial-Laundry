import "server-only";

import type { DiscountType, OrderStatus, UserRole } from "@/generated/prisma/client";
import { AuditAction } from "@/generated/prisma/client";
import { InvoiceNumberGenerator } from "@/domain/orders/InvoiceNumberGenerator";
import { OrderPolicy } from "@/domain/orders/OrderPolicy";
import { OrderStatusManager } from "@/domain/orders/OrderStatusManager";
import { DiscountCalculator } from "@/domain/pricing/DiscountCalculator";
import { PricingFactory } from "@/domain/pricing/PricingFactory";
import { PaymentSummaryCalculator } from "@/domain/payments/PaymentSummaryCalculator";
import { extractDailySequence } from "@/lib/daily-code";
import { ConflictError, NotFoundError, OrderLockedError, ValidationError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { orderSchema, type OrderInput } from "@/lib/validation/order";
import { AuditLogService } from "@/services/AuditLogService";
import { NotificationService } from "@/services/NotificationService";

type Actor = { id: number; role: UserRole };

type CalculatedItem = {
  serviceId: number;
  description?: string;
  quantity?: number | null;
  weightKg?: number | null;
  unitPrice: number;
  subtotal: number;
  notes?: string;
  durationHours: number;
};

export class LaundryOrderService {
  private auditLogService = new AuditLogService();
  private invoiceNumberGenerator = new InvoiceNumberGenerator();
  private statusManager = new OrderStatusManager();
  private orderPolicy = new OrderPolicy();
  private discountCalculator = new DiscountCalculator();
  private paymentSummaryCalculator = new PaymentSummaryCalculator();
  private notificationService = new NotificationService();

  async create(input: unknown, actor: Actor) {
    const data = orderSchema.parse(input);
    const calculated = await this.calculateOrder(data);
    const estimatedCompletionAt = this.calculateEstimatedCompletion(data.receivedAt, calculated.items);

    const order = await prisma.$transaction(async (tx) => {
      const invoiceNumber = await this.generateInvoiceNumber(tx, data.receivedAt);
      const created = await tx.order.create({
        data: {
          invoiceNumber,
          customerId: data.customerId,
          status: "RECEIVED",
          paymentStatus: "UNPAID",
          subtotal: calculated.subtotal,
          discountType: data.discountType,
          discountValue: data.discountValue,
          discountAmount: calculated.discountAmount,
          totalAmount: calculated.totalAmount,
          paidAmount: 0,
          remainingAmount: calculated.totalAmount,
          receivedAt: data.receivedAt,
          estimatedCompletionAt,
          notes: data.notes,
          createdById: actor.id,
          items: {
            create: calculated.items.map((item) => ({
              serviceId: item.serviceId,
              description: item.description,
              quantity: item.quantity,
              weightKg: item.weightKg,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
              notes: item.notes,
            })),
          },
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: created.id,
          previousStatus: null,
          newStatus: "RECEIVED",
          changedById: actor.id,
          notes: "Pesanan diterima.",
        },
      });

      return created;
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.CREATE,
      entityType: "Order",
      entityId: order.id,
      description: `Membuat pesanan ${order.invoiceNumber}.`,
      metadata: { invoiceNumber: order.invoiceNumber, totalAmount: order.totalAmount },
    });

    return order;
  }

  async update(id: number, input: unknown, actor: Actor) {
    const data = orderSchema.parse(input);
    const current = await prisma.order.findUnique({ where: { id }, include: { payments: true } });
    if (!current) throw new NotFoundError("Pesanan tidak ditemukan.");
    this.orderPolicy.assertCanEdit(current.status);
    if (!this.statusManager.isEditable(current.status)) throw new OrderLockedError("Pesanan hanya dapat diubah pada status DRAFT atau DITERIMA.");

    const calculated = await this.calculateOrder(data);
    const summary = this.paymentSummaryCalculator.calculate({
      totalAmount: calculated.totalAmount,
      payments: current.payments,
    });
    if (summary.paidAmount > calculated.totalAmount) {
      throw new ValidationError("Total baru tidak boleh lebih rendah dari pembayaran yang sudah terverifikasi.");
    }

    const estimatedCompletionAt = this.calculateEstimatedCompletion(data.receivedAt, calculated.items);
    const order = await prisma.$transaction(async (tx) => {
      await tx.orderItem.deleteMany({ where: { orderId: id } });
      return tx.order.update({
        where: { id },
        data: {
          customerId: data.customerId,
          subtotal: calculated.subtotal,
          discountType: data.discountType,
          discountValue: data.discountValue,
          discountAmount: calculated.discountAmount,
          totalAmount: calculated.totalAmount,
          paidAmount: summary.paidAmount,
          remainingAmount: summary.remainingAmount,
          paymentStatus: summary.paymentStatus,
          receivedAt: data.receivedAt,
          estimatedCompletionAt,
          notes: data.notes,
          updatedById: actor.id,
          items: {
            create: calculated.items.map((item) => ({
              serviceId: item.serviceId,
              description: item.description,
              quantity: item.quantity,
              weightKg: item.weightKg,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
              notes: item.notes,
            })),
          },
        },
      });
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.UPDATE,
      entityType: "Order",
      entityId: order.id,
      description: `Memperbarui pesanan ${order.invoiceNumber}.`,
      metadata: { invoiceNumber: order.invoiceNumber, totalAmount: order.totalAmount },
    });

    return order;
  }

  async updateStatus(id: number, nextStatus: OrderStatus, notes: string | undefined, actor: Actor, overrideReason?: string) {
    const current = await prisma.order.findUnique({ where: { id } });
    if (!current) throw new NotFoundError("Pesanan tidak ditemukan.");
    this.orderPolicy.assertCanChangeProductionStatus(current.status);
    this.statusManager.validateTransition(current.status, nextStatus, actor.role, notes);
    if (nextStatus === "COMPLETED") {
      this.orderPolicy.assertCanComplete({
        status: current.status,
        remainingAmount: current.remainingAmount,
        actorRole: actor.role,
        hasOverridePermission: actor.role === "OWNER" || actor.role === "ADMIN",
        overrideReason,
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          updatedById: actor.id,
          ...(nextStatus === "COMPLETED" ? { completedAt: new Date() } : {}),
          ...(nextStatus === "CANCELLED" ? { cancelledAt: new Date() } : {}),
        },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          previousStatus: current.status,
          newStatus: nextStatus,
          changedById: actor.id,
          notes: overrideReason ? `${notes ?? "Pesanan diselesaikan dengan override."} Alasan override: ${overrideReason}` : notes,
        },
      });
      return updated;
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: nextStatus === "COMPLETED" && current.remainingAmount > 0 ? AuditAction.OVERRIDE : nextStatus === "COMPLETED" ? AuditAction.COMPLETE : nextStatus === "CANCELLED" ? AuditAction.CANCEL : AuditAction.STATUS_CHANGE,
      entityType: "Order",
      entityId: id,
      description: `Mengubah status pesanan ${order.invoiceNumber}.`,
      metadata: { invoiceNumber: order.invoiceNumber, previousStatus: current.status, newStatus: nextStatus, overrideReason },
    });

    if (nextStatus === "READY") {
      await this.notificationService.notifyRole(["OWNER", "ADMIN", "CASHIER"], {
        type: "ORDER_READY",
        title: "Pesanan siap diambil",
        message: `Pesanan ${order.invoiceNumber} sudah siap diambil.`,
        referenceType: "ORDER",
        referenceId: order.id,
      });
    }
    if (nextStatus === "COMPLETED" && current.remainingAmount > 0 && actor.role === "ADMIN") {
      await this.notificationService.notifyRole(["OWNER"], {
        type: "SYSTEM",
        title: "Override penyelesaian pesanan",
        message: `Admin menyelesaikan ${order.invoiceNumber} dengan sisa tagihan.`,
        referenceType: "ORDER",
        referenceId: order.id,
      });
    }

    return order;
  }

  async recalculatePaymentSummary(orderId: number) {
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payments: true } });
    if (!order) throw new NotFoundError("Pesanan tidak ditemukan.");
    const summary = this.paymentSummaryCalculator.calculate({
      totalAmount: order.totalAmount,
      payments: order.payments,
    });
    return prisma.order.update({ where: { id: orderId }, data: summary });
  }

  private async calculateOrder(data: OrderInput) {
    const customer = await prisma.customer.findUnique({ where: { id: data.customerId } });
    if (!customer) throw new NotFoundError("Pelanggan tidak ditemukan.");
    if (!customer.isActive) throw new ValidationError("Pelanggan nonaktif tidak dapat digunakan untuk pesanan baru.");

    const serviceIds = [...new Set(data.items.map((item) => item.serviceId))];
    const services = await prisma.laundryService.findMany({ where: { id: { in: serviceIds } } });
    const serviceMap = new Map(services.map((service) => [service.id, service]));

    const items: CalculatedItem[] = data.items.map((item) => {
      const service = serviceMap.get(item.serviceId);
      if (!service) throw new NotFoundError("Layanan laundry tidak ditemukan.");
      if (!service.isActive) throw new ValidationError(`Layanan ${service.name} sedang nonaktif.`);
      if (service.unit === "KILOGRAM" && !item.weightKg) throw new ValidationError(`Berat wajib diisi untuk ${service.name}.`);
      if (service.unit === "PIECE" && !item.quantity) throw new ValidationError(`Jumlah wajib diisi untuk ${service.name}.`);

      const calculator = PricingFactory.create(service.unit);
      const result = calculator.calculate({
        unitPrice: service.price,
        quantity: item.quantity,
        weightKg: item.weightKg,
        serviceType: service.serviceType,
      });

      return {
        serviceId: service.id,
        description: item.description,
        quantity: service.unit === "PIECE" ? item.quantity : item.quantity ?? 1,
        weightKg: service.unit === "KILOGRAM" ? item.weightKg : null,
        unitPrice: service.price,
        subtotal: result.totalAmount,
        notes: item.notes,
        durationHours: service.durationHours,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = this.discountCalculator.calculate({
      subtotal,
      discountType: data.discountType as DiscountType | null | undefined,
      discountValue: data.discountValue,
    });

    return {
      items,
      subtotal,
      discountAmount: discount.discountAmount,
      totalAmount: discount.totalAmount,
    };
  }

  private calculateEstimatedCompletion(receivedAt: Date, items: CalculatedItem[]) {
    const maxDuration = Math.max(...items.map((item) => item.durationHours));
    const estimated = new Date(receivedAt);
    estimated.setHours(estimated.getHours() + maxDuration);
    return estimated;
  }

  private async generateInvoiceNumber(tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0], receivedAt: Date) {
    const generator = this.invoiceNumberGenerator;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const prefix = generator.buildPrefix(receivedAt);
      const latest = await tx.order.findFirst({
        where: { invoiceNumber: { startsWith: prefix } },
        orderBy: { invoiceNumber: "desc" },
        select: { invoiceNumber: true },
      });
      const sequence = extractDailySequence(latest?.invoiceNumber ?? "") + 1 + attempt;
      const invoiceNumber = generator.generate(receivedAt, sequence);
      const existing = await tx.order.findUnique({ where: { invoiceNumber } });
      if (!existing) return invoiceNumber;
    }
    throw new ConflictError("Nomor invoice gagal dibuat. Silakan coba lagi.");
  }
}

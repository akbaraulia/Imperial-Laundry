import "server-only";

import type { PaymentMethod, UserRole } from "@/generated/prisma/client";
import { AuditAction } from "@/generated/prisma/client";
import { PaymentSummaryCalculator } from "@/domain/payments/PaymentSummaryCalculator";
import { PaymentPolicy } from "@/domain/payments/PaymentPolicy";
import { extractDailySequence, generateDailyCode, formatDateForCode } from "@/lib/daily-code";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { paymentSchema, rejectPaymentSchema } from "@/lib/validation/payment";
import { AuditLogService } from "@/services/AuditLogService";
import { NotificationService } from "@/services/NotificationService";
import { OrderAttachmentService } from "@/services/OrderAttachmentService";

type Actor = { id: number; role: UserRole };

export class PaymentService {
  private auditLogService = new AuditLogService();
  private summaryCalculator = new PaymentSummaryCalculator();
  private attachmentService = new OrderAttachmentService();
  private paymentPolicy = new PaymentPolicy();
  private notificationService = new NotificationService();

  async record(orderId: number, input: unknown, proofFile: File | null, actor: Actor) {
    const data = paymentSchema.parse(input);
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payments: true } });
    if (!order) throw new NotFoundError("Pesanan tidak ditemukan.");
    this.paymentPolicy.assertCanRecord(order.status, data.amount, order.remainingAmount);
    if ((data.method === "BANK_TRANSFER" || data.method === "EWALLET") && !proofFile) {
      throw new ValidationError("Bukti pembayaran wajib diunggah untuk transfer atau e-wallet.");
    }

    const status = this.getInitialPaymentStatus(data.method, actor.role);
    const now = new Date();

    const payment = await prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          paymentCode: await this.generatePaymentCode(tx, now),
          orderId,
          method: data.method,
          amount: data.amount,
          status,
          referenceNumber: data.referenceNumber,
          notes: data.notes,
          recordedById: actor.id,
          verifiedById: status === "VERIFIED" ? actor.id : null,
          verifiedAt: status === "VERIFIED" ? now : null,
        },
      });
      return created;
    });

    if (proofFile) {
      await this.attachmentService.upload(
        orderId,
        { category: "PAYMENT_PROOF", description: `Bukti pembayaran ${payment.paymentCode}` },
        proofFile,
        actor.id,
      );
    }

    await this.recalculateOrderPayment(orderId);
    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.PAYMENT_RECORDED,
      entityType: "Payment",
      entityId: payment.id,
      description: `Mencatat pembayaran ${payment.paymentCode}.`,
      metadata: { invoiceNumber: order.invoiceNumber, paymentCode: payment.paymentCode, amount: payment.amount, status: payment.status },
    });

    if (payment.status === "PENDING") {
      await this.notificationService.notifyRole(["OWNER", "ADMIN", "CASHIER"], {
        type: "PAYMENT_PENDING",
        title: "Pembayaran menunggu verifikasi",
        message: `${payment.paymentCode} menunggu verifikasi.`,
        referenceType: "ORDER",
        referenceId: orderId,
      });
    }

    return payment;
  }

  async verify(paymentId: number, actor: Actor) {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
    if (!payment) throw new NotFoundError("Pembayaran tidak ditemukan.");
    if (payment.status !== "PENDING") throw new ValidationError("Hanya pembayaran menunggu yang dapat diverifikasi.");

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: { status: "VERIFIED", verifiedById: actor.id, verifiedAt: new Date(), rejectionReason: null, rejectedAt: null },
    });
    await this.recalculateOrderPayment(payment.orderId);
    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.PAYMENT_VERIFIED,
      entityType: "Payment",
      entityId: paymentId,
      description: `Memverifikasi pembayaran ${payment.paymentCode}.`,
      metadata: { invoiceNumber: payment.order.invoiceNumber, paymentCode: payment.paymentCode, amount: payment.amount },
    });
    await this.notificationService.notifyRole(["OWNER", "ADMIN", "CASHIER"], {
      type: "PAYMENT_VERIFIED",
      title: "Pembayaran terverifikasi",
      message: `${payment.paymentCode} untuk ${payment.order.invoiceNumber} sudah terverifikasi.`,
      referenceType: "ORDER",
      referenceId: payment.orderId,
    });
    return updated;
  }

  async reject(paymentId: number, input: unknown, actor: Actor) {
    const data = rejectPaymentSchema.parse(input);
    const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
    if (!payment) throw new NotFoundError("Pembayaran tidak ditemukan.");
    this.paymentPolicy.assertCanReject(payment.status);

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: { status: "REJECTED", rejectedAt: new Date(), rejectionReason: data.rejectionReason },
    });
    await this.recalculateOrderPayment(payment.orderId);
    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.PAYMENT_REJECTED,
      entityType: "Payment",
      entityId: paymentId,
      description: `Menolak pembayaran ${payment.paymentCode}.`,
      metadata: { invoiceNumber: payment.order.invoiceNumber, paymentCode: payment.paymentCode, reason: data.rejectionReason },
    });
    await this.notificationService.notifyRole(["OWNER", "ADMIN", "CASHIER"], {
      type: "PAYMENT_REJECTED",
      title: "Pembayaran ditolak",
      message: `${payment.paymentCode} untuk ${payment.order.invoiceNumber} ditolak.`,
      referenceType: "ORDER",
      referenceId: payment.orderId,
    });
    return updated;
  }

  async cancel(paymentId: number, actor: Actor) {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
    if (!payment) throw new NotFoundError("Pembayaran tidak ditemukan.");
    this.paymentPolicy.assertMutable(payment.status);
    if (payment.status === "CANCELLED") throw new ValidationError("Pembayaran sudah dibatalkan.");

    const updated = await prisma.payment.update({ where: { id: paymentId }, data: { status: "CANCELLED" } });
    await this.recalculateOrderPayment(payment.orderId);
    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.CANCEL,
      entityType: "Payment",
      entityId: paymentId,
      description: `Membatalkan pembayaran ${payment.paymentCode}.`,
      metadata: { invoiceNumber: payment.order.invoiceNumber, paymentCode: payment.paymentCode, amount: payment.amount },
    });
    return updated;
  }

  private getInitialPaymentStatus(method: PaymentMethod, role: UserRole) {
    if (method === "CASH" && (role === "OWNER" || role === "ADMIN" || role === "CASHIER")) return "VERIFIED";
    return "PENDING";
  }

  private async recalculateOrderPayment(orderId: number) {
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payments: true } });
    if (!order) throw new NotFoundError("Pesanan tidak ditemukan.");
    const summary = this.summaryCalculator.calculate({ totalAmount: order.totalAmount, payments: order.payments });
    return prisma.order.update({ where: { id: orderId }, data: summary });
  }

  private async generatePaymentCode(tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0], date: Date) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const prefix = `PAY-${formatDateForCode(date)}-`;
      const latest = await tx.payment.findFirst({
        where: { paymentCode: { startsWith: prefix } },
        orderBy: { paymentCode: "desc" },
        select: { paymentCode: true },
      });
      const sequence = extractDailySequence(latest?.paymentCode ?? "") + 1 + attempt;
      const paymentCode = generateDailyCode("PAY", date, sequence);
      const existing = await tx.payment.findUnique({ where: { paymentCode } });
      if (!existing) return paymentCode;
    }
    throw new ConflictError("Kode pembayaran gagal dibuat. Silakan coba lagi.");
  }
}

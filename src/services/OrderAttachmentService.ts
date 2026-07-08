import "server-only";

import type { OrderAttachmentCategory } from "@/generated/prisma/client";
import { AuditAction } from "@/generated/prisma/client";
import { LocalFileStorage } from "@/infrastructure/storage/LocalFileStorage";
import { UPLOAD_DIRECTORIES } from "@/lib/constants";
import { NotFoundError, OrderLockedError, ValidationError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { orderAttachmentSchema } from "@/lib/validation/order-attachment";
import { AuditLogService } from "@/services/AuditLogService";
import { FileAssetService } from "@/services/FileAssetService";

const categoryDirectory: Record<OrderAttachmentCategory, string> = {
  RECEIVED_CONDITION: UPLOAD_DIRECTORIES.orderReceivedCondition,
  DAMAGE: UPLOAD_DIRECTORIES.orderDamage,
  BEFORE_PROCESS: UPLOAD_DIRECTORIES.orderBeforeProcess,
  AFTER_PROCESS: UPLOAD_DIRECTORIES.orderAfterProcess,
  PAYMENT_PROOF: UPLOAD_DIRECTORIES.orderPaymentProof,
  OTHER: UPLOAD_DIRECTORIES.orderOther,
};

export class OrderAttachmentService {
  private auditLogService = new AuditLogService();
  private fileAssetService = new FileAssetService();
  private storage = new LocalFileStorage();

  async upload(orderId: number, input: unknown, file: File | null, actorId: number) {
    const data = orderAttachmentSchema.parse(input);
    if (!file) throw new ValidationError("File lampiran wajib diunggah.");

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundError("Pesanan tidak ditemukan.");
    if (order.status === "COMPLETED" || order.status === "CANCELLED") {
      throw new OrderLockedError("Lampiran tidak dapat ditambahkan pada pesanan selesai atau batal.");
    }

    const asset = await this.fileAssetService.upload(file, "ORDER_ATTACHMENT", categoryDirectory[data.category], actorId);
    const attachment = await prisma.orderAttachment.create({
      data: {
        orderId,
        fileAssetId: asset.id,
        category: data.category,
        description: data.description,
        uploadedById: actorId,
      },
      include: { fileAsset: true },
    });

    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.UPLOAD,
      entityType: "OrderAttachment",
      entityId: attachment.id,
      description: `Mengunggah lampiran pesanan ${order.invoiceNumber}.`,
      metadata: { invoiceNumber: order.invoiceNumber, category: attachment.category },
    });

    return attachment;
  }

  async delete(attachmentId: number, actorId: number) {
    const attachment = await prisma.orderAttachment.findUnique({
      where: { id: attachmentId },
      include: { order: { include: { payments: true } }, fileAsset: true },
    });
    if (!attachment) throw new NotFoundError("Lampiran tidak ditemukan.");
    if (attachment.order.status === "COMPLETED" || attachment.order.status === "CANCELLED") {
      throw new OrderLockedError("Lampiran tidak dapat dihapus pada pesanan selesai atau batal.");
    }
    if (attachment.category === "PAYMENT_PROOF" && attachment.order.payments.some((payment) => payment.status === "VERIFIED")) {
      throw new ValidationError("Bukti pembayaran tidak dapat dihapus karena ada pembayaran terverifikasi.");
    }

    await prisma.$transaction([
      prisma.orderAttachment.delete({ where: { id: attachmentId } }),
      prisma.fileAsset.delete({ where: { id: attachment.fileAssetId } }),
    ]);
    await this.storage.delete(attachment.fileAsset.path);

    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.DELETE,
      entityType: "OrderAttachment",
      entityId: attachmentId,
      description: `Menghapus lampiran pesanan ${attachment.order.invoiceNumber}.`,
      metadata: { invoiceNumber: attachment.order.invoiceNumber, category: attachment.category },
    });
  }
}

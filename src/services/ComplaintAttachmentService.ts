import "server-only";

import type { ComplaintAttachmentCategory } from "@/generated/prisma/client";
import { AuditAction } from "@/generated/prisma/client";
import { ComplaintStatusManager } from "@/domain/complaints/ComplaintStatusManager";
import { LocalFileStorage } from "@/infrastructure/storage/LocalFileStorage";
import { UPLOAD_DIRECTORIES } from "@/lib/constants";
import { NotFoundError, ValidationError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { complaintAttachmentSchema } from "@/lib/validation/complaint-attachment";
import { AuditLogService } from "@/services/AuditLogService";
import { FileAssetService } from "@/services/FileAssetService";

const categoryDirectory: Record<ComplaintAttachmentCategory, string> = {
  CUSTOMER_EVIDENCE: UPLOAD_DIRECTORIES.complaintCustomerEvidence,
  DAMAGE_EVIDENCE: UPLOAD_DIRECTORIES.complaintDamageEvidence,
  STAFF_EVIDENCE: UPLOAD_DIRECTORIES.complaintStaffEvidence,
  RESOLUTION_EVIDENCE: UPLOAD_DIRECTORIES.complaintResolutionEvidence,
  COMPENSATION_DOCUMENT: UPLOAD_DIRECTORIES.complaintCompensationDocument,
  OTHER: UPLOAD_DIRECTORIES.complaintOther,
};

export class ComplaintAttachmentService {
  private auditLogService = new AuditLogService();
  private fileAssetService = new FileAssetService();
  private storage = new LocalFileStorage();
  private statusManager = new ComplaintStatusManager();

  async upload(complaintId: number, input: unknown, file: File | null, actorId: number) {
    const data = complaintAttachmentSchema.parse(input);
    if (!file) throw new ValidationError("File lampiran komplain wajib diunggah.");
    const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });
    if (!complaint) throw new NotFoundError("Komplain tidak ditemukan.");
    if (this.statusManager.isTerminal(complaint.status)) {
      throw new ValidationError("Lampiran tidak dapat ditambahkan pada komplain berstatus akhir.");
    }

    const asset = await this.fileAssetService.upload(file, "COMPLAINT_ATTACHMENT", categoryDirectory[data.category], actorId);
    const attachment = await prisma.complaintAttachment.create({
      data: {
        complaintId,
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
      entityType: "ComplaintAttachment",
      entityId: attachment.id,
      description: `Mengunggah lampiran komplain ${complaint.complaintCode}.`,
      metadata: { complaintCode: complaint.complaintCode, category: attachment.category },
    });

    return attachment;
  }

  async delete(attachmentId: number, actorId: number) {
    const attachment = await prisma.complaintAttachment.findUnique({
      where: { id: attachmentId },
      include: { complaint: true, fileAsset: true },
    });
    if (!attachment) throw new NotFoundError("Lampiran komplain tidak ditemukan.");
    if (this.statusManager.isTerminal(attachment.complaint.status)) {
      throw new ValidationError("Lampiran komplain berstatus akhir tidak dapat dihapus.");
    }
    if (attachment.category === "COMPENSATION_DOCUMENT" && attachment.complaint.compensationApprovedAt) {
      throw new ValidationError("Dokumen kompensasi yang sudah disetujui tidak dapat dihapus.");
    }

    await prisma.$transaction([
      prisma.complaintAttachment.delete({ where: { id: attachmentId } }),
      prisma.fileAsset.delete({ where: { id: attachment.fileAssetId } }),
    ]);
    await this.storage.delete(attachment.fileAsset.path);

    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.DELETE,
      entityType: "ComplaintAttachment",
      entityId: attachmentId,
      description: `Menghapus lampiran komplain ${attachment.complaint.complaintCode}.`,
      metadata: { complaintCode: attachment.complaint.complaintCode, category: attachment.category },
    });
  }
}

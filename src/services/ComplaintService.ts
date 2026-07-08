import "server-only";

import type { ComplaintCategory, ComplaintPriority, ComplaintStatus, UserRole } from "@/generated/prisma/client";
import { AuditAction, UserStatus } from "@/generated/prisma/client";
import { ComplaintCodeGenerator } from "@/domain/complaints/ComplaintCodeGenerator";
import { ComplaintPolicy } from "@/domain/complaints/ComplaintPolicy";
import { ComplaintStatusManager } from "@/domain/complaints/ComplaintStatusManager";
import { extractDailySequence } from "@/lib/daily-code";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { complaintSchema, complaintUpdateSchema } from "@/lib/validation/complaint";
import { AuditLogService } from "@/services/AuditLogService";
import { NotificationService } from "@/services/NotificationService";

type Actor = { id: number; role: UserRole };

type ComplaintListFilters = {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: ComplaintCategory;
  priority?: ComplaintPriority;
  status?: ComplaintStatus;
  assignedToId?: number;
  dateFrom?: Date;
  dateTo?: Date;
  sort?: "newest" | "oldest" | "priority" | "unresolved";
};

const terminalStatuses: ComplaintStatus[] = ["RESOLVED", "REJECTED", "CANCELLED"];

export class ComplaintService {
  private auditLogService = new AuditLogService();
  private notificationService = new NotificationService();
  private codeGenerator = new ComplaintCodeGenerator();
  private statusManager = new ComplaintStatusManager();
  private policy = new ComplaintPolicy();

  async createComplaint(input: unknown, actor: Actor) {
    const data = complaintSchema.parse(input);
    this.policy.assertCompensationAmount(data.compensationAmount);

    const order = await prisma.order.findUnique({ where: { id: data.orderId }, include: { customer: true } });
    if (!order) throw new NotFoundError("Pesanan tidak ditemukan.");
    if (order.status === "CANCELLED" || order.status === "DRAFT") {
      throw new ValidationError("Komplain tidak dapat dibuat untuk pesanan draft atau batal.");
    }

    const duplicate = await prisma.complaint.findFirst({
      where: {
        orderId: order.id,
        category: data.category,
        status: { notIn: terminalStatuses },
      },
    });
    if (duplicate) throw new ConflictError("Komplain aktif dengan kategori yang sama sudah ada untuk pesanan ini.");

    const complaint = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const complaintCode = await this.generateComplaintCode(tx, now);
      const created = await tx.complaint.create({
        data: {
          complaintCode,
          orderId: order.id,
          customerId: order.customerId,
          category: data.category,
          priority: data.priority,
          title: data.title,
          description: data.description,
          compensationAmount: data.compensationAmount,
          createdById: actor.id,
        },
      });
      await tx.complaintHistory.create({
        data: {
          complaintId: created.id,
          previousStatus: null,
          newStatus: "OPEN",
          changedById: actor.id,
          notes: "Komplain dibuat.",
          metadata: JSON.stringify({ invoiceNumber: order.invoiceNumber }),
        },
      });
      return created;
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.CREATE,
      entityType: "Complaint",
      entityId: complaint.id,
      description: `Membuat komplain ${complaint.complaintCode}.`,
      metadata: { complaintCode: complaint.complaintCode, invoiceNumber: order.invoiceNumber, priority: complaint.priority },
    });

    await this.notificationService.notifyRole(["OWNER", "ADMIN"], {
      type: complaint.priority === "LOW" || complaint.priority === "MEDIUM" ? "COMPLAINT_CREATED" : "COMPLAINT_HIGH_PRIORITY",
      title: complaint.priority === "CRITICAL" ? "Komplain kritis baru" : "Komplain baru",
      message: `${complaint.complaintCode} dibuat untuk pesanan ${order.invoiceNumber}.`,
      referenceType: "COMPLAINT",
      referenceId: complaint.id,
    });

    return complaint;
  }

  async updateComplaint(id: number, input: unknown, actor: Actor) {
    const data = complaintUpdateSchema.parse(input);
    this.policy.assertCompensationAmount(data.compensationAmount);
    const current = await prisma.complaint.findUnique({ where: { id }, include: { order: true } });
    if (!current) throw new NotFoundError("Komplain tidak ditemukan.");
    this.policy.assertMutable(current.status);
    this.policy.assertCanHandlePriority(actor.role, data.priority);

    const compensationChanged = current.compensationAmount !== data.compensationAmount;
    const complaint = await prisma.complaint.update({
      where: { id },
      data: {
        category: data.category,
        priority: data.priority,
        title: data.title,
        description: data.description,
        compensationAmount: data.compensationAmount,
        ...(compensationChanged ? { compensationApprovedById: null, compensationApprovedAt: null } : {}),
      },
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.UPDATE,
      entityType: "Complaint",
      entityId: id,
      description: `Memperbarui komplain ${complaint.complaintCode}.`,
      metadata: { complaintCode: complaint.complaintCode, invoiceNumber: current.order.invoiceNumber },
    });

    return complaint;
  }

  async assignComplaint(id: number, assignedToId: number, notes: string | undefined, actor: Actor) {
    const current = await prisma.complaint.findUnique({ where: { id }, include: { order: true } });
    if (!current) throw new NotFoundError("Komplain tidak ditemukan.");
    this.policy.assertMutable(current.status);

    const assignee = await prisma.user.findUnique({ where: { id: assignedToId } });
    if (!assignee || assignee.status !== UserStatus.ACTIVE) throw new NotFoundError("Petugas aktif tidak ditemukan.");
    this.policy.assertCanHandlePriority(assignee.role, current.priority);

    const nextStatus: ComplaintStatus = current.status === "OPEN" ? "ASSIGNED" : current.status;
    if (current.status === "OPEN") {
      this.statusManager.validateTransition(current.status, nextStatus, {
        priority: current.priority,
        compensationAmount: current.compensationAmount,
        compensationApproved: Boolean(current.compensationApprovedAt),
        actorRole: actor.role,
        notes,
      });
    }

    const complaint = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id },
        data: { assignedToId, status: nextStatus },
      });
      await tx.complaintHistory.create({
        data: {
          complaintId: id,
          previousStatus: current.status,
          newStatus: nextStatus,
          changedById: actor.id,
          notes: notes || `Ditugaskan ke ${assignee.name}.`,
          metadata: JSON.stringify({ assignedToId }),
        },
      });
      return updated;
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.ASSIGN,
      entityType: "Complaint",
      entityId: id,
      description: `Menugaskan komplain ${complaint.complaintCode} ke ${assignee.name}.`,
      metadata: { complaintCode: complaint.complaintCode, assignedToId },
    });

    await this.notificationService.notifyUser({
      userId: assignedToId,
      type: "COMPLAINT_ASSIGNED",
      title: "Komplain ditugaskan",
      message: `${complaint.complaintCode} ditugaskan kepada Anda.`,
      referenceType: "COMPLAINT",
      referenceId: id,
    });

    return complaint;
  }

  async approveCompensation(id: number, compensationAmount: number, actor: Actor) {
    const current = await prisma.complaint.findUnique({ where: { id }, include: { order: true } });
    if (!current) throw new NotFoundError("Komplain tidak ditemukan.");
    this.policy.assertMutable(current.status);
    this.policy.assertCanApproveCompensation(actor.role, compensationAmount);

    const complaint = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id },
        data: { compensationAmount, compensationApprovedById: actor.id, compensationApprovedAt: new Date() },
      });
      await tx.complaintHistory.create({
        data: {
          complaintId: id,
          previousStatus: current.status,
          newStatus: current.status,
          changedById: actor.id,
          notes: "Kompensasi disetujui.",
          metadata: JSON.stringify({ compensationAmount }),
        },
      });
      return updated;
    });

    await this.auditLogService.log({
      userId: actor.id,
      action: AuditAction.APPROVE,
      entityType: "Complaint",
      entityId: id,
      description: `Menyetujui kompensasi komplain ${complaint.complaintCode}.`,
      metadata: { complaintCode: complaint.complaintCode, compensationAmount },
    });

    return complaint;
  }

  async changeStatus(id: number, nextStatus: ComplaintStatus, notes: string | undefined, resolution: string | undefined, actor: Actor) {
    const current = await prisma.complaint.findUnique({ where: { id }, include: { order: true } });
    if (!current) throw new NotFoundError("Komplain tidak ditemukan.");
    this.statusManager.validateTransition(current.status, nextStatus, {
      priority: current.priority,
      compensationAmount: current.compensationAmount,
      compensationApproved: current.compensationAmount === 0 || Boolean(current.compensationApprovedAt),
      actorRole: actor.role,
      notes,
      resolution,
    });

    const now = new Date();
    const complaint = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id },
        data: {
          status: nextStatus,
          handledById: nextStatus === "RESOLVED" || nextStatus === "REJECTED" ? actor.id : current.handledById,
          resolution: nextStatus === "RESOLVED" ? resolution : current.resolution,
          resolvedAt: nextStatus === "RESOLVED" ? now : current.resolvedAt,
          rejectedAt: nextStatus === "REJECTED" ? now : current.rejectedAt,
          cancelledAt: nextStatus === "CANCELLED" ? now : current.cancelledAt,
        },
      });
      await tx.complaintHistory.create({
        data: {
          complaintId: id,
          previousStatus: current.status,
          newStatus: nextStatus,
          changedById: actor.id,
          notes: nextStatus === "RESOLVED" ? resolution : notes,
          metadata: JSON.stringify({ invoiceNumber: current.order.invoiceNumber }),
        },
      });
      return updated;
    });

    const action = nextStatus === "RESOLVED" ? AuditAction.RESOLVE : nextStatus === "REJECTED" ? AuditAction.REJECT : nextStatus === "CANCELLED" ? AuditAction.CANCEL : AuditAction.STATUS_CHANGE;
    await this.auditLogService.log({
      userId: actor.id,
      action,
      entityType: "Complaint",
      entityId: id,
      description: `Mengubah status komplain ${complaint.complaintCode}.`,
      metadata: { complaintCode: complaint.complaintCode, previousStatus: current.status, newStatus: nextStatus },
    });

    if (nextStatus === "RESOLVED") {
      await this.notificationService.notifyRole(["OWNER", "ADMIN"], {
        type: "COMPLAINT_RESOLVED",
        title: "Komplain selesai",
        message: `${complaint.complaintCode} telah diselesaikan.`,
        referenceType: "COMPLAINT",
        referenceId: id,
      });
    }

    return complaint;
  }

  async getComplaintById(id: number) {
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        order: { include: { customer: true, items: { include: { service: true } } } },
        customer: true,
        assignedTo: true,
        handledBy: true,
        compensationApprovedBy: true,
        createdBy: true,
        attachments: { include: { fileAsset: true, uploadedBy: true }, orderBy: { createdAt: "desc" } },
        history: { include: { changedBy: true }, orderBy: { createdAt: "desc" } },
      },
    });
    if (!complaint) throw new NotFoundError("Komplain tidak ditemukan.");
    return complaint;
  }

  async listComplaints(filters: ComplaintListFilters) {
    const page = Math.max(filters.page ?? 1, 1);
    const pageSize = Math.min(Math.max(filters.pageSize ?? 10, 1), 50);
    const where = {
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.assignedToId ? { assignedToId: filters.assignedToId } : {}),
      ...(filters.dateFrom || filters.dateTo ? { createdAt: { ...(filters.dateFrom ? { gte: filters.dateFrom } : {}), ...(filters.dateTo ? { lte: filters.dateTo } : {}) } } : {}),
      ...(filters.search
        ? {
            OR: [
              { complaintCode: { contains: filters.search } },
              { title: { contains: filters.search } },
              { order: { invoiceNumber: { contains: filters.search } } },
              { customer: { name: { contains: filters.search } } },
            ],
          }
        : {}),
    };

    const orderBy =
      filters.sort === "oldest"
        ? { createdAt: "asc" as const }
        : filters.sort === "priority"
          ? [{ priority: "desc" as const }, { createdAt: "desc" as const }]
          : filters.sort === "unresolved"
            ? [{ status: "asc" as const }, { createdAt: "desc" as const }]
            : { createdAt: "desc" as const };

    const [items, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        include: { order: true, customer: true, assignedTo: true },
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.complaint.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  private async generateComplaintCode(tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0], date: Date) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const prefix = this.codeGenerator.buildPrefix(date);
      const latest = await tx.complaint.findFirst({
        where: { complaintCode: { startsWith: prefix } },
        orderBy: { complaintCode: "desc" },
        select: { complaintCode: true },
      });
      const sequence = extractDailySequence(latest?.complaintCode ?? "") + 1 + attempt;
      const complaintCode = this.codeGenerator.generate(date, sequence);
      const existing = await tx.complaint.findUnique({ where: { complaintCode } });
      if (!existing) return complaintCode;
    }
    throw new ConflictError("Kode komplain gagal dibuat. Silakan coba lagi.");
  }
}

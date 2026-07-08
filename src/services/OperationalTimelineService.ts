import "server-only";

import { sortTimelineEntries } from "@/domain/timeline/TimelineSorter";
import { prisma } from "@/lib/prisma";

export type TimelineEntry = {
  id: string;
  type: string;
  title: string;
  description?: string;
  actorName?: string;
  occurredAt: Date;
  metadata?: Record<string, string | number | boolean | null>;
};

export class OperationalTimelineService {
  async getOrderTimeline(orderId: number): Promise<TimelineEntry[]> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        createdBy: true,
        statusHistory: { include: { changedBy: true } },
        attachments: { include: { uploadedBy: true, fileAsset: true } },
        payments: { include: { recordedBy: true, verifiedBy: true } },
        complaints: { include: { createdBy: true, assignedTo: true, history: { include: { changedBy: true } } } },
      },
    });
    if (!order) return [];

    const entries: TimelineEntry[] = [
      {
        id: `order-${order.id}`,
        type: "ORDER_CREATED",
        title: "Pesanan dibuat",
        description: `Invoice ${order.invoiceNumber}`,
        actorName: order.createdBy.name,
        occurredAt: order.createdAt,
      },
    ];

    for (const history of order.statusHistory) {
      entries.push({
        id: `order-status-${history.id}`,
        type: "ORDER_STATUS",
        title: "Status pesanan berubah",
        description: history.notes ?? undefined,
        actorName: history.changedBy.name,
        occurredAt: history.createdAt,
        metadata: { from: history.previousStatus ?? null, to: history.newStatus },
      });
    }
    for (const attachment of order.attachments) {
      entries.push({
        id: `order-attachment-${attachment.id}`,
        type: "ORDER_ATTACHMENT",
        title: "Lampiran pesanan diunggah",
        description: attachment.description ?? attachment.fileAsset.originalName,
        actorName: attachment.uploadedBy.name,
        occurredAt: attachment.createdAt,
      });
    }
    for (const payment of order.payments) {
      entries.push({
        id: `payment-${payment.id}`,
        type: "PAYMENT",
        title: `Pembayaran ${payment.status.toLowerCase()}`,
        description: payment.paymentCode,
        actorName: payment.verifiedBy?.name ?? payment.recordedBy.name,
        occurredAt: payment.verifiedAt ?? payment.rejectedAt ?? payment.createdAt,
        metadata: { amount: payment.amount, status: payment.status },
      });
    }
    for (const complaint of order.complaints) {
      entries.push({
        id: `complaint-${complaint.id}`,
        type: "COMPLAINT",
        title: "Komplain dibuat",
        description: complaint.complaintCode,
        actorName: complaint.createdBy.name,
        occurredAt: complaint.createdAt,
      });
      for (const history of complaint.history) {
        entries.push({
          id: `complaint-history-${history.id}`,
          type: "COMPLAINT_STATUS",
          title: "Status komplain berubah",
          description: history.notes ?? undefined,
          actorName: history.changedBy.name,
          occurredAt: history.createdAt,
          metadata: { from: history.previousStatus ?? null, to: history.newStatus },
        });
      }
    }

    return this.sort(entries);
  }

  async getComplaintTimeline(complaintId: number): Promise<TimelineEntry[]> {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        createdBy: true,
        assignedTo: true,
        attachments: { include: { uploadedBy: true, fileAsset: true } },
        history: { include: { changedBy: true } },
      },
    });
    if (!complaint) return [];

    return this.sort([
      {
        id: `complaint-${complaint.id}`,
        type: "COMPLAINT_CREATED",
        title: "Komplain dibuat",
        description: complaint.complaintCode,
        actorName: complaint.createdBy.name,
        occurredAt: complaint.createdAt,
      },
      ...complaint.history.map((history) => ({
        id: `complaint-history-${history.id}`,
        type: "COMPLAINT_STATUS",
        title: "Status komplain berubah",
        description: history.notes ?? undefined,
        actorName: history.changedBy.name,
        occurredAt: history.createdAt,
        metadata: { from: history.previousStatus ?? null, to: history.newStatus },
      })),
      ...complaint.attachments.map((attachment) => ({
        id: `complaint-attachment-${attachment.id}`,
        type: "COMPLAINT_ATTACHMENT",
        title: "Lampiran komplain diunggah",
        description: attachment.description ?? attachment.fileAsset.originalName,
        actorName: attachment.uploadedBy.name,
        occurredAt: attachment.createdAt,
      })),
    ]);
  }

  sort(entries: TimelineEntry[]) {
    return sortTimelineEntries(entries);
  }
}

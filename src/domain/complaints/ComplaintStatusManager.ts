import type { ComplaintPriority, ComplaintStatus, UserRole } from "@/generated/prisma/client";
import { InvalidStatusTransitionError, ValidationError } from "@/lib/errors/AppError";

export type ComplaintTransitionContext = {
  priority: ComplaintPriority;
  compensationAmount: number;
  compensationApproved: boolean;
  actorRole: UserRole;
  notes?: string | null;
  resolution?: string | null;
};

const terminalStatuses: ComplaintStatus[] = ["RESOLVED", "REJECTED", "CANCELLED"];

const allowedTransitions: Record<ComplaintStatus, ComplaintStatus[]> = {
  OPEN: ["ASSIGNED", "INVESTIGATING", "CANCELLED"],
  ASSIGNED: ["INVESTIGATING", "CANCELLED"],
  INVESTIGATING: ["WAITING_CUSTOMER", "RESOLVED", "REJECTED"],
  WAITING_CUSTOMER: ["INVESTIGATING"],
  RESOLVED: [],
  REJECTED: [],
  CANCELLED: [],
};

export class ComplaintStatusManager {
  getNextStatuses(status: ComplaintStatus) {
    return allowedTransitions[status];
  }

  isTerminal(status: ComplaintStatus) {
    return terminalStatuses.includes(status);
  }

  assertMutable(status: ComplaintStatus) {
    if (this.isTerminal(status)) {
      throw new ValidationError("Komplain dengan status akhir tidak dapat diubah.");
    }
  }

  validateTransition(current: ComplaintStatus, next: ComplaintStatus, context: ComplaintTransitionContext) {
    if (this.isTerminal(current)) {
      throw new InvalidStatusTransitionError("Status akhir komplain tidak dapat diubah.");
    }
    if (!allowedTransitions[current].includes(next)) {
      throw new InvalidStatusTransitionError("Perubahan status komplain tidak valid.");
    }
    if (next === "RESOLVED") {
      if (!context.resolution?.trim()) throw new ValidationError("Resolusi wajib diisi sebelum komplain diselesaikan.");
      if (context.compensationAmount > 0 && !context.compensationApproved) {
        throw new ValidationError("Kompensasi harus disetujui sebelum komplain diselesaikan.");
      }
      if (context.priority === "CRITICAL" && context.actorRole !== "OWNER" && context.actorRole !== "ADMIN") {
        throw new ValidationError("Komplain kritis hanya dapat diselesaikan oleh OWNER atau ADMIN.");
      }
    }
    if (next === "REJECTED" && !context.notes?.trim()) {
      throw new ValidationError("Alasan penolakan wajib diisi.");
    }
    if (next === "CANCELLED" && !context.notes?.trim()) {
      throw new ValidationError("Alasan pembatalan wajib diisi.");
    }
  }
}

import type { OrderStatus, UserRole } from "@/generated/prisma/client";
import { InvalidStatusTransitionError } from "@/lib/errors/AppError";

const transitions: Record<OrderStatus, OrderStatus[]> = {
  DRAFT: ["RECEIVED", "CANCELLED"],
  RECEIVED: ["WASHING", "CANCELLED"],
  WASHING: ["DRYING", "CANCELLED"],
  DRYING: ["IRONING"],
  IRONING: ["READY"],
  READY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export class OrderStatusManager {
  getAllowedNextStatuses(status: OrderStatus, role: UserRole): OrderStatus[] {
    const allowed = transitions[status];
    if (status === "WASHING" && role !== "OWNER" && role !== "ADMIN") {
      return allowed.filter((item) => item !== "CANCELLED");
    }
    return allowed;
  }

  isTerminal(status: OrderStatus) {
    return status === "COMPLETED" || status === "CANCELLED";
  }

  isEditable(status: OrderStatus) {
    return status === "DRAFT" || status === "RECEIVED";
  }

  validateTransition(current: OrderStatus, next: OrderStatus, role: UserRole, notes?: string | null) {
    if (this.isTerminal(current)) {
      throw new InvalidStatusTransitionError("Status terminal tidak dapat diubah.");
    }

    if (!this.getAllowedNextStatuses(current, role).includes(next)) {
      throw new InvalidStatusTransitionError("Perubahan status tidak sesuai alur proses laundry.");
    }

    if (next === "CANCELLED" && current === "WASHING" && role !== "OWNER" && role !== "ADMIN") {
      throw new InvalidStatusTransitionError("Pembatalan saat proses mencuci hanya dapat dilakukan OWNER atau ADMIN.");
    }

    if (next === "CANCELLED" && current === "WASHING" && !notes?.trim()) {
      throw new InvalidStatusTransitionError("Alasan pembatalan wajib diisi.");
    }
  }
}

import type { OrderStatus, UserRole } from "@/generated/prisma/client";
import { AuthorizationError, OrderLockedError, ValidationError } from "@/lib/errors/AppError";

export type OrderCompletionContext = {
  status: OrderStatus;
  remainingAmount: number;
  actorRole: UserRole;
  hasOverridePermission: boolean;
  overrideReason?: string | null;
};

export class OrderPolicy {
  assertCanComplete(context: OrderCompletionContext) {
    if (context.status === "CANCELLED") throw new OrderLockedError("Pesanan batal tidak dapat diselesaikan.");
    if (context.remainingAmount <= 0) return;
    if (!context.hasOverridePermission || (context.actorRole !== "OWNER" && context.actorRole !== "ADMIN")) {
      throw new AuthorizationError("Pesanan belum lunas tidak dapat diselesaikan.");
    }
    if (!context.overrideReason?.trim()) {
      throw new ValidationError("Alasan override wajib diisi untuk menyelesaikan pesanan belum lunas.");
    }
  }

  assertCanEdit(status: OrderStatus) {
    if (status === "COMPLETED") throw new OrderLockedError("Pesanan selesai tidak dapat diubah.");
    if (status === "CANCELLED") throw new OrderLockedError("Pesanan batal tidak dapat diubah.");
  }

  assertCanAcceptPayment(status: OrderStatus) {
    if (status === "CANCELLED") throw new OrderLockedError("Pesanan batal tidak dapat menerima pembayaran.");
  }

  assertCanChangeProductionStatus(status: OrderStatus) {
    if (status === "COMPLETED" || status === "CANCELLED") {
      throw new OrderLockedError("Status produksi pesanan selesai atau batal tidak dapat diubah.");
    }
  }
}

import type { OrderStatus, PaymentStatus } from "@/generated/prisma/client";
import { PaymentExceedsBalanceError, ValidationError } from "@/lib/errors/AppError";

export class PaymentPolicy {
  assertCanRecord(orderStatus: OrderStatus, amount: number, remainingAmount: number) {
    if (orderStatus === "CANCELLED") throw new ValidationError("Pembayaran tidak dapat dicatat untuk pesanan batal.");
    if (amount <= 0) throw new ValidationError("Jumlah pembayaran harus lebih dari nol.");
    if (amount > remainingAmount) throw new PaymentExceedsBalanceError();
  }

  assertCanReject(status: PaymentStatus) {
    if (status !== "PENDING") throw new ValidationError("Hanya pembayaran menunggu yang dapat ditolak.");
  }

  assertMutable(status: PaymentStatus) {
    if (status === "VERIFIED") throw new ValidationError("Pembayaran terverifikasi bersifat immutable.");
  }
}

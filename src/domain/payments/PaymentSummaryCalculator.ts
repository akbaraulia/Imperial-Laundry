import type { OrderPaymentStatus, PaymentStatus } from "@/generated/prisma/client";
import { PaymentExceedsBalanceError } from "@/lib/errors/AppError";

export type PaymentSummaryInput = {
  totalAmount: number;
  payments: { amount: number; status: PaymentStatus }[];
};

export type PaymentSummary = {
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: OrderPaymentStatus;
};

export class PaymentSummaryCalculator {
  calculate(input: PaymentSummaryInput): PaymentSummary {
    const paidAmount = input.payments
      .filter((payment) => payment.status === "VERIFIED")
      .reduce((sum, payment) => sum + payment.amount, 0);

    if (paidAmount > input.totalAmount) {
      throw new PaymentExceedsBalanceError();
    }

    const remainingAmount = Math.max(0, input.totalAmount - paidAmount);
    const paymentStatus: OrderPaymentStatus =
      paidAmount === 0 ? "UNPAID" : remainingAmount === 0 ? "PAID" : "PARTIALLY_PAID";

    return { paidAmount, remainingAmount, paymentStatus };
  }
}

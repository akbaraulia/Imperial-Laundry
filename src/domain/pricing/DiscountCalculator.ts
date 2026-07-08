import type { DiscountType } from "@/generated/prisma/client";
import { ValidationError } from "@/lib/errors/AppError";

export type DiscountInput = {
  subtotal: number;
  discountType?: DiscountType | null;
  discountValue?: number | null;
};

export type DiscountResult = {
  discountAmount: number;
  totalAmount: number;
};

export class DiscountCalculator {
  calculate(input: DiscountInput): DiscountResult {
    if (!input.discountType || !input.discountValue) {
      return { discountAmount: 0, totalAmount: input.subtotal };
    }

    if (input.discountValue < 0) {
      throw new ValidationError("Diskon tidak boleh negatif.");
    }

    if (input.discountType === "PERCENTAGE") {
      if (input.discountValue > 100) {
        throw new ValidationError("Diskon persentase maksimal 100%.");
      }
      const discountAmount = Math.min(input.subtotal, Math.round((input.subtotal * input.discountValue) / 100));
      return { discountAmount, totalAmount: Math.max(0, input.subtotal - discountAmount) };
    }

    if (input.discountValue > input.subtotal) {
      throw new ValidationError("Diskon tidak boleh melebihi subtotal.");
    }

    const discountAmount = Math.min(input.subtotal, input.discountValue);
    return { discountAmount, totalAmount: Math.max(0, input.subtotal - discountAmount) };
  }
}

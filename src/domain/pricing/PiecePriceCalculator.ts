import type { PriceCalculationInput, PriceCalculationResult, PriceCalculator } from "@/domain/pricing/PriceCalculator";
import { ValidationError } from "@/lib/errors/AppError";

export class PiecePriceCalculator implements PriceCalculator {
  calculate(input: PriceCalculationInput): PriceCalculationResult {
    if (input.quantity == null || input.quantity <= 0 || !Number.isInteger(input.quantity)) {
      throw new ValidationError("Jumlah satuan harus berupa angka bulat lebih dari nol.");
    }

    const baseAmount = input.quantity * input.unitPrice;
    return { baseAmount, surchargeAmount: 0, totalAmount: baseAmount };
  }
}

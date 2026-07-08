import type { PriceCalculationInput, PriceCalculationResult, PriceCalculator } from "@/domain/pricing/PriceCalculator";
import { ValidationError } from "@/lib/errors/AppError";

export class KilogramPriceCalculator implements PriceCalculator {
  calculate(input: PriceCalculationInput): PriceCalculationResult {
    if (input.weightKg == null || input.weightKg <= 0) {
      throw new ValidationError("Berat kilogram harus lebih dari nol.");
    }

    const baseAmount = Math.round(input.weightKg * input.unitPrice);
    return { baseAmount, surchargeAmount: 0, totalAmount: baseAmount };
  }
}

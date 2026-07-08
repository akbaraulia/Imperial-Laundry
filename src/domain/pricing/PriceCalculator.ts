import type { ServiceType } from "@/generated/prisma/client";

export type PriceCalculationInput = {
  unitPrice: number;
  quantity?: number | null;
  weightKg?: number | null;
  serviceType: ServiceType;
};

export type PriceCalculationResult = {
  baseAmount: number;
  surchargeAmount: number;
  totalAmount: number;
};

export interface PriceCalculator {
  calculate(input: PriceCalculationInput): PriceCalculationResult;
}

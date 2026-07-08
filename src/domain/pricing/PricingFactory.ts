import type { ServiceUnit } from "@/generated/prisma/client";
import type { PriceCalculator } from "@/domain/pricing/PriceCalculator";
import { KilogramPriceCalculator } from "@/domain/pricing/KilogramPriceCalculator";
import { PiecePriceCalculator } from "@/domain/pricing/PiecePriceCalculator";

export class PricingFactory {
  static create(unit: ServiceUnit): PriceCalculator {
    return unit === "KILOGRAM" ? new KilogramPriceCalculator() : new PiecePriceCalculator();
  }
}

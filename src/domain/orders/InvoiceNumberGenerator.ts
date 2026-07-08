import { formatDateForCode, generateDailyCode } from "@/lib/daily-code";

export class InvoiceNumberGenerator {
  generate(date: Date, sequence: number) {
    return generateDailyCode("LDY", date, sequence);
  }

  buildPrefix(date: Date) {
    return `LDY-${formatDateForCode(date)}-`;
  }
}

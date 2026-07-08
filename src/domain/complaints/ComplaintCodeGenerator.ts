import { generateDailyCode, formatDateForCode } from "@/lib/daily-code";

export class ComplaintCodeGenerator {
  buildPrefix(date: Date) {
    return `CMP-${formatDateForCode(date)}-`;
  }

  generate(date: Date, sequence: number) {
    return generateDailyCode("CMP", date, sequence);
  }
}

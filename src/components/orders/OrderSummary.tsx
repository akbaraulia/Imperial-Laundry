import { formatCurrency } from "@/lib/formatters";
import type { Locale } from "@/lib/i18n";

export function OrderSummary({
  subtotal,
  discountAmount,
  totalAmount,
  paidAmount = 0,
  remainingAmount = totalAmount,
  locale = "id",
  currency = "IDR",
}: {
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount?: number;
  remainingAmount?: number;
  locale?: Locale;
  currency?: "IDR" | "USD";
}) {
  const isEn = locale === "en";

  const rows = [
    [isEn ? "Subtotal" : "Subtotal", subtotal],
    [isEn ? "Discount" : "Diskon", discountAmount],
    [isEn ? "Total" : "Total", totalAmount],
    [isEn ? "Paid Amount" : "Sudah Dibayar", paidAmount],
    [isEn ? "Remaining Balance" : "Sisa Tagihan", remainingAmount],
  ] as const;

  return (
    <div className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <span className="text-slate-500">{label}</span>
          <span className="font-semibold text-slate-950">{formatCurrency(value, currency, locale)}</span>
        </div>
      ))}
    </div>
  );
}

import { formatRupiah } from "@/lib/formatters";

export function OrderSummary({
  subtotal,
  discountAmount,
  totalAmount,
  paidAmount = 0,
  remainingAmount = totalAmount,
}: {
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount?: number;
  remainingAmount?: number;
}) {
  const rows = [
    ["Subtotal", subtotal],
    ["Diskon", discountAmount],
    ["Total", totalAmount],
    ["Sudah Dibayar", paidAmount],
    ["Sisa Tagihan", remainingAmount],
  ] as const;

  return (
    <div className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <span className="text-slate-500">{label}</span>
          <span className="font-semibold text-slate-950">{formatRupiah(value)}</span>
        </div>
      ))}
    </div>
  );
}

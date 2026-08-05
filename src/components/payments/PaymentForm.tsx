"use client";

import { useState } from "react";
import type { PaymentMethod } from "@/generated/prisma/client";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { formatCurrency } from "@/lib/formatters";
import type { Locale } from "@/lib/i18n";
import { paymentMethodLabel } from "@/lib/labels";

export function PaymentForm({
  action,
  remainingAmount,
  locale = "id",
  currency = "IDR",
}: {
  action: (formData: FormData) => void | Promise<void>;
  remainingAmount: number;
  locale?: Locale;
  currency?: "IDR" | "USD";
}) {
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const isEn = locale === "en";

  if (remainingAmount <= 0) {
    return (
      <p className="rounded-md bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
        {isEn ? "Order is fully paid." : "Pesanan sudah lunas."}
      </p>
    );
  }

  return (
    <form action={action} className="grid gap-4">
      <p className="text-sm text-slate-500">
        {isEn ? "Remaining balance: " : "Sisa tagihan: "}
        <strong className="text-slate-900">{formatCurrency(remainingAmount, currency, locale)}</strong>
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={isEn ? "Method" : "Metode"}>
          <Select name="method" value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)}>
            <option value="CASH">{paymentMethodLabel("CASH", locale)}</option>
            <option value="BANK_TRANSFER">{paymentMethodLabel("BANK_TRANSFER", locale)}</option>
            <option value="EWALLET">{paymentMethodLabel("EWALLET", locale)}</option>
          </Select>
        </Field>
        <Field label={isEn ? "Amount" : "Jumlah"}>
          <Input name="amount" type="number" min="1" max={remainingAmount} required />
        </Field>
        <Field label={isEn ? "Reference number" : "Nomor referensi"}>
          <Input name="referenceNumber" />
        </Field>
        <Field label={isEn ? "Payment proof" : "Bukti pembayaran"}>
          <Input name="paymentProof" type="file" accept="image/jpeg,image/png,image/webp" required={method !== "CASH"} />
        </Field>
      </div>
      <Field label={isEn ? "Notes" : "Catatan"}>
        <Textarea name="notes" />
      </Field>
      <div className="flex justify-end">
        <Button type="submit">{isEn ? "Record Payment" : "Catat Pembayaran"}</Button>
      </div>
    </form>
  );
}

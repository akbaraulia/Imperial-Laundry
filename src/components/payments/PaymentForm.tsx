"use client";

import { useState } from "react";
import type { PaymentMethod } from "@/generated/prisma/client";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { formatRupiah } from "@/lib/formatters";

export function PaymentForm({ action, remainingAmount }: { action: (formData: FormData) => void | Promise<void>; remainingAmount: number }) {
  const [method, setMethod] = useState<PaymentMethod>("CASH");

  if (remainingAmount <= 0) {
    return <p className="rounded-md bg-emerald-50 p-3 text-sm font-medium text-emerald-700">Pesanan sudah lunas.</p>;
  }

  return (
    <form action={action} className="grid gap-4" encType="multipart/form-data">
      <p className="text-sm text-slate-500">Sisa tagihan: <strong className="text-slate-900">{formatRupiah(remainingAmount)}</strong></p>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Metode">
          <Select name="method" value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)}>
            <option value="CASH">Tunai</option>
            <option value="BANK_TRANSFER">Transfer Bank</option>
            <option value="EWALLET">E-Wallet</option>
          </Select>
        </Field>
        <Field label="Jumlah">
          <Input name="amount" type="number" min="1" max={remainingAmount} required />
        </Field>
        <Field label="Nomor referensi">
          <Input name="referenceNumber" />
        </Field>
        <Field label="Bukti pembayaran">
          <Input name="paymentProof" type="file" accept="image/jpeg,image/png,image/webp" required={method !== "CASH"} />
        </Field>
      </div>
      <Field label="Catatan"><Textarea name="notes" /></Field>
      <div className="flex justify-end"><Button type="submit">Catat Pembayaran</Button></div>
    </form>
  );
}

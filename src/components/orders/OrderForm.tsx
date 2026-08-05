"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { DiscountType, ServiceType, ServiceUnit } from "@/generated/prisma/client";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { formatCurrency, formatDurationHours } from "@/lib/formatters";
import type { Locale } from "@/lib/i18n";
import { serviceTypeLabel, serviceUnitLabel } from "@/lib/labels";

export type OrderFormCustomer = { id: number; label: string };
export type OrderFormService = {
  id: number;
  name: string;
  serviceType: ServiceType;
  unit: ServiceUnit;
  price: number;
  durationHours: number;
};
export type OrderFormInitialItem = {
  serviceId: number;
  quantity?: number | null;
  weightKg?: number | null;
  description?: string | null;
  notes?: string | null;
};

type RowState = OrderFormInitialItem & { key: string };

function createRow(serviceId?: number): RowState {
  return { key: crypto.randomUUID(), serviceId: serviceId ?? 0, quantity: 1, weightKg: undefined, description: "", notes: "" };
}

export function OrderForm({
  action,
  customers,
  services,
  initial,
  locale = "id",
  currency = "IDR",
}: {
  action: (formData: FormData) => void | Promise<void>;
  customers: OrderFormCustomer[];
  services: OrderFormService[];
  initial?: {
    customerId: number;
    receivedAt: string;
    notes?: string | null;
    discountType?: DiscountType | null;
    discountValue?: number | null;
    items: OrderFormInitialItem[];
  };
  locale?: Locale;
  currency?: "IDR" | "USD";
}) {
  const isEn = locale === "en";
  const [rows, setRows] = useState<RowState[]>(
    initial?.items.length ? initial.items.map((item) => ({ ...item, key: crypto.randomUUID() })) : [createRow(services[0]?.id)],
  );
  const [discountType, setDiscountType] = useState<DiscountType | "">(initial?.discountType ?? "");
  const [discountValue, setDiscountValue] = useState(initial?.discountValue ?? 0);

  const serviceMap = useMemo(() => new Map(services.map((service) => [service.id, service])), [services]);
  const subtotal = rows.reduce((sum, row) => {
    const service = serviceMap.get(Number(row.serviceId));
    if (!service) return sum;
    const amount = service.unit === "KILOGRAM" ? Number(row.weightKg || 0) * service.price : Number(row.quantity || 0) * service.price;
    return sum + Math.round(amount);
  }, 0);
  const discountAmount =
    discountType === "PERCENTAGE" ? Math.min(subtotal, Math.round((subtotal * Number(discountValue || 0)) / 100)) : discountType === "FIXED" ? Math.min(subtotal, Number(discountValue || 0)) : 0;
  const total = Math.max(0, subtotal - discountAmount);

  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="itemCount" value={rows.length} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={isEn ? "Customer" : "Pelanggan"}>
          <Select name="customerId" required defaultValue={initial?.customerId}>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={isEn ? "Date Received" : "Tanggal diterima"}>
          <Input name="receivedAt" type="datetime-local" required defaultValue={initial?.receivedAt} />
        </Field>
      </div>
      <Field label={isEn ? "Order Notes" : "Catatan pesanan"}>
        <Textarea name="notes" defaultValue={initial?.notes ?? ""} />
      </Field>

      <div className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-950">{isEn ? "Service Items" : "Item Layanan"}</h2>
          <Button type="button" variant="secondary" onClick={() => setRows((current) => [...current, createRow(services[0]?.id)])}>
            <Plus size={16} /> {isEn ? "Add Item" : "Tambah Item"}
          </Button>
        </div>
        {rows.map((row, index) => {
          const selected = serviceMap.get(Number(row.serviceId));
          return (
            <div key={row.key} className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label={isEn ? "Service" : "Layanan"}>
                  <Select
                    name={`items.${index}.serviceId`}
                    required
                    value={row.serviceId || ""}
                    onChange={(event) => setRows((current) => current.map((item) => (item.key === row.key ? { ...item, serviceId: Number(event.target.value), quantity: 1, weightKg: undefined } : item)))}
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                {selected?.unit === "KILOGRAM" ? (
                  <Field label={isEn ? "Weight (kg)" : "Berat (kg)"}>
                    <Input
                      name={`items.${index}.weightKg`}
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={row.weightKg ?? ""}
                      onChange={(event) => setRows((current) => current.map((item) => (item.key === row.key ? { ...item, weightKg: Number(event.target.value) } : item)))}
                      required
                    />
                  </Field>
                ) : (
                  <Field label={isEn ? "Quantity" : "Jumlah"}>
                    <Input
                      name={`items.${index}.quantity`}
                      type="number"
                      min="1"
                      step="1"
                      value={row.quantity ?? 1}
                      onChange={(event) => setRows((current) => current.map((item) => (item.key === row.key ? { ...item, quantity: Number(event.target.value) } : item)))}
                      required
                    />
                  </Field>
                )}
              </div>
              {selected ? (
                <p className="text-xs text-slate-500">
                  {serviceTypeLabel(selected.serviceType, locale)} - {serviceUnitLabel(selected.unit, locale)} - {formatCurrency(selected.price, currency, locale)} - {formatDurationHours(selected.durationHours, locale)}
                </p>
              ) : null}
              <div className="grid gap-3 md:grid-cols-2">
                <Field label={isEn ? "Description" : "Deskripsi"}>
                  <Input name={`items.${index}.description`} defaultValue={row.description ?? ""} />
                </Field>
                <Field label={isEn ? "Item Notes" : "Catatan item"}>
                  <Input name={`items.${index}.notes`} defaultValue={row.notes ?? ""} />
                </Field>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {isEn ? "Item estimate: " : "Estimasi item: "}
                  {formatCurrency(selected ? Math.round((selected.unit === "KILOGRAM" ? Number(row.weightKg || 0) : Number(row.quantity || 0)) * selected.price) : 0, currency, locale)}
                </span>
                <Button type="button" variant="ghost" onClick={() => setRows((current) => (current.length === 1 ? current : current.filter((item) => item.key !== row.key)))}>
                  <Trash2 size={16} /> {isEn ? "Remove" : "Hapus"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label={isEn ? "Discount type" : "Jenis diskon"}>
          <Select name="discountType" value={discountType} onChange={(event) => setDiscountType(event.target.value as DiscountType | "")}>
            <option value="">{isEn ? "No discount" : "Tanpa diskon"}</option>
            <option value="FIXED">{isEn ? "Fixed Amount" : "Nominal Rupiah"}</option>
            <option value="PERCENTAGE">{isEn ? "Percentage" : "Persentase"}</option>
          </Select>
        </Field>
        <Field label={isEn ? "Discount value" : "Nilai diskon"}>
          <Input name="discountValue" type="number" min="0" value={discountValue} onChange={(event) => setDiscountValue(Number(event.target.value))} />
        </Field>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <strong>{formatCurrency(subtotal, currency, locale)}</strong>
        </div>
        <div className="mt-2 flex justify-between">
          <span>{isEn ? "Discount" : "Diskon"}</span>
          <strong>{formatCurrency(discountAmount, currency, locale)}</strong>
        </div>
        <div className="mt-2 flex justify-between text-base">
          <span>Total</span>
          <strong>{formatCurrency(total, currency, locale)}</strong>
        </div>
      </div>
      <div className="flex justify-end">
        <SubmitButton>{isEn ? "Save Order" : "Simpan Pesanan"}</SubmitButton>
      </div>
    </form>
  );
}

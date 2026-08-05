"use client";

import type { ComplaintCategory, ComplaintPriority, OrderStatus } from "@/generated/prisma/client";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import type { Locale } from "@/lib/i18n";
import { complaintCategoryLabel, complaintPriorityLabel, orderStatusLabel } from "@/lib/labels";

const categories: ComplaintCategory[] = ["LOST_ITEM", "DAMAGED_ITEM", "STAIN_REMAINS", "COLOR_FADED", "LATE_COMPLETION", "WRONG_SERVICE", "PAYMENT_ISSUE", "STAFF_SERVICE", "OTHER"];
const priorities: ComplaintPriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

type ComplaintOrder = {
  id: number;
  invoiceNumber: string;
  customerName: string;
  status: OrderStatus;
};

export function ComplaintForm({
  action,
  orders,
  initial,
  lockedOrder,
  locale = "id",
}: {
  action: (formData: FormData) => void | Promise<void>;
  orders: ComplaintOrder[];
  initial?: {
    orderId: number;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    title: string;
    description: string;
    compensationAmount: number;
  };
  lockedOrder?: boolean;
  locale?: Locale;
}) {
  const isEn = locale === "en";

  return (
    <form action={action} className="grid gap-5">
      <Field label={isEn ? "Order" : "Pesanan"}>
        <Select name="orderId" required defaultValue={initial?.orderId} disabled={lockedOrder}>
          {orders.map((order) => (
            <option key={order.id} value={order.id}>
              {order.invoiceNumber} - {order.customerName} - {orderStatusLabel(order.status, locale)}
            </option>
          ))}
        </Select>
        {lockedOrder && initial?.orderId ? <input type="hidden" name="orderId" value={initial.orderId} /> : null}
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={isEn ? "Category" : "Kategori"}>
          <Select name="category" required defaultValue={initial?.category ?? "OTHER"}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {complaintCategoryLabel(category, locale)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={isEn ? "Priority" : "Prioritas"}>
          <Select name="priority" required defaultValue={initial?.priority ?? "MEDIUM"}>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {complaintPriorityLabel(priority, locale)}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label={isEn ? "Title" : "Judul"}>
        <Input name="title" required minLength={3} defaultValue={initial?.title ?? ""} />
      </Field>
      <Field label={isEn ? "Description" : "Deskripsi"}>
        <Textarea name="description" required defaultValue={initial?.description ?? ""} />
      </Field>
      <Field label={isEn ? "Proposed Compensation Amount" : "Kompensasi diajukan"}>
        <Input name="compensationAmount" type="number" min="0" step="1" defaultValue={initial?.compensationAmount ?? 0} />
      </Field>
      <div className="flex justify-end">
        <SubmitButton>{isEn ? "Save Complaint" : "Simpan Komplain"}</SubmitButton>
      </div>
    </form>
  );
}

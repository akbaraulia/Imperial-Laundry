import { notFound } from "next/navigation";
import { updateOrderAction } from "@/app/actions/order-actions";
import { OrderForm } from "@/components/orders/OrderForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FormError } from "@/components/ui/FormError";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { toDateTimeLocalValue } from "@/lib/date-input";
import { getDictionary, type Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function EditOrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.UPDATE_ORDERS);
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const [order, customers, services, profile] = await Promise.all([
    prisma.order.findUnique({ where: { id: Number(id) }, include: { items: true } }),
    prisma.customer.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.laundryService.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    new BusinessProfileService().getProfile(),
  ]);
  if (!order) notFound();
  if (!["DRAFT", "RECEIVED"].includes(order.status)) notFound();

  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={isEn ? "Edit Order" : "Ubah Pesanan"}
        description={order.invoiceNumber}
        actions={
          <ButtonLink href={`/orders/${order.id}`} variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader
          title={isEn ? "Order Form" : "Form Pesanan"}
          description={isEn ? "Completed or cancelled orders cannot be edited." : "Pesanan selesai atau batal tidak dapat diedit."}
        />
        <CardContent>
          <FormError message={error ? decodeURIComponent(error) : null} />
          <OrderForm
            action={updateOrderAction.bind(null, order.id)}
            customers={customers.map((customer) => ({ id: customer.id, label: `${customer.customerCode} - ${customer.name} (${customer.phone})` }))}
            services={services}
            initial={{
              customerId: order.customerId,
              receivedAt: toDateTimeLocalValue(order.receivedAt),
              notes: order.notes,
              discountType: order.discountType,
              discountValue: order.discountValue,
              items: order.items.map((item) => ({ serviceId: item.serviceId, quantity: item.quantity, weightKg: item.weightKg, description: item.description, notes: item.notes })),
            }}
            locale={locale}
            currency={currency}
          />
        </CardContent>
      </Card>
    </div>
  );
}

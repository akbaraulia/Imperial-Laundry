import { createOrderAction } from "@/app/actions/order-actions";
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

export default async function CreateOrderPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(PERMISSIONS.CREATE_ORDERS);
  const [{ error }, customers, services, profile] = await Promise.all([
    searchParams,
    prisma.customer.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.laundryService.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    new BusinessProfileService().getProfile(),
  ]);

  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.orders.createOrder}
        actions={
          <ButtonLink href="/orders" variant="secondary">
            {dict.common.back}
          </ButtonLink>
        }
      />
      <Card>
        <CardHeader
          title={isEn ? "Order Form" : "Form Pesanan"}
          description={isEn ? "Final pricing is recalculated by the server." : "Harga final tetap dihitung ulang oleh server."}
        />
        <CardContent>
          <FormError message={error ? decodeURIComponent(error) : null} />
          <OrderForm
            action={createOrderAction}
            customers={customers.map((customer) => ({ id: customer.id, label: `${customer.customerCode} - ${customer.name} (${customer.phone})` }))}
            services={services}
            initial={{ customerId: customers[0]?.id ?? 0, receivedAt: toDateTimeLocalValue(new Date()), items: [{ serviceId: services[0]?.id ?? 0, quantity: 1 }] }}
            locale={locale}
            currency={currency}
          />
        </CardContent>
      </Card>
    </div>
  );
}

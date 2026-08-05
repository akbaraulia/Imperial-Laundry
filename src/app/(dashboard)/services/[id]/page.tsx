import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { Table, Td, Th } from "@/components/ui/Table";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { PERMISSIONS, hasPermission, requirePermission } from "@/lib/auth/permissions";
import { formatCurrency, formatDateTime, formatDurationHours } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { serviceTypeLabel, serviceUnitLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_SERVICES);
  const { id } = await params;
  const service = await prisma.laundryService.findUnique({ where: { id: Number(id) } });
  if (!service) notFound();

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const [usageCount, activeOrders, completedOrders, revenue, latestItems] = await Promise.all([
    prisma.orderItem.count({ where: { serviceId: service.id } }),
    prisma.order.count({ where: { items: { some: { serviceId: service.id } }, status: { in: ["RECEIVED", "WASHING", "DRYING", "IRONING", "READY"] } } }),
    prisma.order.count({ where: { items: { some: { serviceId: service.id } }, status: "COMPLETED" } }),
    prisma.orderItem.aggregate({ where: { serviceId: service.id, order: { payments: { some: { status: "VERIFIED" } } } }, _sum: { subtotal: true } }),
    prisma.orderItem.findMany({ where: { serviceId: service.id }, include: { order: { include: { customer: true } } }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const canManage = hasPermission(user, PERMISSIONS.MANAGE_SERVICES);
  return (
    <div className="grid gap-6">
      <PageHeader
        title={service.name}
        description={service.serviceCode}
        actions={
          <>
            <ButtonLink href="/services" variant="secondary">
              {dict.common.back}
            </ButtonLink>
            {canManage ? <ButtonLink href={`/services/${service.id}/edit`}>{dict.common.edit}</ButtonLink> : null}
          </>
        }
      />
      <Card>
        <CardHeader title={isEn ? "Service Details" : "Detail Layanan"} />
        <CardContent>
          <DetailGrid
            items={[
              { label: isEn ? "Code" : "Kode", value: service.serviceCode },
              {
                label: dict.common.status,
                value: (
                  <Badge variant={service.isActive ? "active" : "inactive"}>
                    {service.isActive ? (isEn ? "Active" : "Aktif") : (isEn ? "Inactive" : "Nonaktif")}
                  </Badge>
                ),
              },
              { label: isEn ? "Type" : "Tipe", value: serviceTypeLabel(service.serviceType, locale) },
              { label: isEn ? "Unit" : "Satuan", value: serviceUnitLabel(service.unit, locale) },
              { label: isEn ? "Price" : "Harga", value: formatCurrency(service.price, currency, locale) },
              { label: isEn ? "Duration" : "Durasi", value: formatDurationHours(service.durationHours, locale) },
              { label: isEn ? "Description" : "Deskripsi", value: service.description },
              { label: isEn ? "Created" : "Dibuat", value: formatDateTime(service.createdAt, locale) },
              { label: isEn ? "Updated" : "Diperbarui", value: formatDateTime(service.updatedAt, locale) },
              { label: isEn ? "Usage Count" : "Jumlah Dipakai", value: usageCount },
              { label: isEn ? "Active Orders" : "Pesanan Aktif", value: activeOrders },
              { label: isEn ? "Completed Orders" : "Pesanan Selesai", value: completedOrders },
              { label: isEn ? "Verified Contribution" : "Kontribusi Terverifikasi", value: formatCurrency(revenue._sum.subtotal ?? 0, currency, locale) },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title={isEn ? "Recent Orders using this Service" : "Pesanan Terbaru dengan Layanan Ini"} />
        <CardContent>
          {latestItems.length ? (
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>{isEn ? "Customer" : "Pelanggan"}</Th>
                  <Th>{isEn ? "Item Subtotal" : "Subtotal Item"}</Th>
                  <Th>Status</Th>
                  <Th>{dict.common.actions}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestItems.map((item) => (
                  <tr key={item.id}>
                    <Td>{item.order.invoiceNumber}</Td>
                    <Td>{item.order.customer.name}</Td>
                    <Td>{formatCurrency(item.subtotal, currency, locale)}</Td>
                    <Td>
                      <OrderStatusBadge status={item.order.status} locale={locale} />
                    </Td>
                    <Td>
                      <Link className="font-medium text-blue-700" href={`/orders/${item.orderId}`}>
                        {isEn ? "Details" : "Detail"}
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="text-sm text-slate-500">{isEn ? "Never used in any order yet." : "Belum pernah dipakai pada pesanan."}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

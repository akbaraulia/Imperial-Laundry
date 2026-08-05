import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { Table, Td, Th } from "@/components/ui/Table";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/orders/PaymentStatusBadge";
import { PERMISSIONS, hasPermission, requirePermission } from "@/lib/auth/permissions";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_CUSTOMERS);
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id: Number(id) },
    include: { orders: { orderBy: { receivedAt: "desc" }, take: 10 } },
  });
  if (!customer) notFound();

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const [totalOrders, activeOrders, completedOrders, spending, outstanding, totalComplaints, openComplaints, resolvedComplaints, compensation] = await Promise.all([
    prisma.order.count({ where: { customerId: customer.id } }),
    prisma.order.count({ where: { customerId: customer.id, status: { in: ["RECEIVED", "WASHING", "DRYING", "IRONING", "READY"] } } }),
    prisma.order.count({ where: { customerId: customer.id, status: "COMPLETED" } }),
    prisma.payment.aggregate({ where: { order: { customerId: customer.id }, status: "VERIFIED" }, _sum: { amount: true } }),
    prisma.order.aggregate({ where: { customerId: customer.id, paymentStatus: { in: ["UNPAID", "PARTIALLY_PAID"] } }, _sum: { remainingAmount: true } }),
    prisma.complaint.count({ where: { customerId: customer.id } }),
    prisma.complaint.count({ where: { customerId: customer.id, status: { notIn: ["RESOLVED", "REJECTED", "CANCELLED"] } } }),
    prisma.complaint.count({ where: { customerId: customer.id, status: "RESOLVED" } }),
    prisma.complaint.aggregate({ where: { customerId: customer.id }, _sum: { compensationAmount: true } }),
  ]);
  const canManage = hasPermission(user, PERMISSIONS.MANAGE_CUSTOMERS);
  return (
    <div className="grid gap-6">
      <PageHeader
        title={customer.name}
        description={customer.customerCode}
        actions={
          <>
            <ButtonLink href="/customers" variant="secondary">
              {dict.common.back}
            </ButtonLink>
            {canManage ? <ButtonLink href={`/customers/${customer.id}/edit`}>{dict.common.edit}</ButtonLink> : null}
          </>
        }
      />
      <Card>
        <CardHeader title={isEn ? "Customer Details" : "Detail Pelanggan"} />
        <CardContent>
          <DetailGrid
            items={[
              { label: dict.customers.customerCode, value: customer.customerCode },
              {
                label: dict.common.status,
                value: (
                  <Badge variant={customer.isActive ? "active" : "inactive"}>
                    {customer.isActive ? (isEn ? "Active" : "Aktif") : (isEn ? "Inactive" : "Nonaktif")}
                  </Badge>
                ),
              },
              { label: dict.customers.name, value: customer.name },
              { label: dict.customers.phone, value: customer.phone },
              { label: dict.customers.email, value: customer.email },
              { label: dict.customers.address, value: customer.address },
              { label: isEn ? "Notes" : "Catatan", value: customer.notes },
              { label: isEn ? "Created" : "Dibuat", value: formatDateTime(customer.createdAt, locale) },
              { label: isEn ? "Updated" : "Diperbarui", value: formatDateTime(customer.updatedAt, locale) },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title={isEn ? "Order History" : "Riwayat Pesanan"} />
        <CardContent className="grid gap-4">
          <DetailGrid
            items={[
              { label: isEn ? "Total Orders" : "Total Pesanan", value: totalOrders },
              { label: isEn ? "Active Orders" : "Pesanan Aktif", value: activeOrders },
              { label: isEn ? "Completed Orders" : "Pesanan Selesai", value: completedOrders },
              { label: isEn ? "Total Verified Spending" : "Total Belanja Terverifikasi", value: formatCurrency(spending._sum.amount ?? 0, currency, locale) },
              { label: isEn ? "Outstanding Balance" : "Sisa Tagihan", value: formatCurrency(outstanding._sum.remainingAmount ?? 0, currency, locale) },
              { label: isEn ? "Total Complaints" : "Total Komplain", value: totalComplaints },
              { label: isEn ? "Open Complaints" : "Komplain Terbuka", value: openComplaints },
              { label: isEn ? "Resolved Complaints" : "Komplain Selesai", value: resolvedComplaints },
              { label: isEn ? "Total Compensation" : "Total Kompensasi", value: formatCurrency(compensation._sum.compensationAmount ?? 0, currency, locale) },
            ]}
          />
          {customer.orders.length ? (
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>{dict.common.date}</Th>
                  <Th>Total</Th>
                  <Th>{isEn ? "Process Status" : "Status Proses"}</Th>
                  <Th>{isEn ? "Payment Status" : "Status Pembayaran"}</Th>
                  <Th>{dict.common.actions}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customer.orders.map((order) => (
                  <tr key={order.id}>
                    <Td>{order.invoiceNumber}</Td>
                    <Td>{formatDateTime(order.receivedAt, locale)}</Td>
                    <Td>{formatCurrency(order.totalAmount, currency, locale)}</Td>
                    <Td>
                      <OrderStatusBadge status={order.status} locale={locale} />
                    </Td>
                    <Td>
                      <PaymentStatusBadge status={order.paymentStatus} locale={locale} />
                    </Td>
                    <Td>
                      <Link className="font-medium text-blue-700" href={`/orders/${order.id}`}>
                        {isEn ? "Details" : "Detail"}
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="text-sm text-slate-500">{isEn ? "No laundry orders yet." : "Belum ada pesanan laundry."}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

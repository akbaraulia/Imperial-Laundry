import Link from "next/link";
import { OrderPaymentStatus, OrderStatus, type Prisma } from "@/generated/prisma/client";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Field, Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/orders/PaymentStatusBadge";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { orderPaymentStatusLabel, orderStatusLabel } from "@/lib/labels";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_ORDERS);
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const q = params.q?.trim() || "";
  const status = params.status || "";
  const paymentStatus = params.paymentStatus || "";
  const serviceId = params.serviceId || "";
  const dateFrom = params.dateFrom || "";
  const dateTo = params.dateTo || "";
  const sort = params.sort || "newest";
  const now = new Date();
  const canCreate = hasPermission(user, PERMISSIONS.CREATE_ORDERS);
  const canUpdate = hasPermission(user, PERMISSIONS.UPDATE_ORDERS);

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const where: Prisma.OrderWhereInput = {
    ...(q
      ? {
          OR: [
            { invoiceNumber: { contains: q } },
            { customer: { name: { contains: q } } },
            { customer: { customerCode: { contains: q } } },
            { customer: { phone: { contains: q } } },
          ],
        }
      : {}),
    ...(status ? { status: status as OrderStatus } : {}),
    ...(paymentStatus ? { paymentStatus: paymentStatus as OrderPaymentStatus } : {}),
    ...(serviceId ? { items: { some: { serviceId: Number(serviceId) } } } : {}),
    ...(dateFrom || dateTo
      ? {
          receivedAt: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59`) } : {}),
          },
        }
      : {}),
  };

  const orderBy: Prisma.OrderOrderByWithRelationInput =
    sort === "oldest" ? { receivedAt: "asc" } : sort === "estimated" ? { estimatedCompletionAt: "asc" } : { receivedAt: "desc" };

  const [orders, total, services, counts] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { customer: true, items: true },
      orderBy,
      skip: (page - 1) * DEFAULT_PAGE_SIZE,
      take: DEFAULT_PAGE_SIZE,
    }),
    prisma.order.count({ where }),
    prisma.laundryService.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: { in: ["RECEIVED", "WASHING", "DRYING", "IRONING"] } } }),
      prisma.order.count({ where: { status: "READY" } }),
      prisma.order.count({ where: { status: "COMPLETED" } }),
      prisma.order.count({ where: { status: "CANCELLED" } }),
      prisma.order.count({ where: { paymentStatus: "UNPAID" } }),
    ]),
  ]);

  const badgeLabels = isEn
    ? ["All", "Active", "Ready for Pickup", "Completed", "Cancelled", "Unpaid"]
    : ["Semua", "Aktif", "Siap Diambil", "Selesai", "Dibatalkan", "Belum Lunas"];

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.nav.orders}
        description={isEn ? "Manage laundry operational transactions." : "Kelola transaksi operasional laundry."}
        actions={canCreate ? <ButtonLink href="/orders/create">{dict.orders.createOrder}</ButtonLink> : null}
      />
      <div className="flex flex-wrap gap-2">
        {badgeLabels.map((label, index) => (
          <Badge key={label}>
            {label}: {counts[index]}
          </Badge>
        ))}
      </div>
      <FilterBar locale={locale} searchPlaceholder={isEn ? "Invoice, name, code, or phone" : "Invoice, nama, kode, atau telepon"}>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{dict.common.status}</span>
          <Select name="status" defaultValue={status}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {Object.values(OrderStatus).map((item) => (
              <option key={item} value={item}>
                {orderStatusLabel(item, locale)}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{isEn ? "Payment Status" : "Pembayaran"}</span>
          <Select name="paymentStatus" defaultValue={paymentStatus}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {Object.values(OrderPaymentStatus).map((item) => (
              <option key={item} value={item}>
                {orderPaymentStatusLabel(item, locale)}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{dict.orders.service}</span>
          <Select name="serviceId" defaultValue={serviceId}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </Select>
        </label>
        <Field label={isEn ? "From" : "Dari"}><Input name="dateFrom" type="date" defaultValue={dateFrom} /></Field>
        <Field label={isEn ? "To" : "Sampai"}><Input name="dateTo" type="date" defaultValue={dateTo} /></Field>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{isEn ? "Sort by" : "Urutkan"}</span>
          <Select name="sort" defaultValue={sort}>
            <option value="newest">{isEn ? "Newest" : "Terbaru"}</option>
            <option value="oldest">{isEn ? "Oldest" : "Terlama"}</option>
            <option value="estimated">{dict.orders.estimatedCompletion}</option>
          </Select>
        </label>
      </FilterBar>
      {orders.length ? (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Invoice</Th>
                <Th>{isEn ? "Customer" : "Pelanggan"}</Th>
                <Th>Item</Th>
                <Th>Total</Th>
                <Th>{isEn ? "Process Status" : "Status Proses"}</Th>
                <Th>{isEn ? "Payment Status" : "Status Pembayaran"}</Th>
                <Th>{dict.orders.receivedAt}</Th>
                <Th>{dict.orders.estimatedCompletion}</Th>
                <Th>{dict.common.actions}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const overdue = order.estimatedCompletionAt < now && order.status !== "COMPLETED" && order.status !== "CANCELLED";
                return (
                  <tr key={order.id}>
                    <Td>
                      <Link className="font-medium text-blue-700" href={`/orders/${order.id}`}>
                        {order.invoiceNumber}
                      </Link>
                    </Td>
                    <Td>
                      {order.customer.name}
                      <div className="text-xs text-slate-500">{order.customer.phone}</div>
                    </Td>
                    <Td>{order.items.length} item</Td>
                    <Td>{formatCurrency(order.totalAmount, currency, locale)}</Td>
                    <Td>
                      <OrderStatusBadge status={order.status} locale={locale} />
                    </Td>
                    <Td>
                      <PaymentStatusBadge status={order.paymentStatus} locale={locale} />
                    </Td>
                    <Td>{formatDateTime(order.receivedAt, locale)}</Td>
                    <Td>
                      {formatDateTime(order.estimatedCompletionAt, locale)}
                      {overdue ? <div className="mt-1 text-xs font-semibold text-red-600">{isEn ? "Overdue" : "Terlambat"}</div> : null}
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink href={`/orders/${order.id}`} variant="secondary">
                          {isEn ? "Details" : "Detail"}
                        </ButtonLink>
                        {canUpdate && ["DRAFT", "RECEIVED"].includes(order.status) ? (
                          <ButtonLink href={`/orders/${order.id}/edit`} variant="secondary">
                            {dict.common.edit}
                          </ButtonLink>
                        ) : null}
                        <ButtonLink href={`/orders/${order.id}/invoice`} variant="secondary">
                          Invoice
                        </ButtonLink>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <Pagination
            basePath="/orders"
            query={{ q, status, paymentStatus, serviceId, dateFrom, dateTo, sort }}
            page={page}
            totalPages={Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE))}
            locale={locale}
          />
        </>
      ) : (
        <EmptyState
          title={isEn ? "No orders found" : "Belum ada pesanan"}
          description={q || status || paymentStatus || serviceId ? (isEn ? "No orders match the selected filters." : "Tidak ada pesanan yang cocok dengan filter.") : (isEn ? "Laundry orders will appear once created." : "Pesanan laundry akan muncul setelah dibuat.")}
        />
      )}
    </div>
  );
}

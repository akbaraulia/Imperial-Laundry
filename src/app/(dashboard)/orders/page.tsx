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
import { formatDateTime, formatRupiah } from "@/lib/formatters";
import { orderPaymentStatusLabel, orderStatusLabel } from "@/lib/labels";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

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

  return (
    <div className="grid gap-6">
      <PageHeader title="Pesanan" description="Kelola transaksi operasional laundry." actions={canCreate ? <ButtonLink href="/orders/create">Buat Pesanan</ButtonLink> : null} />
      <div className="flex flex-wrap gap-2">
        {["Semua", "Aktif", "Siap Diambil", "Selesai", "Dibatalkan", "Belum Lunas"].map((label, index) => <Badge key={label}>{label}: {counts[index]}</Badge>)}
      </div>
      <FilterBar searchPlaceholder="Invoice, nama, kode, atau telepon">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Status</span><Select name="status" defaultValue={status}><option value="">Semua</option>{Object.values(OrderStatus).map((item) => <option key={item} value={item}>{orderStatusLabel(item)}</option>)}</Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Pembayaran</span><Select name="paymentStatus" defaultValue={paymentStatus}><option value="">Semua</option>{Object.values(OrderPaymentStatus).map((item) => <option key={item} value={item}>{orderPaymentStatusLabel(item)}</option>)}</Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Layanan</span><Select name="serviceId" defaultValue={serviceId}><option value="">Semua</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</Select></label>
        <Field label="Dari"><Input name="dateFrom" type="date" defaultValue={dateFrom} /></Field>
        <Field label="Sampai"><Input name="dateTo" type="date" defaultValue={dateTo} /></Field>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Urutkan</span><Select name="sort" defaultValue={sort}><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="estimated">Estimasi selesai</option></Select></label>
      </FilterBar>
      {orders.length ? (
        <>
          <Table>
            <thead><tr><Th>Invoice</Th><Th>Pelanggan</Th><Th>Item</Th><Th>Total</Th><Th>Status Proses</Th><Th>Status Pembayaran</Th><Th>Diterima</Th><Th>Estimasi Selesai</Th><Th>Aksi</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const overdue = order.estimatedCompletionAt < now && order.status !== "COMPLETED" && order.status !== "CANCELLED";
                return (
                  <tr key={order.id}>
                    <Td><Link className="font-medium text-blue-700" href={`/orders/${order.id}`}>{order.invoiceNumber}</Link></Td>
                    <Td>{order.customer.name}<div className="text-xs text-slate-500">{order.customer.phone}</div></Td>
                    <Td>{order.items.length} item</Td>
                    <Td>{formatRupiah(order.totalAmount)}</Td>
                    <Td><OrderStatusBadge status={order.status} /></Td>
                    <Td><PaymentStatusBadge status={order.paymentStatus} /></Td>
                    <Td>{formatDateTime(order.receivedAt)}</Td>
                    <Td>{formatDateTime(order.estimatedCompletionAt)}{overdue ? <div className="mt-1 text-xs font-semibold text-red-600">Terlambat</div> : null}</Td>
                    <Td><div className="flex flex-wrap gap-2"><ButtonLink href={`/orders/${order.id}`} variant="secondary">Detail</ButtonLink>{canUpdate && ["DRAFT", "RECEIVED"].includes(order.status) ? <ButtonLink href={`/orders/${order.id}/edit`} variant="secondary">Ubah</ButtonLink> : null}<ButtonLink href={`/orders/${order.id}/invoice`} variant="secondary">Invoice</ButtonLink></div></Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <Pagination basePath="/orders" query={{ q, status, paymentStatus, serviceId, dateFrom, dateTo, sort }} page={page} totalPages={Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE))} />
        </>
      ) : <EmptyState title="Belum ada pesanan" description={q || status || paymentStatus || serviceId ? "Tidak ada pesanan yang cocok dengan filter." : "Pesanan laundry akan muncul setelah dibuat."} />}
    </div>
  );
}

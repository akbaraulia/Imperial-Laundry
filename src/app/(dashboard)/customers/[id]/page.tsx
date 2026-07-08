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
import { formatDateTime, formatRupiah } from "@/lib/formatters";
import { prisma } from "@/lib/prisma";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_CUSTOMERS);
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id: Number(id) },
    include: { orders: { orderBy: { receivedAt: "desc" }, take: 10 } },
  });
  if (!customer) notFound();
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
        actions={<><ButtonLink href="/customers" variant="secondary">Kembali</ButtonLink>{canManage ? <ButtonLink href={`/customers/${customer.id}/edit`}>Ubah</ButtonLink> : null}</>}
      />
      <Card>
        <CardHeader title="Detail Pelanggan" />
        <CardContent>
          <DetailGrid
            items={[
              { label: "Kode", value: customer.customerCode },
              { label: "Status", value: <Badge variant={customer.isActive ? "active" : "inactive"}>{customer.isActive ? "Aktif" : "Nonaktif"}</Badge> },
              { label: "Nama", value: customer.name },
              { label: "Telepon", value: customer.phone },
              { label: "Email", value: customer.email },
              { label: "Alamat", value: customer.address },
              { label: "Catatan", value: customer.notes },
              { label: "Dibuat", value: formatDateTime(customer.createdAt) },
              { label: "Diperbarui", value: formatDateTime(customer.updatedAt) },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Riwayat Pesanan" />
        <CardContent className="grid gap-4">
          <DetailGrid items={[
            { label: "Total Pesanan", value: totalOrders },
            { label: "Pesanan Aktif", value: activeOrders },
            { label: "Pesanan Selesai", value: completedOrders },
            { label: "Total Belanja Terverifikasi", value: formatRupiah(spending._sum.amount ?? 0) },
            { label: "Sisa Tagihan", value: formatRupiah(outstanding._sum.remainingAmount ?? 0) },
            { label: "Total Komplain", value: totalComplaints },
            { label: "Komplain Terbuka", value: openComplaints },
            { label: "Komplain Selesai", value: resolvedComplaints },
            { label: "Total Kompensasi", value: formatRupiah(compensation._sum.compensationAmount ?? 0) },
          ]} />
          {customer.orders.length ? (
            <Table>
              <thead><tr><Th>Invoice</Th><Th>Tanggal</Th><Th>Total</Th><Th>Status Proses</Th><Th>Status Pembayaran</Th><Th>Aksi</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {customer.orders.map((order) => <tr key={order.id}><Td>{order.invoiceNumber}</Td><Td>{formatDateTime(order.receivedAt)}</Td><Td>{formatRupiah(order.totalAmount)}</Td><Td><OrderStatusBadge status={order.status} /></Td><Td><PaymentStatusBadge status={order.paymentStatus} /></Td><Td><Link className="font-medium text-blue-700" href={`/orders/${order.id}`}>Detail</Link></Td></tr>)}
              </tbody>
            </Table>
          ) : <p className="text-sm text-slate-500">Belum ada pesanan laundry.</p>}
        </CardContent>
      </Card>
    </div>
  );
}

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
import { formatDateTime, formatDurationHours, formatRupiah } from "@/lib/formatters";
import { serviceTypeLabel, serviceUnitLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_SERVICES);
  const { id } = await params;
  const service = await prisma.laundryService.findUnique({ where: { id: Number(id) } });
  if (!service) notFound();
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
      <PageHeader title={service.name} description={service.serviceCode} actions={<><ButtonLink href="/services" variant="secondary">Kembali</ButtonLink>{canManage ? <ButtonLink href={`/services/${service.id}/edit`}>Ubah</ButtonLink> : null}</>} />
      <Card><CardHeader title="Detail Layanan" /><CardContent>
        <DetailGrid items={[
          { label: "Kode", value: service.serviceCode },
          { label: "Status", value: <Badge variant={service.isActive ? "active" : "inactive"}>{service.isActive ? "Aktif" : "Nonaktif"}</Badge> },
          { label: "Tipe", value: serviceTypeLabel(service.serviceType) },
          { label: "Satuan", value: serviceUnitLabel(service.unit) },
          { label: "Harga", value: formatRupiah(service.price) },
          { label: "Durasi", value: formatDurationHours(service.durationHours) },
          { label: "Deskripsi", value: service.description },
          { label: "Dibuat", value: formatDateTime(service.createdAt) },
          { label: "Diperbarui", value: formatDateTime(service.updatedAt) },
          { label: "Jumlah Dipakai", value: usageCount },
          { label: "Pesanan Aktif", value: activeOrders },
          { label: "Pesanan Selesai", value: completedOrders },
          { label: "Kontribusi Terverifikasi", value: formatRupiah(revenue._sum.subtotal ?? 0) },
        ]} />
      </CardContent></Card>
      <Card><CardHeader title="Pesanan Terbaru dengan Layanan Ini" /><CardContent>
        {latestItems.length ? (
          <Table><thead><tr><Th>Invoice</Th><Th>Pelanggan</Th><Th>Subtotal Item</Th><Th>Status</Th><Th>Aksi</Th></tr></thead><tbody className="divide-y divide-slate-100">{latestItems.map((item) => <tr key={item.id}><Td>{item.order.invoiceNumber}</Td><Td>{item.order.customer.name}</Td><Td>{formatRupiah(item.subtotal)}</Td><Td><OrderStatusBadge status={item.order.status} /></Td><Td><Link className="font-medium text-blue-700" href={`/orders/${item.orderId}`}>Detail</Link></Td></tr>)}</tbody></Table>
        ) : <p className="text-sm text-slate-500">Belum pernah dipakai pada pesanan.</p>}
      </CardContent></Card>
    </div>
  );
}

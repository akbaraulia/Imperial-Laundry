import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, Td, Th } from "@/components/ui/Table";
import { StatCard } from "@/components/dashboard/StatCard";
import { ComplaintPriorityBadge } from "@/components/complaints/ComplaintPriorityBadge";
import { ComplaintStatusBadge } from "@/components/complaints/ComplaintStatusBadge";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/orders/PaymentStatusBadge";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/formatters";
import { auditActionLabel, orderPaymentStatusLabel, orderStatusLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function DashboardPage() {
  const user = await requirePermission(PERMISSIONS.VIEW_DASHBOARD);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);
  const now = new Date();
  const [profile, totalCustomers, activeCustomers, totalServices, activeServices, totalUsers, activeUsers, todayOrders, activeOrders, readyOrders, overdueOrders, unpaidOrders, pendingPaymentsCount, openComplaints, highPriorityComplaints, criticalComplaints, unreadNotifications, todayRevenue, monthRevenue, latestOrders, overdueList, readyList, pendingPayments, latestComplaints, criticalComplaintList, pendingCompensations, statusGroups, paymentStatusGroups, latestAuditLogs] =
    await Promise.all([
      new BusinessProfileService().getProfile(),
      prisma.customer.count(),
      prisma.customer.count({ where: { isActive: true } }),
      prisma.laundryService.count(),
      prisma.laundryService.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.order.count({ where: { receivedAt: { gte: todayStart } } }),
      prisma.order.count({ where: { status: { in: ["RECEIVED", "WASHING", "DRYING", "IRONING"] } } }),
      prisma.order.count({ where: { status: "READY" } }),
      prisma.order.count({ where: { estimatedCompletionAt: { lt: now }, status: { notIn: ["COMPLETED", "CANCELLED"] } } }),
      prisma.order.count({ where: { paymentStatus: { in: ["UNPAID", "PARTIALLY_PAID"] } } }),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.complaint.count({ where: { status: { notIn: ["RESOLVED", "REJECTED", "CANCELLED"] } } }),
      prisma.complaint.count({ where: { priority: "HIGH", status: { notIn: ["RESOLVED", "REJECTED", "CANCELLED"] } } }),
      prisma.complaint.count({ where: { priority: "CRITICAL", status: { notIn: ["RESOLVED", "REJECTED", "CANCELLED"] } } }),
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
      prisma.payment.aggregate({ where: { status: "VERIFIED", verifiedAt: { gte: todayStart } }, _sum: { amount: true } }),
      prisma.payment.aggregate({ where: { status: "VERIFIED", verifiedAt: { gte: monthStart } }, _sum: { amount: true } }),
      prisma.order.findMany({ take: 5, orderBy: { receivedAt: "desc" }, include: { customer: true } }),
      prisma.order.findMany({ take: 5, where: { estimatedCompletionAt: { lt: now }, status: { notIn: ["COMPLETED", "CANCELLED"] } }, orderBy: { estimatedCompletionAt: "asc" }, include: { customer: true } }),
      prisma.order.findMany({ take: 5, where: { status: "READY" }, orderBy: { estimatedCompletionAt: "asc" }, include: { customer: true } }),
      prisma.payment.findMany({ take: 5, where: { status: "PENDING" }, include: { order: { include: { customer: true } }, recordedBy: true }, orderBy: { createdAt: "desc" } }),
      prisma.complaint.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { order: true, customer: true } }),
      prisma.complaint.findMany({ take: 5, where: { priority: "CRITICAL", status: { notIn: ["RESOLVED", "REJECTED", "CANCELLED"] } }, orderBy: { createdAt: "desc" }, include: { order: true, customer: true } }),
      prisma.complaint.findMany({ take: 5, where: { compensationAmount: { gt: 0 }, compensationApprovedAt: null, status: { notIn: ["RESOLVED", "REJECTED", "CANCELLED"] } }, orderBy: { createdAt: "desc" }, include: { order: true, customer: true } }),
      prisma.order.groupBy({ by: ["status"], _count: { status: true } }),
      prisma.order.groupBy({ by: ["paymentStatus"], _count: { paymentStatus: true } }),
      hasPermission(user, PERMISSIONS.VIEW_AUDIT_LOG)
        ? prisma.auditLog.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { user: true } })
        : Promise.resolve([]),
    ]);

  return (
    <div className="grid gap-6">
      <PageHeader
        title={`Selamat datang, ${user.name}`}
        description={`${profile.businessName} - ${formatDate(new Date())}`}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Pelanggan" value={totalCustomers} />
        <StatCard label="Pelanggan Aktif" value={activeCustomers} />
        <StatCard label="Total Layanan" value={totalServices} />
        <StatCard label="Layanan Aktif" value={activeServices} />
        <StatCard label="Total Pengguna" value={totalUsers} />
        <StatCard label="Pengguna Aktif" value={activeUsers} />
        <StatCard label="Pesanan Hari Ini" value={todayOrders} />
        <StatCard label="Pesanan Aktif" value={activeOrders} />
        <StatCard label="Siap Diambil" value={readyOrders} />
        <StatCard label="Pesanan Terlambat" value={overdueOrders} />
        <StatCard label="Belum Lunas" value={unpaidOrders} />
        <StatCard label="Pembayaran Menunggu Verifikasi" value={pendingPaymentsCount} />
        <StatCard label="Komplain Terbuka" value={openComplaints} />
        <StatCard label="Komplain Prioritas Tinggi" value={highPriorityComplaints} />
        <StatCard label="Komplain Kritis" value={criticalComplaints} />
        <StatCard label="Notifikasi Belum Dibaca" value={unreadNotifications} />
        <StatCard label="Omzet Hari Ini" note={formatRupiah(todayRevenue._sum.amount ?? 0)} />
        <StatCard label="Omzet Bulan Ini" note={formatRupiah(monthRevenue._sum.amount ?? 0)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Pesanan Terbaru" />
          <CardContent>
            <Table>
              <thead><tr><Th>Invoice</Th><Th>Pelanggan</Th><Th>Status</Th><Th>Total</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {latestOrders.map((order) => (
                  <tr key={order.id}>
                    <Td><Link className="font-medium text-blue-700" href={`/orders/${order.id}`}>{order.invoiceNumber}</Link></Td>
                    <Td>{order.customer.name}</Td>
                    <Td><OrderStatusBadge status={order.status} /></Td>
                    <Td>{formatRupiah(order.totalAmount)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Pesanan Terlambat" />
          <CardContent>
            <Table>
              <thead><tr><Th>Invoice</Th><Th>Pelanggan</Th><Th>Estimasi</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {overdueList.map((order) => (
                  <tr key={order.id}>
                    <Td><Link className="font-medium text-blue-700" href={`/orders/${order.id}`}>{order.invoiceNumber}</Link></Td>
                    <Td>{order.customer.name}</Td>
                    <Td>{formatDateTime(order.estimatedCompletionAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader title="Komplain Terbaru" /><CardContent>
          <Table><thead><tr><Th>Kode</Th><Th>Pelanggan</Th><Th>Prioritas</Th><Th>Status</Th></tr></thead><tbody>{latestComplaints.map((complaint) => <tr key={complaint.id}><Td><Link className="font-medium text-blue-700" href={`/complaints/${complaint.id}`}>{complaint.complaintCode}</Link></Td><Td>{complaint.customer.name}</Td><Td><ComplaintPriorityBadge priority={complaint.priority} /></Td><Td><ComplaintStatusBadge status={complaint.status} /></Td></tr>)}</tbody></Table>
        </CardContent></Card>
        <Card><CardHeader title="Persetujuan Kompensasi" /><CardContent>
          <Table><thead><tr><Th>Kode</Th><Th>Pelanggan</Th><Th>Nominal</Th><Th>Status</Th></tr></thead><tbody>{pendingCompensations.map((complaint) => <tr key={complaint.id}><Td><Link className="font-medium text-blue-700" href={`/complaints/${complaint.id}`}>{complaint.complaintCode}</Link></Td><Td>{complaint.customer.name}</Td><Td>{formatRupiah(complaint.compensationAmount)}</Td><Td><ComplaintStatusBadge status={complaint.status} /></Td></tr>)}</tbody></Table>
        </CardContent></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader title="Siap Diambil" /><CardContent>
          <Table><thead><tr><Th>Invoice</Th><Th>Pelanggan</Th><Th>Pembayaran</Th></tr></thead><tbody>{readyList.map((order) => <tr key={order.id}><Td><Link className="font-medium text-blue-700" href={`/orders/${order.id}`}>{order.invoiceNumber}</Link></Td><Td>{order.customer.name}</Td><Td><PaymentStatusBadge status={order.paymentStatus} /></Td></tr>)}</tbody></Table>
        </CardContent></Card>
        <Card><CardHeader title="Pembayaran Menunggu Verifikasi" /><CardContent>
          <Table><thead><tr><Th>Invoice</Th><Th>Jumlah</Th><Th>Dicatat Oleh</Th></tr></thead><tbody>{pendingPayments.map((payment) => <tr key={payment.id}><Td><Link className="font-medium text-blue-700" href={`/orders/${payment.order.id}`}>{payment.order.invoiceNumber}</Link></Td><Td>{formatRupiah(payment.amount)}</Td><Td>{payment.recordedBy.name}</Td></tr>)}</tbody></Table>
        </CardContent></Card>
      </div>

      {criticalComplaintList.length ? (
        <Card><CardHeader title="Alert Komplain Kritis" /><CardContent>
          <Table><thead><tr><Th>Kode</Th><Th>Pesanan</Th><Th>Pelanggan</Th><Th>Status</Th></tr></thead><tbody>{criticalComplaintList.map((complaint) => <tr key={complaint.id}><Td><Link className="font-medium text-blue-700" href={`/complaints/${complaint.id}`}>{complaint.complaintCode}</Link></Td><Td>{complaint.order.invoiceNumber}</Td><Td>{complaint.customer.name}</Td><Td><ComplaintStatusBadge status={complaint.status} /></Td></tr>)}</tbody></Table>
        </CardContent></Card>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader title="Distribusi Status Pesanan" /><CardContent className="grid gap-3">
          {statusGroups.map((group) => <div key={group.status}><div className="flex justify-between text-sm"><span>{orderStatusLabel(group.status)}</span><span>{group._count.status}</span></div><div className="mt-1 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-blue-600" style={{ width: `${Math.min(100, group._count.status * 10)}%` }} /></div></div>)}
        </CardContent></Card>
        <Card><CardHeader title="Distribusi Status Pembayaran" /><CardContent className="grid gap-3">
          {paymentStatusGroups.map((group) => <div key={group.paymentStatus}><div className="flex justify-between text-sm"><span>{orderPaymentStatusLabel(group.paymentStatus)}</span><span>{group._count.paymentStatus}</span></div><div className="mt-1 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-emerald-600" style={{ width: `${Math.min(100, group._count.paymentStatus * 10)}%` }} /></div></div>)}
        </CardContent></Card>
      </div>

      {hasPermission(user, PERMISSIONS.VIEW_AUDIT_LOG) ? (
        <Card>
          <CardHeader title="Audit Log Terbaru" />
          <CardContent>
            <Table>
              <thead><tr><Th>Waktu</Th><Th>Pengguna</Th><Th>Aksi</Th><Th>Deskripsi</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {latestAuditLogs.map((log) => (
                  <tr key={log.id}>
                    <Td>{formatDateTime(log.createdAt)}</Td>
                    <Td>{log.user?.name ?? "Sistem"}</Td>
                    <Td>{auditActionLabel(log.action)}</Td>
                    <Td>{log.description}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

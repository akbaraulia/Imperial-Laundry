import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  MessageSquareWarning,
  Package,
  ShieldAlert,
  Shirt,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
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

const statusBarColors: Record<string, string> = {
  RECEIVED: "bg-blue-500",
  WASHING: "bg-cyan-500",
  DRYING: "bg-sky-500",
  IRONING: "bg-indigo-500",
  READY: "bg-emerald-500",
  COMPLETED: "bg-green-500",
  CANCELLED: "bg-slate-400",
};

const paymentBarColors: Record<string, string> = {
  PAID: "bg-emerald-500",
  PARTIALLY_PAID: "bg-amber-500",
  UNPAID: "bg-red-500",
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export default async function DashboardPage() {
  const user = await requirePermission(PERMISSIONS.VIEW_DASHBOARD);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);
  const now = new Date();
  const [
    profile,
    totalCustomers,
    activeCustomers,
    totalServices,
    activeServices,
    totalUsers,
    activeUsers,
    todayOrders,
    activeOrders,
    readyOrders,
    overdueOrders,
    unpaidOrders,
    pendingPaymentsCount,
    openComplaints,
    highPriorityComplaints,
    criticalComplaints,
    unreadNotifications,
    todayRevenue,
    monthRevenue,
    latestOrders,
    overdueList,
    readyList,
    pendingPayments,
    latestComplaints,
    criticalComplaintList,
    pendingCompensations,
    statusGroups,
    paymentStatusGroups,
    latestAuditLogs,
  ] = await Promise.all([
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

  const totalStatusOrders = statusGroups.reduce((s, g) => s + g._count.status, 0) || 1;
  const totalPaymentOrders = paymentStatusGroups.reduce((s, g) => s + g._count.paymentStatus, 0) || 1;

  return (
    <div className="grid gap-8">
      {/* ── Welcome header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1736] to-[#1a2f5a] p-6 text-white shadow-xl shadow-slate-900/20">
        {/* Decorative orb */}
        <div
          className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full opacity-20 blur-2xl"
          style={{ background: "radial-gradient(circle, rgba(196,160,82,0.8), transparent)" }}
          aria-hidden
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C4A052]">
              <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[#C4A052]" />
              {getGreeting()}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold">{user.name}</h1>
            <p className="mt-1 text-sm text-slate-300">
              {profile.businessName} &mdash; {formatDate(new Date())}
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
            <Shirt size={20} className="text-[#C4A052]" />
            <div>
              <p className="text-xs text-slate-400">Pesanan Hari Ini</p>
              <p className="text-xl font-extrabold">{todayOrders}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Revenue stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Pendapatan</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            label="Omzet Hari Ini"
            note={formatRupiah(todayRevenue._sum.amount ?? 0)}
            icon={<DollarSign size={16} />}
            variant="green"
          />
          <StatCard
            label="Omzet Bulan Ini"
            note={formatRupiah(monthRevenue._sum.amount ?? 0)}
            icon={<Wallet size={16} />}
            variant="gold"
          />
        </div>
      </section>

      {/* ── Order stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Pesanan</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Pesanan Hari Ini" value={todayOrders} icon={<ClipboardList size={16} />} variant="blue" />
          <StatCard label="Pesanan Aktif" value={activeOrders} icon={<Zap size={16} />} variant="blue" />
          <StatCard label="Siap Diambil" value={readyOrders} icon={<CheckCircle2 size={16} />} variant="green" />
          <StatCard label="Pesanan Terlambat" value={overdueOrders} icon={<Clock size={16} />} variant="red" />
        </div>
      </section>

      {/* ── Payment stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Pembayaran</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard label="Belum Lunas" value={unpaidOrders} icon={<AlertTriangle size={16} />} variant="amber" />
          <StatCard label="Menunggu Verifikasi" value={pendingPaymentsCount} icon={<Package size={16} />} variant="amber" />
        </div>
      </section>

      {/* ── Customer & system stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Data Sistem</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="Total Pelanggan" value={totalCustomers} icon={<Users size={16} />} variant="violet" />
          <StatCard label="Pelanggan Aktif" value={activeCustomers} icon={<Users size={16} />} variant="green" />
          <StatCard label="Layanan Aktif" value={activeServices} icon={<Shirt size={16} />} variant="blue" />
          <StatCard label="Notifikasi Belum Dibaca" value={unreadNotifications} icon={<Bell size={16} />} variant="amber" />
          <StatCard label="Total Pengguna" value={totalUsers} icon={<Users size={16} />} variant="default" />
          <StatCard label="Total Layanan" value={totalServices} icon={<BarChart3 size={16} />} variant="default" />
        </div>
      </section>

      {/* ── Complaint stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Komplain</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Komplain Terbuka" value={openComplaints} icon={<MessageSquareWarning size={16} />} variant="amber" />
          <StatCard label="Prioritas Tinggi" value={highPriorityComplaints} icon={<AlertTriangle size={16} />} variant="red" />
          <StatCard label="Kritis" value={criticalComplaints} icon={<ShieldAlert size={16} />} variant="red" />
        </div>
      </section>

      {/* ── Data tables ── */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Pesanan Terbaru" />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>Pelanggan</Th>
                  <Th>Status</Th>
                  <Th>Total</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50/60">
                    <Td>
                      <Link className="font-semibold text-[#1D4ED8] hover:underline" href={`/orders/${order.id}`}>
                        {order.invoiceNumber}
                      </Link>
                    </Td>
                    <Td>{order.customer.name}</Td>
                    <Td>
                      <OrderStatusBadge status={order.status} />
                    </Td>
                    <Td className="font-medium">{formatRupiah(order.totalAmount)}</Td>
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
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>Pelanggan</Th>
                  <Th>Estimasi</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overdueList.map((order) => (
                  <tr key={order.id} className="transition hover:bg-red-50/40">
                    <Td>
                      <Link className="font-semibold text-[#1D4ED8] hover:underline" href={`/orders/${order.id}`}>
                        {order.invoiceNumber}
                      </Link>
                    </Td>
                    <Td>{order.customer.name}</Td>
                    <Td className="text-red-600">{formatDateTime(order.estimatedCompletionAt)}</Td>
                  </tr>
                ))}
                {overdueList.length === 0 && (
                  <tr>
                    <Td colSpan={3}>
                      <span className="flex items-center gap-2 text-sm text-slate-400">
                        <CheckCircle2 size={14} className="text-emerald-500" />
                        Tidak ada pesanan terlambat
                      </span>
                    </Td>
                  </tr>
                )}
              </tbody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Komplain Terbaru" />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Kode</Th>
                  <Th>Pelanggan</Th>
                  <Th>Prioritas</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestComplaints.map((complaint) => (
                  <tr key={complaint.id} className="transition hover:bg-slate-50/60">
                    <Td>
                      <Link className="font-semibold text-[#1D4ED8] hover:underline" href={`/complaints/${complaint.id}`}>
                        {complaint.complaintCode}
                      </Link>
                    </Td>
                    <Td>{complaint.customer.name}</Td>
                    <Td>
                      <ComplaintPriorityBadge priority={complaint.priority} />
                    </Td>
                    <Td>
                      <ComplaintStatusBadge status={complaint.status} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Persetujuan Kompensasi" />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Kode</Th>
                  <Th>Pelanggan</Th>
                  <Th>Nominal</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingCompensations.map((complaint) => (
                  <tr key={complaint.id} className="transition hover:bg-amber-50/40">
                    <Td>
                      <Link className="font-semibold text-[#1D4ED8] hover:underline" href={`/complaints/${complaint.id}`}>
                        {complaint.complaintCode}
                      </Link>
                    </Td>
                    <Td>{complaint.customer.name}</Td>
                    <Td className="font-semibold text-amber-700">{formatRupiah(complaint.compensationAmount)}</Td>
                    <Td>
                      <ComplaintStatusBadge status={complaint.status} />
                    </Td>
                  </tr>
                ))}
                {pendingCompensations.length === 0 && (
                  <tr>
                    <Td colSpan={4}>
                      <span className="text-sm text-slate-400">Tidak ada kompensasi menunggu</span>
                    </Td>
                  </tr>
                )}
              </tbody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Siap Diambil" />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>Pelanggan</Th>
                  <Th>Pembayaran</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {readyList.map((order) => (
                  <tr key={order.id} className="transition hover:bg-emerald-50/40">
                    <Td>
                      <Link className="font-semibold text-[#1D4ED8] hover:underline" href={`/orders/${order.id}`}>
                        {order.invoiceNumber}
                      </Link>
                    </Td>
                    <Td>{order.customer.name}</Td>
                    <Td>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Pembayaran Menunggu Verifikasi" />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>Jumlah</Th>
                  <Th>Dicatat Oleh</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingPayments.map((payment) => (
                  <tr key={payment.id} className="transition hover:bg-amber-50/40">
                    <Td>
                      <Link className="font-semibold text-[#1D4ED8] hover:underline" href={`/orders/${payment.order.id}`}>
                        {payment.order.invoiceNumber}
                      </Link>
                    </Td>
                    <Td className="font-semibold text-amber-700">{formatRupiah(payment.amount)}</Td>
                    <Td>{payment.recordedBy.name}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* ── Critical complaints alert ── */}
      {criticalComplaintList.length ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-1">
          <Card>
            <CardHeader title="⚠️ Alert: Komplain Kritis" />
            <CardContent>
              <Table>
                <thead>
                  <tr>
                    <Th>Kode</Th>
                    <Th>Pesanan</Th>
                    <Th>Pelanggan</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-red-100">
                  {criticalComplaintList.map((complaint) => (
                    <tr key={complaint.id} className="bg-white transition hover:bg-red-50/60">
                      <Td>
                        <Link className="font-semibold text-red-700 hover:underline" href={`/complaints/${complaint.id}`}>
                          {complaint.complaintCode}
                        </Link>
                      </Td>
                      <Td>{complaint.order.invoiceNumber}</Td>
                      <Td>{complaint.customer.name}</Td>
                      <Td>
                        <ComplaintStatusBadge status={complaint.status} />
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* ── Distribution charts ── */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Distribusi Status Pesanan" />
          <CardContent className="grid gap-3">
            {statusGroups.map((group) => {
              const pct = Math.min(100, Math.round((group._count.status / totalStatusOrders) * 100));
              const barColor = statusBarColors[group.status] ?? "bg-slate-400";
              return (
                <div key={group.status}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{orderStatusLabel(group.status)}</span>
                    <span className="font-semibold text-slate-900">{group._count.status}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`progress-fill h-2 rounded-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Distribusi Status Pembayaran" />
          <CardContent className="grid gap-3">
            {paymentStatusGroups.map((group) => {
              const pct = Math.min(100, Math.round((group._count.paymentStatus / totalPaymentOrders) * 100));
              const barColor = paymentBarColors[group.paymentStatus] ?? "bg-slate-400";
              return (
                <div key={group.paymentStatus}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{orderPaymentStatusLabel(group.paymentStatus)}</span>
                    <span className="font-semibold text-slate-900">{group._count.paymentStatus}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`progress-fill h-2 rounded-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* ── Audit log ── */}
      {hasPermission(user, PERMISSIONS.VIEW_AUDIT_LOG) ? (
        <Card>
          <CardHeader title="Audit Log Terbaru" />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Waktu</Th>
                  <Th>Pengguna</Th>
                  <Th>Aksi</Th>
                  <Th>Deskripsi</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestAuditLogs.map((log) => (
                  <tr key={log.id} className="transition hover:bg-slate-50/60">
                    <Td className="text-xs text-slate-500">{formatDateTime(log.createdAt)}</Td>
                    <Td className="font-medium">{log.user?.name ?? "Sistem"}</Td>
                    <Td>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {auditActionLabel(log.action)}
                      </span>
                    </Td>
                    <Td className="text-xs text-slate-500">{log.description}</Td>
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

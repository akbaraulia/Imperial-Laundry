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
import { getDictionary, type Locale } from "@/lib/i18n";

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

function getGreeting(dict: ReturnType<typeof getDictionary>) {
  const hour = new Date().getHours();
  if (hour < 11) return dict.dashboard.greetingMorning;
  if (hour < 15) return dict.dashboard.greetingAfternoon;
  if (hour < 18) return dict.dashboard.greetingEvening;
  return dict.dashboard.greetingNight;
}

export default async function DashboardPage() {
  const user = await requirePermission(PERMISSIONS.VIEW_DASHBOARD);
  const profileForLocale = await new BusinessProfileService().getProfile();
  const locale = (profileForLocale?.locale as Locale) || "id";
  const dict = getDictionary(locale);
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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--landing-navy,#0B1736)] to-[var(--landing-blue,#1a2f5a)] p-6 text-white shadow-xl shadow-slate-900/20">
        {/* Decorative orb */}
        <div
          className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full opacity-20 blur-2xl"
          style={{ background: "radial-gradient(circle, rgba(196,160,82,0.8), transparent)" }}
          aria-hidden
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--landing-gold,#C4A052)]">
              <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[var(--landing-gold,#C4A052)]" />
              {getGreeting(dict)}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold">{user.name}</h1>
            <p className="mt-1 text-sm text-slate-300">
              {profile.businessName} &mdash; {formatDate(new Date())}
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
            <Shirt size={20} className="text-[var(--landing-gold,#C4A052)]" />
            <div>
              <p className="text-xs text-slate-400">{dict.dashboard.todayOrders}</p>
              <p className="text-xl font-extrabold">{todayOrders}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Revenue stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{dict.dashboard.todayRevenue.split("'")[0].trim()}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            label={dict.dashboard.todayRevenue}
            note={formatRupiah(todayRevenue._sum.amount ?? 0)}
            icon={<DollarSign size={16} />}
            variant="green"
          />
          <StatCard
            label={dict.dashboard.monthRevenue}
            note={formatRupiah(monthRevenue._sum.amount ?? 0)}
            icon={<Wallet size={16} />}
            variant="gold"
          />
        </div>
      </section>

      {/* ── Order stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{dict.nav.orders}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={dict.dashboard.todayOrders} value={todayOrders} icon={<ClipboardList size={16} />} variant="blue" />
          <StatCard label={dict.dashboard.activeOrders} value={activeOrders} icon={<Zap size={16} />} variant="blue" />
          <StatCard label={dict.dashboard.readyOrders} value={readyOrders} icon={<CheckCircle2 size={16} />} variant="green" />
          <StatCard label={dict.dashboard.overdueOrders} value={overdueOrders} icon={<Clock size={16} />} variant="red" />
        </div>
      </section>

      {/* ── Payment stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{dict.dashboard.pendingPayments}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard label={dict.dashboard.unpaidOrders} value={unpaidOrders} icon={<AlertTriangle size={16} />} variant="amber" />
          <StatCard label={dict.dashboard.pendingPayments} value={pendingPaymentsCount} icon={<Package size={16} />} variant="amber" />
        </div>
      </section>

      {/* ── Customer & system stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{dict.nav.customers}</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label={locale === "en" ? "Total Customers" : "Total Pelanggan"} value={totalCustomers} icon={<Users size={16} />} variant="violet" />
          <StatCard label={locale === "en" ? "Active Customers" : "Pelanggan Aktif"} value={activeCustomers} icon={<Users size={16} />} variant="green" />
          <StatCard label={locale === "en" ? "Active Services" : "Layanan Aktif"} value={activeServices} icon={<Shirt size={16} />} variant="blue" />
          <StatCard label={dict.dashboard.unreadNotifications} value={unreadNotifications} icon={<Bell size={16} />} variant="amber" />
          <StatCard label={locale === "en" ? "Total Users" : "Total Pengguna"} value={totalUsers} icon={<Users size={16} />} variant="default" />
          <StatCard label={locale === "en" ? "Total Services" : "Total Layanan"} value={totalServices} icon={<BarChart3 size={16} />} variant="default" />
        </div>
      </section>

      {/* ── Complaint stats ── */}
      <section>
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{dict.nav.complaints}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label={dict.dashboard.openComplaints} value={openComplaints} icon={<MessageSquareWarning size={16} />} variant="amber" />
          <StatCard label={dict.dashboard.highPriorityComplaints} value={highPriorityComplaints} icon={<AlertTriangle size={16} />} variant="red" />
          <StatCard label={dict.dashboard.criticalComplaints} value={criticalComplaints} icon={<ShieldAlert size={16} />} variant="red" />
        </div>
      </section>

      {/* ── Data tables ── */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={dict.dashboard.latestOrders} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>{locale === "en" ? "Customer" : "Pelanggan"}</Th>
                  <Th>Status</Th>
                  <Th>{locale === "en" ? "Total" : "Total"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50/60">
                    <Td>
                      <Link className="font-semibold text-[var(--landing-blue,#1D4ED8)] hover:underline" href={`/orders/${order.id}`}>
                        {order.invoiceNumber}
                      </Link>
                    </Td>
                    <Td>{order.customer.name}</Td>
                    <Td>
                      <OrderStatusBadge status={order.status} locale={locale} />
                    </Td>
                    <Td className="font-medium">{formatRupiah(order.totalAmount)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={dict.dashboard.overdueOrders} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>{locale === "en" ? "Customer" : "Pelanggan"}</Th>
                  <Th>{locale === "en" ? "Estimated Completion" : "Estimasi"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overdueList.map((order) => (
                  <tr key={order.id} className="transition hover:bg-red-50/40">
                    <Td>
                      <Link className="font-semibold text-[var(--landing-blue,#1D4ED8)] hover:underline" href={`/orders/${order.id}`}>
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
                        {locale === "en" ? "No overdue orders" : "Tidak ada pesanan terlambat"}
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
          <CardHeader title={dict.dashboard.latestComplaints} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>{locale === "en" ? "Code" : "Kode"}</Th>
                  <Th>{locale === "en" ? "Customer" : "Pelanggan"}</Th>
                  <Th>{locale === "en" ? "Priority" : "Prioritas"}</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestComplaints.map((complaint) => (
                  <tr key={complaint.id} className="transition hover:bg-slate-50/60">
                    <Td>
                      <Link className="font-semibold text-[var(--landing-blue,#1D4ED8)] hover:underline" href={`/complaints/${complaint.id}`}>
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
          <CardHeader title={dict.dashboard.pendingCompensations} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>{locale === "en" ? "Code" : "Kode"}</Th>
                  <Th>{locale === "en" ? "Customer" : "Pelanggan"}</Th>
                  <Th>{locale === "en" ? "Amount" : "Nominal"}</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingCompensations.map((complaint) => (
                  <tr key={complaint.id} className="transition hover:bg-amber-50/40">
                    <Td>
                      <Link className="font-semibold text-[var(--landing-blue,#1D4ED8)] hover:underline" href={`/complaints/${complaint.id}`}>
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
                      <span className="text-sm text-slate-400">{locale === "en" ? "No pending compensations" : "Tidak ada kompensasi menunggu"}</span>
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
          <CardHeader title={dict.dashboard.readyList} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>{locale === "en" ? "Customer" : "Pelanggan"}</Th>
                  <Th>{locale === "en" ? "Payment" : "Pembayaran"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {readyList.map((order) => (
                  <tr key={order.id} className="transition hover:bg-emerald-50/40">
                    <Td>
                      <Link className="font-semibold text-[var(--landing-blue,#1D4ED8)] hover:underline" href={`/orders/${order.id}`}>
                        {order.invoiceNumber}
                      </Link>
                    </Td>
                    <Td>{order.customer.name}</Td>
                    <Td>
                      <PaymentStatusBadge status={order.paymentStatus} locale={locale} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={dict.dashboard.pendingPayments} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Invoice</Th>
                  <Th>{locale === "en" ? "Amount" : "Jumlah"}</Th>
                  <Th>{locale === "en" ? "Recorded By" : "Dicatat Oleh"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingPayments.map((payment) => (
                  <tr key={payment.id} className="transition hover:bg-amber-50/40">
                    <Td>
                      <Link className="font-semibold text-[var(--landing-blue,#1D4ED8)] hover:underline" href={`/orders/${payment.order.id}`}>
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
          <CardHeader title={dict.dashboard.orderStatusDistribution} />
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
          <CardHeader title={dict.dashboard.paymentStatusDistribution} />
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
          <CardHeader title={dict.dashboard.latestAuditLogs} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>{locale === "en" ? "Time" : "Waktu"}</Th>
                  <Th>{locale === "en" ? "User" : "Pengguna"}</Th>
                  <Th>{locale === "en" ? "Action" : "Aksi"}</Th>
                  <Th>{locale === "en" ? "Description" : "Deskripsi"}</Th>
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

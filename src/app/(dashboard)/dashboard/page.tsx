import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, Td, Th } from "@/components/ui/Table";
import { StatCard } from "@/components/dashboard/StatCard";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/formatters";
import { auditActionLabel, serviceTypeLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function DashboardPage() {
  const user = await requirePermission(PERMISSIONS.VIEW_DASHBOARD);
  const [profile, totalCustomers, activeCustomers, totalServices, activeServices, totalUsers, activeUsers, latestCustomers, latestServices, latestAuditLogs] =
    await Promise.all([
      new BusinessProfileService().getProfile(),
      prisma.customer.count(),
      prisma.customer.count({ where: { isActive: true } }),
      prisma.laundryService.count(),
      prisma.laundryService.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.customer.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
      prisma.laundryService.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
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
        <StatCard label="Pesanan Hari Ini" note="Tersedia pada Phase 2" />
        <StatCard label="Pesanan Aktif" note="Tersedia pada Phase 2" />
        <StatCard label="Pendapatan Hari Ini" note="Tersedia pada Phase 2" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Pelanggan Terbaru" />
          <CardContent>
            <Table>
              <thead><tr><Th>Kode</Th><Th>Nama</Th><Th>Dibuat</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {latestCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <Td><Link className="font-medium text-blue-700" href={`/customers/${customer.id}`}>{customer.customerCode}</Link></Td>
                    <Td>{customer.name}</Td>
                    <Td>{formatDate(customer.createdAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Layanan Terbaru" />
          <CardContent>
            <Table>
              <thead><tr><Th>Kode</Th><Th>Nama</Th><Th>Harga</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {latestServices.map((service) => (
                  <tr key={service.id}>
                    <Td><Link className="font-medium text-blue-700" href={`/services/${service.id}`}>{service.serviceCode}</Link></Td>
                    <Td>{service.name} <Badge variant={service.serviceType.toLowerCase() as "regular" | "express"}>{serviceTypeLabel(service.serviceType)}</Badge></Td>
                    <Td>{formatRupiah(service.price)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>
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

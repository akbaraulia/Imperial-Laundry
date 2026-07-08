import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge, roleBadgeVariant } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { Table, Td, Th } from "@/components/ui/Table";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime } from "@/lib/formatters";
import { auditActionLabel, roleLabel, statusLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currentUser = await requirePermission(PERMISSIONS.MANAGE_USERS);
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id: Number(id) } });
  if (!user) notFound();
  const canViewStats = hasPermission(currentUser, PERMISSIONS.VIEW_USER_STATISTICS);
  const stats = canViewStats
    ? await Promise.all([
        prisma.order.count({ where: { createdById: user.id } }),
        prisma.orderStatusHistory.count({ where: { changedById: user.id } }),
        prisma.payment.count({ where: { recordedById: user.id } }),
        prisma.payment.count({ where: { verifiedById: user.id } }),
        prisma.complaint.count({ where: { handledById: user.id } }),
        prisma.complaint.count({ where: { handledById: user.id, status: "RESOLVED" } }),
        prisma.fileAsset.count({ where: { uploadedById: user.id } }),
        prisma.auditLog.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
        prisma.auditLog.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
      ])
    : null;
  return (
    <div className="grid gap-6">
      <PageHeader title={user.name} description={user.email} actions={<><ButtonLink href="/users" variant="secondary">Kembali</ButtonLink><ButtonLink href={`/users/${user.id}/edit`}>Ubah</ButtonLink></>} />
      <Card><CardHeader title="Detail Pengguna" /><CardContent>
        <DetailGrid items={[
          { label: "Nama", value: user.name },
          { label: "Email", value: user.email },
          { label: "Role", value: <Badge variant={roleBadgeVariant(user.role)}>{roleLabel(user.role)}</Badge> },
          { label: "Status", value: <Badge variant={user.status === "ACTIVE" ? "active" : "inactive"}>{statusLabel(user.status)}</Badge> },
          { label: "Login Terakhir", value: formatDateTime(user.lastLoginAt) },
          { label: "Dibuat", value: formatDateTime(user.createdAt) },
          { label: "Diperbarui", value: formatDateTime(user.updatedAt) },
        ]} />
      </CardContent></Card>
      {stats ? (
        <Card><CardHeader title="Statistik Operasional" /><CardContent className="grid gap-4">
          <DetailGrid items={[
            { label: "Pesanan Dibuat", value: stats[0] },
            { label: "Perubahan Status", value: stats[1] },
            { label: "Pembayaran Dicatat", value: stats[2] },
            { label: "Pembayaran Diverifikasi", value: stats[3] },
            { label: "Komplain Ditangani", value: stats[4] },
            { label: "Komplain Diselesaikan", value: stats[5] },
            { label: "Lampiran Diunggah", value: stats[6] },
            { label: "Aktivitas Terakhir", value: formatDateTime(stats[7]?.createdAt) },
          ]} />
          <Table>
            <thead><tr><Th>Waktu</Th><Th>Aksi</Th><Th>Entitas</Th><Th>Deskripsi</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {stats[8].map((log) => <tr key={log.id}><Td>{formatDateTime(log.createdAt)}</Td><Td>{auditActionLabel(log.action)}</Td><Td>{log.entityType}</Td><Td>{log.description}</Td></tr>)}
            </tbody>
          </Table>
        </CardContent></Card>
      ) : null}
    </div>
  );
}

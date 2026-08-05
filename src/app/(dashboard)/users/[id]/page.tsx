import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge, roleBadgeVariant } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { Table, Td, Th } from "@/components/ui/Table";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { auditActionLabel, roleLabel, statusLabel, translateLogDescription } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currentUser = await requirePermission(PERMISSIONS.MANAGE_USERS);
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id: Number(id) } });
  if (!user) notFound();

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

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
      <PageHeader
        title={user.name}
        description={user.email}
        actions={
          <>
            <ButtonLink href="/users" variant="secondary">
              {dict.common.back}
            </ButtonLink>
            <ButtonLink href={`/users/${user.id}/edit`}>{dict.common.edit}</ButtonLink>
          </>
        }
      />
      <Card>
        <CardHeader title={isEn ? "User Details" : "Detail Pengguna"} />
        <CardContent>
          <DetailGrid
            items={[
              { label: isEn ? "Name" : "Nama", value: user.name },
              { label: "Email", value: user.email },
              { label: "Role", value: <Badge variant={roleBadgeVariant(user.role)}>{roleLabel(user.role, locale)}</Badge> },
              { label: dict.common.status, value: <Badge variant={user.status === "ACTIVE" ? "active" : "inactive"}>{statusLabel(user.status, locale)}</Badge> },
              { label: isEn ? "Last Login" : "Login Terakhir", value: formatDateTime(user.lastLoginAt, locale) },
              { label: isEn ? "Created" : "Dibuat", value: formatDateTime(user.createdAt, locale) },
              { label: isEn ? "Updated" : "Diperbarui", value: formatDateTime(user.updatedAt, locale) },
            ]}
          />
        </CardContent>
      </Card>
      {stats ? (
        <Card>
          <CardHeader title={isEn ? "Operational Statistics" : "Statistik Operasional"} />
          <CardContent className="grid gap-4">
            <DetailGrid
              items={[
                { label: isEn ? "Orders Created" : "Pesanan Dibuat", value: stats[0] },
                { label: isEn ? "Status Changes" : "Perubahan Status", value: stats[1] },
                { label: isEn ? "Payments Recorded" : "Pembayaran Dicatat", value: stats[2] },
                { label: isEn ? "Payments Verified" : "Pembayaran Diverifikasi", value: stats[3] },
                { label: isEn ? "Complaints Handled" : "Komplain Ditangani", value: stats[4] },
                { label: isEn ? "Complaints Resolved" : "Komplain Diselesaikan", value: stats[5] },
                { label: isEn ? "Attachments Uploaded" : "Lampiran Diunggah", value: stats[6] },
                { label: isEn ? "Last Activity" : "Aktivitas Terakhir", value: formatDateTime(stats[7]?.createdAt, locale) },
              ]}
            />
            <Table>
              <thead>
                <tr>
                  <Th>{isEn ? "Time" : "Waktu"}</Th>
                  <Th>{isEn ? "Action" : "Aksi"}</Th>
                  <Th>{isEn ? "Entity" : "Entitas"}</Th>
                  <Th>{isEn ? "Description" : "Deskripsi"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats[8].map((log) => (
                  <tr key={log.id}>
                    <Td>{formatDateTime(log.createdAt, locale)}</Td>
                    <Td>{auditActionLabel(log.action, locale)}</Td>
                    <Td>{log.entityType}</Td>
                    <Td>{translateLogDescription(log.description, locale)}</Td>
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

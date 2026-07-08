import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge, roleBadgeVariant } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime } from "@/lib/formatters";
import { roleLabel, statusLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission(PERMISSIONS.MANAGE_USERS);
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id: Number(id) } });
  if (!user) notFound();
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
    </div>
  );
}

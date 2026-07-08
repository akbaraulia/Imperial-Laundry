import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { PERMISSIONS, hasPermission, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime, formatDurationHours, formatRupiah } from "@/lib/formatters";
import { serviceTypeLabel, serviceUnitLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_SERVICES);
  const { id } = await params;
  const service = await prisma.laundryService.findUnique({ where: { id: Number(id) } });
  if (!service) notFound();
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
        ]} />
      </CardContent></Card>
    </div>
  );
}

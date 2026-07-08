import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { PERMISSIONS, hasPermission, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime } from "@/lib/formatters";
import { prisma } from "@/lib/prisma";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_CUSTOMERS);
  const { id } = await params;
  const customer = await prisma.customer.findUnique({ where: { id: Number(id) } });
  if (!customer) notFound();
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
        <CardContent><p className="text-sm text-slate-500">Belum ada pesanan laundry.</p></CardContent>
      </Card>
    </div>
  );
}

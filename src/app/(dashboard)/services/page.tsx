import Link from "next/link";
import { setLaundryServiceActiveAction } from "@/app/actions/service-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { ServiceType, ServiceUnit, type Prisma } from "@/generated/prisma/client";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDurationHours, formatRupiah } from "@/lib/formatters";
import { serviceTypeLabel, serviceUnitLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export default async function ServicesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_SERVICES);
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const q = params.q?.trim() || "";
  const type = params.type || "";
  const unit = params.unit || "";
  const status = params.status || "";
  const canManage = hasPermission(user, PERMISSIONS.MANAGE_SERVICES);
  const where: Prisma.LaundryServiceWhereInput = {
    ...(q ? { OR: [{ serviceCode: { contains: q } }, { name: { contains: q } }] } : {}),
    ...(type ? { serviceType: type as ServiceType } : {}),
    ...(unit ? { unit: unit as ServiceUnit } : {}),
    ...(status === "active" ? { isActive: true } : status === "inactive" ? { isActive: false } : {}),
  };
  const [services, total] = await Promise.all([
    prisma.laundryService.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * DEFAULT_PAGE_SIZE, take: DEFAULT_PAGE_SIZE }),
    prisma.laundryService.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE));

  return (
    <div className="grid gap-6">
      <PageHeader title="Layanan Laundry" description="Kelola katalog layanan dan harga." actions={canManage ? <ButtonLink href="/services/create">Tambah Layanan</ButtonLink> : null} />
      <FilterBar searchPlaceholder="Kode atau nama layanan">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Tipe</span><Select name="type" defaultValue={type}><option value="">Semua</option><option value="REGULAR">Regular</option><option value="EXPRESS">Express</option></Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Satuan</span><Select name="unit" defaultValue={unit}><option value="">Semua</option><option value="KILOGRAM">Kilogram</option><option value="PIECE">Satuan</option></Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Status</span><Select name="status" defaultValue={status}><option value="">Semua</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option></Select></label>
      </FilterBar>
      {services.length ? (
        <>
          <Table>
            <thead><tr><Th>Kode</Th><Th>Nama</Th><Th>Tipe</Th><Th>Satuan</Th><Th>Harga</Th><Th>Durasi</Th><Th>Status</Th><Th>Aksi</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((service) => (
                <tr key={service.id}>
                  <Td><Link className="font-medium text-blue-700" href={`/services/${service.id}`}>{service.serviceCode}</Link></Td>
                  <Td>{service.name}</Td>
                  <Td><Badge variant={service.serviceType.toLowerCase() as "regular" | "express"}>{serviceTypeLabel(service.serviceType)}</Badge></Td>
                  <Td><Badge variant={service.unit === "KILOGRAM" ? "kilogram" : "piece"}>{serviceUnitLabel(service.unit)}</Badge></Td>
                  <Td>{formatRupiah(service.price)}</Td>
                  <Td>{formatDurationHours(service.durationHours)}</Td>
                  <Td><Badge variant={service.isActive ? "active" : "inactive"}>{service.isActive ? "Aktif" : "Nonaktif"}</Badge></Td>
                  <Td><div className="flex flex-wrap gap-2"><ButtonLink href={`/services/${service.id}`} variant="secondary">Detail</ButtonLink>{canManage ? <ButtonLink href={`/services/${service.id}/edit`} variant="secondary">Ubah</ButtonLink> : null}{canManage ? <ConfirmAction action={setLaundryServiceActiveAction.bind(null, service.id, !service.isActive)} label={service.isActive ? "Nonaktifkan" : "Aktifkan"} variant={service.isActive ? "danger" : "secondary"} confirmMessage={`Yakin ingin ${service.isActive ? "menonaktifkan" : "mengaktifkan"} layanan ini?`} /> : null}</div></Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination basePath="/services" query={{ q, type, unit, status }} page={page} totalPages={totalPages} />
        </>
      ) : <EmptyState title="Belum ada layanan" description="Katalog layanan akan muncul setelah dibuat." />}
    </div>
  );
}

import Link from "next/link";
import { setCustomerActiveAction } from "@/app/actions/customer-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDate } from "@/lib/formatters";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_CUSTOMERS);
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const q = params.q?.trim() || "";
  const status = params.status || "";
  const canManage = hasPermission(user, PERMISSIONS.MANAGE_CUSTOMERS);

  const where: Prisma.CustomerWhereInput = {
    ...(q
      ? {
          OR: [
            { customerCode: { contains: q } },
            { name: { contains: q } },
            { phone: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : {}),
    ...(status === "active" ? { isActive: true } : status === "inactive" ? { isActive: false } : {}),
  };

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * DEFAULT_PAGE_SIZE,
      take: DEFAULT_PAGE_SIZE,
    }),
    prisma.customer.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE));

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Pelanggan"
        description="Kelola data pelanggan laundry."
        actions={canManage ? <ButtonLink href="/customers/create">Tambah Pelanggan</ButtonLink> : null}
      />
      <FilterBar searchPlaceholder="Kode, nama, telepon, atau email">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>Status</span>
          <Select name="status" defaultValue={status}>
            <option value="">Semua</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </Select>
        </label>
      </FilterBar>
      {customers.length ? (
        <>
          <Table>
            <thead><tr><Th>Kode</Th><Th>Nama</Th><Th>Telepon</Th><Th>Email</Th><Th>Status</Th><Th>Dibuat</Th><Th>Aksi</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <Td><Link className="font-medium text-blue-700" href={`/customers/${customer.id}`}>{customer.customerCode}</Link></Td>
                  <Td>{customer.name}</Td>
                  <Td>{customer.phone}</Td>
                  <Td>{customer.email ?? "-"}</Td>
                  <Td><Badge variant={customer.isActive ? "active" : "inactive"}>{customer.isActive ? "Aktif" : "Nonaktif"}</Badge></Td>
                  <Td>{formatDate(customer.createdAt)}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <ButtonLink href={`/customers/${customer.id}`} variant="secondary">Detail</ButtonLink>
                      {canManage ? <ButtonLink href={`/customers/${customer.id}/edit`} variant="secondary">Ubah</ButtonLink> : null}
                      {canManage ? (
                        <ConfirmAction
                          action={setCustomerActiveAction.bind(null, customer.id, !customer.isActive)}
                          label={customer.isActive ? "Nonaktifkan" : "Aktifkan"}
                          variant={customer.isActive ? "danger" : "secondary"}
                          confirmMessage={`Yakin ingin ${customer.isActive ? "menonaktifkan" : "mengaktifkan"} pelanggan ini?`}
                        />
                      ) : null}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination basePath="/customers" query={{ q, status }} page={page} totalPages={totalPages} />
        </>
      ) : (
        <EmptyState title="Belum ada pelanggan" description="Data pelanggan akan muncul setelah dibuat." />
      )}
    </div>
  );
}

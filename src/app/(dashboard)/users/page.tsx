import Link from "next/link";
import { UserRole, UserStatus, type Prisma } from "@/generated/prisma/client";
import { setUserStatusAction } from "@/app/actions/user-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge, roleBadgeVariant } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { roleLabel, statusLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission(PERMISSIONS.MANAGE_USERS);
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const q = params.q?.trim() || "";
  const role = params.role || "";
  const status = params.status || "";

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const where: Prisma.UserWhereInput = {
    ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {}),
    ...(role ? { role: role as UserRole } : {}),
    ...(status ? { status: status as UserStatus } : {}),
  };
  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * DEFAULT_PAGE_SIZE, take: DEFAULT_PAGE_SIZE }),
    prisma.user.count({ where }),
  ]);
  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.nav.users}
        description={isEn ? "Manage system accounts and user roles." : "Kelola akun dan role pengguna sistem."}
        actions={<ButtonLink href="/users/create">{isEn ? "Add User" : "Tambah Pengguna"}</ButtonLink>}
      />
      <FilterBar searchPlaceholder={isEn ? "Name or email" : "Nama atau email"}>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>Role</span>
          <Select name="role" defaultValue={role}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            <option value="OWNER">{dict.roles.OWNER}</option>
            <option value="ADMIN">{dict.roles.ADMIN}</option>
            <option value="CASHIER">{dict.roles.CASHIER}</option>
            <option value="OPERATOR">{dict.roles.OPERATOR}</option>
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{dict.common.status}</span>
          <Select name="status" defaultValue={status}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            <option value="ACTIVE">{isEn ? "Active" : "Aktif"}</option>
            <option value="INACTIVE">{isEn ? "Inactive" : "Nonaktif"}</option>
          </Select>
        </label>
      </FilterBar>
      {users.length ? (
        <>
          <Table>
            <thead>
              <tr>
                <Th>{isEn ? "Name" : "Nama"}</Th>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>{dict.common.status}</Th>
                <Th>{isEn ? "Last Login" : "Login Terakhir"}</Th>
                <Th>{isEn ? "Created" : "Dibuat"}</Th>
                <Th>{dict.common.actions}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((item) => (
                <tr key={item.id}>
                  <Td>
                    <Link className="font-medium text-blue-700" href={`/users/${item.id}`}>
                      {item.name}
                    </Link>
                  </Td>
                  <Td>{item.email}</Td>
                  <Td>
                    <Badge variant={roleBadgeVariant(item.role)}>{roleLabel(item.role, locale)}</Badge>
                  </Td>
                  <Td>
                    <Badge variant={item.status === "ACTIVE" ? "active" : "inactive"}>
                      {statusLabel(item.status, locale)}
                    </Badge>
                  </Td>
                  <Td>{formatDateTime(item.lastLoginAt, locale)}</Td>
                  <Td>{formatDate(item.createdAt, locale)}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      <ButtonLink href={`/users/${item.id}`} variant="secondary">
                        {isEn ? "Details" : "Detail"}
                      </ButtonLink>
                      <ButtonLink href={`/users/${item.id}/edit`} variant="secondary">
                        {dict.common.edit}
                      </ButtonLink>
                      <ConfirmAction
                        action={setUserStatusAction.bind(null, item.id, item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")}
                        label={item.status === "ACTIVE" ? (isEn ? "Deactivate" : "Nonaktifkan") : (isEn ? "Activate" : "Aktifkan")}
                        variant={item.status === "ACTIVE" ? "danger" : "secondary"}
                        confirmMessage={
                          isEn
                            ? `Are you sure you want to ${item.status === "ACTIVE" ? "deactivate" : "activate"} this user?`
                            : `Yakin ingin ${item.status === "ACTIVE" ? "menonaktifkan" : "mengaktifkan"} pengguna ini?`
                        }
                      />
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination basePath="/users" query={{ q, role, status }} page={page} totalPages={Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE))} />
        </>
      ) : (
        <EmptyState
          title={isEn ? "No users found" : "Belum ada pengguna"}
          description={isEn ? "User account records will appear here once created." : "Data pengguna akan muncul setelah dibuat."}
        />
      )}
    </div>
  );
}

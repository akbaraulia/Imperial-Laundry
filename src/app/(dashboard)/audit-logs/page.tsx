import { AuditAction, type Prisma } from "@/generated/prisma/client";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Field, Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { auditActionLabel, translateLogDescription } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission(PERMISSIONS.VIEW_AUDIT_LOG);
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const action = params.action || "";
  const entityType = params.entityType?.trim() || "";
  const userId = params.userId || "";
  const from = params.from || "";
  const to = params.to || "";

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);

  const where: Prisma.AuditLogWhereInput = {
    ...(action ? { action: action as AuditAction } : {}),
    ...(entityType ? { entityType: { contains: entityType } } : {}),
    ...(userId ? { userId: Number(userId) } : {}),
    ...(from || to
      ? {
          createdAt: {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(`${to}T23:59:59`) } : {}),
          },
        }
      : {}),
  };
  const [logs, total, users] = await Promise.all([
    prisma.auditLog.findMany({ where, include: { user: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * DEFAULT_PAGE_SIZE, take: DEFAULT_PAGE_SIZE }),
    prisma.auditLog.count({ where }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const isEn = locale === "en";

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.nav.auditLogs}
        description={isEn ? "Read-only record of system events and activities." : "Catatan aktivitas sistem yang bersifat read-only."}
      />
      <FilterBar searchName="entityType" searchPlaceholder={isEn ? "Entity type" : "Jenis entitas"}>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{isEn ? "Action" : "Aksi"}</span>
          <Select name="action" defaultValue={action}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {Object.values(AuditAction).map((item) => (
              <option key={item} value={item}>
                {auditActionLabel(item, locale)}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{isEn ? "User" : "Pengguna"}</span>
          <Select name="userId" defaultValue={userId}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {users.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </label>
        <Field label={isEn ? "From" : "Dari"}><Input name="from" type="date" defaultValue={from} /></Field>
        <Field label={isEn ? "To" : "Sampai"}><Input name="to" type="date" defaultValue={to} /></Field>
      </FilterBar>
      {logs.length ? (
        <>
          <Table>
            <thead>
              <tr>
                <Th>{isEn ? "Time" : "Waktu"}</Th>
                <Th>{isEn ? "User" : "Pengguna"}</Th>
                <Th>{isEn ? "Action" : "Aksi"}</Th>
                <Th>{isEn ? "Entity" : "Entitas"}</Th>
                <Th>{isEn ? "Description" : "Deskripsi"}</Th>
                <Th>{isEn ? "IP Address" : "Alamat IP"}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id}>
                  <Td>{formatDateTime(log.createdAt, locale)}</Td>
                  <Td>{log.user?.name ?? (isEn ? "System" : "Sistem")}</Td>
                  <Td><Badge>{auditActionLabel(log.action, locale)}</Badge></Td>
                  <Td>{log.entityType}{log.entityId ? ` #${log.entityId}` : ""}</Td>
                  <Td className="whitespace-normal">
                    <div>{translateLogDescription(log.description, locale)}</div>
                    {log.metadata ? (
                      <pre className="mt-2 max-w-xl overflow-x-auto rounded bg-slate-100 p-2 text-xs text-slate-600">
                        {log.metadata}
                      </pre>
                    ) : null}
                  </Td>
                  <Td>{log.ipAddress ?? "-"}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination
            basePath="/audit-logs"
            query={{ action, entityType, userId, from, to }}
            page={page}
            totalPages={Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE))}
          />
        </>
      ) : (
        <EmptyState
          title={isEn ? "No audit logs yet" : "Belum ada audit log"}
          description={isEn ? "System activities will be automatically recorded here." : "Aktivitas sistem akan tercatat otomatis."}
        />
      )}
    </div>
  );
}

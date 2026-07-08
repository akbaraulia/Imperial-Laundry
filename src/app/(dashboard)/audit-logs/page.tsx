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
import { auditActionLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission(PERMISSIONS.VIEW_AUDIT_LOG);
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const action = params.action || "";
  const entityType = params.entityType?.trim() || "";
  const userId = params.userId || "";
  const from = params.from || "";
  const to = params.to || "";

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

  return (
    <div className="grid gap-6">
      <PageHeader title="Audit Log" description="Catatan aktivitas sistem yang bersifat read-only." />
      <FilterBar searchName="entityType" searchPlaceholder="Jenis entitas">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Aksi</span><Select name="action" defaultValue={action}><option value="">Semua</option>{Object.values(AuditAction).map((item) => <option key={item} value={item}>{auditActionLabel(item)}</option>)}</Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Pengguna</span><Select name="userId" defaultValue={userId}><option value="">Semua</option>{users.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></label>
        <Field label="Dari"><Input name="from" type="date" defaultValue={from} /></Field>
        <Field label="Sampai"><Input name="to" type="date" defaultValue={to} /></Field>
      </FilterBar>
      {logs.length ? (
        <>
          <Table>
            <thead><tr><Th>Waktu</Th><Th>Pengguna</Th><Th>Aksi</Th><Th>Entitas</Th><Th>Deskripsi</Th><Th>Alamat IP</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id}>
                  <Td>{formatDateTime(log.createdAt)}</Td>
                  <Td>{log.user?.name ?? "Sistem"}</Td>
                  <Td><Badge>{auditActionLabel(log.action)}</Badge></Td>
                  <Td>{log.entityType}{log.entityId ? ` #${log.entityId}` : ""}</Td>
                  <Td className="whitespace-normal"><div>{log.description}</div>{log.metadata ? <pre className="mt-2 max-w-xl overflow-x-auto rounded bg-slate-100 p-2 text-xs text-slate-600">{log.metadata}</pre> : null}</Td>
                  <Td>{log.ipAddress ?? "-"}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination basePath="/audit-logs" query={{ action, entityType, userId, from, to }} page={page} totalPages={Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE))} />
        </>
      ) : <EmptyState title="Belum ada audit log" description="Aktivitas sistem akan tercatat otomatis." />}
    </div>
  );
}

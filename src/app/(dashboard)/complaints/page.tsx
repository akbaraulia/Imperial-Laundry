import Link from "next/link";
import type { ComplaintCategory, ComplaintPriority, ComplaintStatus } from "@/generated/prisma/client";
import { PageHeader } from "@/components/layout/PageHeader";
import { ComplaintPriorityBadge } from "@/components/complaints/ComplaintPriorityBadge";
import { ComplaintStatusBadge } from "@/components/complaints/ComplaintStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { Field, Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import { complaintCategoryLabel, complaintPriorityLabel, complaintStatusLabel } from "@/lib/labels";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { ComplaintService } from "@/services/ComplaintService";

const categories: ComplaintCategory[] = ["LOST_ITEM", "DAMAGED_ITEM", "STAIN_REMAINS", "COLOR_FADED", "LATE_COMPLETION", "WRONG_SERVICE", "PAYMENT_ISSUE", "STAFF_SERVICE", "OTHER"];
const priorities: ComplaintPriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const statuses: ComplaintStatus[] = ["OPEN", "ASSIGNED", "INVESTIGATING", "WAITING_CUSTOMER", "RESOLVED", "REJECTED", "CANCELLED"];

export default async function ComplaintsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_COMPLAINTS);
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const q = params.q?.trim() || "";
  const category = params.category as ComplaintCategory | undefined;
  const priority = params.priority as ComplaintPriority | undefined;
  const status = params.status as ComplaintStatus | undefined;
  const assignedToId = params.assignedToId ? Number(params.assignedToId) : undefined;
  const dateFrom = params.dateFrom || "";
  const dateTo = params.dateTo || "";
  const sort = (params.sort || "newest") as "newest" | "oldest" | "priority" | "unresolved";
  const canCreate = hasPermission(user, PERMISSIONS.CREATE_COMPLAINTS);

  const [result, users, counts] = await Promise.all([
    new ComplaintService().listComplaints({
      page,
      pageSize: DEFAULT_PAGE_SIZE,
      search: q,
      category,
      priority,
      status,
      assignedToId,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(`${dateTo}T23:59:59`) : undefined,
      sort,
    }),
    prisma.user.findMany({ where: { status: "ACTIVE" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    Promise.all([
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: "OPEN" } }),
      prisma.complaint.count({ where: { status: "INVESTIGATING" } }),
      prisma.complaint.count({ where: { priority: "HIGH" } }),
      prisma.complaint.count({ where: { priority: "CRITICAL" } }),
      prisma.complaint.count({ where: { status: "RESOLVED" } }),
    ]),
  ]);

  return (
    <div className="grid gap-6">
      <PageHeader title="Komplain" description="Kelola komplain pelanggan dan tindak lanjut operasional." actions={canCreate ? <ButtonLink href="/complaints/create">Buat Komplain</ButtonLink> : null} />
      <div className="flex flex-wrap gap-2">
        {["Semua", "Terbuka", "Investigasi", "Prioritas Tinggi", "Kritis", "Selesai"].map((label, index) => <Badge key={label}>{label}: {counts[index]}</Badge>)}
      </div>
      <FilterBar searchPlaceholder="Kode, invoice, pelanggan, atau judul">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Kategori</span><Select name="category" defaultValue={category ?? ""}><option value="">Semua</option>{categories.map((item) => <option key={item} value={item}>{complaintCategoryLabel(item)}</option>)}</Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Prioritas</span><Select name="priority" defaultValue={priority ?? ""}><option value="">Semua</option>{priorities.map((item) => <option key={item} value={item}>{complaintPriorityLabel(item)}</option>)}</Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Status</span><Select name="status" defaultValue={status ?? ""}><option value="">Semua</option>{statuses.map((item) => <option key={item} value={item}>{complaintStatusLabel(item)}</option>)}</Select></label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Petugas</span><Select name="assignedToId" defaultValue={assignedToId ?? ""}><option value="">Semua</option>{users.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></label>
        <Field label="Dari"><Input name="dateFrom" type="date" defaultValue={dateFrom} /></Field>
        <Field label="Sampai"><Input name="dateTo" type="date" defaultValue={dateTo} /></Field>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>Urutkan</span><Select name="sort" defaultValue={sort}><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="priority">Prioritas</option><option value="unresolved">Belum selesai</option></Select></label>
      </FilterBar>
      {result.items.length ? (
        <>
          <Table>
            <thead><tr><Th>Kode</Th><Th>Pesanan</Th><Th>Pelanggan</Th><Th>Judul</Th><Th>Kategori</Th><Th>Prioritas</Th><Th>Status</Th><Th>Petugas</Th><Th>Dibuat</Th><Th>Aksi</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((complaint) => (
                <tr key={complaint.id}>
                  <Td><Link className="font-medium text-blue-700" href={`/complaints/${complaint.id}`}>{complaint.complaintCode}</Link></Td>
                  <Td><Link className="text-blue-700" href={`/orders/${complaint.orderId}`}>{complaint.order.invoiceNumber}</Link></Td>
                  <Td>{complaint.customer.name}</Td>
                  <Td className="max-w-64 truncate">{complaint.title}</Td>
                  <Td>{complaintCategoryLabel(complaint.category)}</Td>
                  <Td><ComplaintPriorityBadge priority={complaint.priority} /></Td>
                  <Td><ComplaintStatusBadge status={complaint.status} /></Td>
                  <Td>{complaint.assignedTo?.name ?? "-"}</Td>
                  <Td>{formatDateTime(complaint.createdAt)}</Td>
                  <Td><ButtonLink href={`/complaints/${complaint.id}`} variant="secondary">Detail</ButtonLink></Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination basePath="/complaints" query={{ q, category: category ?? "", priority: priority ?? "", status: status ?? "", assignedToId: params.assignedToId ?? "", dateFrom, dateTo, sort }} page={page} totalPages={Math.max(1, Math.ceil(result.total / DEFAULT_PAGE_SIZE))} />
        </>
      ) : <EmptyState title="Belum ada komplain" description={q || category || priority || status ? "Tidak ada komplain yang cocok dengan filter." : "Komplain pelanggan akan muncul setelah dibuat."} />}
    </div>
  );
}

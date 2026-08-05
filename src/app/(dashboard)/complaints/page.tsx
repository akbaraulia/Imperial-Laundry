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
import { getDictionary, type Locale } from "@/lib/i18n";
import { complaintCategoryLabel, complaintPriorityLabel, complaintStatusLabel } from "@/lib/labels";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";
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

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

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

  const badgeLabels = isEn
    ? ["All", "Open", "Investigating", "High Priority", "Critical", "Resolved"]
    : ["Semua", "Terbuka", "Investigasi", "Prioritas Tinggi", "Kritis", "Selesai"];

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.nav.complaints}
        description={isEn ? "Manage customer complaints and operational follow-ups." : "Kelola komplain pelanggan dan tindak lanjut operasional."}
        actions={canCreate ? <ButtonLink href="/complaints/create">{dict.complaints.createComplaint}</ButtonLink> : null}
      />
      <div className="flex flex-wrap gap-2">
        {badgeLabels.map((label, index) => (
          <Badge key={label}>
            {label}: {counts[index]}
          </Badge>
        ))}
      </div>
      <FilterBar locale={locale} searchPlaceholder={isEn ? "Code, invoice, customer, or title" : "Kode, invoice, pelanggan, atau judul"}>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{dict.complaints.category}</span>
          <Select name="category" defaultValue={category ?? ""}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {complaintCategoryLabel(item, locale)}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{dict.complaints.priority}</span>
          <Select name="priority" defaultValue={priority ?? ""}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {priorities.map((item) => (
              <option key={item} value={item}>
                {complaintPriorityLabel(item, locale)}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{dict.common.status}</span>
          <Select name="status" defaultValue={status ?? ""}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {complaintStatusLabel(item, locale)}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{isEn ? "Assigned Staff" : "Petugas"}</span>
          <Select name="assignedToId" defaultValue={assignedToId ?? ""}>
            <option value="">{isEn ? "All" : "Semua"}</option>
            {users.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </label>
        <Field label={isEn ? "From" : "Dari"}><Input name="dateFrom" type="date" defaultValue={dateFrom} /></Field>
        <Field label={isEn ? "To" : "Sampai"}><Input name="dateTo" type="date" defaultValue={dateTo} /></Field>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          <span>{isEn ? "Sort by" : "Urutkan"}</span>
          <Select name="sort" defaultValue={sort}>
            <option value="newest">{isEn ? "Newest" : "Terbaru"}</option>
            <option value="oldest">{isEn ? "Oldest" : "Terlama"}</option>
            <option value="priority">{dict.complaints.priority}</option>
            <option value="unresolved">{isEn ? "Unresolved" : "Belum selesai"}</option>
          </Select>
        </label>
      </FilterBar>
      {result.items.length ? (
        <>
          <Table>
            <thead>
              <tr>
                <Th>{dict.complaints.code}</Th>
                <Th>{dict.orders.title.replace("Pesanan", "Order")}</Th>
                <Th>{isEn ? "Customer" : "Pelanggan"}</Th>
                <Th>{isEn ? "Title" : "Judul"}</Th>
                <Th>{dict.complaints.category}</Th>
                <Th>{dict.complaints.priority}</Th>
                <Th>{dict.common.status}</Th>
                <Th>{isEn ? "Staff" : "Petugas"}</Th>
                <Th>{isEn ? "Created" : "Dibuat"}</Th>
                <Th>{dict.common.actions}</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((complaint) => (
                <tr key={complaint.id}>
                  <Td>
                    <Link className="font-medium text-blue-700" href={`/complaints/${complaint.id}`}>
                      {complaint.complaintCode}
                    </Link>
                  </Td>
                  <Td>
                    <Link className="text-blue-700" href={`/orders/${complaint.orderId}`}>
                      {complaint.order.invoiceNumber}
                    </Link>
                  </Td>
                  <Td>{complaint.customer.name}</Td>
                  <Td className="max-w-64 truncate">{complaint.title}</Td>
                  <Td>{complaintCategoryLabel(complaint.category, locale)}</Td>
                  <Td>
                    <ComplaintPriorityBadge priority={complaint.priority} locale={locale} />
                  </Td>
                  <Td>
                    <ComplaintStatusBadge status={complaint.status} locale={locale} />
                  </Td>
                  <Td>{complaint.assignedTo?.name ?? "-"}</Td>
                  <Td>{formatDateTime(complaint.createdAt, locale)}</Td>
                  <Td>
                    <ButtonLink href={`/complaints/${complaint.id}`} variant="secondary">
                      {isEn ? "Details" : "Detail"}
                    </ButtonLink>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination
            basePath="/complaints"
            query={{ q, category: category ?? "", priority: priority ?? "", status: status ?? "", assignedToId: params.assignedToId ?? "", dateFrom, dateTo, sort }}
            page={page}
            totalPages={Math.max(1, Math.ceil(result.total / DEFAULT_PAGE_SIZE))}
            locale={locale}
          />
        </>
      ) : (
        <EmptyState
          title={isEn ? "No complaints found" : "Belum ada komplain"}
          description={q || category || priority || status ? (isEn ? "No complaints match the selected filters." : "Tidak ada komplain yang cocok dengan filter.") : (isEn ? "Customer complaints will appear here when created." : "Komplain pelanggan akan muncul setelah dibuat.")}
        />
      )}
    </div>
  );
}

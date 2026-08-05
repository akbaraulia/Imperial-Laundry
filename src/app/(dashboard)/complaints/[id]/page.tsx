import Link from "next/link";
import { ComplaintAttachmentCategory, ComplaintStatus } from "@/generated/prisma/client";
import { approveCompensationAction, assignComplaintAction, changeComplaintStatusAction } from "@/app/actions/complaint-actions";
import { deleteComplaintAttachmentAction, uploadComplaintAttachmentAction } from "@/app/actions/complaint-attachment-actions";
import { ComplaintPriorityBadge } from "@/components/complaints/ComplaintPriorityBadge";
import { ComplaintStatusBadge } from "@/components/complaints/ComplaintStatusBadge";
import { PageHeader } from "@/components/layout/PageHeader";
import { OperationalTimeline } from "@/components/timeline/OperationalTimeline";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { Textarea } from "@/components/ui/Textarea";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { complaintAttachmentCategoryLabel, complaintCategoryLabel, complaintStatusLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import { ComplaintService } from "@/services/ComplaintService";
import { OperationalTimelineService } from "@/services/OperationalTimelineService";

const nextStatuses: ComplaintStatus[] = ["ASSIGNED", "INVESTIGATING", "WAITING_CUSTOMER", "RESOLVED", "REJECTED", "CANCELLED"];

export default async function ComplaintDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_COMPLAINTS);
  const { id } = await params;
  const complaintId = Number(id);
  const complaint = await new ComplaintService().getComplaintById(complaintId);
  const [users, timeline] = await Promise.all([
    prisma.user.findMany({ where: { status: "ACTIVE" }, orderBy: { name: "asc" } }),
    new OperationalTimelineService().getComplaintTimeline(complaintId),
  ]);

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const terminal = ["RESOLVED", "REJECTED", "CANCELLED"].includes(complaint.status);
  const canUpdate = hasPermission(user, PERMISSIONS.UPDATE_COMPLAINTS) && !terminal;
  const canAssign = hasPermission(user, PERMISSIONS.ASSIGN_COMPLAINTS) && !terminal;
  const canResolve = hasPermission(user, PERMISSIONS.RESOLVE_COMPLAINTS) && !terminal;
  const canApprove = hasPermission(user, PERMISSIONS.APPROVE_COMPENSATION) && !terminal;
  const canUpload = hasPermission(user, PERMISSIONS.UPLOAD_COMPLAINT_ATTACHMENTS) && !terminal;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={complaint.complaintCode}
        description={complaint.title}
        actions={
          <div className="flex gap-2">
            <ButtonLink href="/complaints" variant="secondary">
              {dict.common.back}
            </ButtonLink>
            {canUpdate ? <ButtonLink href={`/complaints/${complaint.id}/edit`}>{dict.common.edit}</ButtonLink> : null}
          </div>
        }
      />
      <Card>
        <CardHeader title={isEn ? "Complaint Summary" : "Ringkasan Komplain"} />
        <CardContent className="grid gap-4">
          <DetailGrid
            items={[
              { label: isEn ? "Order" : "Pesanan", value: <Link className="text-blue-700" href={`/orders/${complaint.orderId}`}>{complaint.order.invoiceNumber}</Link> },
              { label: isEn ? "Customer" : "Pelanggan", value: <Link className="text-blue-700" href={`/customers/${complaint.customerId}`}>{complaint.customer.name}</Link> },
              { label: dict.complaints.category, value: complaintCategoryLabel(complaint.category, locale) },
              { label: dict.complaints.priority, value: <ComplaintPriorityBadge priority={complaint.priority} locale={locale} /> },
              { label: dict.common.status, value: <ComplaintStatusBadge status={complaint.status} locale={locale} /> },
              { label: isEn ? "Assigned Staff" : "Petugas", value: complaint.assignedTo?.name ?? "-" },
              { label: isEn ? "Handled By" : "Ditangani Oleh", value: complaint.handledBy?.name ?? "-" },
              { label: dict.complaints.compensation, value: formatCurrency(complaint.compensationAmount, currency, locale) },
              { label: isEn ? "Approved By" : "Disetujui Oleh", value: complaint.compensationApprovedBy?.name ?? "-" },
              { label: isEn ? "Created" : "Dibuat", value: formatDateTime(complaint.createdAt, locale) },
              { label: isEn ? "Resolved At" : "Selesai", value: formatDateTime(complaint.resolvedAt, locale) },
            ]}
          />
          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{isEn ? "Description" : "Deskripsi"}</p>
            <p className="mt-2 text-sm text-slate-700">{complaint.description}</p>
          </div>
          {complaint.resolution ? (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{isEn ? "Resolution" : "Resolusi"}</p>
              <p className="mt-2 text-sm text-emerald-900">{complaint.resolution}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {canAssign || canApprove || canResolve ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {canAssign ? (
            <Card>
              <CardHeader title={isEn ? "Assign Staff" : "Tugaskan"} />
              <CardContent>
                <form action={assignComplaintAction.bind(null, complaint.id)} className="grid gap-3">
                  <Field label={isEn ? "Staff" : "Petugas"}>
                    <Select name="assignedToId" defaultValue={complaint.assignedToId ?? ""}>
                      {users.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} - {item.role}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={isEn ? "Notes" : "Catatan"}><Input name="notes" /></Field>
                  <Button type="submit">{isEn ? "Assign" : "Tugaskan"}</Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
          {canApprove ? (
            <Card>
              <CardHeader title={isEn ? "Compensation" : "Kompensasi"} />
              <CardContent>
                <form action={approveCompensationAction.bind(null, complaint.id)} className="grid gap-3">
                  <Field label={isEn ? "Amount" : "Nominal"}>
                    <Input name="compensationAmount" type="number" min="1" step="1" defaultValue={complaint.compensationAmount} />
                  </Field>
                  <Button type="submit">{isEn ? "Approve Compensation" : "Setujui Kompensasi"}</Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
          {canResolve ? (
            <Card>
              <CardHeader title={dict.common.status} />
              <CardContent>
                <form action={changeComplaintStatusAction.bind(null, complaint.id)} className="grid gap-3">
                  <Field label={isEn ? "Next Status" : "Status Baru"}>
                    <Select name="nextStatus" defaultValue="INVESTIGATING">
                      {nextStatuses.map((item) => (
                        <option key={item} value={item}>
                          {complaintStatusLabel(item, locale)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={isEn ? "Notes" : "Catatan"}><Input name="notes" /></Field>
                  <Field label={isEn ? "Resolution Details" : "Resolusi"}><Textarea name="resolution" /></Field>
                  <Button type="submit">{isEn ? "Change Status" : "Ubah Status"}</Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      <Card>
        <CardHeader title={isEn ? "Complaint Attachments" : "Lampiran Komplain"} />
        <CardContent className="grid gap-4">
          {canUpload ? (
            <form action={uploadComplaintAttachmentAction.bind(null, complaint.id)} className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-3 md:grid-cols-3">
                <Field label={dict.complaints.category}>
                  <Select name="category">
                    {Object.values(ComplaintAttachmentCategory).map((item) => (
                      <option key={item} value={item}>
                        {complaintAttachmentCategoryLabel(item, locale)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={isEn ? "Description" : "Deskripsi"}><Input name="description" /></Field>
                <Field label="File"><Input name="attachment" type="file" accept="image/jpeg,image/png,image/webp" required /></Field>
              </div>
              <div>
                <Button type="submit" variant="secondary">
                  {isEn ? "Upload Attachment" : "Unggah Lampiran"}
                </Button>
              </div>
            </form>
          ) : null}
          {complaint.attachments.length ? (
            <Table>
              <thead>
                <tr>
                  <Th>File</Th>
                  <Th>{dict.complaints.category}</Th>
                  <Th>{isEn ? "Uploader" : "Pengunggah"}</Th>
                  <Th>{isEn ? "Created" : "Dibuat"}</Th>
                  <Th>{dict.common.actions}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaint.attachments.map((attachment) => (
                  <tr key={attachment.id}>
                    <Td>
                      <a className="font-medium text-blue-700" href={attachment.fileAsset.path} target="_blank" rel="noreferrer">
                        {attachment.fileAsset.originalName}
                      </a>
                    </Td>
                    <Td>{complaintAttachmentCategoryLabel(attachment.category, locale)}</Td>
                    <Td>{attachment.uploadedBy.name}</Td>
                    <Td>{formatDateTime(attachment.createdAt, locale)}</Td>
                    <Td>
                      {canUpload ? (
                        <form action={deleteComplaintAttachmentAction.bind(null, attachment.id, complaint.id)}>
                          <Button type="submit" variant="danger">
                            {dict.common.delete}
                          </Button>
                        </form>
                      ) : (
                        "-"
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="text-sm text-slate-500">{isEn ? "No complaint attachments yet." : "Belum ada lampiran komplain."}</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title={isEn ? "Complaint History" : "Riwayat Komplain"} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Status</Th>
                  <Th>{isEn ? "Notes" : "Catatan"}</Th>
                  <Th>{isEn ? "Changed By" : "Pengubah"}</Th>
                  <Th>{isEn ? "Time" : "Waktu"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaint.history.map((history) => (
                  <tr key={history.id}>
                    <Td>
                      <ComplaintStatusBadge status={history.newStatus} locale={locale} />
                    </Td>
                    <Td>{history.notes ?? "-"}</Td>
                    <Td>{history.changedBy.name}</Td>
                    <Td>{formatDateTime(history.createdAt, locale)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title={isEn ? "Operational Timeline" : "Timeline Operasional"} />
          <CardContent>
            <OperationalTimeline entries={timeline} locale={locale} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

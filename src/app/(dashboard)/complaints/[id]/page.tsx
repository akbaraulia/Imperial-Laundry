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
import { formatDateTime, formatRupiah } from "@/lib/formatters";
import { complaintAttachmentCategoryLabel, complaintCategoryLabel, complaintStatusLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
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
        actions={<div className="flex gap-2"><ButtonLink href="/complaints" variant="secondary">Kembali</ButtonLink>{canUpdate ? <ButtonLink href={`/complaints/${complaint.id}/edit`}>Ubah</ButtonLink> : null}</div>}
      />
      <Card>
        <CardHeader title="Ringkasan Komplain" />
        <CardContent className="grid gap-4">
          <DetailGrid
            items={[
              { label: "Pesanan", value: <Link className="text-blue-700" href={`/orders/${complaint.orderId}`}>{complaint.order.invoiceNumber}</Link> },
              { label: "Pelanggan", value: <Link className="text-blue-700" href={`/customers/${complaint.customerId}`}>{complaint.customer.name}</Link> },
              { label: "Kategori", value: complaintCategoryLabel(complaint.category) },
              { label: "Prioritas", value: <ComplaintPriorityBadge priority={complaint.priority} /> },
              { label: "Status", value: <ComplaintStatusBadge status={complaint.status} /> },
              { label: "Petugas", value: complaint.assignedTo?.name ?? "-" },
              { label: "Ditangani Oleh", value: complaint.handledBy?.name ?? "-" },
              { label: "Kompensasi", value: formatRupiah(complaint.compensationAmount) },
              { label: "Disetujui Oleh", value: complaint.compensationApprovedBy?.name ?? "-" },
              { label: "Dibuat", value: formatDateTime(complaint.createdAt) },
              { label: "Selesai", value: formatDateTime(complaint.resolvedAt) },
            ]}
          />
          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Deskripsi</p>
            <p className="mt-2 text-sm text-slate-700">{complaint.description}</p>
          </div>
          {complaint.resolution ? <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs font-medium uppercase tracking-wide text-emerald-700">Resolusi</p><p className="mt-2 text-sm text-emerald-900">{complaint.resolution}</p></div> : null}
        </CardContent>
      </Card>

      {canAssign || canApprove || canResolve ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {canAssign ? (
            <Card><CardHeader title="Tugaskan" /><CardContent><form action={assignComplaintAction.bind(null, complaint.id)} className="grid gap-3"><Field label="Petugas"><Select name="assignedToId" defaultValue={complaint.assignedToId ?? ""}>{users.map((item) => <option key={item.id} value={item.id}>{item.name} - {item.role}</option>)}</Select></Field><Field label="Catatan"><Input name="notes" /></Field><Button type="submit">Tugaskan</Button></form></CardContent></Card>
          ) : null}
          {canApprove ? (
            <Card><CardHeader title="Kompensasi" /><CardContent><form action={approveCompensationAction.bind(null, complaint.id)} className="grid gap-3"><Field label="Nominal"><Input name="compensationAmount" type="number" min="1" step="1000" defaultValue={complaint.compensationAmount} /></Field><Button type="submit">Setujui Kompensasi</Button></form></CardContent></Card>
          ) : null}
          {canResolve ? (
            <Card><CardHeader title="Status" /><CardContent><form action={changeComplaintStatusAction.bind(null, complaint.id)} className="grid gap-3"><Field label="Status Baru"><Select name="nextStatus" defaultValue="INVESTIGATING">{nextStatuses.map((item) => <option key={item} value={item}>{complaintStatusLabel(item)}</option>)}</Select></Field><Field label="Catatan"><Input name="notes" /></Field><Field label="Resolusi"><Textarea name="resolution" /></Field><Button type="submit">Ubah Status</Button></form></CardContent></Card>
          ) : null}
        </div>
      ) : null}

      <Card>
        <CardHeader title="Lampiran Komplain" />
        <CardContent className="grid gap-4">
          {canUpload ? (
            <form action={uploadComplaintAttachmentAction.bind(null, complaint.id)} className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-3 md:grid-cols-3">
                <Field label="Kategori"><Select name="category">{Object.values(ComplaintAttachmentCategory).map((item) => <option key={item} value={item}>{complaintAttachmentCategoryLabel(item)}</option>)}</Select></Field>
                <Field label="Deskripsi"><Input name="description" /></Field>
                <Field label="File"><Input name="attachment" type="file" accept="image/jpeg,image/png,image/webp" required /></Field>
              </div>
              <div><Button type="submit" variant="secondary">Unggah Lampiran</Button></div>
            </form>
          ) : null}
          {complaint.attachments.length ? (
            <Table>
              <thead><tr><Th>File</Th><Th>Kategori</Th><Th>Pengunggah</Th><Th>Dibuat</Th><Th>Aksi</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {complaint.attachments.map((attachment) => (
                  <tr key={attachment.id}>
                    <Td><a className="font-medium text-blue-700" href={attachment.fileAsset.path} target="_blank" rel="noreferrer">{attachment.fileAsset.originalName}</a></Td>
                    <Td>{complaintAttachmentCategoryLabel(attachment.category)}</Td>
                    <Td>{attachment.uploadedBy.name}</Td>
                    <Td>{formatDateTime(attachment.createdAt)}</Td>
                    <Td>{canUpload ? <form action={deleteComplaintAttachmentAction.bind(null, attachment.id, complaint.id)}><Button type="submit" variant="danger">Hapus</Button></form> : "-"}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : <p className="text-sm text-slate-500">Belum ada lampiran komplain.</p>}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader title="Riwayat Komplain" /><CardContent><Table><thead><tr><Th>Status</Th><Th>Catatan</Th><Th>Pengubah</Th><Th>Waktu</Th></tr></thead><tbody className="divide-y divide-slate-100">{complaint.history.map((history) => <tr key={history.id}><Td><ComplaintStatusBadge status={history.newStatus} /></Td><Td>{history.notes ?? "-"}</Td><Td>{history.changedBy.name}</Td><Td>{formatDateTime(history.createdAt)}</Td></tr>)}</tbody></Table></CardContent></Card>
        <Card><CardHeader title="Timeline Operasional" /><CardContent><OperationalTimeline entries={timeline} /></CardContent></Card>
      </div>
    </div>
  );
}

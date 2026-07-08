import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateOrderStatusAction } from "@/app/actions/order-status-actions";
import { uploadOrderAttachmentAction, deleteOrderAttachmentAction } from "@/app/actions/order-attachment-actions";
import { recordPaymentAction } from "@/app/actions/payment-actions";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Table, Td, Th } from "@/components/ui/Table";
import { Textarea } from "@/components/ui/Textarea";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/orders/PaymentStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderSummary } from "@/components/orders/OrderSummary";
import { PaymentForm } from "@/components/payments/PaymentForm";
import { PaymentTable } from "@/components/payments/PaymentTable";
import { OrderStatusManager } from "@/domain/orders/OrderStatusManager";
import { formatDateTime, formatRupiah, formatWeightKg } from "@/lib/formatters";
import { orderAttachmentCategoryLabel, orderStatusLabel, serviceUnitLabel } from "@/lib/labels";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_ORDERS);
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id: Number(id) },
    include: {
      customer: true,
      createdBy: true,
      updatedBy: true,
      items: { include: { service: true } },
      statusHistory: { include: { changedBy: true }, orderBy: { createdAt: "desc" } },
      attachments: { include: { fileAsset: true, uploadedBy: true }, orderBy: { createdAt: "desc" } },
      payments: { include: { recordedBy: true, verifiedBy: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) notFound();

  const canEdit = hasPermission(user, PERMISSIONS.UPDATE_ORDERS) && ["DRAFT", "RECEIVED"].includes(order.status);
  const canStatus = hasPermission(user, PERMISSIONS.UPDATE_ORDER_STATUS);
  const canAttach = hasPermission(user, PERMISSIONS.UPLOAD_ORDER_ATTACHMENTS) && !["COMPLETED", "CANCELLED"].includes(order.status);
  const canManagePayments = hasPermission(user, PERMISSIONS.MANAGE_PAYMENTS);
  const canVerifyPayments = hasPermission(user, PERMISSIONS.VERIFY_PAYMENTS);
  const allowedNextStatuses = new OrderStatusManager().getAllowedNextStatuses(order.status, user.role);

  return (
    <div className="grid gap-6">
      <PageHeader title={order.invoiceNumber} description={order.customer.name} actions={<><ButtonLink href="/orders" variant="secondary">Kembali</ButtonLink>{canEdit ? <ButtonLink href={`/orders/${order.id}/edit`}>Ubah</ButtonLink> : null}<ButtonLink href={`/orders/${order.id}/invoice`} variant="secondary">Invoice</ButtonLink></>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <Card><CardHeader title="Detail Pesanan" /><CardContent>
            <DetailGrid items={[
              { label: "Status Proses", value: <OrderStatusBadge status={order.status} /> },
              { label: "Status Pembayaran", value: <PaymentStatusBadge status={order.paymentStatus} /> },
              { label: "Pelanggan", value: `${order.customer.customerCode} - ${order.customer.name}` },
              { label: "Telepon", value: order.customer.phone },
              { label: "Diterima", value: formatDateTime(order.receivedAt) },
              { label: "Estimasi Selesai", value: formatDateTime(order.estimatedCompletionAt) },
              { label: "Selesai", value: formatDateTime(order.completedAt) },
              { label: "Dibatalkan", value: formatDateTime(order.cancelledAt) },
              { label: "Dibuat Oleh", value: order.createdBy.name },
              { label: "Diubah Oleh", value: order.updatedBy?.name },
              { label: "Catatan", value: order.notes },
            ]} />
          </CardContent></Card>

          <Card><CardHeader title="Item Layanan" /><CardContent>
            <Table>
              <thead><tr><Th>Layanan</Th><Th>Satuan</Th><Th>Jumlah/Berat</Th><Th>Harga</Th><Th>Subtotal</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <Td>{item.service.name}<div className="text-xs text-slate-500">{item.description || item.notes || "-"}</div></Td>
                    <Td>{serviceUnitLabel(item.service.unit)}</Td>
                    <Td>{item.service.unit === "KILOGRAM" ? formatWeightKg(item.weightKg) : item.quantity}</Td>
                    <Td>{formatRupiah(item.unitPrice)}</Td>
                    <Td>{formatRupiah(item.subtotal)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent></Card>

          <Card><CardHeader title="Riwayat Status" /><CardContent><OrderTimeline histories={order.statusHistory} /></CardContent></Card>

          <Card><CardHeader title="Lampiran" /><CardContent className="grid gap-4">
            {canAttach ? (
              <form action={uploadOrderAttachmentAction.bind(null, order.id)} className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4" encType="multipart/form-data">
                <div className="grid gap-3 md:grid-cols-3">
                  <Field label="Kategori"><Select name="category" defaultValue="RECEIVED_CONDITION">{["RECEIVED_CONDITION", "DAMAGE", "BEFORE_PROCESS", "AFTER_PROCESS", "PAYMENT_PROOF", "OTHER"].map((item) => <option key={item} value={item}>{orderAttachmentCategoryLabel(item as never)}</option>)}</Select></Field>
                  <Field label="File"><Input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></Field>
                  <Field label="Deskripsi"><Input name="description" /></Field>
                </div>
                <div className="flex justify-end"><SubmitButton>Unggah Lampiran</SubmitButton></div>
              </form>
            ) : null}
            <div className="grid gap-3 md:grid-cols-3">
              {order.attachments.map((attachment) => (
                <div key={attachment.id} className="rounded-md border border-slate-200 bg-white p-3">
                  <Link href={attachment.fileAsset.path} target="_blank">
                    <Image src={attachment.fileAsset.path} alt={attachment.description || orderAttachmentCategoryLabel(attachment.category)} width={240} height={160} className="h-32 w-full rounded object-cover" />
                  </Link>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{orderAttachmentCategoryLabel(attachment.category)}</p>
                  <p className="text-xs text-slate-500">{attachment.description || attachment.uploadedBy.name}</p>
                  {canAttach ? <ConfirmAction action={deleteOrderAttachmentAction.bind(null, attachment.id, order.id)} label="Hapus" variant="danger" confirmMessage="Hapus lampiran ini?" /> : null}
                </div>
              ))}
            </div>
          </CardContent></Card>
        </div>

        <aside className="grid content-start gap-6">
          <Card><CardHeader title="Ringkasan Tagihan" /><CardContent><OrderSummary subtotal={order.subtotal} discountAmount={order.discountAmount} totalAmount={order.totalAmount} paidAmount={order.paidAmount} remainingAmount={order.remainingAmount} /></CardContent></Card>
          {canStatus && allowedNextStatuses.length ? (
            <Card><CardHeader title="Ubah Status" /><CardContent>
              <form action={updateOrderStatusAction.bind(null, order.id)} className="grid gap-3">
                <Field label="Status berikutnya"><Select name="nextStatus">{allowedNextStatuses.map((status) => <option key={status} value={status}>{orderStatusLabel(status)}</option>)}</Select></Field>
                <Field label="Catatan"><Textarea name="notes" /></Field>
                <SubmitButton>Perbarui Status</SubmitButton>
              </form>
            </CardContent></Card>
          ) : null}
          <Card><CardHeader title="Pembayaran" /><CardContent className="grid gap-4">
            {canManagePayments ? <PaymentForm action={recordPaymentAction.bind(null, order.id)} remainingAmount={order.remainingAmount} /> : null}
            <PaymentTable payments={order.payments} orderId={order.id} canVerify={canVerifyPayments} canManage={canManagePayments} />
          </CardContent></Card>
        </aside>
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateOrderStatusAction } from "@/app/actions/order-status-actions";
import { completeOrderWithOverrideAction } from "@/app/actions/order-override-actions";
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
import { ComplaintPriorityBadge } from "@/components/complaints/ComplaintPriorityBadge";
import { ComplaintStatusBadge } from "@/components/complaints/ComplaintStatusBadge";
import { OperationalTimeline } from "@/components/timeline/OperationalTimeline";
import { OrderStatusManager } from "@/domain/orders/OrderStatusManager";
import { formatCurrency, formatDateTime, formatWeightKg } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { orderAttachmentCategoryLabel, orderStatusLabel, serviceUnitLabel } from "@/lib/labels";
import { hasPermission, PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import { OperationalTimelineService } from "@/services/OperationalTimelineService";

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
      complaints: { include: { assignedTo: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) notFound();

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const canEdit = hasPermission(user, PERMISSIONS.UPDATE_ORDERS) && ["DRAFT", "RECEIVED"].includes(order.status);
  const canStatus = hasPermission(user, PERMISSIONS.UPDATE_ORDER_STATUS);
  const canAttach = hasPermission(user, PERMISSIONS.UPLOAD_ORDER_ATTACHMENTS) && !["COMPLETED", "CANCELLED"].includes(order.status);
  const canManagePayments = hasPermission(user, PERMISSIONS.MANAGE_PAYMENTS);
  const canVerifyPayments = hasPermission(user, PERMISSIONS.VERIFY_PAYMENTS);
  const canCreateComplaint = hasPermission(user, PERMISSIONS.CREATE_COMPLAINTS) && !["DRAFT", "CANCELLED"].includes(order.status);
  const canOverride = hasPermission(user, PERMISSIONS.OVERRIDE_ORDER_RULES) && order.remainingAmount > 0 && !["COMPLETED", "CANCELLED"].includes(order.status);
  const allowedNextStatuses = new OrderStatusManager().getAllowedNextStatuses(order.status, user.role);
  const regularNextStatuses = order.remainingAmount > 0 ? allowedNextStatuses.filter((status) => status !== "COMPLETED") : allowedNextStatuses;
  const operationalTimeline = hasPermission(user, PERMISSIONS.VIEW_OPERATIONAL_ACTIVITY) ? await new OperationalTimelineService().getOrderTimeline(order.id) : [];

  return (
    <div className="grid gap-6">
      <PageHeader
        title={order.invoiceNumber}
        description={order.customer.name}
        actions={
          <>
            <ButtonLink href="/orders" variant="secondary">
              {dict.common.back}
            </ButtonLink>
            {canEdit ? <ButtonLink href={`/orders/${order.id}/edit`}>{dict.common.edit}</ButtonLink> : null}
            {canCreateComplaint ? (
              <ButtonLink href={`/complaints/create?orderId=${order.id}`} variant="secondary">
                {dict.complaints.createComplaint}
              </ButtonLink>
            ) : null}
            <ButtonLink href={`/orders/${order.id}/invoice`} variant="secondary">
              Invoice
            </ButtonLink>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <Card>
            <CardHeader title={isEn ? "Order Details" : "Detail Pesanan"} />
            <CardContent>
              <DetailGrid
                items={[
                  { label: isEn ? "Process Status" : "Status Proses", value: <OrderStatusBadge status={order.status} locale={locale} /> },
                  { label: isEn ? "Payment Status" : "Status Pembayaran", value: <PaymentStatusBadge status={order.paymentStatus} locale={locale} /> },
                  { label: isEn ? "Customer" : "Pelanggan", value: `${order.customer.customerCode} - ${order.customer.name}` },
                  { label: isEn ? "Phone" : "Telepon", value: order.customer.phone },
                  { label: dict.orders.receivedAt, value: formatDateTime(order.receivedAt, locale) },
                  { label: dict.orders.estimatedCompletion, value: formatDateTime(order.estimatedCompletionAt, locale) },
                  { label: isEn ? "Completed At" : "Selesai", value: formatDateTime(order.completedAt, locale) },
                  { label: isEn ? "Cancelled At" : "Dibatalkan", value: formatDateTime(order.cancelledAt, locale) },
                  { label: isEn ? "Created By" : "Dibuat Oleh", value: order.createdBy.name },
                  { label: isEn ? "Updated By" : "Diubah Oleh", value: order.updatedBy?.name },
                  { label: isEn ? "Notes" : "Catatan", value: order.notes },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title={isEn ? "Service Items" : "Item Layanan"} />
            <CardContent>
              <Table>
                <thead>
                  <tr>
                    <Th>{dict.orders.service}</Th>
                    <Th>{isEn ? "Unit" : "Satuan"}</Th>
                    <Th>{dict.orders.quantityWeight}</Th>
                    <Th>{dict.services.price}</Th>
                    <Th>{dict.orders.subtotal}</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <Td>
                        {item.service.name}
                        <div className="text-xs text-slate-500">{item.description || item.notes || "-"}</div>
                      </Td>
                      <Td>{serviceUnitLabel(item.service.unit, locale)}</Td>
                      <Td>{item.service.unit === "KILOGRAM" ? formatWeightKg(item.weightKg) : item.quantity}</Td>
                      <Td>{formatCurrency(item.unitPrice, currency, locale)}</Td>
                      <Td>{formatCurrency(item.subtotal, currency, locale)}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title={isEn ? "Status History" : "Riwayat Status"} />
            <CardContent>
              <OrderTimeline histories={order.statusHistory} locale={locale} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title={isEn ? "Related Complaints" : "Komplain Terkait"} />
            <CardContent>
              {order.complaints.length ? (
                <Table>
                  <thead>
                    <tr>
                      <Th>{dict.complaints.code}</Th>
                      <Th>{isEn ? "Title" : "Judul"}</Th>
                      <Th>{dict.complaints.priority}</Th>
                      <Th>{dict.common.status}</Th>
                      <Th>{isEn ? "Staff" : "Petugas"}</Th>
                      <Th>{dict.common.actions}</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {order.complaints.map((complaint) => (
                      <tr key={complaint.id}>
                        <Td>
                          <Link className="font-medium text-blue-700" href={`/complaints/${complaint.id}`}>
                            {complaint.complaintCode}
                          </Link>
                        </Td>
                        <Td>{complaint.title}</Td>
                        <Td>
                          <ComplaintPriorityBadge priority={complaint.priority} locale={locale} />
                        </Td>
                        <Td>
                          <ComplaintStatusBadge status={complaint.status} locale={locale} />
                        </Td>
                        <Td>{complaint.assignedTo?.name ?? "-"}</Td>
                        <Td>
                          <ButtonLink href={`/complaints/${complaint.id}`} variant="secondary">
                            {isEn ? "Details" : "Detail"}
                          </ButtonLink>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-sm text-slate-500">{isEn ? "No complaints for this order yet." : "Belum ada komplain untuk pesanan ini."}</p>
              )}
            </CardContent>
          </Card>

          {hasPermission(user, PERMISSIONS.VIEW_OPERATIONAL_ACTIVITY) ? (
            <Card>
              <CardHeader title={isEn ? "Operational Timeline" : "Timeline Operasional"} />
              <CardContent>
                <OperationalTimeline entries={operationalTimeline} locale={locale} />
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader title={isEn ? "Attachments" : "Lampiran"} />
            <CardContent className="grid gap-4">
              {canAttach ? (
                <form action={uploadOrderAttachmentAction.bind(null, order.id)} className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4">
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label={dict.complaints.category}>
                      <Select name="category" defaultValue="RECEIVED_CONDITION">
                        {["RECEIVED_CONDITION", "DAMAGE", "BEFORE_PROCESS", "AFTER_PROCESS", "PAYMENT_PROOF", "OTHER"].map((item) => (
                          <option key={item} value={item}>
                            {orderAttachmentCategoryLabel(item as never, locale)}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="File"><Input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></Field>
                    <Field label={isEn ? "Description" : "Deskripsi"}><Input name="description" /></Field>
                  </div>
                  <div className="flex justify-end">
                    <SubmitButton>{isEn ? "Upload Attachment" : "Unggah Lampiran"}</SubmitButton>
                  </div>
                </form>
              ) : null}
              <div className="grid gap-3 md:grid-cols-3">
                {order.attachments.map((attachment) => (
                  <div key={attachment.id} className="rounded-md border border-slate-200 bg-white p-3">
                    <Link href={attachment.fileAsset.path} target="_blank">
                      <Image src={attachment.fileAsset.path} alt={attachment.description || orderAttachmentCategoryLabel(attachment.category, locale)} width={240} height={160} className="h-32 w-full rounded object-cover" />
                    </Link>
                    <p className="mt-2 text-sm font-semibold text-slate-900">{orderAttachmentCategoryLabel(attachment.category, locale)}</p>
                    <p className="text-xs text-slate-500">{attachment.description || attachment.uploadedBy.name}</p>
                    {canAttach ? <ConfirmAction action={deleteOrderAttachmentAction.bind(null, attachment.id, order.id)} label={dict.common.delete} variant="danger" confirmMessage={isEn ? "Delete this attachment?" : "Hapus lampiran ini?"} /> : null}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="grid content-start gap-6">
          <Card>
            <CardHeader title={isEn ? "Invoice Summary" : "Ringkasan Tagihan"} />
            <CardContent>
              <OrderSummary subtotal={order.subtotal} discountAmount={order.discountAmount} totalAmount={order.totalAmount} paidAmount={order.paidAmount} remainingAmount={order.remainingAmount} locale={locale} currency={currency} />
            </CardContent>
          </Card>
          {canStatus && regularNextStatuses.length ? (
            <Card>
              <CardHeader title={isEn ? "Change Status" : "Ubah Status"} />
              <CardContent>
                <form action={updateOrderStatusAction.bind(null, order.id)} className="grid gap-3">
                  <Field label={isEn ? "Next status" : "Status berikutnya"}>
                    <Select name="nextStatus">
                      {regularNextStatuses.map((status) => (
                        <option key={status} value={status}>
                          {orderStatusLabel(status, locale)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={isEn ? "Notes" : "Catatan"}><Textarea name="notes" /></Field>
                  <SubmitButton>{isEn ? "Update Status" : "Perbarui Status"}</SubmitButton>
                </form>
              </CardContent>
            </Card>
          ) : null}
          {canOverride && allowedNextStatuses.includes("COMPLETED") ? (
            <Card>
              <CardHeader title={isEn ? "Override Complete" : "Override Selesaikan"} description={isEn ? "For unpaid orders only with mandatory audit reason." : "Khusus pesanan belum lunas dan wajib memakai alasan audit."} />
              <CardContent>
                <form action={completeOrderWithOverrideAction.bind(null, order.id)} className="grid gap-3">
                  <Field label={isEn ? "Override reason" : "Alasan override"}><Textarea name="overrideReason" required /></Field>
                  <SubmitButton>{isEn ? "Complete with Override" : "Selesaikan dengan Override"}</SubmitButton>
                </form>
              </CardContent>
            </Card>
          ) : null}
          <Card>
            <CardHeader title={isEn ? "Payments" : "Pembayaran"} />
            <CardContent className="grid gap-4">
              {canManagePayments ? <PaymentForm action={recordPaymentAction.bind(null, order.id)} remainingAmount={order.remainingAmount} locale={locale} currency={currency} /> : null}
              <PaymentTable payments={order.payments} orderId={order.id} canVerify={canVerifyPayments} canManage={canManagePayments} locale={locale} currency={currency} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

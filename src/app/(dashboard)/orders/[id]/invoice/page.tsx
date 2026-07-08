import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditAction } from "@/generated/prisma/client";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/orders/PaymentStatusBadge";
import { Card, CardContent } from "@/components/ui/Card";
import { Table, Td, Th } from "@/components/ui/Table";
import { PrintButton } from "@/components/invoice/PrintButton";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDateTime, formatRupiah, formatWeightKg } from "@/lib/formatters";
import { paymentMethodLabel, paymentStatusLabel, serviceUnitLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { AuditLogService } from "@/services/AuditLogService";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission(PERMISSIONS.VIEW_INVOICES);
  const { id } = await params;
  const [profile, order] = await Promise.all([
    new BusinessProfileService().getProfile(),
    prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        customer: true,
        items: { include: { service: true } },
        payments: { include: { recordedBy: true, verifiedBy: true }, orderBy: { createdAt: "asc" } },
      },
    }),
  ]);
  if (!order) notFound();

  await new AuditLogService().log({
    userId: user.id,
    action: AuditAction.PRINT,
    entityType: "Order",
    entityId: order.id,
    description: `Membuka invoice ${order.invoiceNumber}.`,
    metadata: { invoiceNumber: order.invoiceNumber },
  });

  const showPaymentQr = order.paymentStatus !== "PAID" && profile.paymentQrPath;

  return (
    <div className="grid gap-6 print:bg-white">
      <div className="print:hidden">
        <PageHeader
          title="Invoice"
          description={order.invoiceNumber}
          actions={<><Link href={`/orders/${order.id}`} className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700">Kembali</Link><PrintButton /></>}
        />
      </div>
      <Card className="invoice-paper print:border-0 print:shadow-none">
        <CardContent className="grid gap-6">
          <header className="flex items-start justify-between gap-6 border-b border-slate-300 pb-5">
            <div className="flex gap-4">
              {profile.logoPath ? <Image src={profile.logoPath} alt="Logo bisnis" width={80} height={80} className="h-20 w-20 object-contain" /> : <div className="flex h-20 w-20 items-center justify-center rounded border text-lg font-bold">LMS</div>}
              <div>
                <h1 className="text-2xl font-bold text-slate-950">{profile.businessName}</h1>
                <p className="mt-1 text-sm text-slate-600">{profile.address}</p>
                <p className="text-sm text-slate-600">{profile.phone}{profile.email ? ` - ${profile.email}` : ""}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Invoice</p>
              <p className="text-xl font-bold text-slate-950">{order.invoiceNumber}</p>
              <div className="mt-2 flex justify-end gap-2"><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.paymentStatus} /></div>
            </div>
          </header>

          <section className="grid gap-4 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-950">Pelanggan</h2>
              <p className="mt-1 text-sm text-slate-700">{order.customer.customerCode} - {order.customer.name}</p>
              <p className="text-sm text-slate-700">{order.customer.phone}</p>
              <p className="text-sm text-slate-700">{order.customer.address ?? "-"}</p>
            </div>
            <div className="text-sm text-slate-700 md:text-right">
              <p>Diterima: {formatDateTime(order.receivedAt)}</p>
              <p>Estimasi selesai: {formatDateTime(order.estimatedCompletionAt)}</p>
              {order.completedAt ? <p>Selesai: {formatDateTime(order.completedAt)}</p> : null}
            </div>
          </section>

          <Table>
            <thead><tr><Th>Layanan</Th><Th>Satuan</Th><Th>Qty/Berat</Th><Th>Harga</Th><Th>Subtotal</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <Td>{item.service.name}</Td>
                  <Td>{serviceUnitLabel(item.service.unit)}</Td>
                  <Td>{item.service.unit === "KILOGRAM" ? formatWeightKg(item.weightKg) : item.quantity}</Td>
                  <Td>{formatRupiah(item.unitPrice)}</Td>
                  <Td>{formatRupiah(item.subtotal)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>

          <section className="ml-auto grid w-full max-w-sm gap-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><strong>{formatRupiah(order.subtotal)}</strong></div>
            <div className="flex justify-between"><span>Diskon</span><strong>{formatRupiah(order.discountAmount)}</strong></div>
            <div className="flex justify-between text-base"><span>Total</span><strong>{formatRupiah(order.totalAmount)}</strong></div>
            <div className="flex justify-between"><span>Sudah Dibayar</span><strong>{formatRupiah(order.paidAmount)}</strong></div>
            <div className="flex justify-between"><span>Sisa</span><strong>{formatRupiah(order.remainingAmount)}</strong></div>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-950">Riwayat Pembayaran</h2>
            {order.payments.length ? (
              <Table>
                <thead><tr><Th>Kode</Th><Th>Metode</Th><Th>Jumlah</Th><Th>Status</Th><Th>Waktu</Th></tr></thead>
                <tbody>{order.payments.map((payment) => <tr key={payment.id}><Td>{payment.paymentCode}</Td><Td>{paymentMethodLabel(payment.method)}</Td><Td>{formatRupiah(payment.amount)}</Td><Td>{paymentStatusLabel(payment.status)}</Td><Td>{formatDateTime(payment.createdAt)}</Td></tr>)}</tbody>
              </Table>
            ) : <p className="text-sm text-slate-500">Belum ada pembayaran.</p>}
          </section>

          <footer className="grid gap-4 border-t border-slate-300 pt-5 md:grid-cols-2">
            <div>
              <p className="text-sm text-slate-700">{order.notes ?? ""}</p>
              <p className="mt-4 text-sm font-medium text-slate-900">{profile.receiptFooter}</p>
            </div>
            <div className="flex justify-end gap-4">
              {showPaymentQr ? <Image src={profile.paymentQrPath ?? ""} alt="QR pembayaran" width={120} height={120} className="h-28 w-28 object-contain" /> : null}
              {profile.stampPath ? <Image src={profile.stampPath} alt="Stempel bisnis" width={120} height={120} className="h-28 w-28 object-contain" /> : null}
            </div>
          </footer>
        </CardContent>
      </Card>
    </div>
  );
}

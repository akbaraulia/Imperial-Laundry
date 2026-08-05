import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditAction } from "@/generated/prisma/client";
import { getBrandInitials } from "@/config/brand";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/orders/PaymentStatusBadge";
import { Card, CardContent } from "@/components/ui/Card";
import { Table, Td, Th } from "@/components/ui/Table";
import { PrintButton } from "@/components/invoice/PrintButton";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatCurrency, formatDateTime, formatWeightKg } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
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
  const currency = profile.currency || "IDR";
  const localeKey: Locale = profile.locale === "en" ? "en" : "id";
  const dict = getDictionary(localeKey);
  const isEn = localeKey === "en";
  const timezone = profile.timezone || "Asia/Jakarta";

  const fmtCurrency = (val: number) => formatCurrency(val, currency, localeKey);
  const fmtDate = (val: Date | string | null | undefined) => formatDateTime(val, localeKey, timezone);

  return (
    <div className="grid gap-6 print:bg-white">
      <div className="print:hidden">
        <PageHeader
          title="Invoice"
          description={order.invoiceNumber}
          actions={
            <>
              <Link href={`/orders/${order.id}`} className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700">
                {dict.common.back}
              </Link>
              <PrintButton label={isEn ? "Print" : "Cetak"} />
            </>
          }
        />
      </div>
      <Card className="invoice-paper print:border-0 print:shadow-none">
        <CardContent className="grid gap-6">
          <header className="flex items-start justify-between gap-6 border-b border-slate-300 pb-5">
            <div className="flex gap-4">
              {profile.logoPath ? (
                <Image src={profile.logoPath} alt="Logo bisnis" width={80} height={80} className="h-20 w-20 object-contain" />
              ) : (
                <div
                  className="flex h-20 w-20 items-center justify-center rounded border text-lg font-bold text-white shadow-sm"
                  style={{ backgroundColor: profile.primaryColor || "#1D4ED8" }}
                >
                  {profile.shortName || getBrandInitials(profile.businessName)}
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-slate-950">{profile.businessName}</h1>
                {profile.tagline ? <p className="text-xs font-semibold text-slate-500">{profile.tagline}</p> : null}
                <p className="mt-1 text-sm text-slate-600">{profile.address}</p>
                <p className="text-sm text-slate-600">{profile.phone}{profile.email ? ` - ${profile.email}` : ""}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Invoice</p>
              <p className="text-xl font-bold text-slate-950">{order.invoiceNumber}</p>
              <div className="mt-2 flex justify-end gap-2">
                <OrderStatusBadge status={order.status} locale={localeKey} />
                <PaymentStatusBadge status={order.paymentStatus} locale={localeKey} />
              </div>
            </div>
          </header>

          <section className="grid gap-4 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-950">{isEn ? "Customer" : "Pelanggan"}</h2>
              <p className="mt-1 text-sm text-slate-700">{order.customer.customerCode} - {order.customer.name}</p>
              <p className="text-sm text-slate-700">{order.customer.phone}</p>
              <p className="text-sm text-slate-700">{order.customer.address ?? "-"}</p>
            </div>
            <div className="text-sm text-slate-700 md:text-right">
              <p>{dict.orders.receivedAt}: {fmtDate(order.receivedAt)}</p>
              <p>{dict.orders.estimatedCompletion}: {fmtDate(order.estimatedCompletionAt)}</p>
              {order.completedAt ? <p>{isEn ? "Completed: " : "Selesai: "}{fmtDate(order.completedAt)}</p> : null}
            </div>
          </section>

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
                  <Td>{item.service.name}</Td>
                  <Td>{serviceUnitLabel(item.service.unit, localeKey)}</Td>
                  <Td>{item.service.unit === "KILOGRAM" ? formatWeightKg(item.weightKg, localeKey) : item.quantity}</Td>
                  <Td>{fmtCurrency(item.unitPrice)}</Td>
                  <Td>{fmtCurrency(item.subtotal)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>

          <section className="ml-auto grid w-full max-w-sm gap-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><strong>{fmtCurrency(order.subtotal)}</strong></div>
            <div className="flex justify-between"><span>{isEn ? "Discount" : "Diskon"}</span><strong>{fmtCurrency(order.discountAmount)}</strong></div>
            <div className="flex justify-between text-base"><span>Total</span><strong>{fmtCurrency(order.totalAmount)}</strong></div>
            <div className="flex justify-between"><span>{isEn ? "Paid Amount" : "Sudah Dibayar"}</span><strong>{fmtCurrency(order.paidAmount)}</strong></div>
            <div className="flex justify-between"><span>{isEn ? "Remaining" : "Sisa"}</span><strong>{fmtCurrency(order.remainingAmount)}</strong></div>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-950">{isEn ? "Payment History" : "Riwayat Pembayaran"}</h2>
            {order.payments.length ? (
              <Table>
                <thead>
                  <tr>
                    <Th>{isEn ? "Code" : "Kode"}</Th>
                    <Th>{isEn ? "Method" : "Metode"}</Th>
                    <Th>{isEn ? "Amount" : "Jumlah"}</Th>
                    <Th>Status</Th>
                    <Th>{dict.common.date}</Th>
                  </tr>
                </thead>
                <tbody>
                  {order.payments.map((payment) => (
                    <tr key={payment.id}>
                      <Td>{payment.paymentCode}</Td>
                      <Td>{paymentMethodLabel(payment.method, localeKey)}</Td>
                      <Td>{fmtCurrency(payment.amount)}</Td>
                      <Td>{paymentStatusLabel(payment.status, localeKey)}</Td>
                      <Td>{fmtDate(payment.createdAt)}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <p className="text-sm text-slate-500">{isEn ? "No payments recorded yet." : "Belum ada pembayaran."}</p>
            )}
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

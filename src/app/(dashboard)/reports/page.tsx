import { OrderStatus, PaymentMethod } from "@/generated/prisma/client";
import { brandConfig } from "@/config/brand";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatCurrency, formatDate, formatDurationHours } from "@/lib/formatters";
import { getDictionary, type Locale } from "@/lib/i18n";
import { orderStatusLabel, paymentMethodLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { BusinessProfileService } from "@/services/BusinessProfileService";
import { ReportService } from "@/services/ReportService";

function dateValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function exportHref(type: string, params: URLSearchParams) {
  return `/reports/export/${type}?${params.toString()}`;
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission(PERMISSIONS.VIEW_REPORTS);
  const params = await searchParams;

  const profile = await new BusinessProfileService().getProfile();
  const locale = (profile?.locale as Locale) || "id";
  const currency = (profile?.currency as "IDR" | "USD") || "IDR";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const report = await new ReportService().getReport(params);
  const [services, customers] = await Promise.all([
    prisma.laundryService.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const query = new URLSearchParams();
  for (const key of ["dateFrom", "dateTo", "serviceId", "orderStatus", "paymentMethod", "customerId"]) {
    if (params[key]) query.set(key, String(params[key]));
  }

  const metricCards = isEn
    ? [
        ["Total Orders", report.summary.totalOrders],
        ["Completed Orders", report.summary.completedOrders],
        ["Cancelled Orders", report.summary.cancelledOrders],
        ["Verified Revenue", formatCurrency(report.summary.verifiedRevenue, currency, locale)],
        ["Average Order Value", formatCurrency(report.summary.averageOrderValue, currency, locale)],
        ["Average Processing Time", formatDurationHours(report.summary.averageProcessingHours, locale)],
        ["Overdue Orders", report.summary.lateOrders],
        ["Overdue Rate", `${report.summary.lateRate}%`],
        ["Total Complaints", report.summary.totalComplaints],
        ["Complaint Rate", `${report.summary.complaintRate}%`],
        ["Total Compensation", formatCurrency(report.summary.totalCompensation, currency, locale)],
      ]
    : [
        ["Total Pesanan", report.summary.totalOrders],
        ["Pesanan Selesai", report.summary.completedOrders],
        ["Pesanan Dibatalkan", report.summary.cancelledOrders],
        ["Omzet Terverifikasi", formatCurrency(report.summary.verifiedRevenue, currency, locale)],
        ["Rata-Rata Nilai Pesanan", formatCurrency(report.summary.averageOrderValue, currency, locale)],
        ["Rata-Rata Waktu Penyelesaian", formatDurationHours(report.summary.averageProcessingHours, locale)],
        ["Pesanan Terlambat", report.summary.lateOrders],
        ["Tingkat Keterlambatan", `${report.summary.lateRate}%`],
        ["Total Komplain", report.summary.totalComplaints],
        ["Tingkat Komplain", `${report.summary.complaintRate}%`],
        ["Total Kompensasi", formatCurrency(report.summary.totalCompensation, currency, locale)],
      ];

  return (
    <div className="grid gap-6">
      <PageHeader
        title={dict.nav.reports}
        description={
          isEn
            ? "Operational analytics, verified revenue, service performance, customer insights, and complaints."
            : "Analitik operasional, omzet terverifikasi, performa layanan, pelanggan, dan komplain."
        }
        actions={
          <span className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 print:hidden">
            {isEn ? "Use Ctrl+P to Print" : "Gunakan Ctrl+P untuk Cetak"}
          </span>
        }
      />
      <Card className="print:hidden">
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
            <Field label={isEn ? "From" : "Dari"}>
              <Input name="dateFrom" type="date" defaultValue={params.dateFrom ?? dateValue(report.filters.dateFrom)} />
            </Field>
            <Field label={isEn ? "To" : "Sampai"}>
              <Input name="dateTo" type="date" defaultValue={params.dateTo ?? dateValue(report.filters.dateTo)} />
            </Field>
            <Field label={dict.orders.service}>
              <Select name="serviceId" defaultValue={params.serviceId ?? ""}>
                <option value="">{isEn ? "All" : "Semua"}</option>
                {services.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={isEn ? "Order Status" : "Status Pesanan"}>
              <Select name="orderStatus" defaultValue={params.orderStatus ?? ""}>
                <option value="">{isEn ? "All" : "Semua"}</option>
                {Object.values(OrderStatus).map((item) => (
                  <option key={item} value={item}>
                    {orderStatusLabel(item, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={isEn ? "Payment Method" : "Metode Bayar"}>
              <Select name="paymentMethod" defaultValue={params.paymentMethod ?? ""}>
                <option value="">{isEn ? "All" : "Semua"}</option>
                {Object.values(PaymentMethod).map((item) => (
                  <option key={item} value={item}>
                    {paymentMethodLabel(item, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={isEn ? "Customer" : "Pelanggan"}>
              <Select name="customerId" defaultValue={params.customerId ?? ""}>
                <option value="">{isEn ? "All" : "Semua"}</option>
                {customers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="md:col-span-3 lg:col-span-6">
              <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white" type="submit">
                {isEn ? "Apply Filters" : "Terapkan Filter"}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="grid gap-2">
        <p className="text-sm font-medium text-slate-600">
          {report.businessProfile?.businessName ?? brandConfig.demoBusinessName}
        </p>
        <h2 className="text-xl font-semibold text-slate-950">
          {isEn ? "Report" : "Laporan"} {formatDate(report.filters.dateFrom, locale)} - {formatDate(report.filters.dateTo, locale)}
        </h2>
      </section>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {metricCards.map(([label, value]) => (
          <Card key={label}>
            <CardContent>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 print:hidden">
        {["orders", "revenue", "customers", "services", "complaints"].map((type) => (
          <ButtonLink key={type} href={exportHref(type, query)} variant="secondary">
            Export {type}.csv
          </ButtonLink>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title={isEn ? "Revenue by Payment Method" : "Omzet per Metode Pembayaran"} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>{isEn ? "Method" : "Metode"}</Th>
                  <Th>{isEn ? "Count" : "Jumlah"}</Th>
                  <Th>{isEn ? "Revenue" : "Omzet"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.revenueByMethod.map((item) => (
                  <tr key={item.method}>
                    <Td>{paymentMethodLabel(item.method, locale)}</Td>
                    <Td>{item.count}</Td>
                    <Td>{formatCurrency(item.amount, currency, locale)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={isEn ? "Orders by Status" : "Pesanan per Status"} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Status</Th>
                  <Th>{isEn ? "Count" : "Jumlah"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.ordersByStatus.map((item) => (
                  <tr key={item.label}>
                    <Td>{orderStatusLabel(item.label as OrderStatus, locale)}</Td>
                    <Td>{item.count}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={isEn ? "Top Services" : "Layanan Terpakai"} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>{isEn ? "Service" : "Layanan"}</Th>
                  <Th>{isEn ? "Quantity" : "Kuantitas"}</Th>
                  <Th>{isEn ? "Revenue" : "Nilai"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.serviceRanking.map((item) => (
                  <tr key={item.name}>
                    <Td>{item.name}</Td>
                    <Td>{item.quantity}</Td>
                    <Td>{formatCurrency(item.revenue, currency, locale)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={isEn ? "Top Customers" : "Pelanggan Teratas"} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>{isEn ? "Customer" : "Pelanggan"}</Th>
                  <Th>{dict.nav.orders}</Th>
                  <Th>{isEn ? "Spending" : "Belanja"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.customerRanking.map((item) => (
                  <tr key={item.name}>
                    <Td>{item.name}</Td>
                    <Td>{item.orders}</Td>
                    <Td>{formatCurrency(item.spending, currency, locale)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={isEn ? "Complaints by Priority" : "Komplain per Prioritas"} />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>{dict.complaints.priority}</Th>
                  <Th>{isEn ? "Count" : "Jumlah"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.complaintsByPriority.map((item) => (
                  <tr key={item.label}>
                    <Td>{item.label}</Td>
                    <Td>{item.count}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title={isEn ? "Complaints by Status" : "Komplain per Status"}
            description={
              isEn
                ? `Average resolution time: ${formatDurationHours(report.averageComplaintResolutionHours, locale)}`
                : `Rata-rata resolusi ${formatDurationHours(report.averageComplaintResolutionHours)}`
            }
          />
          <CardContent>
            <Table>
              <thead>
                <tr>
                  <Th>Status</Th>
                  <Th>{isEn ? "Count" : "Jumlah"}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.complaintsByStatus.map((item) => (
                  <tr key={item.label}>
                    <Td>{item.label}</Td>
                    <Td>{item.count}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

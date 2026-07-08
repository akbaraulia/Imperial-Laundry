import { OrderStatus, PaymentMethod } from "@/generated/prisma/client";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Table, Td, Th } from "@/components/ui/Table";
import { PERMISSIONS, requirePermission } from "@/lib/auth/permissions";
import { formatDate, formatDurationHours, formatRupiah } from "@/lib/formatters";
import { orderStatusLabel, paymentMethodLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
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
  const report = await new ReportService().getReport(params);
  const [services, customers] = await Promise.all([
    prisma.laundryService.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const query = new URLSearchParams();
  for (const key of ["dateFrom", "dateTo", "serviceId", "orderStatus", "paymentMethod", "customerId"]) {
    if (params[key]) query.set(key, String(params[key]));
  }

  return (
    <div className="grid gap-6">
      <PageHeader title="Laporan" description="Analitik operasional, omzet terverifikasi, performa layanan, pelanggan, dan komplain." actions={<span className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 print:hidden">Gunakan Ctrl+P untuk Cetak</span>} />
      <Card className="print:hidden">
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
            <Field label="Dari"><Input name="dateFrom" type="date" defaultValue={params.dateFrom ?? dateValue(report.filters.dateFrom)} /></Field>
            <Field label="Sampai"><Input name="dateTo" type="date" defaultValue={params.dateTo ?? dateValue(report.filters.dateTo)} /></Field>
            <Field label="Layanan"><Select name="serviceId" defaultValue={params.serviceId ?? ""}><option value="">Semua</option>{services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></Field>
            <Field label="Status Pesanan"><Select name="orderStatus" defaultValue={params.orderStatus ?? ""}><option value="">Semua</option>{Object.values(OrderStatus).map((item) => <option key={item} value={item}>{orderStatusLabel(item)}</option>)}</Select></Field>
            <Field label="Metode Bayar"><Select name="paymentMethod" defaultValue={params.paymentMethod ?? ""}><option value="">Semua</option>{Object.values(PaymentMethod).map((item) => <option key={item} value={item}>{paymentMethodLabel(item)}</option>)}</Select></Field>
            <Field label="Pelanggan"><Select name="customerId" defaultValue={params.customerId ?? ""}><option value="">Semua</option>{customers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></Field>
            <div className="md:col-span-3 lg:col-span-6"><button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white" type="submit">Terapkan Filter</button></div>
          </form>
        </CardContent>
      </Card>

      <section className="grid gap-2">
        <p className="text-sm font-medium text-slate-600">{report.businessProfile?.businessName ?? "Laundry Management System"}</p>
        <h2 className="text-xl font-semibold text-slate-950">Laporan {formatDate(report.filters.dateFrom)} - {formatDate(report.filters.dateTo)}</h2>
      </section>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total Pesanan", report.summary.totalOrders],
          ["Pesanan Selesai", report.summary.completedOrders],
          ["Pesanan Dibatalkan", report.summary.cancelledOrders],
          ["Omzet Terverifikasi", formatRupiah(report.summary.verifiedRevenue)],
          ["Rata-Rata Nilai Pesanan", formatRupiah(report.summary.averageOrderValue)],
          ["Rata-Rata Waktu Penyelesaian", formatDurationHours(report.summary.averageProcessingHours)],
          ["Pesanan Terlambat", report.summary.lateOrders],
          ["Tingkat Keterlambatan", `${report.summary.lateRate}%`],
          ["Total Komplain", report.summary.totalComplaints],
          ["Tingkat Komplain", `${report.summary.complaintRate}%`],
          ["Total Kompensasi", formatRupiah(report.summary.totalCompensation)],
        ].map(([label, value]) => (
          <Card key={label}><CardContent><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p></CardContent></Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 print:hidden">
        {["orders", "revenue", "customers", "services", "complaints"].map((type) => <ButtonLink key={type} href={exportHref(type, query)} variant="secondary">Export {type}.csv</ButtonLink>)}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card><CardHeader title="Omzet per Metode Pembayaran" /><CardContent><Table><thead><tr><Th>Metode</Th><Th>Jumlah</Th><Th>Omzet</Th></tr></thead><tbody className="divide-y divide-slate-100">{report.revenueByMethod.map((item) => <tr key={item.method}><Td>{paymentMethodLabel(item.method)}</Td><Td>{item.count}</Td><Td>{formatRupiah(item.amount)}</Td></tr>)}</tbody></Table></CardContent></Card>
        <Card><CardHeader title="Pesanan per Status" /><CardContent><Table><thead><tr><Th>Status</Th><Th>Jumlah</Th></tr></thead><tbody className="divide-y divide-slate-100">{report.ordersByStatus.map((item) => <tr key={item.label}><Td>{item.label}</Td><Td>{item.count}</Td></tr>)}</tbody></Table></CardContent></Card>
        <Card><CardHeader title="Layanan Terpakai" /><CardContent><Table><thead><tr><Th>Layanan</Th><Th>Kuantitas</Th><Th>Nilai</Th></tr></thead><tbody className="divide-y divide-slate-100">{report.serviceRanking.map((item) => <tr key={item.name}><Td>{item.name}</Td><Td>{item.quantity}</Td><Td>{formatRupiah(item.revenue)}</Td></tr>)}</tbody></Table></CardContent></Card>
        <Card><CardHeader title="Pelanggan Teratas" /><CardContent><Table><thead><tr><Th>Pelanggan</Th><Th>Pesanan</Th><Th>Belanja</Th></tr></thead><tbody className="divide-y divide-slate-100">{report.customerRanking.map((item) => <tr key={item.name}><Td>{item.name}</Td><Td>{item.orders}</Td><Td>{formatRupiah(item.spending)}</Td></tr>)}</tbody></Table></CardContent></Card>
        <Card><CardHeader title="Komplain per Prioritas" /><CardContent><Table><thead><tr><Th>Prioritas</Th><Th>Jumlah</Th></tr></thead><tbody className="divide-y divide-slate-100">{report.complaintsByPriority.map((item) => <tr key={item.label}><Td>{item.label}</Td><Td>{item.count}</Td></tr>)}</tbody></Table></CardContent></Card>
        <Card><CardHeader title="Komplain per Status" description={`Rata-rata resolusi ${formatDurationHours(report.averageComplaintResolutionHours)}`} /><CardContent><Table><thead><tr><Th>Status</Th><Th>Jumlah</Th></tr></thead><tbody className="divide-y divide-slate-100">{report.complaintsByStatus.map((item) => <tr key={item.label}><Td>{item.label}</Td><Td>{item.count}</Td></tr>)}</tbody></Table></CardContent></Card>
      </div>
    </div>
  );
}

import "server-only";

import type { PaymentMethod } from "@/generated/prisma/client";
import { AuditAction } from "@/generated/prisma/client";
import { CsvExporter } from "@/domain/reports/CsvExporter";
import { ReportCalculator } from "@/domain/reports/ReportCalculator";
import { formatDate, formatRupiah } from "@/lib/formatters";
import { prisma } from "@/lib/prisma";
import { type ReportFilters, reportFilterSchema } from "@/lib/validation/report";
import { AuditLogService } from "@/services/AuditLogService";

export class ReportService {
  private calculator = new ReportCalculator();
  private csvExporter = new CsvExporter();
  private auditLogService = new AuditLogService();

  async getReport(input: unknown) {
    const filters = reportFilterSchema.parse(input);
    const data = await this.loadData(filters);
    const nonCancelledOrders = data.orders.filter((order) => order.status !== "CANCELLED");
    const completedOrders = data.orders.filter((order) => order.status === "COMPLETED");
    const cancelledOrders = data.orders.filter((order) => order.status === "CANCELLED");
    const verifiedPayments = data.payments.filter((payment) => payment.status === "VERIFIED");

    return {
      filters,
      businessProfile: data.businessProfile,
      summary: {
        totalOrders: data.orders.length,
        completedOrders: completedOrders.length,
        cancelledOrders: cancelledOrders.length,
        verifiedRevenue: this.calculator.verifiedRevenue(data.payments),
        averageOrderValue: this.calculator.averageOrderValue(data.orders),
        averageProcessingHours: this.calculator.averageProcessingHours(data.orders),
        lateOrders: this.countLateOrders(data.orders),
        lateRate: this.calculator.lateRate(data.orders),
        totalComplaints: data.complaints.length,
        complaintRate: this.calculator.complaintRate(data.orders),
        totalCompensation: this.calculator.compensationTotal(data.complaints),
      },
      revenueByMethod: this.groupPaymentsByMethod(verifiedPayments),
      ordersByStatus: this.countBy(data.orders, "status"),
      ordersByDay: this.countOrdersByDay(data.orders),
      serviceRanking: this.serviceRanking(data.orders),
      customerRanking: this.customerRanking(nonCancelledOrders, verifiedPayments),
      complaintsByCategory: this.countBy(data.complaints, "category"),
      complaintsByPriority: this.countBy(data.complaints, "priority"),
      complaintsByStatus: this.countBy(data.complaints, "status"),
      averageComplaintResolutionHours: this.averageComplaintResolutionHours(data.complaints),
      orders: data.orders,
      payments: data.payments,
      complaints: data.complaints,
    };
  }

  async exportCsv(type: string, input: unknown, actorId: number) {
    const report = await this.getReport(input);
    const rows = this.getCsvRows(type, report);
    const csv = this.csvExporter.toCsv(rows.headers, rows.rows);

    await this.auditLogService.log({
      userId: actorId,
      action: AuditAction.EXPORT,
      entityType: "Report",
      entityId: type,
      description: `Mengekspor laporan ${type}.`,
      metadata: { type, dateFrom: report.filters.dateFrom.toISOString(), dateTo: report.filters.dateTo.toISOString() },
    });

    return {
      csv,
      fileName: this.csvExporter.fileName(type, report.filters.dateFrom, report.filters.dateTo),
    };
  }

  private async loadData(filters: ReportFilters) {
    const orderWhere = {
      receivedAt: { gte: filters.dateFrom, lte: filters.dateTo },
      ...(filters.orderStatus ? { status: filters.orderStatus } : {}),
      ...(filters.customerId ? { customerId: filters.customerId } : {}),
      ...(filters.serviceId ? { items: { some: { serviceId: filters.serviceId } } } : {}),
    };
    const paymentWhere = {
      createdAt: { gte: filters.dateFrom, lte: filters.dateTo },
      ...(filters.paymentMethod ? { method: filters.paymentMethod } : {}),
      ...(filters.customerId ? { order: { customerId: filters.customerId } } : {}),
    };
    const complaintWhere = {
      createdAt: { gte: filters.dateFrom, lte: filters.dateTo },
      ...(filters.customerId ? { customerId: filters.customerId } : {}),
      ...(filters.serviceId ? { order: { items: { some: { serviceId: filters.serviceId } } } } : {}),
    };

    const [orders, payments, complaints, businessProfile] = await Promise.all([
      prisma.order.findMany({
        where: orderWhere,
        include: { customer: true, items: { include: { service: true } }, complaints: true },
        orderBy: { receivedAt: "desc" },
      }),
      prisma.payment.findMany({ where: paymentWhere, include: { order: { include: { customer: true } } }, orderBy: { createdAt: "desc" } }),
      prisma.complaint.findMany({ where: complaintWhere, include: { order: true, customer: true }, orderBy: { createdAt: "desc" } }),
      prisma.businessProfile.findFirst(),
    ]);
    return { orders, payments, complaints, businessProfile };
  }

  private countBy<T extends Record<string, unknown>>(items: T[], key: keyof T) {
    const counts = new Map<string, number>();
    for (const item of items) {
      const value = String(item[key] ?? "-");
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts.entries()].map(([label, count]) => ({ label, count }));
  }

  private groupPaymentsByMethod(payments: { method: PaymentMethod; amount: number }[]) {
    const totals = new Map<PaymentMethod, { count: number; amount: number }>();
    for (const payment of payments) {
      const current = totals.get(payment.method) ?? { count: 0, amount: 0 };
      totals.set(payment.method, { count: current.count + 1, amount: current.amount + payment.amount });
    }
    return [...totals.entries()].map(([method, value]) => ({ method, ...value }));
  }

  private countOrdersByDay(orders: { receivedAt: Date }[]) {
    const counts = new Map<string, number>();
    for (const order of orders) {
      const label = order.receivedAt.toISOString().slice(0, 10);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count }));
  }

  private serviceRanking(orders: Awaited<ReturnType<ReportService["loadData"]>>["orders"]) {
    const totals = new Map<string, { quantity: number; revenue: number }>();
    for (const order of orders) {
      for (const item of order.items) {
        const current = totals.get(item.service.name) ?? { quantity: 0, revenue: 0 };
        totals.set(item.service.name, {
          quantity: current.quantity + (item.weightKg ?? item.quantity ?? 0),
          revenue: current.revenue + item.subtotal,
        });
      }
    }
    return [...totals.entries()].map(([name, value]) => ({ name, ...value })).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }

  private customerRanking(orders: Awaited<ReturnType<ReportService["loadData"]>>["orders"], payments: Awaited<ReturnType<ReportService["loadData"]>>["payments"]) {
    const orderCounts = new Map<number, { name: string; orders: number; spending: number }>();
    for (const order of orders) {
      const current = orderCounts.get(order.customerId) ?? { name: order.customer.name, orders: 0, spending: 0 };
      orderCounts.set(order.customerId, { ...current, orders: current.orders + 1 });
    }
    for (const payment of payments) {
      if (payment.status !== "VERIFIED") continue;
      const customer = payment.order.customer;
      const current = orderCounts.get(payment.order.customerId) ?? { name: customer.name, orders: 0, spending: 0 };
      orderCounts.set(payment.order.customerId, { ...current, spending: current.spending + payment.amount });
    }
    return [...orderCounts.values()].sort((a, b) => b.spending - a.spending).slice(0, 10);
  }

  private countLateOrders(orders: { status: string; estimatedCompletionAt: Date; completedAt: Date | null }[]) {
    const now = new Date();
    return orders.filter((order) => {
      if (order.status === "CANCELLED") return false;
      if (order.completedAt) return order.completedAt > order.estimatedCompletionAt;
      return order.status !== "COMPLETED" && now > order.estimatedCompletionAt;
    }).length;
  }

  private averageComplaintResolutionHours(complaints: { createdAt: Date; resolvedAt: Date | null }[]) {
    const resolved = complaints.filter((complaint) => complaint.resolvedAt);
    if (resolved.length === 0) return 0;
    const total = resolved.reduce((sum, complaint) => sum + ((complaint.resolvedAt ?? complaint.createdAt).getTime() - complaint.createdAt.getTime()) / 3_600_000, 0);
    return Math.round(total * 10 / resolved.length) / 10;
  }

  private getCsvRows(type: string, report: Awaited<ReturnType<ReportService["getReport"]>>) {
    if (type === "revenue") {
      return {
        headers: ["Metode", "Jumlah Pembayaran", "Omzet"],
        rows: report.revenueByMethod.map((item) => [item.method, item.count, item.amount]),
      };
    }
    if (type === "customers") {
      return {
        headers: ["Pelanggan", "Jumlah Pesanan", "Belanja Terverifikasi"],
        rows: report.customerRanking.map((item) => [item.name, item.orders, item.spending]),
      };
    }
    if (type === "services") {
      return {
        headers: ["Layanan", "Total Kuantitas", "Kontribusi Nilai"],
        rows: report.serviceRanking.map((item) => [item.name, item.quantity, item.revenue]),
      };
    }
    if (type === "complaints") {
      return {
        headers: ["Kode", "Pesanan", "Pelanggan", "Kategori", "Prioritas", "Status", "Kompensasi", "Dibuat"],
        rows: report.complaints.map((complaint) => [
          complaint.complaintCode,
          complaint.order.invoiceNumber,
          complaint.customer.name,
          complaint.category,
          complaint.priority,
          complaint.status,
          complaint.compensationAmount,
          formatDate(complaint.createdAt),
        ]),
      };
    }
    return {
      headers: ["Invoice", "Pelanggan", "Status", "Total", "Diterima"],
      rows: report.orders.map((order) => [order.invoiceNumber, order.customer.name, order.status, formatRupiah(order.totalAmount), formatDate(order.receivedAt)]),
    };
  }
}

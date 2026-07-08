export type ReportOrder = {
  id: number;
  status: string;
  totalAmount: number;
  receivedAt: Date;
  estimatedCompletionAt: Date;
  completedAt: Date | null;
  complaints?: unknown[];
};

export type ReportPayment = {
  amount: number;
  status: string;
  verifiedAt: Date | null;
};

export type ReportComplaint = {
  compensationAmount: number;
  resolvedAt: Date | null;
  createdAt: Date;
};

export class ReportCalculator {
  verifiedRevenue(payments: ReportPayment[]) {
    return payments.filter((payment) => payment.status === "VERIFIED" && payment.verifiedAt).reduce((sum, payment) => sum + payment.amount, 0);
  }

  averageOrderValue(orders: ReportOrder[]) {
    const eligible = orders.filter((order) => order.status !== "CANCELLED");
    if (eligible.length === 0) return 0;
    return Math.round(eligible.reduce((sum, order) => sum + order.totalAmount, 0) / eligible.length);
  }

  averageProcessingHours(orders: ReportOrder[]) {
    const completed = orders.filter((order) => order.status === "COMPLETED" && order.completedAt);
    if (completed.length === 0) return 0;
    const totalHours = completed.reduce((sum, order) => {
      const completedAt = order.completedAt ?? order.receivedAt;
      return sum + (completedAt.getTime() - order.receivedAt.getTime()) / 3_600_000;
    }, 0);
    return Math.round(totalHours * 10 / completed.length) / 10;
  }

  complaintRate(orders: ReportOrder[]) {
    const eligible = orders.filter((order) => order.status !== "CANCELLED");
    if (eligible.length === 0) return 0;
    const complained = eligible.filter((order) => (order.complaints?.length ?? 0) > 0).length;
    return Math.round((complained / eligible.length) * 1000) / 10;
  }

  lateRate(orders: ReportOrder[], now = new Date()) {
    const eligible = orders.filter((order) => order.status !== "CANCELLED");
    if (eligible.length === 0) return 0;
    const late = eligible.filter((order) => {
      if (order.completedAt) return order.completedAt > order.estimatedCompletionAt;
      return order.status !== "COMPLETED" && now > order.estimatedCompletionAt;
    }).length;
    return Math.round((late / eligible.length) * 1000) / 10;
  }

  compensationTotal(complaints: ReportComplaint[]) {
    return complaints.reduce((sum, complaint) => sum + complaint.compensationAmount, 0);
  }
}

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ComplaintPolicy } from "../src/domain/complaints/ComplaintPolicy";
import { ComplaintStatusManager } from "../src/domain/complaints/ComplaintStatusManager";
import { OrderPolicy } from "../src/domain/orders/OrderPolicy";
import { PaymentPolicy } from "../src/domain/payments/PaymentPolicy";
import { CsvExporter } from "../src/domain/reports/CsvExporter";
import { ReportCalculator } from "../src/domain/reports/ReportCalculator";
import { getNotificationReferencePath } from "../src/domain/notifications/NotificationReference";
import { sortTimelineEntries } from "../src/domain/timeline/TimelineSorter";

describe("phase 3 complaint workflow", () => {
  const manager = new ComplaintStatusManager();

  it("allows expected complaint transitions", () => {
    const context = { priority: "MEDIUM" as const, compensationAmount: 0, compensationApproved: true, actorRole: "ADMIN" as const, notes: "cukup jelas", resolution: "Selesai ditangani." };
    assert.doesNotThrow(() => manager.validateTransition("OPEN", "ASSIGNED", context));
    assert.doesNotThrow(() => manager.validateTransition("ASSIGNED", "INVESTIGATING", context));
    assert.doesNotThrow(() => manager.validateTransition("INVESTIGATING", "WAITING_CUSTOMER", context));
    assert.doesNotThrow(() => manager.validateTransition("WAITING_CUSTOMER", "INVESTIGATING", context));
    assert.doesNotThrow(() => manager.validateTransition("INVESTIGATING", "RESOLVED", context));
  });

  it("rejects invalid terminal, missing notes, and unapproved compensation transitions", () => {
    assert.throws(() => manager.validateTransition("RESOLVED", "OPEN", { priority: "LOW", compensationAmount: 0, compensationApproved: true, actorRole: "ADMIN" }));
    assert.throws(() => manager.validateTransition("INVESTIGATING", "RESOLVED", { priority: "MEDIUM", compensationAmount: 0, compensationApproved: true, actorRole: "ADMIN" }));
    assert.throws(() => manager.validateTransition("INVESTIGATING", "REJECTED", { priority: "MEDIUM", compensationAmount: 0, compensationApproved: true, actorRole: "ADMIN" }));
    assert.throws(() => manager.validateTransition("OPEN", "CANCELLED", { priority: "MEDIUM", compensationAmount: 0, compensationApproved: true, actorRole: "ADMIN" }));
    assert.throws(() => manager.validateTransition("INVESTIGATING", "RESOLVED", { priority: "HIGH", compensationAmount: 50000, compensationApproved: false, actorRole: "ADMIN", resolution: "Ada kompensasi." }));
  });
});

describe("phase 3 policy rules", () => {
  it("enforces compensation threshold and critical complaint handling", () => {
    const policy = new ComplaintPolicy();
    assert.equal(policy.canApproveCompensation("ADMIN", 100000), true);
    assert.equal(policy.canApproveCompensation("ADMIN", 100001), false);
    assert.equal(policy.canApproveCompensation("OWNER", 250000), true);
    assert.throws(() => policy.assertCompensationAmount(-1));
    assert.throws(() => policy.assertCanHandlePriority("OPERATOR", "CRITICAL"));
    assert.throws(() => policy.assertMutable("RESOLVED"));
  });

  it("enforces order completion and payment protection", () => {
    const orderPolicy = new OrderPolicy();
    assert.doesNotThrow(() => orderPolicy.assertCanComplete({ status: "READY", remainingAmount: 0, actorRole: "CASHIER", hasOverridePermission: false }));
    assert.throws(() => orderPolicy.assertCanComplete({ status: "READY", remainingAmount: 1000, actorRole: "CASHIER", hasOverridePermission: false }));
    assert.throws(() => orderPolicy.assertCanComplete({ status: "READY", remainingAmount: 1000, actorRole: "ADMIN", hasOverridePermission: true }));
    assert.doesNotThrow(() => orderPolicy.assertCanComplete({ status: "READY", remainingAmount: 1000, actorRole: "ADMIN", hasOverridePermission: true, overrideReason: "Pelanggan institusi membayar via termin." }));
    assert.throws(() => orderPolicy.assertCanEdit("COMPLETED"));
    assert.throws(() => orderPolicy.assertCanAcceptPayment("CANCELLED"));

    const paymentPolicy = new PaymentPolicy();
    assert.throws(() => paymentPolicy.assertMutable("VERIFIED"));
    assert.doesNotThrow(() => paymentPolicy.assertCanReject("PENDING"));
    assert.throws(() => paymentPolicy.assertCanRecord("CANCELLED", 10000, 10000));
    assert.throws(() => paymentPolicy.assertCanRecord("READY", 15000, 10000));
  });
});

describe("phase 3 reports, CSV, notifications, and timeline", () => {
  it("calculates report metrics from verified and eligible data only", () => {
    const calculator = new ReportCalculator();
    const receivedAt = new Date("2026-07-01T08:00:00");
    const completedAt = new Date("2026-07-02T08:00:00");
    const orders = [
      { id: 1, status: "COMPLETED", totalAmount: 100000, receivedAt, estimatedCompletionAt: new Date("2026-07-01T20:00:00"), completedAt, complaints: [{}] },
      { id: 2, status: "READY", totalAmount: 50000, receivedAt, estimatedCompletionAt: new Date("2026-07-01T12:00:00"), completedAt: null, complaints: [] },
      { id: 3, status: "CANCELLED", totalAmount: 25000, receivedAt, estimatedCompletionAt: new Date("2026-07-03T12:00:00"), completedAt: null, complaints: [] },
    ];
    assert.equal(calculator.verifiedRevenue([{ amount: 100000, status: "VERIFIED", verifiedAt: completedAt }, { amount: 50000, status: "PENDING", verifiedAt: null }]), 100000);
    assert.equal(calculator.averageOrderValue(orders), 75000);
    assert.equal(calculator.averageProcessingHours(orders), 24);
    assert.equal(calculator.complaintRate(orders), 50);
    assert.equal(calculator.lateRate(orders, new Date("2026-07-02T09:00:00")), 100);
    assert.equal(calculator.compensationTotal([{ compensationAmount: 50000, createdAt: receivedAt, resolvedAt: completedAt }]), 50000);
  });

  it("escapes CSV safely for Indonesian Excel", () => {
    const csv = new CsvExporter().toCsv(["Nama", "Catatan"], [["=SUM(A1:A2)", 'teks "kutip"', "baris\nbaru"]]);
    assert.match(csv, /^\uFEFF/);
    assert.match(csv, /"'=SUM\(A1:A2\)"/);
    assert.match(csv, /"teks ""kutip"""/);
    assert.match(csv, /"baris\nbaru"/);
  });

  it("builds safe notification links and sorts timeline entries", () => {
    assert.equal(getNotificationReferencePath("ORDER", 10), "/orders/10");
    assert.equal(getNotificationReferencePath("COMPLAINT", 5), "/complaints/5");
    assert.equal(getNotificationReferencePath(null, null), "/notifications");

    const timeline = sortTimelineEntries([
      { id: "a", type: "A", title: "A", occurredAt: new Date("2026-07-01T08:00:00") },
      { id: "b", type: "B", title: "B", occurredAt: new Date("2026-07-01T09:00:00"), metadata: { safe: true } },
    ]);
    assert.deepEqual(timeline.map((item) => item.id), ["b", "a"]);
    assert.equal("password" in (timeline[0].metadata ?? {}), false);
  });
});

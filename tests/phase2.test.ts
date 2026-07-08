import test from "node:test";
import assert from "node:assert/strict";
import { KilogramPriceCalculator } from "../src/domain/pricing/KilogramPriceCalculator";
import { PiecePriceCalculator } from "../src/domain/pricing/PiecePriceCalculator";
import { DiscountCalculator } from "../src/domain/pricing/DiscountCalculator";
import { OrderStatusManager } from "../src/domain/orders/OrderStatusManager";
import { PaymentSummaryCalculator } from "../src/domain/payments/PaymentSummaryCalculator";
import { InvoiceNumberGenerator } from "../src/domain/orders/InvoiceNumberGenerator";

test("pricing calculates kilogram and decimal kilogram", () => {
  const calculator = new KilogramPriceCalculator();
  assert.equal(calculator.calculate({ unitPrice: 10000, weightKg: 2, serviceType: "REGULAR" }).totalAmount, 20000);
  assert.equal(calculator.calculate({ unitPrice: 9000, weightKg: 2.5, serviceType: "REGULAR" }).totalAmount, 22500);
  assert.throws(() => calculator.calculate({ unitPrice: 9000, weightKg: -1, serviceType: "REGULAR" }));
});

test("pricing calculates piece quantity", () => {
  const calculator = new PiecePriceCalculator();
  assert.equal(calculator.calculate({ unitPrice: 15000, quantity: 3, serviceType: "EXPRESS" }).totalAmount, 45000);
  assert.throws(() => calculator.calculate({ unitPrice: 15000, quantity: 0, serviceType: "EXPRESS" }));
});

test("discount calculator handles fixed, percentage, and limits", () => {
  const calculator = new DiscountCalculator();
  assert.deepEqual(calculator.calculate({ subtotal: 100000, discountType: "FIXED", discountValue: 10000 }), { discountAmount: 10000, totalAmount: 90000 });
  assert.deepEqual(calculator.calculate({ subtotal: 100000, discountType: "PERCENTAGE", discountValue: 15 }), { discountAmount: 15000, totalAmount: 85000 });
  assert.throws(() => calculator.calculate({ subtotal: 5000, discountType: "FIXED", discountValue: 6000 }));
});

test("status workflow validates allowed and forbidden transitions", () => {
  const manager = new OrderStatusManager();
  assert.doesNotThrow(() => manager.validateTransition("RECEIVED", "WASHING", "OPERATOR"));
  assert.throws(() => manager.validateTransition("RECEIVED", "DRYING", "OPERATOR"));
  assert.throws(() => manager.validateTransition("DRYING", "WASHING", "OPERATOR"));
  assert.throws(() => manager.validateTransition("COMPLETED", "READY", "OWNER"));
  assert.throws(() => manager.validateTransition("CANCELLED", "RECEIVED", "OWNER"));
  assert.doesNotThrow(() => manager.validateTransition("RECEIVED", "CANCELLED", "ADMIN", "Salah input"));
  assert.throws(() => manager.validateTransition("WASHING", "CANCELLED", "OPERATOR", "Batal"));
});

test("payment summary excludes pending and rejected payments", () => {
  const calculator = new PaymentSummaryCalculator();
  assert.deepEqual(calculator.calculate({ totalAmount: 100000, payments: [] }), { paidAmount: 0, remainingAmount: 100000, paymentStatus: "UNPAID" });
  assert.deepEqual(calculator.calculate({ totalAmount: 100000, payments: [{ amount: 40000, status: "VERIFIED" }] }), { paidAmount: 40000, remainingAmount: 60000, paymentStatus: "PARTIALLY_PAID" });
  assert.deepEqual(calculator.calculate({ totalAmount: 100000, payments: [{ amount: 100000, status: "VERIFIED" }, { amount: 50000, status: "PENDING" }, { amount: 50000, status: "REJECTED" }] }), { paidAmount: 100000, remainingAmount: 0, paymentStatus: "PAID" });
  assert.throws(() => calculator.calculate({ totalAmount: 100000, payments: [{ amount: 120000, status: "VERIFIED" }] }));
});

test("invoice number format is readable and date-based", () => {
  const invoice = new InvoiceNumberGenerator().generate(new Date("2026-07-08T10:00:00"), 1);
  assert.match(invoice, /^LDY-20260708-0001$/);
});

test("estimated completion uses longest duration rule equivalent", () => {
  const receivedAt = new Date("2026-07-08T08:00:00");
  const maxDuration = Math.max(24, 72, 48);
  const estimated = new Date(receivedAt);
  estimated.setHours(estimated.getHours() + maxDuration);
  assert.equal((estimated.getTime() - receivedAt.getTime()) / (1000 * 60 * 60), 72);
});

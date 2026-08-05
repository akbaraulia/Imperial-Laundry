import test from "node:test";
import assert from "node:assert/strict";
import { dictionaries, getDictionary } from "../src/lib/i18n";
import { formatCurrency, formatDate, formatDateTime, formatDurationHours } from "../src/lib/formatters";

test("dictionaries support Indonesian and English", () => {
  const idDict = getDictionary("id");
  const enDict = getDictionary("en");

  assert.equal(idDict.nav.dashboard, "Dashboard");
  assert.equal(enDict.nav.dashboard, "Dashboard");

  assert.equal(idDict.common.save, "Simpan");
  assert.equal(enDict.common.save, "Save");

  assert.equal(idDict.orders.createOrder, "Buat Pesanan Baru");
  assert.equal(enDict.orders.createOrder, "Create New Order");
});

test("dictionary keys are fully complete across locales", () => {
  const idKeys = Object.keys(dictionaries.id).sort();
  const enKeys = Object.keys(dictionaries.en).sort();
  assert.deepEqual(idKeys, enKeys);
});

test("regional currency formatting handles IDR and USD", () => {
  const idr = formatCurrency(50000, "IDR", "id-ID");
  assert.ok(idr.includes("50.000") || idr.includes("50000"));

  const usd = formatCurrency(50, "USD", "en-US");
  assert.ok(usd.includes("50") && (usd.includes("$") || usd.includes("USD")));
});

test("date formatters honor locale and timezone without crashing", () => {
  const sampleDate = new Date("2026-07-08T10:00:00Z");
  const formattedId = formatDate(sampleDate, "id-ID", "Asia/Jakarta");
  const formattedEn = formatDate(sampleDate, "en-US", "UTC");

  assert.ok(formattedId.length > 5);
  assert.ok(formattedEn.length > 5);
});

test("duration hours formatter returns localized string", () => {
  assert.equal(formatDurationHours(48, "id"), "48 jam");
  assert.equal(formatDurationHours(48, "en"), "48 hours");
});

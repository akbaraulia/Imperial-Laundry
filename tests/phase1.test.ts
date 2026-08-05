import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../src/lib/auth/password";
import { hashSessionToken } from "../src/lib/auth/session-token";
import { hasPermission, PERMISSIONS } from "../src/lib/auth/permission-definitions";
import { generateSequentialCode } from "../src/lib/code-generation";
import { canAlterTargetUser } from "../src/services/user-rules";
import { isAllowedImageExtension, sanitizeFileName } from "../src/infrastructure/storage/file-utils";

test("permission checks follow role access", () => {
  assert.equal(hasPermission({ role: "OWNER" }, PERMISSIONS.MANAGE_USERS), true);
  assert.equal(hasPermission({ role: "ADMIN" }, PERMISSIONS.MANAGE_BUSINESS_PROFILE), true);
  assert.equal(hasPermission({ role: "CASHIER" }, PERMISSIONS.VIEW_AUDIT_LOG), false);
  assert.equal(hasPermission({ role: "OPERATOR" }, PERMISSIONS.MANAGE_CUSTOMERS), false);
});

test("password hashing and verification works", async () => {
  const hash = await hashPassword("LaundryFlow123!");
  assert.notEqual(hash, "LaundryFlow123!");
  assert.equal(await verifyPassword("LaundryFlow123!", hash), true);
  assert.equal(await verifyPassword("Salah123!", hash), false);
});

test("customer and service code helpers generate padded sequential codes", () => {
  assert.equal(generateSequentialCode("CUS", undefined), "CUS-000001");
  assert.equal(generateSequentialCode("CUS", "CUS-000009"), "CUS-000010");
  assert.equal(generateSequentialCode("SRV", "SRV-000099"), "SRV-000100");
});

test("file name sanitization and extension validation are safe", () => {
  assert.equal(sanitizeFileName("../../logo imperial.png"), "logo-imperial.png");
  assert.equal(isAllowedImageExtension("photo.webp"), true);
  assert.equal(isAllowedImageExtension("payload.svg"), false);
  assert.equal(isAllowedImageExtension("script.php"), false);
});

test("owner protection blocks non-owner from altering owner", () => {
  assert.equal(canAlterTargetUser("ADMIN", 2, { id: 1, role: "OWNER" }), false);
  assert.equal(canAlterTargetUser("OWNER", 1, { id: 2, role: "ADMIN" }), true);
  assert.equal(canAlterTargetUser("ADMIN", 2, { id: 3, role: "OPERATOR" }), true);
});

test("session token hashing is deterministic and non-raw", () => {
  const token = "raw-session-token";
  const hash = hashSessionToken(token);
  assert.equal(hashSessionToken(token), hash);
  assert.notEqual(hash, token);
  assert.equal(hash.length, 64);
});

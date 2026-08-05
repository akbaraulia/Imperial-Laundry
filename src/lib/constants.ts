import { brandConfig } from "@/config/brand";

export const APP_NAME = brandConfig.productName;

export const DEFAULT_PAGE_SIZE = 10;

export const UPLOAD_DIRECTORIES = {
  businessLogo: "business/logo",
  paymentQr: "business/payment-qr",
  businessStamp: "business/stamp",
  userAvatar: "users/avatar",
  orderReceivedCondition: "orders/received-condition",
  orderDamage: "orders/damage",
  orderBeforeProcess: "orders/before-process",
  orderAfterProcess: "orders/after-process",
  orderPaymentProof: "orders/payment-proof",
  orderOther: "orders/other",
  complaintCustomerEvidence: "complaints/customer-evidence",
  complaintDamageEvidence: "complaints/damage-evidence",
  complaintStaffEvidence: "complaints/staff-evidence",
  complaintResolutionEvidence: "complaints/resolution-evidence",
  complaintCompensationDocument: "complaints/compensation-document",
  complaintOther: "complaints/other",
} as const;

export function getSessionCookieName() {
  return process.env.SESSION_COOKIE_NAME || "laundry_session";
}

export function getSessionDurationHours() {
  const value = Number(process.env.SESSION_DURATION_HOURS || "24");
  return Number.isFinite(value) && value > 0 ? value : 24;
}

export function getUploadMaxSizeMb() {
  const value = Number(process.env.UPLOAD_MAX_SIZE_MB || "5");
  return Number.isFinite(value) && value > 0 ? value : 5;
}

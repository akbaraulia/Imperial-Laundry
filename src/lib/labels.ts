import type { AuditAction, FileCategory, ServiceType, ServiceUnit, UserRole, UserStatus } from "@/generated/prisma/client";

export function roleLabel(role: UserRole) {
  return { OWNER: "Pemilik", ADMIN: "Admin", CASHIER: "Kasir", OPERATOR: "Operator" }[role];
}

export function statusLabel(status: UserStatus) {
  return status === "ACTIVE" ? "Aktif" : "Nonaktif";
}

export function serviceTypeLabel(type: ServiceType) {
  return type === "REGULAR" ? "Regular" : "Express";
}

export function serviceUnitLabel(unit: ServiceUnit) {
  return unit === "KILOGRAM" ? "Kilogram" : "Satuan";
}

export function auditActionLabel(action: AuditAction) {
  return {
    LOGIN: "Login",
    LOGOUT: "Logout",
    CREATE: "Buat",
    UPDATE: "Ubah",
    DELETE: "Hapus",
    ACTIVATE: "Aktivasi",
    DEACTIVATE: "Nonaktifkan",
    UPLOAD: "Unggah",
  }[action];
}

export function fileCategoryLabel(category: FileCategory) {
  return {
    BUSINESS_LOGO: "Logo Bisnis",
    PAYMENT_QR: "QR Pembayaran",
    BUSINESS_STAMP: "Stempel Bisnis",
    USER_AVATAR: "Avatar Pengguna",
    OTHER: "Lainnya",
  }[category];
}

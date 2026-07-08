import type {
  AuditAction,
  FileCategory,
  OrderAttachmentCategory,
  OrderPaymentStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ServiceType,
  ServiceUnit,
  UserRole,
  UserStatus,
} from "@/generated/prisma/client";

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
    STATUS_CHANGE: "Ubah Status",
    PAYMENT_RECORDED: "Catat Pembayaran",
    PAYMENT_VERIFIED: "Verifikasi Pembayaran",
    PAYMENT_REJECTED: "Tolak Pembayaran",
    CANCEL: "Batalkan",
    COMPLETE: "Selesaikan",
    PRINT: "Cetak",
  }[action];
}

export function fileCategoryLabel(category: FileCategory) {
  return {
    BUSINESS_LOGO: "Logo Bisnis",
    PAYMENT_QR: "QR Pembayaran",
    BUSINESS_STAMP: "Stempel Bisnis",
    USER_AVATAR: "Avatar Pengguna",
    OTHER: "Lainnya",
    ORDER_ATTACHMENT: "Lampiran Pesanan",
  }[category];
}

export function orderStatusLabel(status: OrderStatus) {
  return {
    DRAFT: "Draft",
    RECEIVED: "Diterima",
    WASHING: "Dicuci",
    DRYING: "Dikeringkan",
    IRONING: "Disetrika",
    READY: "Siap Diambil",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
  }[status];
}

export function orderPaymentStatusLabel(status: OrderPaymentStatus) {
  return {
    UNPAID: "Belum Lunas",
    PARTIALLY_PAID: "Sebagian",
    PAID: "Lunas",
  }[status];
}

export function paymentMethodLabel(method: PaymentMethod) {
  return {
    CASH: "Tunai",
    BANK_TRANSFER: "Transfer Bank",
    EWALLET: "E-Wallet",
  }[method];
}

export function paymentStatusLabel(status: PaymentStatus) {
  return {
    PENDING: "Menunggu",
    VERIFIED: "Terverifikasi",
    REJECTED: "Ditolak",
    CANCELLED: "Dibatalkan",
  }[status];
}

export function orderAttachmentCategoryLabel(category: OrderAttachmentCategory) {
  return {
    RECEIVED_CONDITION: "Kondisi Diterima",
    DAMAGE: "Kerusakan",
    BEFORE_PROCESS: "Sebelum Proses",
    AFTER_PROCESS: "Setelah Proses",
    PAYMENT_PROOF: "Bukti Pembayaran",
    OTHER: "Lainnya",
  }[category];
}

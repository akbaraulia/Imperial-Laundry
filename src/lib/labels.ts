import type {
  AuditAction,
  ComplaintAttachmentCategory,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  FileCategory,
  NotificationType,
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
    ASSIGN: "Tugaskan",
    RESOLVE: "Selesaikan Komplain",
    REJECT: "Tolak",
    APPROVE: "Setujui",
    EXPORT: "Ekspor",
    OVERRIDE: "Override",
    ARCHIVE: "Arsipkan",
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
    COMPLAINT_ATTACHMENT: "Lampiran Komplain",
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

export function complaintCategoryLabel(category: ComplaintCategory) {
  return {
    LOST_ITEM: "Barang Hilang",
    DAMAGED_ITEM: "Barang Rusak",
    STAIN_REMAINS: "Noda Masih Ada",
    COLOR_FADED: "Warna Pudar",
    LATE_COMPLETION: "Terlambat Selesai",
    WRONG_SERVICE: "Salah Layanan",
    PAYMENT_ISSUE: "Masalah Pembayaran",
    STAFF_SERVICE: "Layanan Staf",
    OTHER: "Lainnya",
  }[category];
}

export function complaintPriorityLabel(priority: ComplaintPriority) {
  return {
    LOW: "Rendah",
    MEDIUM: "Sedang",
    HIGH: "Tinggi",
    CRITICAL: "Kritis",
  }[priority];
}

export function complaintStatusLabel(status: ComplaintStatus) {
  return {
    OPEN: "Terbuka",
    ASSIGNED: "Ditugaskan",
    INVESTIGATING: "Investigasi",
    WAITING_CUSTOMER: "Menunggu Pelanggan",
    RESOLVED: "Selesai",
    REJECTED: "Ditolak",
    CANCELLED: "Dibatalkan",
  }[status];
}

export function complaintAttachmentCategoryLabel(category: ComplaintAttachmentCategory) {
  return {
    CUSTOMER_EVIDENCE: "Bukti Pelanggan",
    DAMAGE_EVIDENCE: "Bukti Kerusakan",
    STAFF_EVIDENCE: "Bukti Staf",
    RESOLUTION_EVIDENCE: "Bukti Penyelesaian",
    COMPENSATION_DOCUMENT: "Dokumen Kompensasi",
    OTHER: "Lainnya",
  }[category];
}

export function notificationTypeLabel(type: NotificationType) {
  return {
    ORDER_OVERDUE: "Pesanan Terlambat",
    ORDER_READY: "Pesanan Siap",
    PAYMENT_PENDING: "Pembayaran Menunggu",
    PAYMENT_VERIFIED: "Pembayaran Terverifikasi",
    PAYMENT_REJECTED: "Pembayaran Ditolak",
    COMPLAINT_CREATED: "Komplain Baru",
    COMPLAINT_ASSIGNED: "Komplain Ditugaskan",
    COMPLAINT_HIGH_PRIORITY: "Komplain Prioritas Tinggi",
    COMPLAINT_RESOLVED: "Komplain Selesai",
    SYSTEM: "Sistem",
  }[type];
}

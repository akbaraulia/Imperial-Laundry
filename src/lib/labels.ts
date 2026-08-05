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
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";

export function roleLabel(role: UserRole, locale: Locale = "id") {
  const dict = getDictionary(locale);
  return dict.roles[role] || role;
}

export function statusLabel(status: UserStatus, locale: Locale = "id") {
  if (locale === "en") return status === "ACTIVE" ? "Active" : "Inactive";
  return status === "ACTIVE" ? "Aktif" : "Nonaktif";
}

export function serviceTypeLabel(type: ServiceType, locale: Locale = "id") {
  if (locale === "en") return type === "REGULAR" ? "Regular" : "Express";
  return type === "REGULAR" ? "Regular" : "Express";
}

export function serviceUnitLabel(unit: ServiceUnit, locale: Locale = "id") {
  if (locale === "en") return unit === "KILOGRAM" ? "Kilogram" : "Unit / Piece";
  return unit === "KILOGRAM" ? "Kilogram" : "Satuan";
}

export function auditActionLabel(action: AuditAction, locale: Locale = "id") {
  if (locale === "en") {
    return {
      LOGIN: "Login",
      LOGOUT: "Logout",
      CREATE: "Create",
      UPDATE: "Update",
      DELETE: "Delete",
      ACTIVATE: "Activate",
      DEACTIVATE: "Deactivate",
      UPLOAD: "Upload",
      STATUS_CHANGE: "Status Change",
      PAYMENT_RECORDED: "Record Payment",
      PAYMENT_VERIFIED: "Verify Payment",
      PAYMENT_REJECTED: "Reject Payment",
      CANCEL: "Cancel",
      COMPLETE: "Complete",
      PRINT: "Print",
      ASSIGN: "Assign",
      RESOLVE: "Resolve Complaint",
      REJECT: "Reject",
      APPROVE: "Approve",
      EXPORT: "Export",
      OVERRIDE: "Override",
      ARCHIVE: "Archive",
    }[action] || action;
  }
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
  }[action] || action;
}

export function fileCategoryLabel(category: FileCategory, locale: Locale = "id") {
  if (locale === "en") {
    return {
      BUSINESS_LOGO: "Business Logo",
      PAYMENT_QR: "Payment QR",
      BUSINESS_STAMP: "Business Stamp",
      USER_AVATAR: "User Avatar",
      OTHER: "Other",
      ORDER_ATTACHMENT: "Order Attachment",
      COMPLAINT_ATTACHMENT: "Complaint Attachment",
    }[category] || category;
  }
  return {
    BUSINESS_LOGO: "Logo Bisnis",
    PAYMENT_QR: "QR Pembayaran",
    BUSINESS_STAMP: "Stempel Bisnis",
    USER_AVATAR: "Avatar Pengguna",
    OTHER: "Lainnya",
    ORDER_ATTACHMENT: "Lampiran Pesanan",
    COMPLAINT_ATTACHMENT: "Lampiran Komplain",
  }[category] || category;
}

export function orderStatusLabel(status: OrderStatus, locale: Locale = "id") {
  const dict = getDictionary(locale);
  return dict.statuses[status] || status;
}

export function orderPaymentStatusLabel(status: OrderPaymentStatus, locale: Locale = "id") {
  const dict = getDictionary(locale);
  return dict.paymentStatuses[status] || status;
}

export function paymentMethodLabel(method: PaymentMethod, locale: Locale = "id") {
  if (locale === "en") {
    return {
      CASH: "Cash",
      BANK_TRANSFER: "Bank Transfer",
      EWALLET: "E-Wallet",
    }[method] || method;
  }
  return {
    CASH: "Tunai",
    BANK_TRANSFER: "Transfer Bank",
    EWALLET: "E-Wallet",
  }[method] || method;
}

export function paymentStatusLabel(status: PaymentStatus, locale: Locale = "id") {
  if (locale === "en") {
    return {
      PENDING: "Pending",
      VERIFIED: "Verified",
      REJECTED: "Rejected",
      CANCELLED: "Cancelled",
    }[status] || status;
  }
  return {
    PENDING: "Menunggu",
    VERIFIED: "Terverifikasi",
    REJECTED: "Ditolak",
    CANCELLED: "Dibatalkan",
  }[status] || status;
}

export function orderAttachmentCategoryLabel(category: OrderAttachmentCategory, locale: Locale = "id") {
  if (locale === "en") {
    return {
      RECEIVED_CONDITION: "Received Condition",
      DAMAGE: "Damage",
      BEFORE_PROCESS: "Before Process",
      AFTER_PROCESS: "After Process",
      PAYMENT_PROOF: "Payment Proof",
      OTHER: "Other",
    }[category] || category;
  }
  return {
    RECEIVED_CONDITION: "Kondisi Diterima",
    DAMAGE: "Kerusakan",
    BEFORE_PROCESS: "Sebelum Proses",
    AFTER_PROCESS: "Setelah Proses",
    PAYMENT_PROOF: "Bukti Pembayaran",
    OTHER: "Lainnya",
  }[category] || category;
}

export function complaintCategoryLabel(category: ComplaintCategory, locale: Locale = "id") {
  if (locale === "en") {
    return {
      LOST_ITEM: "Lost Item",
      DAMAGED_ITEM: "Damaged Item",
      STAIN_REMAINS: "Stain Remains",
      COLOR_FADED: "Faded Color",
      LATE_COMPLETION: "Late Completion",
      WRONG_SERVICE: "Wrong Service",
      PAYMENT_ISSUE: "Payment Issue",
      STAFF_SERVICE: "Staff Service",
      OTHER: "Other",
    }[category] || category;
  }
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
  }[category] || category;
}

export function complaintPriorityLabel(priority: ComplaintPriority, locale: Locale = "id") {
  if (locale === "en") {
    return {
      LOW: "Low",
      MEDIUM: "Medium",
      HIGH: "High",
      CRITICAL: "Critical",
    }[priority] || priority;
  }
  return {
    LOW: "Rendah",
    MEDIUM: "Sedang",
    HIGH: "Tinggi",
    CRITICAL: "Kritis",
  }[priority] || priority;
}

export function complaintStatusLabel(status: ComplaintStatus, locale: Locale = "id") {
  if (locale === "en") {
    return {
      OPEN: "Open",
      ASSIGNED: "Assigned",
      INVESTIGATING: "Investigating",
      WAITING_CUSTOMER: "Waiting Customer",
      RESOLVED: "Resolved",
      REJECTED: "Rejected",
      CANCELLED: "Cancelled",
    }[status] || status;
  }
  return {
    OPEN: "Terbuka",
    ASSIGNED: "Ditugaskan",
    INVESTIGATING: "Investigasi",
    WAITING_CUSTOMER: "Menunggu Pelanggan",
    RESOLVED: "Selesai",
    REJECTED: "Ditolak",
    CANCELLED: "Dibatalkan",
  }[status] || status;
}

export function complaintAttachmentCategoryLabel(category: ComplaintAttachmentCategory, locale: Locale = "id") {
  if (locale === "en") {
    return {
      CUSTOMER_EVIDENCE: "Customer Evidence",
      DAMAGE_EVIDENCE: "Damage Evidence",
      STAFF_EVIDENCE: "Staff Evidence",
      RESOLUTION_EVIDENCE: "Resolution Evidence",
      COMPENSATION_DOCUMENT: "Compensation Document",
      OTHER: "Other",
    }[category] || category;
  }
  return {
    CUSTOMER_EVIDENCE: "Bukti Pelanggan",
    DAMAGE_EVIDENCE: "Bukti Kerusakan",
    STAFF_EVIDENCE: "Bukti Staf",
    RESOLUTION_EVIDENCE: "Bukti Penyelesaian",
    COMPENSATION_DOCUMENT: "Dokumen Kompensasi",
    OTHER: "Lainnya",
  }[category] || category;
}

export function notificationTypeLabel(type: NotificationType, locale: Locale = "id") {
  if (locale === "en") {
    return {
      ORDER_OVERDUE: "Order Overdue",
      ORDER_READY: "Order Ready",
      PAYMENT_PENDING: "Payment Pending",
      PAYMENT_VERIFIED: "Payment Verified",
      PAYMENT_REJECTED: "Payment Rejected",
      COMPLAINT_CREATED: "New Complaint",
      COMPLAINT_ASSIGNED: "Complaint Assigned",
      COMPLAINT_HIGH_PRIORITY: "High Priority Complaint",
      COMPLAINT_RESOLVED: "Complaint Resolved",
      SYSTEM: "System",
    }[type] || type;
  }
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
  }[type] || type;
}

export function translateLogDescription(description: string, locale: Locale = "id") {
  if (locale !== "en") return description;
  const translations: Record<string, string> = {
    "Pengguna berhasil masuk.": "User logged in successfully.",
    "Pengguna keluar dari sistem.": "User logged out of the system.",
    "Memperbarui profil bisnis dan branding.": "Updated business profile and branding.",
    "Menandai notifikasi sebagai dibaca.": "Marked notification as read.",
    "Menandai semua notifikasi sebagai dibaca.": "Marked all notifications as read.",
    "Membuat pesanan baru.": "Created new order.",
    "Memperbarui status pesanan.": "Updated order status.",
    "Mencatat pembayaran pesanan.": "Recorded order payment.",
    "Memverifikasi pembayaran pesanan.": "Verified order payment.",
    "Menolak pembayaran pesanan.": "Rejected order payment.",
    "Membatalkan pesanan.": "Cancelled order.",
    "Membuat pelanggan baru.": "Created new customer.",
    "Memperbarui data pelanggan.": "Updated customer details.",
    "Membuat komplain baru.": "Created new complaint.",
    "Memperbarui komplain.": "Updated complaint details.",
    "Menugaskan komplain.": "Assigned complaint.",
    "Menyelesaikan komplain.": "Resolved complaint.",
    "Menolak komplain.": "Rejected complaint.",
    "Membatalkan komplain.": "Cancelled complaint.",
    "Menyetujui kompensasi komplain.": "Approved complaint compensation.",
    "Membuat pengguna baru.": "Created new user.",
    "Memperbarui data pengguna.": "Updated user details.",
    "Membuat layanan baru.": "Created new service.",
    "Memperbarui data layanan.": "Updated service details.",
  };
  return translations[description] || description;
}


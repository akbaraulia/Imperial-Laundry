export type Locale = "id" | "en";

export interface Dictionary {
  common: {
    appName: string;
    tagline: string;
    save: string;
    saveChanges: string;
    cancel: string;
    edit: string;
    delete: string;
    create: string;
    search: string;
    filter: string;
    export: string;
    actions: string;
    status: string;
    date: string;
    total: string;
    back: string;
    loading: string;
    success: string;
    error: string;
    noData: string;
    confirm: string;
    reset: string;
  };
  nav: {
    dashboard: string;
    orders: string;
    complaints: string;
    notifications: string;
    reports: string;
    customers: string;
    services: string;
    businessProfile: string;
    users: string;
    auditLogs: string;
    settings: string;
    login: string;
    logout: string;
  };
  dashboard: {
    title: string;
    greetingMorning: string;
    greetingAfternoon: string;
    greetingEvening: string;
    greetingNight: string;
    todayOrders: string;
    activeOrders: string;
    readyOrders: string;
    overdueOrders: string;
    unpaidOrders: string;
    pendingPayments: string;
    openComplaints: string;
    highPriorityComplaints: string;
    criticalComplaints: string;
    unreadNotifications: string;
    todayRevenue: string;
    monthRevenue: string;
    latestOrders: string;
    overdueList: string;
    latestComplaints: string;
    pendingCompensations: string;
    readyList: string;
    orderStatusDistribution: string;
    paymentStatusDistribution: string;
    latestAuditLogs: string;
  };
  orders: {
    title: string;
    invoiceNumber: string;
    customer: string;
    service: string;
    quantityWeight: string;
    subtotal: string;
    discount: string;
    totalAmount: string;
    paidAmount: string;
    remainingAmount: string;
    status: string;
    paymentStatus: string;
    estimatedCompletion: string;
    receivedAt: string;
    createOrder: string;
    printInvoice: string;
  };
  customers: {
    title: string;
    customerCode: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    totalOrders: string;
    createCustomer: string;
  };
  services: {
    title: string;
    serviceCode: string;
    name: string;
    type: string;
    unit: string;
    price: string;
    duration: string;
    createService: string;
  };
  complaints: {
    title: string;
    code: string;
    category: string;
    priority: string;
    status: string;
    titleField: string;
    compensation: string;
    createComplaint: string;
  };
  reports: {
    title: string;
    revenueReport: string;
    orderReport: string;
    servicePerformance: string;
    customerInsights: string;
    exportCsv: string;
  };
  settings: {
    title: string;
    businessIdentity: string;
    colorPalette: string;
    localizationRegional: string;
    themePresets: string;
    customColors: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    surfaceColor: string;
    textColor: string;
    language: string;
    currency: string;
    timezone: string;
    dateFormat: string;
    contrastWarning: string;
    resetDefaults: string;
    saveSuccess: string;
  };
  roles: {
    OWNER: string;
    ADMIN: string;
    CASHIER: string;
    OPERATOR: string;
  };
  statuses: {
    DRAFT: string;
    RECEIVED: string;
    WASHING: string;
    DRYING: string;
    IRONING: string;
    READY: string;
    COMPLETED: string;
    CANCELLED: string;
  };
  paymentStatuses: {
    UNPAID: string;
    PARTIALLY_PAID: string;
    PAID: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  id: {
    common: {
      appName: "LaundryFlow",
      tagline: "Bersih, Rapi, Tepat Waktu",
      save: "Simpan",
      saveChanges: "Simpan Perubahan",
      cancel: "Batal",
      edit: "Ubah",
      delete: "Hapus",
      create: "Tambah",
      search: "Cari",
      filter: "Filter",
      export: "Ekspor",
      actions: "Aksi",
      status: "Status",
      date: "Tanggal",
      total: "Total",
      back: "Kembali",
      loading: "Memuat...",
      success: "Berhasil",
      error: "Terjadi kesalahan",
      noData: "Tidak ada data",
      confirm: "Konfirmasi",
      reset: "Reset",
    },
    nav: {
      dashboard: "Dashboard",
      orders: "Pesanan",
      complaints: "Komplain",
      notifications: "Notifikasi",
      reports: "Laporan",
      customers: "Pelanggan",
      services: "Layanan Laundry",
      businessProfile: "Profil Bisnis & Branding",
      users: "Pengguna",
      auditLogs: "Audit Log",
      settings: "Pengaturan System",
      login: "Masuk",
      logout: "Keluar",
    },
    dashboard: {
      title: "Dashboard Operasional",
      greetingMorning: "Selamat pagi",
      greetingAfternoon: "Selamat siang",
      greetingEvening: "Selamat sore",
      greetingNight: "Selamat malam",
      todayOrders: "Pesanan Hari Ini",
      activeOrders: "Pesanan Aktif",
      readyOrders: "Siap Diambil",
      overdueOrders: "Pesanan Terlambat",
      unpaidOrders: "Belum Lunas",
      pendingPayments: "Pembayaran Menunggu",
      openComplaints: "Komplain Terbuka",
      highPriorityComplaints: "Komplain Prioritas Tinggi",
      criticalComplaints: "Komplain Kritis",
      unreadNotifications: "Notifikasi Belum Dibaca",
      todayRevenue: "Omzet Hari Ini",
      monthRevenue: "Omzet Bulan Ini",
      latestOrders: "Pesanan Terbaru",
      overdueList: "Pesanan Terlambat",
      latestComplaints: "Komplain Terbaru",
      pendingCompensations: "Persetujuan Kompensasi",
      readyList: "Siap Diambil",
      orderStatusDistribution: "Distribusi Status Pesanan",
      paymentStatusDistribution: "Distribusi Status Pembayaran",
      latestAuditLogs: "Audit Log Terbaru",
    },
    orders: {
      title: "Manajemen Pesanan",
      invoiceNumber: "No. Invoice",
      customer: "Pelanggan",
      service: "Layanan",
      quantityWeight: "Jumlah / Berat",
      subtotal: "Subtotal",
      discount: "Diskon",
      totalAmount: "Total",
      paidAmount: "Dibayar",
      remainingAmount: "Sisa",
      status: "Status Pesanan",
      paymentStatus: "Status Pembayaran",
      estimatedCompletion: "Estimasi Selesai",
      receivedAt: "Diterima Pada",
      createOrder: "Buat Pesanan Baru",
      printInvoice: "Cetak Invoice",
    },
    customers: {
      title: "Manajemen Pelanggan",
      customerCode: "Kode Pelanggan",
      name: "Nama Pelanggan",
      phone: "No. HP / WhatsApp",
      email: "Email",
      address: "Alamat",
      totalOrders: "Total Pesanan",
      createCustomer: "Tambah Pelanggan",
    },
    services: {
      title: "Layanan Laundry",
      serviceCode: "Kode Layanan",
      name: "Nama Layanan",
      type: "Tipe Layanan",
      unit: "Satuan",
      price: "Harga",
      duration: "Estimasi (Jam)",
      createService: "Tambah Layanan",
    },
    complaints: {
      title: "Manajemen Komplain",
      code: "Kode Komplain",
      category: "Kategori",
      priority: "Prioritas",
      status: "Status",
      titleField: "Judul Komplain",
      compensation: "Kompensasi",
      createComplaint: "Catat Komplain",
    },
    reports: {
      title: "Laporan Bisnis & Analitik",
      revenueReport: "Laporan Pendapatan",
      orderReport: "Laporan Pesanan",
      servicePerformance: "Performa Layanan",
      customerInsights: "Analisis Pelanggan",
      exportCsv: "Ekspor CSV",
    },
    settings: {
      title: "Pengaturan Profil & White-Label Branding",
      businessIdentity: "Identitas Bisnis",
      colorPalette: "Skema Warna & Tema",
      localizationRegional: "Bahasa & Regional",
      themePresets: "Preset Warna Theme",
      customColors: "Kustomisasi Warna",
      primaryColor: "Warna Utama (Primary)",
      secondaryColor: "Warna Sekunder (Secondary)",
      accentColor: "Warna Aksen (Accent)",
      backgroundColor: "Warna Background",
      surfaceColor: "Warna Kartu/Surface",
      textColor: "Warna Teks Utama",
      language: "Bahasa Aplikasi",
      currency: "Mata Uang",
      timezone: "Zona Waktu",
      dateFormat: "Format Tanggal",
      contrastWarning: "Peringatan Kontras: Teks ini mungkin sulit dibaca di atas background yang dipilih.",
      resetDefaults: "Kembalikan ke Default",
      saveSuccess: "Pengaturan berhasil disimpan",
    },
    roles: {
      OWNER: "Pemilik",
      ADMIN: "Admin",
      CASHIER: "Kasir",
      OPERATOR: "Operator",
    },
    statuses: {
      DRAFT: "Draft",
      RECEIVED: "Diterima",
      WASHING: "Dicuci",
      DRYING: "Dikeringkan",
      IRONING: "Disetrika",
      READY: "Siap Diambil",
      COMPLETED: "Selesai",
      CANCELLED: "Dibatalkan",
    },
    paymentStatuses: {
      UNPAID: "Belum Lunas",
      PARTIALLY_PAID: "Sebagian",
      PAID: "Lunas",
    },
  },
  en: {
    common: {
      appName: "LaundryFlow",
      tagline: "Clean, Neat, On Time",
      save: "Save",
      saveChanges: "Save Changes",
      cancel: "Cancel",
      edit: "Edit",
      delete: "Delete",
      create: "Create",
      search: "Search",
      filter: "Filter",
      export: "Export",
      actions: "Actions",
      status: "Status",
      date: "Date",
      total: "Total",
      back: "Back",
      loading: "Loading...",
      success: "Success",
      error: "An error occurred",
      noData: "No data available",
      confirm: "Confirm",
      reset: "Reset",
    },
    nav: {
      dashboard: "Dashboard",
      orders: "Orders",
      complaints: "Complaints",
      notifications: "Notifications",
      reports: "Reports",
      customers: "Customers",
      services: "Laundry Services",
      businessProfile: "Business Profile & Branding",
      users: "Users",
      auditLogs: "Audit Logs",
      settings: "System Settings",
      login: "Log In",
      logout: "Log Out",
    },
    dashboard: {
      title: "Operational Dashboard",
      greetingMorning: "Good morning",
      greetingAfternoon: "Good afternoon",
      greetingEvening: "Good evening",
      greetingNight: "Good night",
      todayOrders: "Today's Orders",
      activeOrders: "Active Orders",
      readyOrders: "Ready for Pickup",
      overdueOrders: "Overdue Orders",
      unpaidOrders: "Unpaid Orders",
      pendingPayments: "Pending Payments",
      openComplaints: "Open Complaints",
      highPriorityComplaints: "High Priority Complaints",
      criticalComplaints: "Critical Complaints",
      unreadNotifications: "Unread Notifications",
      todayRevenue: "Today's Revenue",
      monthRevenue: "This Month's Revenue",
      latestOrders: "Latest Orders",
      overdueList: "Overdue Orders",
      latestComplaints: "Latest Complaints",
      pendingCompensations: "Pending Compensation Approvals",
      readyList: "Ready for Pickup",
      orderStatusDistribution: "Order Status Distribution",
      paymentStatusDistribution: "Payment Status Distribution",
      latestAuditLogs: "Latest Audit Logs",
    },
    orders: {
      title: "Order Management",
      invoiceNumber: "Invoice No.",
      customer: "Customer",
      service: "Service",
      quantityWeight: "Qty / Weight",
      subtotal: "Subtotal",
      discount: "Discount",
      totalAmount: "Total",
      paidAmount: "Paid",
      remainingAmount: "Remaining",
      status: "Order Status",
      paymentStatus: "Payment Status",
      estimatedCompletion: "Est. Completion",
      receivedAt: "Received At",
      createOrder: "Create New Order",
      printInvoice: "Print Invoice",
    },
    customers: {
      title: "Customer Management",
      customerCode: "Customer Code",
      name: "Customer Name",
      phone: "Phone / WhatsApp",
      email: "Email",
      address: "Address",
      totalOrders: "Total Orders",
      createCustomer: "Add Customer",
    },
    services: {
      title: "Laundry Services",
      serviceCode: "Service Code",
      name: "Service Name",
      type: "Service Type",
      unit: "Unit",
      price: "Price",
      duration: "Duration (Hours)",
      createService: "Add Service",
    },
    complaints: {
      title: "Complaint Management",
      code: "Complaint Code",
      category: "Category",
      priority: "Priority",
      status: "Status",
      titleField: "Complaint Title",
      compensation: "Compensation",
      createComplaint: "Log Complaint",
    },
    reports: {
      title: "Business Reports & Analytics",
      revenueReport: "Revenue Report",
      orderReport: "Order Report",
      servicePerformance: "Service Performance",
      customerInsights: "Customer Insights",
      exportCsv: "Export CSV",
    },
    settings: {
      title: "Business Profile & White-Label Branding Settings",
      businessIdentity: "Business Identity",
      colorPalette: "Color Palette & Theme",
      localizationRegional: "Language & Regional Settings",
      themePresets: "Theme Color Presets",
      customColors: "Custom Colors",
      primaryColor: "Primary Color",
      secondaryColor: "Secondary Color",
      accentColor: "Accent Color",
      backgroundColor: "Background Color",
      surfaceColor: "Surface/Card Color",
      textColor: "Main Text Color",
      language: "App Language",
      currency: "Currency",
      timezone: "Timezone",
      dateFormat: "Date Format",
      contrastWarning: "Contrast Warning: Text may be difficult to read on selected background.",
      resetDefaults: "Reset to Defaults",
      saveSuccess: "Settings saved successfully",
    },
    roles: {
      OWNER: "Owner",
      ADMIN: "Admin",
      CASHIER: "Cashier",
      OPERATOR: "Operator",
    },
    statuses: {
      DRAFT: "Draft",
      RECEIVED: "Received",
      WASHING: "Washing",
      DRYING: "Drying",
      IRONING: "Ironing",
      READY: "Ready for Pickup",
      COMPLETED: "Completed",
      CANCELLED: "Cancelled",
    },
    paymentStatuses: {
      UNPAID: "Unpaid",
      PARTIALLY_PAID: "Partially Paid",
      PAID: "Paid",
    },
  },
};

export function getDictionary(locale: Locale = "id"): Dictionary {
  return dictionaries[locale] || dictionaries.id;
}

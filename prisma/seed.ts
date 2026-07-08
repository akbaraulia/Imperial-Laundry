import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import type { ComplaintCategory, ComplaintPriority, ComplaintStatus, OrderPaymentStatus, PaymentMethod, PaymentStatus } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

const password = "Laundry123!";

async function seedUsers() {
  const passwordHash = await hashPassword(password);
  const users = [
    { name: "Owner Laundry", email: "owner@laundry.local", role: "OWNER" as const },
    { name: "Admin Laundry", email: "admin@laundry.local", role: "ADMIN" as const },
    { name: "Kasir Laundry", email: "cashier@laundry.local", role: "CASHIER" as const },
    { name: "Operator Laundry", email: "operator@laundry.local", role: "OPERATOR" as const },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, status: "ACTIVE" },
      create: { ...user, passwordHash, status: "ACTIVE" },
    });
  }
}

async function seedBusinessProfile() {
  const existing = await prisma.businessProfile.findFirst();
  const data = {
    businessName: "Imperial Laundry",
    tagline: "Bersih, Rapi, Tepat Waktu",
    address: "Jl. Contoh No. 10, Bogor",
    phone: "0812-0000-0000",
    email: "hello@imperiallaundry.local",
    receiptFooter: "Terima kasih telah menggunakan layanan kami.",
  };

  if (existing) {
    await prisma.businessProfile.update({ where: { id: existing.id }, data });
  } else {
    await prisma.businessProfile.create({ data });
  }
}

async function seedCustomers() {
  const customers = [
    ["CUS-000001", "Rina Permatasari", "0812-1100-0001", "rina@example.local", "Jl. Pajajaran No. 21"],
    ["CUS-000002", "Budi Santoso", "0812-1100-0002", "budi@example.local", "Jl. Sudirman No. 8"],
    ["CUS-000003", "Siti Aminah", "0812-1100-0003", "siti@example.local", "Perumahan Yasmin Blok A2"],
    ["CUS-000004", "Dimas Pratama", "0812-1100-0004", "dimas@example.local", "Jl. Ahmad Yani No. 17"],
    ["CUS-000005", "Maya Lestari", "0812-1100-0005", "maya@example.local", "Jl. Merdeka No. 45"],
    ["CUS-000006", "Agus Hidayat", "0812-1100-0006", "agus@example.local", "Jl. Siliwangi No. 3"],
    ["CUS-000007", "Nadia Putri", "0812-1100-0007", "nadia@example.local", "Jl. Veteran No. 11"],
    ["CUS-000008", "Fajar Nugroho", "0812-1100-0008", "fajar@example.local", "Jl. Mawar No. 6"],
    ["CUS-000009", "Tari Wulandari", "0812-1100-0009", "tari@example.local", "Jl. Melati No. 9"],
    ["CUS-000010", "Yoga Saputra", "0812-1100-0010", "yoga@example.local", "Jl. Kenanga No. 12"],
    ["CUS-000011", "Lukman Hakim", "0812-1100-0011", "lukman@example.local", "Jl. Anggrek No. 14"],
    ["CUS-000012", "Intan Maharani", "0812-1100-0012", "intan@example.local", "Jl. Cemara No. 18"],
  ] as const;

  for (const [customerCode, name, phone, email, address] of customers) {
    await prisma.customer.upsert({
      where: { customerCode },
      update: { name, phone, email, address },
      create: { customerCode, name, phone, email, address, isActive: customerCode !== "CUS-000011" },
    });
  }
}

async function seedServices() {
  const services = [
    ["SRV-000001", "Cuci Kering Regular", "REGULAR", "KILOGRAM", 7000, 48, true],
    ["SRV-000002", "Cuci Setrika Regular", "REGULAR", "KILOGRAM", 9000, 48, true],
    ["SRV-000003", "Cuci Kering Express", "EXPRESS", "KILOGRAM", 12000, 24, true],
    ["SRV-000004", "Cuci Setrika Express", "EXPRESS", "KILOGRAM", 15000, 24, true],
    ["SRV-000005", "Setrika Saja", "REGULAR", "KILOGRAM", 6000, 24, true],
    ["SRV-000006", "Cuci Bed Cover", "REGULAR", "PIECE", 35000, 72, true],
    ["SRV-000007", "Cuci Sepatu", "EXPRESS", "PIECE", 45000, 48, false],
    ["SRV-000008", "Dry Cleaning Jas", "EXPRESS", "PIECE", 65000, 72, true],
  ] as const;

  for (const [serviceCode, name, serviceType, unit, price, durationHours, isActive] of services) {
    await prisma.laundryService.upsert({
      where: { serviceCode },
      update: { name, serviceType, unit, price, durationHours, isActive },
      create: {
        serviceCode,
        name,
        serviceType,
        unit,
        price,
        durationHours,
        isActive,
        description: `${name} untuk kebutuhan operasional laundry harian.`,
      },
    });
  }
}

function addHours(date: Date, hours: number) {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

function calculatePaymentSummary(totalAmount: number, payments: { amount: number; status: "PENDING" | "VERIFIED" | "REJECTED" | "CANCELLED" }[]) {
  const paidAmount = payments.filter((payment) => payment.status === "VERIFIED").reduce((sum, payment) => sum + payment.amount, 0);
  const remainingAmount = Math.max(0, totalAmount - paidAmount);
  const paymentStatus: OrderPaymentStatus = paidAmount === 0 ? "UNPAID" : remainingAmount === 0 ? "PAID" : "PARTIALLY_PAID";
  return { paidAmount, remainingAmount, paymentStatus };
}

async function seedOrders() {
  const users = await prisma.user.findMany();
  const owner = users.find((user) => user.role === "OWNER") ?? users[0];
  const cashier = users.find((user) => user.role === "CASHIER") ?? owner;
  const admin = users.find((user) => user.role === "ADMIN") ?? owner;
  const customers = await prisma.customer.findMany({ orderBy: { customerCode: "asc" } });
  const services = await prisma.laundryService.findMany({ orderBy: { serviceCode: "asc" } });

  const getService = (index: number) => services[index % services.length];
  const baseDate = new Date("2026-07-08T09:00:00");
  const statuses = ["RECEIVED", "WASHING", "DRYING", "IRONING", "READY", "COMPLETED", "CANCELLED", "RECEIVED", "READY", "COMPLETED"] as const;

  for (let index = 0; index < 20; index += 1) {
    const receivedAt = addHours(baseDate, -index * 10);
    const invoiceNumber = `LDY-${receivedAt.getFullYear()}${String(receivedAt.getMonth() + 1).padStart(2, "0")}${String(receivedAt.getDate()).padStart(2, "0")}-${String(index + 1).padStart(4, "0")}`;
    const firstService = getService(index);
    const secondService = getService(index + 3);
    const firstQuantity = firstService.unit === "KILOGRAM" ? null : 2 + (index % 3);
    const firstWeight = firstService.unit === "KILOGRAM" ? 2.5 + (index % 4) * 0.5 : null;
    const secondQuantity = secondService.unit === "KILOGRAM" ? null : 1 + (index % 2);
    const secondWeight = secondService.unit === "KILOGRAM" ? 1.5 + (index % 3) * 0.4 : null;
    const firstSubtotal = Math.round((firstWeight ?? firstQuantity ?? 1) * firstService.price);
    const secondSubtotal = index % 3 === 0 ? Math.round((secondWeight ?? secondQuantity ?? 1) * secondService.price) : 0;
    const subtotal = firstSubtotal + secondSubtotal;
    const discountType = index % 5 === 0 ? "FIXED" : index % 7 === 0 ? "PERCENTAGE" : null;
    const discountValue = discountType === "FIXED" ? 3000 : discountType === "PERCENTAGE" ? 10 : null;
    const discountAmount = discountType === "FIXED" ? 3000 : discountType === "PERCENTAGE" ? Math.round(subtotal * 0.1) : 0;
    const totalAmount = subtotal - discountAmount;
    const status = statuses[index % statuses.length];
    const paymentSeeds: { paymentCode: string; method: PaymentMethod; amount: number; status: PaymentStatus }[] =
      index < 8
        ? [
            {
              paymentCode: `PAY-20260708-${String(index + 1).padStart(4, "0")}`,
              method: index % 3 === 0 ? "BANK_TRANSFER" : index % 3 === 1 ? "CASH" : "EWALLET",
              amount: index % 4 === 0 ? Math.floor(totalAmount / 2) : totalAmount,
              status: index % 5 === 0 ? "REJECTED" : index % 3 === 0 ? "PENDING" : "VERIFIED",
            },
          ]
        : [];
    const summary = calculatePaymentSummary(totalAmount, paymentSeeds);
    const maxDuration = Math.max(firstService.durationHours, index % 3 === 0 ? secondService.durationHours : 0);

    const existing = await prisma.order.findUnique({ where: { invoiceNumber } });
    if (existing) {
      await prisma.payment.deleteMany({ where: { orderId: existing.id } });
      await prisma.orderStatusHistory.deleteMany({ where: { orderId: existing.id } });
      await prisma.orderItem.deleteMany({ where: { orderId: existing.id } });
    }

    const order = await prisma.order.upsert({
      where: { invoiceNumber },
      update: {
        customerId: customers[index % customers.length].id,
        status,
        paymentStatus: summary.paymentStatus,
        subtotal,
        discountType,
        discountValue,
        discountAmount,
        totalAmount,
        paidAmount: summary.paidAmount,
        remainingAmount: summary.remainingAmount,
        receivedAt,
        estimatedCompletionAt: addHours(receivedAt, maxDuration),
        completedAt: status === "COMPLETED" ? addHours(receivedAt, maxDuration + 2) : null,
        cancelledAt: status === "CANCELLED" ? addHours(receivedAt, 6) : null,
        notes: `Pesanan seed ${index + 1}`,
        updatedById: admin.id,
      },
      create: {
        invoiceNumber,
        customerId: customers[index % customers.length].id,
        status,
        paymentStatus: summary.paymentStatus,
        subtotal,
        discountType,
        discountValue,
        discountAmount,
        totalAmount,
        paidAmount: summary.paidAmount,
        remainingAmount: summary.remainingAmount,
        receivedAt,
        estimatedCompletionAt: addHours(receivedAt, maxDuration),
        completedAt: status === "COMPLETED" ? addHours(receivedAt, maxDuration + 2) : null,
        cancelledAt: status === "CANCELLED" ? addHours(receivedAt, 6) : null,
        notes: `Pesanan seed ${index + 1}`,
        createdById: cashier.id,
        updatedById: admin.id,
      },
    });

    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        serviceId: firstService.id,
        quantity: firstQuantity,
        weightKg: firstWeight,
        unitPrice: firstService.price,
        subtotal: firstSubtotal,
        description: "Item utama",
      },
    });
    if (index % 3 === 0) {
      await prisma.orderItem.create({
        data: {
          orderId: order.id,
          serviceId: secondService.id,
          quantity: secondQuantity,
          weightKg: secondWeight,
          unitPrice: secondService.price,
          subtotal: secondSubtotal,
          description: "Item tambahan",
        },
      });
    }

    const flow = ["RECEIVED", "WASHING", "DRYING", "IRONING", "READY", "COMPLETED"] as const;
    const endIndex = status === "CANCELLED" ? 1 : Math.max(0, flow.indexOf(status as (typeof flow)[number]));
    for (let historyIndex = 0; historyIndex <= endIndex; historyIndex += 1) {
      await prisma.orderStatusHistory.create({
        data: {
          orderId: order.id,
          previousStatus: historyIndex === 0 ? null : flow[historyIndex - 1],
          newStatus: flow[historyIndex],
          changedById: historyIndex === 0 ? cashier.id : admin.id,
          notes: historyIndex === 0 ? "Pesanan diterima dari seed." : "Perubahan status seed.",
          createdAt: addHours(receivedAt, historyIndex * 4),
        },
      });
    }
    if (status === "CANCELLED") {
      await prisma.orderStatusHistory.create({
        data: { orderId: order.id, previousStatus: "RECEIVED", newStatus: "CANCELLED", changedById: admin.id, notes: "Dibatalkan dari seed.", createdAt: addHours(receivedAt, 6) },
      });
    }

    for (const payment of paymentSeeds) {
      await prisma.payment.create({
        data: {
          paymentCode: payment.paymentCode,
          orderId: order.id,
          method: payment.method,
          amount: payment.amount,
          status: payment.status,
          referenceNumber: payment.method === "CASH" ? null : `REF-${payment.paymentCode}`,
          notes: "Pembayaran seed",
          recordedById: cashier.id,
          verifiedById: payment.status === "VERIFIED" ? owner.id : null,
          verifiedAt: payment.status === "VERIFIED" ? addHours(receivedAt, 2) : null,
          rejectedAt: payment.status === "REJECTED" ? addHours(receivedAt, 2) : null,
          rejectionReason: payment.status === "REJECTED" ? "Bukti pembayaran tidak sesuai." : null,
        },
      });
    }
  }
}

async function seedComplaintsAndNotifications() {
  const users = await prisma.user.findMany();
  const owner = users.find((user) => user.role === "OWNER") ?? users[0];
  const admin = users.find((user) => user.role === "ADMIN") ?? owner;
  const cashier = users.find((user) => user.role === "CASHIER") ?? admin;
  const operator = users.find((user) => user.role === "OPERATOR") ?? admin;
  const orders = await prisma.order.findMany({
    where: { status: { notIn: ["DRAFT", "CANCELLED"] } },
    include: { customer: true, payments: true },
    orderBy: { receivedAt: "desc" },
    take: 14,
  });

  const seeds: {
    code: string;
    orderIndex: number;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    status: ComplaintStatus;
    title: string;
    description: string;
    compensationAmount: number;
    assignedToId?: number;
    approvedById?: number;
    handledById?: number;
    resolution?: string;
  }[] = [
    { code: "CMP-20260708-0001", orderIndex: 0, category: "LATE_COMPLETION", priority: "HIGH", status: "OPEN", title: "Pesanan terlambat selesai", description: "Pelanggan mengeluhkan pesanan belum siap sesuai estimasi.", compensationAmount: 0 },
    { code: "CMP-20260708-0002", orderIndex: 1, category: "DAMAGED_ITEM", priority: "CRITICAL", status: "ASSIGNED", title: "Kancing jas rusak", description: "Kancing jas pelanggan rusak setelah proses dry cleaning.", compensationAmount: 175000, assignedToId: admin.id, approvedById: owner.id },
    { code: "CMP-20260708-0003", orderIndex: 2, category: "STAIN_REMAINS", priority: "MEDIUM", status: "INVESTIGATING", title: "Noda masih terlihat", description: "Noda pada kemeja putih masih terlihat setelah pencucian.", compensationAmount: 25000, assignedToId: operator.id },
    { code: "CMP-20260708-0004", orderIndex: 3, category: "PAYMENT_ISSUE", priority: "LOW", status: "WAITING_CUSTOMER", title: "Konfirmasi transfer ganda", description: "Pelanggan meminta pengecekan pembayaran yang dikirim dua kali.", compensationAmount: 0, assignedToId: cashier.id },
    { code: "CMP-20260708-0005", orderIndex: 4, category: "WRONG_SERVICE", priority: "HIGH", status: "RESOLVED", title: "Salah paket layanan", description: "Pesanan regular tercatat sebagai express.", compensationAmount: 50000, assignedToId: admin.id, approvedById: admin.id, handledById: admin.id, resolution: "Selisih biaya dikompensasi dan data pesanan dijelaskan ke pelanggan." },
    { code: "CMP-20260708-0006", orderIndex: 5, category: "COLOR_FADED", priority: "CRITICAL", status: "RESOLVED", title: "Warna kain pudar", description: "Pelanggan melaporkan warna blouse berubah setelah proses cuci.", compensationAmount: 250000, assignedToId: admin.id, approvedById: owner.id, handledById: owner.id, resolution: "Kompensasi disetujui OWNER dan pelanggan menerima penyelesaian." },
    { code: "CMP-20260708-0007", orderIndex: 6, category: "STAFF_SERVICE", priority: "MEDIUM", status: "REJECTED", title: "Keluhan komunikasi staf", description: "Pelanggan merasa informasi estimasi kurang jelas.", compensationAmount: 0, assignedToId: admin.id, handledById: admin.id, resolution: "Keluhan ditolak karena bukti komunikasi menunjukkan estimasi sudah dikirim." },
    { code: "CMP-20260708-0008", orderIndex: 7, category: "OTHER", priority: "LOW", status: "CANCELLED", title: "Komplain dibatalkan pelanggan", description: "Pelanggan membatalkan komplain setelah dilakukan pengecekan ulang.", compensationAmount: 0, assignedToId: cashier.id },
    { code: "CMP-20260708-0009", orderIndex: 8, category: "LOST_ITEM", priority: "HIGH", status: "INVESTIGATING", title: "Kaos kaki tidak kembali", description: "Pelanggan melaporkan satu pasang kaos kaki tidak ditemukan.", compensationAmount: 30000, assignedToId: operator.id },
    { code: "CMP-20260708-0010", orderIndex: 9, category: "DAMAGED_ITEM", priority: "HIGH", status: "RESOLVED", title: "Resleting celana rusak", description: "Resleting celana rusak saat barang dikembalikan.", compensationAmount: 75000, assignedToId: admin.id, approvedById: admin.id, handledById: admin.id, resolution: "Biaya perbaikan diganti dan pelanggan menerima hasil." },
    { code: "CMP-20260708-0011", orderIndex: 10, category: "PAYMENT_ISSUE", priority: "MEDIUM", status: "ASSIGNED", title: "Status pembayaran belum berubah", description: "Pembayaran pelanggan belum muncul sebagai lunas.", compensationAmount: 0, assignedToId: cashier.id },
    { code: "CMP-20260708-0012", orderIndex: 11, category: "STAIN_REMAINS", priority: "LOW", status: "OPEN", title: "Pemeriksaan ulang noda", description: "Pelanggan meminta pemeriksaan ulang noda kecil pada seragam.", compensationAmount: 0 },
  ];

  await prisma.notification.deleteMany({ where: { title: { startsWith: "Seed:" } } });

  for (const [index, seed] of seeds.entries()) {
    const order = orders[seed.orderIndex % orders.length];
    const createdAt = addHours(order.receivedAt, 8 + index);
    const approved = seed.approvedById ? addHours(createdAt, 2) : null;
    const terminalAt = ["RESOLVED", "REJECTED", "CANCELLED"].includes(seed.status) ? addHours(createdAt, 8) : null;

    const existing = await prisma.complaint.findUnique({ where: { complaintCode: seed.code } });
    if (existing) {
      await prisma.complaintHistory.deleteMany({ where: { complaintId: existing.id } });
      await prisma.complaintAttachment.deleteMany({ where: { complaintId: existing.id } });
    }

    const complaint = await prisma.complaint.upsert({
      where: { complaintCode: seed.code },
      update: {
        orderId: order.id,
        customerId: order.customerId,
        category: seed.category,
        priority: seed.priority,
        status: seed.status,
        title: seed.title,
        description: seed.description,
        compensationAmount: seed.compensationAmount,
        compensationApprovedById: seed.approvedById ?? null,
        compensationApprovedAt: approved,
        assignedToId: seed.assignedToId ?? null,
        handledById: seed.handledById ?? null,
        resolution: seed.resolution ?? null,
        resolvedAt: seed.status === "RESOLVED" ? terminalAt : null,
        rejectedAt: seed.status === "REJECTED" ? terminalAt : null,
        cancelledAt: seed.status === "CANCELLED" ? terminalAt : null,
        createdById: cashier.id,
        createdAt,
      },
      create: {
        complaintCode: seed.code,
        orderId: order.id,
        customerId: order.customerId,
        category: seed.category,
        priority: seed.priority,
        status: seed.status,
        title: seed.title,
        description: seed.description,
        compensationAmount: seed.compensationAmount,
        compensationApprovedById: seed.approvedById ?? null,
        compensationApprovedAt: approved,
        assignedToId: seed.assignedToId ?? null,
        handledById: seed.handledById ?? null,
        resolution: seed.resolution ?? null,
        resolvedAt: seed.status === "RESOLVED" ? terminalAt : null,
        rejectedAt: seed.status === "REJECTED" ? terminalAt : null,
        cancelledAt: seed.status === "CANCELLED" ? terminalAt : null,
        createdById: cashier.id,
        createdAt,
      },
    });

    await prisma.complaintHistory.create({
      data: {
        complaintId: complaint.id,
        previousStatus: null,
        newStatus: "OPEN",
        changedById: cashier.id,
        notes: "Komplain seed dibuat.",
        metadata: JSON.stringify({ invoiceNumber: order.invoiceNumber }),
        createdAt,
      },
    });
    if (seed.assignedToId) {
      await prisma.complaintHistory.create({
        data: {
          complaintId: complaint.id,
          previousStatus: "OPEN",
          newStatus: "ASSIGNED",
          changedById: admin.id,
          notes: "Komplain seed ditugaskan.",
          metadata: JSON.stringify({ assignedToId: seed.assignedToId }),
          createdAt: addHours(createdAt, 1),
        },
      });
    }
    if (["INVESTIGATING", "WAITING_CUSTOMER", "RESOLVED", "REJECTED"].includes(seed.status)) {
      await prisma.complaintHistory.create({
        data: {
          complaintId: complaint.id,
          previousStatus: seed.assignedToId ? "ASSIGNED" : "OPEN",
          newStatus: "INVESTIGATING",
          changedById: seed.assignedToId ?? admin.id,
          notes: "Investigasi komplain seed.",
          createdAt: addHours(createdAt, 2),
        },
      });
    }
    if (seed.status === "WAITING_CUSTOMER") {
      await prisma.complaintHistory.create({ data: { complaintId: complaint.id, previousStatus: "INVESTIGATING", newStatus: "WAITING_CUSTOMER", changedById: admin.id, notes: "Menunggu konfirmasi pelanggan.", createdAt: addHours(createdAt, 3) } });
    }
    if (seed.status === "RESOLVED") {
      await prisma.complaintHistory.create({ data: { complaintId: complaint.id, previousStatus: "INVESTIGATING", newStatus: "RESOLVED", changedById: seed.handledById ?? admin.id, notes: seed.resolution, createdAt: terminalAt ?? addHours(createdAt, 8) } });
    }
    if (seed.status === "REJECTED") {
      await prisma.complaintHistory.create({ data: { complaintId: complaint.id, previousStatus: "INVESTIGATING", newStatus: "REJECTED", changedById: seed.handledById ?? admin.id, notes: seed.resolution, createdAt: terminalAt ?? addHours(createdAt, 8) } });
    }
    if (seed.status === "CANCELLED") {
      await prisma.complaintHistory.create({ data: { complaintId: complaint.id, previousStatus: "ASSIGNED", newStatus: "CANCELLED", changedById: admin.id, notes: "Komplain dibatalkan pelanggan.", createdAt: terminalAt ?? addHours(createdAt, 8) } });
    }

    const targets = seed.priority === "CRITICAL" ? [owner.id, admin.id] : [admin.id, seed.assignedToId ?? cashier.id];
    for (const userId of [...new Set(targets)]) {
      await prisma.notification.create({
        data: {
          userId,
          type: seed.status === "RESOLVED" ? "COMPLAINT_RESOLVED" : seed.priority === "HIGH" || seed.priority === "CRITICAL" ? "COMPLAINT_HIGH_PRIORITY" : "COMPLAINT_CREATED",
          title: `Seed: ${seed.title}`,
          message: `${seed.code} terkait ${order.invoiceNumber}.`,
          referenceType: "COMPLAINT",
          referenceId: complaint.id,
          isRead: index % 3 === 0,
          readAt: index % 3 === 0 ? addHours(createdAt, 4) : null,
          createdAt,
        },
      });
    }
  }
}

async function main() {
  await seedUsers();
  await seedBusinessProfile();
  await seedCustomers();
  await seedServices();
  await seedOrders();
  await seedComplaintsAndNotifications();

  console.log("Seed selesai.");
  console.log("Akun login:");
  console.log(`OWNER    owner@laundry.local    ${password}`);
  console.log(`ADMIN    admin@laundry.local    ${password}`);
  console.log(`CASHIER  cashier@laundry.local  ${password}`);
  console.log(`OPERATOR operator@laundry.local ${password}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

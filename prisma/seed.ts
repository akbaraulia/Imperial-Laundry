import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import type { OrderPaymentStatus, PaymentMethod, PaymentStatus } from "../src/generated/prisma/client";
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

async function main() {
  await seedUsers();
  await seedBusinessProfile();
  await seedCustomers();
  await seedServices();
  await seedOrders();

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

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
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

async function main() {
  await seedUsers();
  await seedBusinessProfile();
  await seedCustomers();
  await seedServices();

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

import { brandConfig } from "@/config/brand";
import type { UserRole } from "@/generated/prisma/client";

type DemoUser = Readonly<{
  name: string;
  email: string;
  role: UserRole;
}>;

export type DemoConfig = Readonly<{
  businessName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  receiptFooter: string;
  loginPassword: string;
  users: readonly DemoUser[];
}>;

function valueOrDefault(value: string | undefined, fallback: string) {
  const normalized = value?.trim();
  return normalized || fallback;
}

const demoUsers: readonly DemoUser[] = [
  { name: "Owner Laundry", email: brandConfig.demoLoginEmail, role: "OWNER" },
  {
    name: "Admin Laundry",
    email: valueOrDefault(process.env.DEMO_ADMIN_EMAIL, "admin@laundryflow.local"),
    role: "ADMIN",
  },
  {
    name: "Kasir Laundry",
    email: valueOrDefault(process.env.DEMO_CASHIER_EMAIL, "cashier@laundryflow.local"),
    role: "CASHIER",
  },
  {
    name: "Operator Laundry",
    email: valueOrDefault(process.env.DEMO_OPERATOR_EMAIL, "operator@laundryflow.local"),
    role: "OPERATOR",
  },
];

export const demoConfig: DemoConfig = Object.freeze({
  businessName: brandConfig.demoBusinessName,
  tagline: valueOrDefault(process.env.DEMO_BUSINESS_TAGLINE, "Bersih, Rapi, Tepat Waktu"),
  address: valueOrDefault(process.env.DEMO_BUSINESS_ADDRESS, "Jl. Contoh No. 10, Kota Demo"),
  phone: valueOrDefault(process.env.DEMO_BUSINESS_PHONE, "0812-0000-0000"),
  email: valueOrDefault(process.env.DEMO_BUSINESS_EMAIL, "hello@demo-laundry.local"),
  receiptFooter: valueOrDefault(
    process.env.DEMO_RECEIPT_FOOTER,
    "Terima kasih telah menggunakan layanan kami.",
  ),
  loginPassword: valueOrDefault(process.env.DEMO_LOGIN_PASSWORD, "LaundryFlow123!"),
  users: demoUsers,
});

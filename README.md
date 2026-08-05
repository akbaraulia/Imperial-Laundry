# LaundryFlow — Laundry Management System (v1.0.0)

> **Commercial Source Code Product**  
> **Launch Price:** USD 39  
> **Target Audience:** Developers, Agencies, Students, and Small Laundry Businesses  

LaundryFlow is a polished, bilingual, white-label laundry management system built with Next.js 16, TypeScript, TailwindCSS v4, Prisma, and SQLite. It provides a complete core operational workflow for managing customer profiles, services, multi-item kilogram and piece orders, status transitions, payments, printable invoices, customer complaints, business analytics reports, notifications, and activity audit logs.

---

## 📸 Key Features

- 🧼 **Core Laundry Workflow:** Multi-item orders, kilogram and piece calculation, automatic invoice numbering, sequential tracking, and lifecycle status transitions (`RECEIVED` → `WASHING` → `DRYING` → `IRONING` → `READY` → `COMPLETED`).
- 🎨 **Runtime White-Label System:** Custom business name, short brand initials, logo, tagline, address, phone, receipt footer, and color palette presets (LaundryFlow Blue, Clean Aqua, Fresh Green, Royal Purple, Warm Orange, Neutral Slate) with live WCAG contrast checking.
- 🌐 **Bilingual Support (ID & EN):** Centralized translation structure for Indonesian (`id`) and English (`en`).
- 💱 **Regional Settings:** Support for IDR and USD currency formatting, date/time formats, and timezones.
- 👥 **Role-Based Access Control (RBAC):** 4 predefined roles (`OWNER`, `ADMIN`, `CASHIER`, `OPERATOR`) with strict permission boundaries.
- 🧾 **Invoices & Receipts:** Printable HTML invoices featuring business branding, customer details, item breakdown, payment status, QR code, and business stamp.
- ⚠️ **Complaint Management:** Track lost/damaged items or late completion complaints with priority badges, compensation approvals, and audit trails.
- 📊 **Business Analytics:** Revenue reports, service performance, customer insights, order distribution, and safe CSV export for Excel.
- 🔒 **Security & Audit Logs:** Passwords hashed with bcrypt, token-based sessions, role restrictions, and audit logs for all critical system actions.

---

## 🛠️ Technology Stack

- **Framework:** Next.js 16 (App Router, Server Actions)
- **Language:** TypeScript 5
- **Styling:** TailwindCSS v4 + Vanilla CSS Design Tokens
- **Database & ORM:** SQLite + Prisma ORM v7.9
- **Icons:** Lucide React
- **Validation:** Zod v4
- **Testing:** Node.js Native Test Runner (`node:test`) + `tsx`

---

## 🚀 Quick Start

### 1. Requirements
- Node.js >= 20.x
- npm >= 10.x

### 2. Installation & Setup
```bash
# Clone or extract the repository
cd laundry-app

# Install dependencies using lockfile
npm install

# Run database migrations
npx prisma migrate dev

# Seed demonstration data
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Demo Credentials

| Role | Email | Password |
|---|---|---|
| **OWNER** | `owner@laundryflow.local` | `LaundryFlow123!` |
| **ADMIN** | `admin@laundryflow.local` | `LaundryFlow123!` |
| **CASHIER** | `cashier@laundryflow.local` | `LaundryFlow123!` |
| **OPERATOR** | `operator@laundryflow.local` | `LaundryFlow123!` |

---

## 📚 Documentation Index

Detailed documentation is available in the `docs/` folder:

- 📖 [Installation Guide](docs/INSTALLATION.md)
- ⚡ [Quick Start Guide](docs/QUICK-START.md)
- ⚙️ [System Configuration](docs/CONFIGURATION.md)
- 🎨 [White-Label Customization Guide](docs/WHITE-LABEL.md)
- 🌐 [Localization & i18n Guide](docs/LOCALIZATION.md)
- 🚀 [Deployment Guide](docs/DEPLOYMENT.md)
- 🐳 [Docker Guide](docs/DOCKER.md)
- 👥 [User Roles & Permission Matrix](docs/USER-ROLES.md)
- 🔄 [Order Workflow & Lifecycle](docs/ORDER-WORKFLOW.md)
- 🛠️ [Troubleshooting Guide](docs/TROUBLESHOOTING.md)
- 🧪 [Fresh Install Verification Report](docs/FRESH-INSTALL-REPORT.md)
- 🛡️ [Security Decisions & Review](docs/SECURITY-DECISIONS.md)

---

## ⚠️ Known Limitations & Disclosures

To ensure transparency for buyers, please note the following technical boundaries of this source code package:

- **No Multi-Tenancy / SaaS Engine:** LaundryFlow is designed as a single-tenant commercial application per installation.
- **No Native Mobile App:** Built as a responsive web application (works on desktop, tablet, and mobile browsers).
- **No Direct Payment Gateway Integration:** Payments are recorded manually or verified via bank transfer / QR proofs within the application.
- **No Native WhatsApp / SMS Gateway:** WhatsApp links open standard `wa.me` phone URLs directly.
- **No Automatic Cloud Backup:** Database backups require standard server/SQLite file snapshot backups.

---

## 📄 License & Support

- **License:** Commercial Source Code License (See [LICENSE](LICENSE) for details).
- **Support Policy:** Standard commercial documentation support included (See [SUPPORT.md](SUPPORT.md)).

# Final System Documentation

Laundry Management System adalah aplikasi monolitik Next.js untuk operasional laundry: user, pelanggan, layanan, pesanan, pembayaran, invoice, komplain, notifikasi, laporan, audit log, dan landing page publik.

## Architecture

- App Router: route UI dan route handler CSV.
- Server Components: data fetching halaman.
- Server Actions: mutasi data.
- Prisma SQLite: persistence.
- Service classes: business workflow.
- Domain classes: pricing, status workflow, policy, report calculation, CSV export.
- FileStorage abstraction: upload gambar lokal.
- RBAC centralized: `src/lib/auth/permission-definitions.ts`.

## Core Flows

Order flow: create order, calculate trusted server-side price, update production status, upload condition photo, record payments, print invoice, complete only when paid or audited override.

Payment flow: cash can be verified immediately by allowed role; transfer/e-wallet needs proof and verification; rejected payments do not count toward paid amount.

Complaint flow: create from order, assign, investigate, wait customer, approve compensation, resolve/reject/cancel with history.

Notification flow: service creates user-targeted notifications for ready orders, overdue orders, pending/verified/rejected payment, complaint creation/assignment/resolution.

Reporting flow: `/reports` aggregates current-month default data and supports filters plus CSV export.

## Audit Strategy

Audit logs record create/update/delete/upload/status/payment/approval/export/override actions without passwords, tokens, file contents, or raw request bodies.

## Security Practices

- Authentication checked by session cookie hash.
- Authorization checked server-side in every action and protected page.
- Upload path and extension validated.
- CSV cells protected from formula injection.
- Raw Prisma errors are not intentionally exposed from forms using redirect error handling.

# Phase 1 - Laundry Management System

## Modul Selesai

1. Project foundation dengan Next.js App Router, TypeScript, Tailwind, ESLint.
2. Prisma SQLite dengan model User, Session, BusinessProfile, Customer, LaundryService, FileAsset, AuditLog.
3. Autentikasi cookie session custom.
4. Role-based access control terpusat.
5. Profil bisnis dan upload aset.
6. Manajemen pelanggan.
7. Manajemen layanan laundry.
8. Manajemen pengguna.
9. Dashboard foundation.
10. Audit log read-only.
11. Seed data idempotent.
12. Validasi server-side Zod.
13. Error handling dengan AppError.
14. Test logic murni.

## Route List

- `/login`
- `/dashboard`
- `/business-profile`
- `/business-profile/edit`
- `/customers`
- `/customers/create`
- `/customers/[id]`
- `/customers/[id]/edit`
- `/services`
- `/services/create`
- `/services/[id]`
- `/services/[id]/edit`
- `/users`
- `/users/create`
- `/users/[id]`
- `/users/[id]/edit`
- `/audit-logs`

## Permission Matrix

| Modul | OWNER | ADMIN | CASHIER | OPERATOR |
| --- | --- | --- | --- | --- |
| Dashboard | Ya | Ya | Ya | Ya |
| Pelanggan lihat | Ya | Ya | Ya | Ya |
| Pelanggan kelola | Ya | Ya | Ya | Tidak |
| Layanan lihat | Ya | Ya | Ya | Ya |
| Layanan kelola | Ya | Ya | Tidak | Tidak |
| Profil bisnis | Ya | Ya | Tidak | Tidak |
| Pengguna | Ya | Tidak | Tidak | Tidak |
| Audit log | Ya | Ya | Tidak | Tidak |

## Database Tables

- `User`: akun sistem, role, status, password hash.
- `Session`: token hash, user, expiry.
- `BusinessProfile`: identitas bisnis laundry.
- `Customer`: data pelanggan dan status aktif.
- `LaundryService`: katalog layanan dan harga Rupiah.
- `FileAsset`: metadata file upload.
- `AuditLog`: catatan aktivitas sistem.

## Upload Architecture

Interface `FileStorage` berada di `src/domain/storage/FileStorage.ts`. Implementasi development memakai `LocalFileStorage` di `src/infrastructure/storage/LocalFileStorage.ts`. `FileAssetService` menangani validasi file, metadata database, audit log, dan replacement file lama.

Direktori upload:

- `public/uploads/business/logo`
- `public/uploads/business/payment-qr`
- `public/uploads/business/stamp`
- `public/uploads/users/avatar`

## Integrasi Phase 2

Phase 2 dapat menambahkan pesanan laundry, pembayaran, komplain, dan delivery. Dashboard sudah menyediakan placeholder “Tersedia pada Phase 2” untuk pesanan hari ini, pesanan aktif, dan pendapatan hari ini. Model pelanggan dan layanan sudah siap direlasikan ke order module tanpa mengubah kontrak utama Phase 1.

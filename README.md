# Laundry Management System

Laundry Management System adalah aplikasi monolitik Next.js untuk operasional internal bisnis laundry. Phase 1 berfokus pada fondasi sistem. Phase 2 menambahkan operasi inti laundry. Phase 3 melengkapi sistem dengan komplain, notifikasi internal, timeline operasional, laporan, CSV export, business-rule hardening, dan dokumentasi final.

## Fitur Phase 1

- Login/logout dengan cookie HTTP-only dan session database.
- Role OWNER, ADMIN, CASHIER, OPERATOR dengan izin terpusat.
- Dashboard dengan data asli dari Prisma.
- Manajemen profil bisnis dan upload logo, QR pembayaran, serta stempel.
- Manajemen pelanggan dengan search, filter, pagination, detail, edit, aktivasi.
- Manajemen layanan laundry dengan search, filter, pagination, detail, edit, aktivasi.
- Manajemen pengguna dengan proteksi OWNER terakhir.
- Audit log read-only untuk aktivitas penting.
- Manajemen pesanan laundry multi-item.
- Kalkulasi harga kilo/satuan dan diskon server-side.
- Workflow status pesanan dan riwayat status.
- Pembayaran tunai, transfer, e-wallet, verifikasi, dan penolakan.
- Invoice print-friendly.
- Seed data akun, pelanggan, layanan, profil bisnis, pesanan, dan pembayaran.

## Teknologi

- Next.js App Router 16
- TypeScript
- React Server Components
- Server Actions
- Prisma ORM 7
- SQLite
- Tailwind CSS 4
- bcryptjs, zod, lucide-react
- Local filesystem upload di `public/uploads`

Aplikasi menggunakan SQLite dan tidak membutuhkan XAMPP atau MySQL.

## Instalasi

```bash
npm install
```

## Environment

Buat `.env` dari contoh berikut:

```bash
cp .env.example .env
```

Isi minimal:

```env
DATABASE_URL="file:./dev.db"
SESSION_COOKIE_NAME="laundry_session"
SESSION_DURATION_HOURS="24"
UPLOAD_MAX_SIZE_MB="5"
```

## Database

```bash
npx prisma generate
npx prisma migrate dev
npm run db:seed
```

Seed login:

| Role | Email | Password |
| --- | --- | --- |
| OWNER | owner@laundry.local | Laundry123! |
| ADMIN | admin@laundry.local | Laundry123! |
| CASHIER | cashier@laundry.local | Laundry123! |
| OPERATOR | operator@laundry.local | Laundry123! |

## Development

```bash
npm run dev
```

Buka `http://localhost:3000`.

Route utama:

- `/` untuk landing page publik Imperial Laundry.
- `/login` untuk masuk ke sistem internal.
- `/dashboard` untuk dashboard operasional setelah login.

Landing page mengambil data `BusinessProfile` untuk nama bisnis, tagline, alamat, kontak, dan logo. Layanan yang tampil di landing page berasal dari `LaundryService` yang berstatus aktif, maksimal 6 layanan.

## Prisma Studio

```bash
npm run db:studio
```

## Production Build

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Struktur Folder

```text
prisma/                 schema dan seed
public/uploads/         penyimpanan file lokal development
docs/                   dokumentasi Phase 1, Phase 2, Phase 3, final system, dan landing page
src/app/                App Router pages, Route Handlers, dan Server Actions
src/components/         layout dan UI reusable
src/domain/             domain pricing, orders, payments, complaints, reports, timeline, storage
src/infrastructure/     implementasi storage lokal
src/lib/                auth, validation, formatter, prisma, constants
src/services/           service classes business logic
tests/                  test logic murni
```

## Dokumentasi Final

- `docs/PHASE-3.md`
- `docs/FINAL-SYSTEM-DOCUMENTATION.md`
- `docs/USER-GUIDE.md`
- `docs/TESTING.md`
- `docs/ERD.md`
- `docs/DEMO-SCENARIO.md`
- `docs/BUSINESS-RULES.md`
- `docs/PERMISSION-MATRIX.md`

## Final Verification

```bash
npm install
npx prisma format
npx prisma validate
npx prisma generate
npx prisma migrate dev --name phase_3_management_intelligence
npm run db:seed
npm run test
npm run typecheck
npm run lint
npm run build
```

## Upload Storage

File upload disimpan secara lokal di `public/uploads`. Metadata disimpan di tabel `FileAsset`. Nama file asli tidak dipercaya; sistem membuat nama acak kriptografis, membatasi MIME type ke JPG/PNG/WebP, menolak file kosong/oversized, dan mencegah path traversal.

## Troubleshooting

- Jika Prisma Client belum ada, jalankan `npx prisma generate`.
- Jika database kosong, jalankan `npm run db:seed`.
- Jika migrasi gagal karena database lama, cek file `prisma/dev.db` dan migrasi di `prisma/migrations`.
- Jika upload gagal, pastikan folder `public/uploads` ada dan `.env` memuat `UPLOAD_MAX_SIZE_MB`.

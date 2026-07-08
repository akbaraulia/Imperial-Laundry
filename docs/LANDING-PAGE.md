# Landing Page Imperial Laundry

## Tujuan

Landing page publik dibuat untuk menampilkan Imperial Laundry sebagai bisnis laundry modern, profesional, bersih, dan terpercaya. Halaman ini ditujukan untuk calon pelanggan, bukan untuk operator internal.

## Route Structure

- `/`: landing page publik.
- `/login`: halaman login internal tetap tersedia.
- `/dashboard`: dashboard operasional tetap dilindungi autentikasi.

Root route tidak lagi redirect otomatis ke `/login` atau `/dashboard`, sehingga bisa dibuka oleh tamu maupun user yang sudah login.

## Component Structure

Komponen landing berada di `src/components/landing`:

- `PublicNavbar.tsx`
- `HeroSection.tsx`
- `TrustStrip.tsx`
- `ServicesSection.tsx`
- `ProcessSection.tsx`
- `BenefitsSection.tsx`
- `FeatureSpotlight.tsx`
- `AboutSection.tsx`
- `ContactSection.tsx`
- `PublicFooter.tsx`

Tombol cetak invoice tetap berada di `src/components/invoice` dan tidak dicampur dengan landing.

## Business Profile Integration

Landing page membaca `BusinessProfile` melalui Prisma di `src/app/page.tsx`. Data yang dipakai:

- `businessName`
- `tagline`
- `address`
- `phone`
- `email`
- `website`
- `logoPath`

Jika data opsional tidak tersedia, halaman memakai fallback aman dan tidak crash.

## Laundry Service Integration

Landing page membaca maksimal 6 layanan aktif dari `LaundryService`. Data yang ditampilkan:

- nama layanan
- tipe Regular atau Express
- satuan Kilogram atau Satuan
- harga Rupiah
- durasi
- deskripsi atau fallback netral

Formatter yang dipakai berasal dari utilitas existing seperti `formatRupiah`, `formatDurationHours`, `serviceTypeLabel`, dan `serviceUnitLabel`.

## Authenticated CTA Behavior

Landing page menggunakan `getCurrentUser`.

- Guest melihat CTA `Masuk`.
- User yang sudah login melihat CTA `Buka Dashboard`.

Landing page tidak menampilkan data role-sensitive.

## Responsive Behavior

Layout dibuat responsif untuk mobile, tablet, desktop kecil, desktop besar, dan layar wide. Navigasi desktop berubah menjadi mobile menu di layar kecil. Service cards, process cards, about, contact, dan footer stack secara rapi di mobile.

## SEO Implementation

Metadata publik didefinisikan di `src/app/page.tsx`:

- title
- description
- Open Graph title
- Open Graph description
- keywords
- robots

LocalBusiness JSON-LD dibuat dari data business profile yang tersedia. Rating, review, jam buka, dan klaim lain tidak dibuat karena tidak ada data sumber.

## Contact Link Generation

Utility berada di `src/lib/landing.ts`.

Nomor Indonesia dinormalisasi dengan aturan:

- karakter non-digit dibuang
- nomor diawali `0` diubah menjadi `62`
- nomor diawali `8` diberi prefix `62`

Jika nomor valid, landing membuat link `tel:` dan `wa.me`. Tidak ada integrasi WhatsApp API.

## Known Future Extensions

- Galeri foto outlet atau hasil laundry jika aset asli tersedia.
- Jam operasional jika field database ditambahkan.
- Testimoni jika data nyata tersedia.
- Halaman layanan detail publik.
- Customer tracking hanya jika Phase berikutnya benar-benar mengimplementasikannya.

Phase 3 tidak mengubah positioning landing page menjadi marketplace. Landing tetap menjadi website publik satu bisnis laundry, sedangkan komplain, notifikasi, laporan, dan timeline tetap berada di dashboard internal.

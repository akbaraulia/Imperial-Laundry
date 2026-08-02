# Laundry Management System - Commercialization Project Brief

> Dokumen ini adalah source of truth awal untuk Product Manager AI/ChatGPT yang mengelola proses komersialisasi Laundry Management System.
>
> Audit terakhir: 2 Agustus 2026. Harga menggunakan USD dan merupakan rekomendasi harga jual source code, bukan estimasi biaya development freelance.

## 1. Instruksi untuk ChatGPT sebagai Product Manager

Anda adalah Product Manager untuk produk source-code bernama sementara **Laundry Management System**. Tujuan utama Anda adalah membawa produk dari development build menjadi produk digital yang mudah dipasang, mudah dikustomisasi, aman, terdokumentasi, dan layak dijual secara global.

Gunakan dokumen ini sebagai baseline. Sebelum menyatakan sebuah target selesai:

1. Periksa implementasi aktual di repository, bukan hanya README atau klaim fitur.
2. Minta bukti acceptance criteria berupa hasil test, build, screenshot desktop/mobile, dan dokumentasi.
3. Jangan menyebut produk sebagai SaaS, multi-tenant, multi-branch, CMS penuh, atau production-ready sebelum kriterianya benar-benar terpenuhi.
4. Prioritaskan blocker keamanan, instalasi, white-labeling, dan kualitas pembeli sebelum menambah fitur besar.
5. Jaga scope setiap release. Satu release harus memiliki tujuan pembeli yang jelas.
6. Setiap backlog item harus memiliki priority, outcome pembeli, acceptance criteria, dependency, risiko, dan dampak terhadap harga jual.
7. Jangan menjanjikan revenue. Gunakan target penjualan sebagai hipotesis yang harus divalidasi.
8. Jangan memberi unlimited lifetime support. Bedakan bug fix, installation support, customization, dan custom development.

Format update mingguan yang diharapkan:

```text
Release target:
Current status:
Completed this week:
Evidence:
Blockers:
Next 3 priorities:
Commercial readiness score:
Recommended list price:
```

## 2. Executive Decision

Produk ini **sudah bagus sebagai aplikasi operasional laundry single-business dan sebagai portfolio source code**, tetapi **belum siap langsung dilempar ke marketplace** dalam kondisi repository sekarang.

Kesimpulan audit:

- Product/functionality maturity: kuat untuk versi pertama.
- Commercial packaging maturity: masih rendah.
- Estimasi commercial readiness saat ini: **50%**.
- Nilai jual wajar dalam kondisi beta/as-is: **USD 39**.
- Harga normal setelah release gate v1.0 selesai: **USD 49** di direct marketplace.
- Jalur tercepat: **launch Gumroad dahulu**, validasi 5-10 pembeli, lalu ajukan ke **CodeCanyon**.
- Jangan mengirim aplikasi ini ke ThemeForest sebagai full system. Produk source-code aplikasi lebih cocok di CodeCanyon.
- Webflow membutuhkan implementasi native Webflow. Source code Next.js ini tidak otomatis menjadi Webflow template.

## 3. Product Positioning

### Posisi utama

Gunakan positioning berikut:

> A white-label laundry operations, POS, order tracking, payment, complaint, and reporting starter system for independent laundries and developers.

Alternatif judul listing:

> LaundryFlow - Laundry Management, POS, Order Tracking & Operations System (Next.js)

Target pembeli utama:

- Developer/freelancer yang ingin menjual implementasi ke bisnis laundry lokal.
- Software agency kecil yang membutuhkan starter code.
- Pemilik laundry yang mempunyai bantuan teknis untuk deployment.
- Mahasiswa/developer yang memerlukan reference project operasional yang lengkap.

Jangan menjadikan pemilik laundry non-teknis sebagai persona utama sebelum tersedia installer, hosted version, backup, dan onboarding yang sangat sederhana.

### Apakah ini CMS?

**Bukan CMS penuh.** Ini adalah **Laundry Management System / operations application** yang mempunyai sebagian kecil kemampuan CMS.

Kemampuan CMS yang sudah ada:

- Mengubah profil bisnis.
- Mengubah logo dan beberapa aset bisnis.
- Mengatur layanan dan harga yang tampil di landing page.
- Landing page mengambil sebagian data dari database.

Kemampuan CMS yang belum ada:

- Editor section/page.
- Pengaturan headline, benefit, FAQ, testimonial, navigation, dan footer secara lengkap.
- Media library umum.
- SEO editor per halaman.
- Blog/content collection.
- Draft, preview, scheduling, dan version history konten.

Bahasa marketing yang aman:

> Includes a dynamic business profile and service-driven public landing page.

Jangan menggunakan klaim "full CMS" saat ini.

### Apakah ini SaaS?

**Belum.** Sistem sekarang adalah aplikasi monolitik, single-tenant, dan ditujukan untuk satu bisnis laundry per instalasi.

SaaS baru boleh diklaim setelah tersedia tenant isolation, subscription/billing, tenant onboarding, tenant-aware authorization, usage limits, plan management, super-admin, observability, backup/restore, dan test isolasi data antar-tenant.

## 4. Current Product Inventory

### Sudah tersedia

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Prisma 7.
- Login/logout dengan session database dan HTTP-only cookie.
- Role OWNER, ADMIN, CASHIER, dan OPERATOR dengan centralized permission.
- Dashboard operasional dengan omzet, order, pembayaran, komplain, notifikasi, dan ringkasan status.
- Profil bisnis, logo, QR pembayaran, dan stempel.
- Manajemen pelanggan dengan search, filter, pagination, status aktif, detail, create, dan edit.
- Manajemen layanan kilogram/satuan, regular/express, durasi, harga, dan status aktif.
- Order multi-item dengan kalkulasi harga server-side dan diskon.
- Workflow order: received, washing, drying, ironing, ready, completed, dan cancelled.
- Riwayat status dan operational timeline.
- Upload bukti/kondisi order dengan validasi file.
- Pembayaran cash, transfer, dan e-wallet; termasuk pending, verification, rejection, partial payment, dan paid status.
- Invoice print-friendly.
- Complaint management dengan priority, assignment, investigation, resolution, compensation approval, attachment, dan history.
- Internal notification center.
- Laporan operasional dan export CSV.
- Audit log untuk aktivitas penting.
- Public landing page yang mengambil profil bisnis dan layanan aktif.
- Seed data untuk demo empat role.
- Dokumentasi sistem, ERD, business rules, permission matrix, user guide, dan demo scenario.
- 20 automated domain/policy tests.

### Hasil verifikasi repository saat audit

- `npm run test`: 20 pass, 0 fail.
- `npm run typecheck`: pass.
- `npm run build`: pass; 21 static pages generated dan seluruh route dynamic terdeteksi.
- `npm run lint`: 0 error, 2 warning.
- `npm audit --omit=dev`: 8 vulnerability, terdiri dari 4 moderate dan 4 high.
- Browser/E2E test: belum tersedia.
- Worktree memiliki satu fix React list-key yang belum masuk commit pada saat audit.

### Kelebihan yang layak dijual

- Domain laundry cukup dalam; bukan CRUD generik yang hanya diganti label.
- Role dan business rule sudah dipisahkan dengan cukup baik.
- Order, payment, complaint, report, dan audit saling terhubung.
- UI internal dan landing page sudah mempunyai identitas visual.
- Dokumentasi engineering lebih lengkap daripada banyak starter project pertama.
- Stack modern dapat menarik buyer developer Next.js.

## 5. Commercial Blockers

### P0 - Wajib sebelum menerima uang pembeli

- Perbaiki seluruh high-severity dependency vulnerability dan jalankan regression test penuh.
- Hilangkan dua lint warning dan jadikan lint zero-warning untuk release.
- Perbaiki mojibake/encoding seperti karakter `â...` dan judul alert yang rusak di dashboard.
- Commit fix React list-key dan pastikan worktree release bersih.
- Hilangkan hardcoded `Imperial Laundry`, `IL`, metadata SEO, footer, copy landing, dan nilai brand lain dari source product.
- Sediakan konfigurasi brand/default demo yang jelas dan mudah diganti.
- Tambahkan `LICENSE`, `CHANGELOG.md`, semantic version `1.0.0`, dan release notes.
- Tentukan lisensi Gumroad yang membatasi satu end-product per license dan melarang redistribusi source as-is.
- Pastikan `.env`, database development, upload demo pribadi, dan credential lokal tidak ikut package release.
- Paksa setup password owner baru atau dokumentasikan penggantian credential pada first install.
- Buat English installation documentation yang bisa diakses publik. CodeCanyon mensyaratkan dokumentasi dasar dalam English berbentuk HTML/PDF.
- Buat release ZIP yang rapi, bukan ZIP mentah repository development.
- Verifikasi install dari mesin/folder kosong dengan langkah yang ditulis untuk buyer pemula.
- Buat live demo read-only/resettable dan jangan gunakan database produksi.
- Jalankan E2E smoke test untuk login, create order, update status, payment, invoice, complaint, report export, dan logout.
- Jalankan visual QA desktop dan mobile; cek overflow, table, modal, print invoice, empty state, loading, dan error state.

### P1 - Sangat disarankan untuk v1.0 global

- White-label settings untuk app name, short name/initial, primary color, locale, currency, timezone, date format, phone country, dan invoice labels.
- English + Indonesian localization tanpa hardcoded UI copy di component.
- PostgreSQL production profile selain SQLite demo/local.
- Object storage adapter untuk S3-compatible storage; local upload tidak cocok untuk banyak platform serverless.
- Production deployment guides minimal untuk VPS/Docker dan satu managed platform.
- Backup/restore guide dan retention policy.
- Password reset dan change-password flow.
- Rate limiting login dan security headers review.
- Error tracking/logging yang tidak membocorkan data sensitif.
- Real browser tests dengan CI.
- Demo content yang legal, generik, dan mudah di-reset.

### P2 - Product growth setelah v1.0

- Customer tracking portal tanpa exposing internal data.
- Email/WhatsApp notification templates dan provider adapters.
- Pickup/delivery address, slot, driver assignment, dan status.
- QR/barcode pada invoice dan order label.
- Expense, cash shift, profit/loss, tax, dan reconciliation.
- Inventory consumables dan low-stock alert.
- Multi-branch dengan strict branch-level authorization.
- PWA/offline-friendly operator experience.
- API/webhook integration.
- SaaS multi-tenant edition sebagai produk terpisah.

## 6. UI Decision

Tidak perlu mengganti seluruh UI. Itu akan membuang investasi yang sudah ada dan menunda validasi pasar.

Yang diperlukan adalah **commercial UI hardening**:

- Pertahankan layout dashboard dan landing page yang sekarang sebagai baseline.
- Ubah warna/brand menjadi configurable dan gunakan demo brand netral.
- Kurangi elemen dekoratif yang membuat dashboard terlalu marketing-like bila mengganggu scanning.
- Pastikan semua tabel, filter, pagination, form, empty state, error state, dan print layout konsisten.
- Hilangkan copy yang terlalu spesifik ke Imperial Laundry.
- Pastikan responsive behavior dibuktikan dengan screenshot, bukan asumsi dari class CSS.
- Tambahkan onboarding/setup checklist, bukan redesign total.
- Siapkan dua preset visual maksimal pada awalnya: Light Professional dan Dark Sidebar. Jangan membuat theme builder sebelum ada pembeli.

## 7. Recommended Pricing Ladder

Tabel berikut mengikuti format cumulative price. Angka menunjukkan **harga jual wajar setelah improvement selesai**, bukan harga tambahan yang ditagihkan otomatis ke buyer lama.

| Stage | Kondisi/Improvement | Readiness | Direct MSRP | Perubahan |
|---|---|---:|---:|---:|
| Current beta | Sistem sekarang, as-is, belum lolos commercial gate | 50% | **$39** | Baseline |
| v1.0 Commercial Core | P0 selesai, aman, clean release, license, English docs, release ZIP, live demo | 70% | **$49** | +$10 |
| v1.1 Bilingual White-label | English + Indonesian, currency/timezone/brand configurable | 78% | **$55** | +$6 |
| v1.2 Production Deployment | PostgreSQL, S3-compatible storage, Docker/VPS guide, backup guide | 84% | **$65** | +$10 |
| v1.3 Customer Tracking | Public tracking/customer portal terbatas, QR invoice/order lookup | 88% | **$75** | +$10 |
| v1.4 Messaging | Email + WhatsApp provider adapters, editable templates, notification log | 90% | **$85** | +$10 |
| v1.5 Pickup & Delivery | Address, delivery slots, assignment, pickup/delivery workflow | 92% | **$95** | +$10 |
| v1.6 Multi-branch | Branch data isolation, branch roles, branch reports, transfer-safe workflows | 95% | **$115** | +$20 |
| v1.7 Finance & Inventory | Expense, cash shift, P&L, consumable stock, reconciliation | 96% | **$129** | +$14 |
| v2 SaaS Edition | True multi-tenancy, plans, billing, super-admin, onboarding, observability | Separate product | **$179** regular direct | +$50 |

Pricing interpretation:

- `Current beta $39` adalah fair value, tetapi bukan rekomendasi untuk launch sebelum P0 selesai.
- Harga bait yang sehat adalah diskon launch terbatas, bukan harga permanen terlalu murah.
- Modul kecil tidak selalu menaikkan harga marketplace secara linear. Buyer membayar kombinasi feature depth, trust, setup quality, documentation, support, dan review.
- Harga tidak termasuk installation service atau customization.

### Harga per channel

| Channel/release | Launch price | Normal price | Catatan |
|---|---:|---:|---|
| Gumroad v1.0 | **$39** | **$49** | Gunakan launch discount 7-14 hari atau untuk 20 buyer pertama. |
| CodeCanyon v1.0 | **$29** | **$39** | Kompetitor laundry saat ini berada sekitar $29-$39; jangan perang harga di bawah $29. |
| Gumroad v1.3-v1.4 | **$59** | **$75-$85** | Cocok setelah customer tracking dan messaging benar-benar matang. |
| CodeCanyon mature edition | **$39-$49** | **$49-$59** | Review dan sales history lebih penting daripada menumpuk fitur. |
| Multi-branch direct | **$89** | **$99-$115** | Bisa dijual sebagai Business Edition atau upgrade. |
| SaaS source regular | **$149** | **$179** | Produk terpisah, bukan sekadar rename current app. |
| Extended license | N/A | **$299-$399** | Untuk use case end users berbayar; sesuaikan dengan aturan channel. |

### Upsell service di luar harga source code

| Service | Harga awal yang wajar |
|---|---:|
| Assisted installation | **$99-$149** |
| Branding + deployment | **$199-$299** |
| Landing page content customization | **$149-$249** |
| Payment/notification provider integration | **$250-$500** per provider |
| Custom operational module | **$400+** berdasarkan scope |
| Priority support | **$19-$29/month** atau **$149/year** |

Jangan bundel customization berat ke harga template. Entry product yang murah harus mengarah ke setup, branding, integration, custom module, atau hosted product di masa depan.

## 8. Marketplace Strategy

### Gumroad - channel pertama

Kelebihan:

- Launch cepat tanpa review teknis marketplace yang panjang.
- Kontrol pricing, coupon, email update, dan bundle.
- Cocok untuk validasi awal dan mengumpulkan feedback pembeli.

Rencana:

1. Selesaikan v1.0 commercial gate.
2. Buat product page English dengan demo video 2-3 menit.
3. Harga launch $39, normal $49.
4. Sertakan source ZIP, English docs, changelog, license, demo credentials, dan support policy.
5. Berikan update gratis untuk bug fix dan minor version dalam lini v1.x.
6. Tawarkan assisted installation dan branding sebagai upsell terpisah.

Catatan ekonomi: direct/profile sales di Gumroad dikenai 10% + $0.50 per transaction, sementara discovery marketplace sales dikenai 30%. Hitung margin setelah payment processing dan support time.

### CodeCanyon - channel kedua

Gunakan CodeCanyon, bukan ThemeForest, karena produk utama adalah source-code application. CodeCanyon meminta source terorganisasi, editable, valid, bebas malicious content, dan mempunyai dokumentasi English yang dapat diakses publik.

Rencana:

1. Launch Gumroad dan perbaiki masalah nyata dari 5-10 pembeli pertama.
2. Siapkan clean install ZIP dan public documentation.
3. Deploy live demo yang stabil dan reset berkala.
4. Buat cover 3:2, minimal 1170x780; siapkan minimal 3 preview images yang menunjukkan produk aktual.
5. Mulai regular license $29 atau $39 sesuai kedalaman v1.0 saat submit.
6. Jika menawarkan support, siapkan kemampuan untuk memberikan minimal 6 bulan support sesuai kebijakan Envato.

Per 1 Juli 2026, Envato menggunakan model non-exclusive dengan standard author fee 50% dari item price. Jangan menyamakan list price dengan pendapatan bersih.

### Webflow - produk terpisah

Webflow Marketplace dapat dipakai hanya jika landing page dibangun ulang secara native di Webflow dan memenuhi quality rubric/submission requirements Webflow.

Jangan menjual ZIP Next.js ini sebagai Webflow template. Pilihan realistis:

- Port landing page publik menjadi Webflow laundry website template.
- Jadikan dashboard screenshot hanya sebagai marketing context, bukan bagian template Webflow.
- Harga awal native Webflow template: **$49**, lalu **$59-$79** untuk multi-page/CMS version.

Webflow laundry/cleaning templates saat audit banyak berada pada rentang $49-$79, dengan premium multi-layout dapat lebih tinggi.

## 9. 90-Day Realistic Roadmap

Asumsi: satu developer utama, bekerja konsisten part-time sampai full-time, tanpa menambah SaaS/multi-branch ke v1.0.

### Day 1-14 - Release hardening

- Fix dependency vulnerabilities.
- Fix lint, encoding, key warning, dan visual regression yang ditemukan.
- Centralize branding/configuration.
- Add license, changelog, support policy, and release process.
- Produce clean install package.
- Create English install/customization documentation.

Exit criteria: fresh install berhasil, test/typecheck/lint/build/audit gate diterima, dan tidak ada P0 issue terbuka.

### Day 15-30 - Product proof

- Add Playwright E2E smoke tests.
- Test desktop/mobile dan invoice printing.
- Deploy resettable live demo.
- Record demo video dan ambil screenshot listing.
- Create Gumroad product page, FAQ, license summary, and support boundary.
- Soft launch ke 10-20 calon buyer relevan.

Exit criteria: v1.0 Gumroad live dan setup success dapat direproduksi dari dokumentasi.

### Day 31-60 - Feedback release

- Triage pertanyaan dan bug dari pembeli pertama.
- Release v1.0.1/v1.0.2 jika dibutuhkan.
- Implement bilingual white-label sebagai v1.1 tanpa merombak seluruh UI.
- Publish public documentation and changelog.
- Kumpulkan testimonial hanya dari pembeli nyata.

Exit criteria: minimal 5 paid buyers, minimal 3 successful installations, zero unresolved P0 bug, dan median first response support di bawah 48 jam.

### Day 61-90 - Marketplace expansion

- Finalize CodeCanyon submission package.
- Submit listing dengan live demo dan preview assets.
- Mulai customer tracking module jika support load terkendali.
- Validasi demand untuk Webflow landing template melalui waitlist/preorder interest, bukan langsung porting.

Exit criteria: CodeCanyon submitted/approved atau feedback review terdokumentasi; backlog v1.2 dipilih berdasarkan buyer evidence.

## 10. Success Metrics

Target awal yang realistis, bukan jaminan:

- Time-to-first-public-release: 30 hari.
- Fresh installation time: maksimal 15 menit setelah prerequisites tersedia.
- Setup success rate dari dokumentasi: minimal 90% pada 10 percobaan/buyer awal.
- P0 security/functional bug pada release: 0.
- Refund rate: di bawah 5%.
- First support response: di bawah 48 jam pada hari kerja.
- Paid buyers dalam 60 hari setelah launch: 5-10.
- Gross merchandise value pertama: $500 dalam 90-120 hari setelah launch.
- Conversion page target awal: 1-3%, lalu diperbaiki berdasarkan traffic nyata.
- Upsell assisted setup/branding: 10-20% dari buyer, jika demand ada.

## 11. Definition of Done untuk Release Komersial

Sebuah release hanya boleh dipublikasikan bila:

- Semua acceptance criteria release terpenuhi.
- Test, typecheck, lint, dan production build pass.
- Dependency audit telah ditinjau dan tidak ada vulnerability high/critical yang belum mempunyai documented decision.
- Fresh install diverifikasi dari release ZIP, bukan working directory developer.
- Database migration dan seed demo bekerja.
- Tidak ada secret atau data pribadi dalam package.
- English docs dan changelog sudah sesuai version.
- Desktop/mobile critical flows sudah diverifikasi.
- Live demo sesuai dengan release package.
- License dan support policy terlihat sebelum pembelian.
- Release artifact mempunyai checksum dan version yang jelas.
- Git tag/release commit dapat dilacak.

## 12. Product Packaging Checklist

Isi ZIP buyer yang disarankan:

```text
laundry-management-system-v1.0.0/
  application/
  documentation/
    index.html
    assets/
  LICENSE.txt
  CHANGELOG.md
  README-FIRST.txt
  RELEASE-NOTES.md
```

Jangan sertakan:

- `.env`
- `.git/`
- `.next/`
- `node_modules/`
- database development dengan data pribadi
- upload lokal development
- cache/test artifact
- credential pribadi

## 13. Recommended Product Line

Jangan memasukkan semua ide ke satu SKU selamanya. Gunakan product ladder:

- **LaundryFlow Starter**: single-business core, $49 direct.
- **LaundryFlow Business**: customer tracking, messaging, pickup/delivery, $79-$99 direct.
- **LaundryFlow Multi-Branch**: branch operations and reporting, $115-$129 direct.
- **LaundryFlow SaaS Starter**: true multi-tenant source, mulai $179 direct.
- **LaundryFlow Webflow**: native marketing website template, $49-$79; produk terpisah.
- **Services**: installation, branding, deployment, integration, dan custom modules.

Produk pertama berfungsi sebagai entry point yang memberi nilai nyata. Jangan sengaja dibuat rusak atau terlalu terbatas. Buyer yang puas adalah funnel terbaik untuk membeli implementation service dan produk lanjutan.

## 14. Risks to Control

- **Support trap:** harga terlalu murah tetapi buyer memerlukan bantuan instalasi panjang.
- **Feature race:** mengejar kompetitor yang memiliki puluhan fitur tanpa memperkuat installability dan trust.
- **Premature SaaS:** multi-tenancy mengubah security model dan tidak boleh diperlakukan sebagai fitur kecil.
- **Serverless mismatch:** SQLite dan local filesystem tidak persisten di banyak deployment platform.
- **Hardcoded localization:** terjemahan UI saja tidak cukup bila currency, timezone, phone, invoice, dan validation masih Indonesia-only.
- **License ambiguity:** buyer tidak tahu apakah boleh menggunakan untuk client, menjual hosted service, atau redistribusi source.
- **Demo abuse:** public demo yang dapat mengubah password/data akan cepat rusak.
- **Underpricing:** harga di bawah $29 menarik support-heavy buyers dan meninggalkan margin terlalu kecil.
- **Overpromising:** menyebut CMS/SaaS/multi-branch sebelum implementasi akan menaikkan refund dan merusak review.

## 15. Market Evidence and References

- [Envato Code Item Preparation & Technical Requirements](https://help.author.envato.com/hc/en-us/articles/360000471583-Code-Item-Preparation-Technical-Requirements)
- [Envato Item Presentation Requirements](https://help.author.envato.com/hc/en-us/articles/360000424863-Item-Presentation-Requirements)
- [Envato Pricing Your Items Responsibly](https://help.author.envato.com/hc/en-us/articles/360000472343-Pricing-Your-Items-Responsibly)
- [Envato Item Support Best Practices](https://help.author.envato.com/hc/en-us/articles/360000471703-Item-Support-Best-Practices)
- [Gumroad Pricing](https://gumroad.com/pricing)
- [Webflow Template Submission Guidelines](https://webflow.com/templates/submission-guidelines)
- [CodeCanyon competitor: CleanCloth Manager, $39 regular at audit](https://codecanyon.net/item/laundry-management-system/52255496)
- [CodeCanyon competitor: iLaundry Node.js, $29 regular at audit](https://codecanyon.net/item/ilaundry-dry-cleaning-laundry-service-booking-with-pos-single-multi-branch-complete-solution/43366743)
- [Webflow laundry/cleaning template search](https://webflow.com/templates/search/laundry-service)

## 16. Immediate Next Three Actions

1. Buat **v1.0 Commercial Hardening** sebagai milestone; jangan mulai multi-branch atau SaaS.
2. Selesaikan P0: security dependency, encoding/lint/key issue, white-label baseline, license, English docs, clean package, E2E, dan live demo.
3. Launch Gumroad di $39 untuk early buyers, naikkan ke $49 setelah 20 buyer atau 14 hari, lalu gunakan feedback nyata untuk CodeCanyon submission.


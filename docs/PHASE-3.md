# Phase 3 - Management Intelligence

Phase 3 menyelesaikan sistem fungsional UAS dengan modul komplain, notifikasi internal, timeline operasional, laporan, CSV export, aturan bisnis final, seed data, dan pengujian tambahan.

## Modul Utama

- Komplain pelanggan: daftar, pencarian, filter, pembuatan, assignment, status workflow, kompensasi, lampiran, history.
- Notifikasi internal: notifikasi per pengguna, badge belum dibaca, daftar notifikasi, mark read, lazy overdue order dispatch.
- Timeline operasional: menggabungkan status pesanan, lampiran, pembayaran, dan aktivitas komplain.
- Laporan: ringkasan pesanan, omzet terverifikasi, performa layanan, pelanggan, komplain, keterlambatan, kompensasi.
- CSV export: route handler aman dengan BOM UTF-8, escaping, dan proteksi formula injection.
- Business rules: unpaid completion guard, override audited, completed/cancelled protection, verified payment immutability, terminal complaint lock.

## Migration

Migration Phase 3:

```bash
npx prisma migrate dev --name phase_3_management_intelligence
```

Model baru: `Complaint`, `ComplaintAttachment`, `ComplaintHistory`, `Notification`.

Enum baru: `ComplaintCategory`, `ComplaintPriority`, `ComplaintStatus`, `ComplaintAttachmentCategory`, `NotificationType`, `NotificationReferenceType`.

## Seed

Seed menambahkan 12 komplain realistis, history, kompensasi campuran, komplain kritis/high priority, dan notifikasi read/unread.

## Known Limitations

- Notifikasi bersifat internal dan tidak memakai WebSocket.
- Overdue notification dibuat lazy saat topbar atau halaman notifikasi dibuka.
- Export laporan memakai CSV, bukan PDF.
- Lampiran komplain memakai image JPG/PNG/WebP sesuai storage existing.

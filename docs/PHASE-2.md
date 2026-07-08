# Phase 2 - Core Laundry Operations

## Modul Selesai

- Pesanan laundry multi-item.
- Kalkulasi harga server-side untuk kilo dan satuan.
- Diskon nominal dan persentase.
- Invoice number `LDY-YYYYMMDD-XXXX`.
- Workflow status dan status history.
- Upload lampiran pesanan.
- Pembayaran tunai, transfer bank, dan e-wallet.
- Verifikasi, penolakan, dan pembatalan pembayaran.
- Invoice print-friendly.
- Dashboard operasional.
- Integrasi riwayat pesanan pada customer detail.
- Integrasi statistik pemakaian pada service detail.

## Database Additions

Enum baru: `OrderStatus`, `OrderPaymentStatus`, `PaymentStatus`, `PaymentMethod`, `OrderAttachmentCategory`, `DiscountType`.

Model baru: `Order`, `OrderItem`, `OrderStatusHistory`, `OrderAttachment`, `Payment`.

## Order Lifecycle

Alur normal:

```text
RECEIVED -> WASHING -> DRYING -> IRONING -> READY -> COMPLETED
```

`COMPLETED` dan `CANCELLED` terminal. Setiap perubahan status membuat `OrderStatusHistory` dan `AuditLog`.

## Payment Lifecycle

- `CASH`: dapat langsung `VERIFIED` saat dicatat role berizin.
- `BANK_TRANSFER`: default `PENDING`, wajib bukti pembayaran.
- `EWALLET`: default `PENDING`, wajib bukti pembayaran.
- Hanya `VERIFIED` yang menghitung `paidAmount`.

## Upload Categories

`RECEIVED_CONDITION`, `DAMAGE`, `BEFORE_PROCESS`, `AFTER_PROCESS`, `PAYMENT_PROOF`, `OTHER`.

## Permission Matrix

| Fitur | OWNER | ADMIN | CASHIER | OPERATOR |
| --- | --- | --- | --- | --- |
| View orders | Ya | Ya | Ya | Ya |
| Create orders | Ya | Ya | Ya | Tidak |
| Update orders | Ya | Ya | Ya | Tidak |
| Update status | Ya | Ya | Tidak | Ya |
| Manage payments | Ya | Ya | Ya | Tidak |
| Verify payments | Ya | Ya | Tidak | Tidak |
| Upload attachments | Ya | Ya | Tidak | Ya |
| View invoices | Ya | Ya | Ya | Ya |
| Operational dashboard | Ya | Ya | Ya | Ya |

## Routes

- `/orders`
- `/orders/create`
- `/orders/[id]`
- `/orders/[id]/edit`
- `/orders/[id]/invoice`

## Invoice Behavior

Invoice menampilkan identitas bisnis, pelanggan, item layanan, total, pembayaran, QR pembayaran bila belum lunas, dan stempel bila tersedia. Cetak memakai browser print dan CSS print menyembunyikan navigasi.

## Dashboard Metrics

Dashboard menampilkan pesanan hari ini, pesanan aktif, siap diambil, terlambat, belum lunas, pembayaran menunggu verifikasi, omzet hari ini, dan omzet bulan ini. Omzet menggunakan pembayaran `VERIFIED` berdasarkan `verifiedAt`.

## Business Rules

- Harga order dihitung ulang di server.
- Harga item disimpan sebagai snapshot.
- Estimasi selesai memakai durasi layanan terlama.
- Total baru tidak boleh lebih rendah dari pembayaran terverifikasi.
- Pembayaran tidak boleh melebihi sisa tagihan.

## Phase 3 Extension Points

- Komplain pelanggan sudah diimplementasikan pada Phase 3.
- Notifikasi internal sudah diimplementasikan pada Phase 3.
- Laporan lanjutan dan CSV export sudah diimplementasikan pada Phase 3.
- Delivery internal, marketplace, public tracking, dan payment gateway tetap di luar scope UAS ini.

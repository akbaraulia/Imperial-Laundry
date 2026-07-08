# User Guide Phase 2

## Membuat Pesanan

1. Buka `Pesanan`.
2. Klik `Buat Pesanan`.
3. Pilih pelanggan aktif.
4. Pilih tanggal diterima.
5. Tambahkan satu atau beberapa item layanan.
6. Untuk layanan kilogram, isi berat.
7. Untuk layanan satuan, isi jumlah.
8. Tambahkan diskon bila ada.
9. Klik `Simpan Pesanan`.

Subtotal di form hanya bantuan visual. Sistem tetap menghitung ulang harga di server.

## Upload Foto Kondisi

1. Buka detail pesanan.
2. Pada bagian `Lampiran`, pilih kategori.
3. Pilih file JPG, PNG, atau WebP.
4. Klik `Unggah Lampiran`.

## Update Status Laundry

Detail pesanan hanya menampilkan status berikutnya yang valid. Setiap update membuat timeline status dan audit log.

## Mencatat Pembayaran

1. Buka detail pesanan.
2. Pada bagian `Pembayaran`, pilih metode.
3. Isi jumlah.
4. Upload bukti untuk transfer atau e-wallet.
5. Klik `Catat Pembayaran`.

Tunai dapat langsung terverifikasi. Transfer dan e-wallet menunggu verifikasi.

## Verifikasi Dan Penolakan

OWNER dan ADMIN dapat klik `Verifikasi` pada pembayaran menunggu. Untuk penolakan, isi alasan lalu klik `Tolak`.

## Invoice

1. Buka detail pesanan.
2. Klik `Invoice`.
3. Klik `Cetak` atau gunakan dialog print browser.

## Filter Pesanan

Halaman `Pesanan` mendukung pencarian invoice, pelanggan, kode pelanggan, telepon, status proses, status pembayaran, layanan, dan urutan.

## Pesanan Terlambat

Pesanan dianggap terlambat bila waktu sekarang melewati estimasi selesai dan status belum `COMPLETED` atau `CANCELLED`.

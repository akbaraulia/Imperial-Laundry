# User Guide Phase 1

## Login

1. Buka `/login`.
2. Masukkan email dan kata sandi seed.
3. Klik `Masuk`.

Pesan error login sengaja umum: `Email atau kata sandi tidak valid.`

## Logout

Klik tombol `Keluar` di kanan atas. Session database akan dihapus dan cookie dibersihkan.

## Mengelola Pelanggan

1. Buka `Pelanggan`.
2. Gunakan pencarian untuk kode, nama, telepon, atau email.
3. Gunakan filter status aktif/nonaktif.
4. Klik `Tambah Pelanggan` untuk membuat data.
5. Klik `Detail` untuk melihat profil pelanggan.
6. Klik `Ubah` untuk mengedit.
7. Klik `Nonaktifkan` atau `Aktifkan` untuk soft activation.

## Mengelola Layanan

1. Buka `Layanan Laundry`.
2. Gunakan pencarian kode atau nama layanan.
3. Filter berdasarkan tipe, satuan, dan status.
4. Tambah atau ubah layanan melalui form.
5. Harga disimpan sebagai integer Rupiah.

## Mengelola Pengguna

Hanya OWNER yang dapat membuka modul `Pengguna`.

1. Buka `Pengguna`.
2. Tambahkan akun dengan nama, email, password, role, dan status.
3. Edit akun untuk mengubah data atau reset password.
4. Sistem menolak penonaktifan OWNER terakhir.

## Update Profil Bisnis

1. Buka `Profil Bisnis`.
2. Klik `Ubah Profil`.
3. Isi identitas bisnis.
4. Upload logo, QR pembayaran, atau stempel jika diperlukan.
5. Klik `Simpan Profil`.

## Upload Logo, QR, Stempel

Format yang diterima:

- JPG
- PNG
- WebP

SVG, HTML, JavaScript, PHP, file kosong, dan file melebihi batas konfigurasi akan ditolak.

## Melihat Audit Log

OWNER dan ADMIN dapat membuka `Audit Log`. Data bersifat read-only dan dapat difilter berdasarkan aksi, entitas, pengguna, dan tanggal.

## Lanjut ke Phase 2

Panduan pesanan, pembayaran, lampiran, dan invoice tersedia di `docs/USER-GUIDE-PHASE-2.md`.

## Prisma Studio

Jalankan:

```bash
npm run db:studio
```

Gunakan Prisma Studio hanya untuk inspeksi development. Audit log tidak diedit melalui UI aplikasi.

# Business Rules

- Pesanan selesai hanya boleh ketika `remainingAmount` nol.
- OWNER/ADMIN dengan `OVERRIDE_ORDER_RULES` boleh menyelesaikan pesanan belum lunas dengan alasan audit.
- Pesanan completed/cancelled tidak dapat diedit.
- Pesanan cancelled tidak menerima pembayaran baru atau status produksi baru.
- Pembayaran verified immutable dan tidak boleh dibatalkan melalui flow normal.
- Pelanggan dan layanan inactive tidak tersedia untuk pesanan baru.
- Komplain terminal (`RESOLVED`, `REJECTED`, `CANCELLED`) tidak dapat diubah.
- Kompensasi tidak boleh negatif dan dibatasi `MAX_COMPLAINT_COMPENSATION`.
- ADMIN menyetujui kompensasi sampai Rp100.000; di atas itu OWNER.
- Komplain dengan kompensasi harus approved sebelum resolved.
- Komplain kritis hanya ditangani OWNER/ADMIN.
- Revenue report hanya menghitung pembayaran `VERIFIED` berdasarkan tanggal `verifiedAt`.
- Average order value memakai total pesanan non-cancelled.
- Complaint rate memakai pesanan non-cancelled yang memiliki minimal satu komplain.
- Late rate memakai pesanan selesai terlambat atau pesanan aktif yang sudah lewat estimasi.

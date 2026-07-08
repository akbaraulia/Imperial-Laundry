# Dokumentasi OOP

## Encapsulation

Business logic tidak ditaruh langsung di JSX. Contoh: pembuatan pelanggan dibungkus di `CustomerService`.

```ts
export class CustomerService {
  async create(input: unknown, actorId: number) {
    const data = customerSchema.parse(input);
    const customer = await prisma.customer.create({
      data: { ...data, customerCode: await this.generateCustomerCode() },
    });
    return customer;
  }
}
```

## Abstraction

Upload file memakai interface `FileStorage` di `src/domain/storage/FileStorage.ts`.

```ts
export interface FileStorage {
  save(file: File, directory: string): Promise<StoredFile>;
  delete(path: string): Promise<void>;
}
```

## Interface Implementation

`LocalFileStorage` mengimplementasikan `FileStorage`. Jika nanti storage pindah ke cloud, service tidak perlu berubah selama kontrak interface sama.

```ts
export class LocalFileStorage implements FileStorage {
  async save(file: File, directory: string): Promise<StoredFile> {
    // simpan ke public/uploads
  }
}
```

## Polymorphism

`FileAssetService` menerima dependency `FileStorage`. Implementasi bisa diganti dengan class lain.

```ts
constructor(private readonly storage: FileStorage = new LocalFileStorage()) {}
```

## Single Responsibility

- `AuthService`: login/logout dan session database.
- `UserService`: pembuatan user, update user, owner protection.
- `CustomerService`: kode pelanggan, create/update/activation.
- `LaundryServiceService`: kode layanan, create/update/activation.
- `BusinessProfileService`: profil bisnis dan file replacement.
- `FileAssetService`: validasi file, simpan file, metadata upload.
- `AuditLogService`: pencatatan audit.

## Storage Replaceable

`FileStorage` membuat sistem upload tidak bergantung langsung ke filesystem. Saat produksi ingin memakai S3 atau storage lain, cukup buat class baru misalnya `S3FileStorage` yang memiliki method `save` dan `delete`.

## Monolithic Next.js

Project ini monolitik: UI, Server Actions, service classes, Prisma, dan auth berada dalam satu repository Next.js. Tidak ada Express/Nest/backend terpisah. Server Components mengambil data langsung dari Prisma, sedangkan mutasi lewat Server Actions.

## Lokasi File Penting

- Auth: `src/lib/auth/*`, `src/services/AuthService.ts`
- RBAC: `src/lib/auth/permission-definitions.ts`, `src/lib/auth/permissions.ts`
- Prisma: `src/lib/prisma.ts`, `prisma/schema.prisma`
- Upload: `src/domain/storage/FileStorage.ts`, `src/infrastructure/storage/LocalFileStorage.ts`, `src/services/FileAssetService.ts`
- Services: `src/services/*`
- Server Actions: `src/app/actions/*`

## Phase 2 Pricing Abstraction

Phase 2 menambahkan kalkulasi harga berbasis strategi di `src/domain/pricing`.

```ts
export interface PriceCalculator {
  calculate(input: PriceCalculationInput): PriceCalculationResult;
}
```

`KilogramPriceCalculator` menghitung `weightKg x unitPrice`, sedangkan `PiecePriceCalculator` menghitung `quantity x unitPrice`. `PricingFactory` memilih implementasi berdasarkan `LaundryService.unit`.

```ts
export class PricingFactory {
  static create(unit: ServiceUnit): PriceCalculator {
    return unit === "KILOGRAM" ? new KilogramPriceCalculator() : new PiecePriceCalculator();
  }
}
```

Harga layanan Express tidak dikalikan lagi karena `LaundryService.price` sudah dianggap sebagai tarif final layanan tersebut. `serviceType` dipakai untuk label dan operasional.

## Phase 2 Order And Payment Domain

`OrderStatusManager` di `src/domain/orders/OrderStatusManager.ts` mengatur transisi status dan terminal state. `PaymentSummaryCalculator` di `src/domain/payments/PaymentSummaryCalculator.ts` hanya menghitung pembayaran `VERIFIED`.

`LaundryOrderService` menyimpan snapshot `unitPrice` dan `subtotal` pada `OrderItem`, sehingga perubahan harga layanan tidak mengubah histori transaksi. `PaymentService` mengenkapsulasi pencatatan, verifikasi, penolakan, pembatalan, dan rekalkulasi status pembayaran.

## Phase 3 Complaint, Notification, And Reporting Domain

- `src/domain/complaints/ComplaintStatusManager.ts` mengatur state transition komplain dan terminal state.
- `src/domain/complaints/ComplaintPolicy.ts` mengenkapsulasi batas kompensasi, role approval, critical complaint handling, dan terminal lock.
- `src/domain/orders/OrderPolicy.ts` memisahkan aturan completion, override, dan proteksi completed/cancelled order dari JSX.
- `src/domain/payments/PaymentPolicy.ts` menjaga verified payment immutable dan mencegah pembayaran pada pesanan batal atau overpayment.
- `src/domain/reports/ReportCalculator.ts` menyimpan formula revenue, AOV, processing time, complaint rate, late rate, dan kompensasi.
- `src/domain/reports/CsvExporter.ts` mengurus escaping CSV, BOM UTF-8, dan proteksi formula injection.
- `src/services/ComplaintService.ts` mengorkestrasi transaksi komplain, history, audit, dan notifikasi.
- `src/services/NotificationService.ts` mengelola notifikasi internal per pengguna.
- `src/services/OperationalTimelineService.ts` menggabungkan aktivitas order, payment, attachment, dan complaint ke timeline operasional.
- `src/services/ReportService.ts` mengumpulkan data laporan dan mendelegasikan kalkulasi ke domain class.

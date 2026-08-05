-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_BusinessProfile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "businessName" TEXT NOT NULL,
    "shortName" TEXT DEFAULT 'LF',
    "tagline" TEXT,
    "address" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "website" TEXT,
    "taxNumber" TEXT,
    "logoPath" TEXT,
    "paymentQrPath" TEXT,
    "stampPath" TEXT,
    "receiptFooter" TEXT,
    "primaryColor" TEXT NOT NULL DEFAULT '#1D4ED8',
    "secondaryColor" TEXT NOT NULL DEFAULT '#0B1736',
    "accentColor" TEXT NOT NULL DEFAULT '#C4A052',
    "backgroundColor" TEXT NOT NULL DEFAULT '#F8F6F0',
    "surfaceColor" TEXT NOT NULL DEFAULT '#FFFFFF',
    "textColor" TEXT NOT NULL DEFAULT '#0F172A',
    "themePreset" TEXT NOT NULL DEFAULT 'LAUNDRYFLOW_BLUE',
    "locale" TEXT NOT NULL DEFAULT 'id',
    "currency" TEXT NOT NULL DEFAULT 'IDR',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Jakarta',
    "dateFormat" TEXT NOT NULL DEFAULT 'DD/MM/YYYY',
    "timeFormat" TEXT NOT NULL DEFAULT '24h',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_BusinessProfile" ("address", "businessName", "createdAt", "email", "id", "logoPath", "paymentQrPath", "phone", "receiptFooter", "stampPath", "tagline", "taxNumber", "updatedAt", "website") SELECT "address", "businessName", "createdAt", "email", "id", "logoPath", "paymentQrPath", "phone", "receiptFooter", "stampPath", "tagline", "taxNumber", "updatedAt", "website" FROM "BusinessProfile";
DROP TABLE "BusinessProfile";
ALTER TABLE "new_BusinessProfile" RENAME TO "BusinessProfile";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

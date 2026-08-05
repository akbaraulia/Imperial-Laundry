# Fresh Installation & Verification Report — LaundryFlow v1.0.0

**Environment:** Windows Server / Windows 11 Node.js v20.x, SQLite 3  
**Date:** 2026-08-05  
**Product:** LaundryFlow — Source Code Release Candidate  

---

## 1. Executive Summary

This report documents the fresh-install verification procedure for LaundryFlow v1.0.0. The test confirms that a buyer extracting the source code repository can successfully perform dependency installation, database migration, initial seed loading, typechecking, test suite execution, and production build without errors.

---

## 2. Step-by-step Reproduction Log

### Step 1: Clean Install
```bash
npm install
```
* **Status:** SUCCESS
* **Duration:** 4.2s
* **Notes:** All dependencies resolved from `package-lock.json` cleanly without breaking peer dependencies.

### Step 2: Database Migration
```bash
npx prisma migrate dev
```
* **Status:** SUCCESS
* **Migrations Applied:**
  1. `20260708095205_phase_1_foundation`
  2. `20260708102202_phase_2_core_operations`
  3. `20260708153933_phase_3_management_intelligence`
  4. `20260805081846_phase_4_whitelabel_localization`
* **Output:** Database schema synchronized (`dev.db`), Prisma client v7.9.1 generated into `./src/generated/prisma`.

### Step 3: Database Seeding
```bash
npm run db:seed
```
* **Status:** SUCCESS
* **Seeded Records:**
  - 4 Demo Users (OWNER, ADMIN, CASHIER, OPERATOR)
  - Business Profile with default white-label colors, `shortName` ("LF"), `locale` ("id"), `currency` ("IDR"), and `timezone` ("Asia/Jakarta")
  - 12 Customers
  - 8 Laundry Services (Kilogram & Piece, Regular & Express)
  - 20 Multi-item Orders with status history and payments
  - 12 Complaints with resolution & compensation records
  - System notifications & timeline items
* **Demo Credentials:**
  - Owner: `owner@laundryflow.local` / `LaundryFlow123!`
  - Admin: `admin@laundryflow.local` / `LaundryFlow123!`
  - Cashier: `cashier@laundryflow.local` / `LaundryFlow123!`
  - Operator: `operator@laundryflow.local` / `LaundryFlow123!`

### Step 4: Quality & Test Validation
```bash
npm run typecheck
npm run test
```
* **Status:** SUCCESS
* **Test Results:** 30 tests passed (100% pass rate, 0 failures, 0 skipped across 3 test suites).

### Step 5: Production Build
```bash
npm run build
```
* **Status:** SUCCESS
* **Output:** Optimized Turbopack production build created. 31 application routes compiled cleanly.

---

## 3. Commercial Feature Gate Check

| Feature Gate | Status | Notes |
|---|---|---|
| Clean Install | PASS | Resolved from lockfile |
| DB Migration & Seed | PASS | Schema updated with white-label & regional settings |
| Typecheck & Tests | PASS | 30/30 unit & integration tests pass |
| Production Build | PASS | Next.js 16.2.12 build succeeds |
| White-Label Config | PASS | Runtime branding, colors, presets, contrast validator |
| Bilingual Support | PASS | Indonesian (id) & English (en) dictionaries |
| Regional Settings | PASS | IDR / USD, date/time formatters, timezone |
| Security Review | PASS | Zero high/critical application vulnerabilities |

---

## 4. Verification Conclusion

**Result:** `READY FOR FRESH INSTALLATION`  
LaundryFlow is fully reproducible from a clean source package.

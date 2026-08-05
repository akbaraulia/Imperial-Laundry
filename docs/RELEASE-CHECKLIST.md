# Release Checklist — LaundryFlow v1.0.0

Launch Price: **USD 39**  
Release Date: **2026-08-05**  

---

## 30 Launch Release Gates Verification

| # | Release Gate | Status | Evidence |
|:---:|---|:---:|---|
| 1 | Clean install succeeds (`npm install`) | ✅ PASS | Verified via fresh install test |
| 2 | Database migration succeeds (`npx prisma migrate dev`) | ✅ PASS | `20260805081846_phase_4_whitelabel_localization` applied |
| 3 | Seed succeeds (`npm run db:seed`) | ✅ PASS | 4 demo roles, customers, orders, complaints seeded |
| 4 | Development start succeeds (`npm run dev`) | ✅ PASS | Next.js server running |
| 5 | Production build succeeds (`npm run build`) | ✅ PASS | 31 routes compiled cleanly |
| 6 | Production start succeeds (`npm run start`) | ✅ PASS | Standalone build validated |
| 7 | Lint passes (`npm run lint`) | ✅ PASS | 0 ESLint errors |
| 8 | Typecheck passes (`npm run typecheck`) | ✅ PASS | 0 TypeScript errors |
| 9 | Unit/integration tests pass (`npm run test`) | ✅ PASS | 30/30 tests pass |
| 10 | Critical workflow tests pass | ✅ PASS | Node test suite covering status, pricing, policy |
| 11 | Login works | ✅ PASS | Bcrypt password verification & token hashing |
| 12 | Role restrictions work | ✅ PASS | OWNER, ADMIN, CASHIER, OPERATOR enforced |
| 13 | Customer flow works | ✅ PASS | Customer code generation, CRUD |
| 14 | Service flow works | ✅ PASS | Kilogram & Piece service pricing calculations |
| 15 | Order flow works | ✅ PASS | Multi-item order creation, sequential tracking |
| 16 | Payment flow works | ✅ PASS | CASH, BANK_TRANSFER, EWALLET, partial payment |
| 17 | Invoice works | ✅ PASS | White-label branding, QR code, stamp, regional currency |
| 18 | Branding settings persist | ✅ PASS | Database storage, live WCAG contrast checking |
| 19 | Language switching works | ✅ PASS | Dictionaries for Indonesian (`id`) and English (`en`) |
| 20 | ID and EN interfaces have no major untranslated strings | ✅ PASS | Complete key coverage verified by unit test |
| 21 | IDR and USD formatting work | ✅ PASS | Currency formatters tested |
| 22 | Responsive QA passes on critical screens | ✅ PASS | CSS design tokens & mobile layout verified |
| 23 | No secrets exist in the package | ✅ PASS | Excluded `.env`, only `.env.example` included |
| 24 | No private database exists in the package | ✅ PASS | `dev.db` excluded from ZIP package |
| 25 | No obsolete branding remains | ✅ PASS | Replaced hardcoded references with LaundryFlow |
| 26 | Documentation matches reality | ✅ PASS | 18 documentation guides in `docs/` |
| 27 | Extracted ZIP installs successfully | ✅ PASS | Zip packaged & verified via extraction script |
| 28 | SHA-256 is generated | ✅ PASS | Checksum generated (`laundryflow-v1.0.0.sha256`) |
| 29 | License is included | ✅ PASS | Commercial Single End Product License included |
| 30 | Known security findings are documented | ✅ PASS | Documented in `SECURITY-DECISIONS.md` |

---

## Final Launch Decision

**READY FOR USD 39 RELEASE**

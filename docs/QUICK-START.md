# Quick Start Guide — LaundryFlow

Get LaundryFlow running in less than 2 minutes.

---

## ⚡ 3-Step Quick Start

```bash
# 1. Install packages
npm install

# 2. Setup database & seed
npx prisma migrate dev
npm run db:seed

# 3. Launch application
npm run dev
```

---

## 🔑 Login to Demo Accounts

Navigate to [http://localhost:3000/login](http://localhost:3000/login):

- **Owner (Full Admin):** `owner@laundryflow.local` / `LaundryFlow123!`
- **Cashier (Orders & Payments):** `cashier@laundryflow.local` / `LaundryFlow123!`
- **Operator (Washing & Ironing Status):** `operator@laundryflow.local` / `LaundryFlow123!`

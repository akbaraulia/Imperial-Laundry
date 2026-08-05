# Demo Deployment & Configuration Guide — LaundryFlow

This document outlines the demonstration setup for LaundryFlow v1.0.0.

---

## 1. Demo Identity

LaundryFlow is shipped with a neutral demo dataset:

- **Business Name:** Demo Laundry
- **Brand Initials:** LF
- **Tagline:** Clean, Neat, On Time
- **Address:** Jl. Pajajaran No. 21, Bogor
- **Phone:** 0812-1100-0001
- **Email:** info@demolaundry.local

All seeded customers, orders, transactions, and complaints use fictional demonstration data.

---

## 2. Demo User Credentials

The following credentials are provided for evaluating role-based access control:

| Role | Email | Password | Permissions |
|---|---|---|---|
| **OWNER** | `owner@laundryflow.local` | `LaundryFlow123!` | Full system access, User management, Business Profile & White-Label Branding, Audit Logs, Reports |
| **ADMIN** | `admin@laundryflow.local` | `LaundryFlow123!` | Management of Customers, Services, Orders, Complaints, Reports, Business Profile |
| **CASHIER** | `cashier@laundryflow.local` | `LaundryFlow123!` | Order creation, Customer creation, Payment recording, Invoice printing, Complaint logging |
| **OPERATOR** | `operator@laundryflow.local` | `LaundryFlow123!` | Order status updates (Washing, Drying, Ironing, Ready), Complaint viewing |

---

## 3. Demo Reset Policy

When deploying a public demo instance:

1. **Database Reset Command:**
   ```bash
   npm run db:seed
   ```
   Running `db:seed` resets the demonstration data back to the clean initial state.

2. **Public Demo Notice:**
   Deployments should notify users that demo data is fictional and reset periodically.

---

## 4. Hosting Deployment Steps (Vercel / VPS / Docker)

### Docker Deployment
```bash
docker build -t laundryflow:v1.0.0 .
docker run -d -p 3000:3000 --name laundryflow-app laundryflow:v1.0.0
```

### Node.js Production Server
```bash
npm install
npx prisma migrate deploy
npm run db:seed
npm run build
npm run start
```

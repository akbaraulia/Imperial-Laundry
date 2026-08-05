# User Roles & Permission Matrix — LaundryFlow

LaundryFlow implements a strict 4-role permission boundary.

---

## 👥 Role Summary

1. **OWNER (Pemilik):** Complete administrative authority. Manages users, system settings, business profile & branding, audit logs, and critical compensation approvals.
2. **ADMIN (Admin):** Manages operational entities including customers, services, orders, complaints, and reports. Cannot modify user credentials of OWNER accounts.
3. **CASHIER (Kasir):** Front-desk operations. Creates customers, logs orders, records customer payments, prints invoices, and records complaints.
4. **OPERATOR (Operator):** Laundry processing staff. Updates order lifecycle status (Washing, Drying, Ironing, Ready) and views complaints.

---

## 📊 Permission Matrix

| Feature / Permission | OWNER | ADMIN | CASHIER | OPERATOR |
|---|:---:|:---:|:---:|:---:|
| View Dashboard | ✅ | ✅ | ✅ | ✅ |
| Manage Orders | ✅ | ✅ | ✅ | ❌ |
| Update Order Status | ✅ | ✅ | ✅ | ✅ |
| Record Payments | ✅ | ✅ | ✅ | ❌ |
| Verify Payments | ✅ | ✅ | ❌ | ❌ |
| View Invoices | ✅ | ✅ | ✅ | ✅ |
| Manage Customers | ✅ | ✅ | ✅ | ❌ |
| Manage Services | ✅ | ✅ | ❌ | ❌ |
| Manage Complaints | ✅ | ✅ | ✅ | 👁️ View |
| Approve Compensation | ✅ | ✅ | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ | ❌ |
| Manage White-Label Branding | ✅ | ✅ | ❌ | ❌ |
| View Audit Logs | ✅ | ❌ | ❌ | ❌ |

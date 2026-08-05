# Order Workflow & Lifecycle Guide — LaundryFlow

LaundryFlow enforces a strict, multi-step laundry order processing lifecycle.

---

## 1. Order Status Lifecycle

```
[DRAFT] -> [RECEIVED] -> [WASHING] -> [DRYING] -> [IRONING] -> [READY] -> [COMPLETED]
                |
                +------------------------------> [CANCELLED]
```

### Status Descriptions
- `RECEIVED`: Order items logged, customer assigned, initial weight/qty recorded.
- `WASHING`: Clothes are currently being washed.
- `DRYING`: Clothes are in the drying process.
- `IRONING`: Clothes are being ironed and folded.
- `READY`: Order is packaged and ready for customer pickup.
- `COMPLETED`: Order has been picked up by the customer and payment finalized.
- `CANCELLED`: Order was cancelled before processing.

---

## 2. Pricing & Calculation Rules

- **Kilogram Services:** `subtotal = weightKg * unitPrice` (supports decimal weights like 2.5 kg).
- **Piece Services:** `subtotal = quantity * unitPrice`.
- **Discounts:** Supports fixed amount discounts (e.g. Rp 10.000) or percentage discounts (e.g. 10%), validated not to exceed subtotal.
- **Estimated Completion:** Computed from the maximum service duration among all items in the order.

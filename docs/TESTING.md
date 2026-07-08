# Testing

Test dijalankan dengan:

```bash
npm run test
```

File test:

- `tests/phase1.test.ts`
- `tests/phase2.test.ts`
- `tests/phase3.test.ts`

## Coverage

Phase 1 menguji permission, password, code helper, file utility, owner protection, dan session hash.

Phase 2 menguji pricing, discount, status workflow, payment summary, invoice number, dan estimated completion.

Phase 3 menguji complaint status workflow, compensation policy, order/payment policy, report formulas, CSV escaping, notification reference path, dan timeline sorting.

## Limitations

Test saat ini fokus pada pure domain logic dan policy. Browser automation tidak ditambahkan karena repo tidak memiliki setup Playwright.

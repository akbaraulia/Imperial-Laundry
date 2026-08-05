# LaundryFlow v1.0.0 Release Notes

Release date: 2 August 2026

## Release Scope

LaundryFlow v1.0.0 is the first commercial packaging baseline for the existing single-business laundry management application. This release hardens dependencies, removes lint warnings, centralizes replaceable branding, and adds licensing, support, and packaging materials. It does not add new operational product features.

## Included Operational Modules

- Authentication, database sessions, and four-role permission control.
- Business profile and business asset uploads.
- Customer and laundry service management.
- Multi-item laundry orders, server-side pricing, discounts, and status history.
- Cash, bank transfer, and e-wallet payment recording and verification.
- Print-friendly invoices.
- Complaint assignment, investigation, compensation approval, and resolution history.
- Internal notifications, operational timeline, reports, CSV exports, and audit logs.
- Public business landing page backed by business profile and active service data.

## Commercial Hardening Changes

- Product defaults are now LaundryFlow, Demo Laundry, and LF.
- Brand, metadata, SEO, locale, demo contact, and demo login values can be replaced through environment configuration.
- Next.js is pinned to 16.2.12 and Prisma packages are pinned to 7.9.1.
- Lint is expected to pass without warnings.
- Uploaded/local images are served unoptimized as a temporary Sharp advisory mitigation.
- Release packaging creates a clean ZIP, SHA-256 checksum, and packaging log.

## Known Limitations

- The application is single-tenant and single-business per installation.
- SQLite and local uploads need persistent disk and are not intended for ephemeral serverless deployments.
- There is no browser automation suite yet; current automated tests focus on domain and policy behavior.
- `npm audit --omit=dev` still reports high advisories in PostCSS and Sharp nested under Next.js. See `docs/SECURITY-DECISIONS.md` for runtime relevance, mitigation, and the decision not to force a breaking downgrade or unsupported override.

## Mandatory First Actions

1. Copy `.env.example` to `.env` and change all demo credentials.
2. Replace demo business details and public metadata.
3. Run database migration and seed only in the intended environment.
4. Run all validation commands listed in README-FIRST.txt.
5. Review storage persistence, backups, HTTPS, and the security decision record before production use.

## Upgrade Notes

This is the first commercial baseline. Existing development databases should be backed up before running a new Prisma toolchain or migration command.

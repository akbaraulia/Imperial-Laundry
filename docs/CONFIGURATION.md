# Configuration Guide — LaundryFlow

This document describes all configuration parameters and environment variables for LaundryFlow v1.0.0.

---

## 1. Environment Variables (`.env`)

| Variable | Default Value | Description |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | Connection string for SQLite database. |
| `SESSION_COOKIE_NAME` | `laundry_session` | Name of the authentication HTTP cookie. |
| `SESSION_DURATION_HOURS` | `24` | Session expiration duration in hours. |
| `UPLOAD_MAX_SIZE_MB` | `5` | Maximum upload size for logos and attachments (in MB). |
| `NEXT_PUBLIC_PRODUCT_NAME` | `LaundryFlow` | Default application product name. |
| `NEXT_PUBLIC_BRAND_INITIALS` | `LF` | Default brand initials / short code. |
| `NEXT_PUBLIC_DEMO_BUSINESS_NAME` | `Demo Laundry` | Default demo business name. |

---

## 2. Business & White-Label Configuration

Business branding, primary/secondary/accent theme colors, language, currency, timezone, and receipt footers are persisted dynamically in the `BusinessProfile` database model and edited via `/business-profile/edit`.

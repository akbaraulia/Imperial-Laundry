# Changelog — LaundryFlow

All notable changes to the LaundryFlow commercial source code product will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-08-05

### Added
- **Runtime White-Label Branding System:** Custom business name, short brand initials, tagline, phone, address, logo, payment QR, and business stamp controls.
- **Theme Color Palette Presets:** 6 curated palettes (`LAUNDRYFLOW_BLUE`, `CLEAN_AQUA`, `FRESH_GREEN`, `ROYAL_PURPLE`, `WARM_ORANGE`, `NEUTRAL_SLATE`) with custom color pickers and live WCAG contrast checking.
- **Bilingual Support (ID & EN):** Typed centralized translation dictionaries for Indonesian (`id`) and English (`en`) covering all modules.
- **Regional Settings:** Support for IDR and USD currency formatting, date/time formats, and timezones (`Asia/Jakarta`, `UTC`).
- **Commercial Release Documentation:** Complete guides for Installation, Quick Start, Configuration, White-Labeling, Localization, Deployment, Docker, User Roles, Order Workflows, Troubleshooting, and Fresh Install verification.
- **Automated Test Suite Expansion:** 30 unit & integration tests covering role access, password hashing, sequential codes, storage safety, pricing calculations, discount limits, status workflows, payment summaries, invoice formatting, white-label validation, WCAG contrast checking, and bilingual dictionaries.

### Improved
- **Invoice & Receipt Printing:** Dynamic regional currency formatting (`IDR`/`USD`), localized date/time strings, and white-label branding headers.
- **Dashboard Layout:** Updated sidebar and topbar with dynamic brand initials and logo rendering.
- **Database Schema:** Added database fields for `shortName`, colors, preset, `locale`, `currency`, `timezone`, `dateFormat`, and `timeFormat`.
- **Security & Audit Trails:** Hashed session tokens, role-based action enforcement, and comprehensive audit log records.

### Fixed
- **Brand Consistency:** Cleaned remaining hardcoded brand strings across navigation, invoice, and dashboard headers.
- **Type Checking & Linting:** 100% clean TypeScript build without errors.

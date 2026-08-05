# Security Decisions

Audit date: 2 August 2026

## Validation Context

Baseline `npm audit --omit=dev` reported eight vulnerabilities: four moderate and four high. Updating Next.js to 16.2.12 and the Prisma 7 toolchain to 7.9.1 removed the Prisma development chains involving Hono, Valibot, and fast-uri. The remaining audit output reports three high advisories across two packages nested under Next.js.

## Unresolved: PostCSS

- Package: `postcss@8.4.31` nested in `next@16.2.12`.
- Dependency chain: LaundryFlow -> Next.js -> PostCSS.
- Affected path: Next.js CSS processing during development and production builds.
- Exploit relevance: low for the current product because CSS and source maps are repository-controlled build inputs. LaundryFlow does not accept customer-authored CSS or dynamically compile untrusted CSS in production.
- Available remediation: a non-vulnerable PostCSS release exists, but Next.js pins its internal copy. `npm audit fix --force` currently proposes a breaking downgrade to Next.js 9 rather than a compatible fix.
- Breaking risk: high if the nested dependency is forcibly overridden because it bypasses the framework's declared/tested dependency set.
- Documented decision: do not force an override or downgrade. Track a stable Next.js release that updates its PostCSS dependency, then upgrade and run the complete validation suite before public release approval.

## Unresolved: Sharp

- Package: `sharp@0.34.5` installed as an optional dependency of `next@16.2.12`.
- Dependency chain: LaundryFlow -> Next.js -> Sharp.
- Affected path before mitigation: Next.js Image Optimization requests for local logos, attachments, QR images, and stamps.
- Exploit relevance before mitigation: meaningful but constrained because uploaded files require authenticated roles and pass extension, MIME, size, and path validation. Image decoder vulnerabilities can still matter even when uploads are authenticated.
- Applied mitigation: `next.config.ts` sets `images.unoptimized: true`, so images are served as-is and Sharp is removed from LaundryFlow's request processing path.
- Available remediation: Sharp 0.35.x contains upstream fixes, but it is outside Next.js 16.2.12's declared `^0.34.5` range. `npm audit fix --force` proposes a breaking Next.js downgrade.
- Breaking risk: high for a forced Sharp override; low for the applied unoptimized-image mitigation, with an accepted image bandwidth/performance tradeoff.
- Documented decision: retain the mitigation, do not force an unsupported Sharp override, and re-enable optimization only after a supported Next.js release resolves the advisory and passes regression tests.

## Release Decision

The audit is not clean. The remaining advisories are vendor-chain issues with documented runtime analysis and mitigation, not silently accepted findings. A public marketplace release still requires an explicit Seller security acceptance or a compatible upstream framework update.

## Revalidation Commands

```bash
npm run test
npm run typecheck
npm run lint
npm run build
npm audit --omit=dev
```

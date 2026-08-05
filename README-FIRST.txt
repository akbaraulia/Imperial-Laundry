LAUNDRYFLOW v1.0.0 - READ THIS FIRST
=====================================

LaundryFlow is a single-business laundry operations source-code product built
with Next.js, TypeScript, Prisma, and SQLite.

This package is source code. It is not a hosted SaaS subscription and does not
include hosting, installation, or customization services.

SYSTEM REQUIREMENTS
-------------------

- Node.js 20.9 or newer
- npm 10 or newer
- Windows, macOS, or Linux development environment
- Write permission for the SQLite database and public/uploads directory

QUICK INSTALL
-------------

1. Open a terminal in the application directory.
2. Install dependencies:

   npm install

3. Create the environment file.

   Windows PowerShell:
   Copy-Item .env.example .env

   macOS/Linux:
   cp .env.example .env

4. Review every value in .env. Change the demo password and demo emails before
   exposing an installation to the internet.
5. Generate Prisma Client:

   npm run db:generate

6. Apply database migrations:

   npm run db:migrate

7. Load demo data only when desired:

   npm run db:seed

8. Start development:

   npm run dev

9. Before production deployment, run:

   npm run test
   npm run typecheck
   npm run lint
   npm run build
   npm audit --omit=dev

IMPORTANT PRODUCTION NOTES
--------------------------

- SQLite and local uploads require persistent disk storage. They are not a safe
  default for ephemeral/serverless filesystems.
- NEXT_PUBLIC_* branding values are embedded at build time. Rebuild after
  changing them.
- Replace demo credentials before public access.
- Configure HTTPS and a secure reverse proxy for production.
- Establish database and upload backup procedures.
- Review docs/SECURITY-DECISIONS.md before publishing or deploying this release.

DOCUMENTATION
-------------

Start with:

- README.md
- docs/USER-GUIDE.md
- docs/FINAL-SYSTEM-DOCUMENTATION.md
- docs/BUSINESS-RULES.md
- docs/PERMISSION-MATRIX.md
- docs/SECURITY-DECISIONS.md
- RELEASE-NOTES.md
- SUPPORT-POLICY.md
- LICENSE.txt

SUPPORT BOUNDARY
----------------

The license does not include unlimited lifetime support. Product bugs and basic
installation questions are different from deployment, hosting, customization,
integration, and custom development. Read SUPPORT-POLICY.md before requesting
support.

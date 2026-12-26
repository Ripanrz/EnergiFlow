# Build and verification status — EnergiFlow

## Current increment

- Reused one `BrandLogo` asset across the login/register screens, dashboard sidebar, and favicon metadata.
- Added responsive login/register screens and a public registration API. New passwords are hashed with bcrypt; self-registered accounts receive the `OPERATOR` role.
- Fixed SQLite-incompatible Prisma `mode: "insensitive"` filters and removed PostgreSQL-only advisory lock calls from SQLite-backed report/account operations.
- Added a parameterized global search API with case-insensitive asset/report matching, role-scoped report visibility, empty-query handling, and debounced topbar results.
- Simplified the sidebar account footer to an avatar popover, added a low-contrast custom scrollbar, and suppressed only root-body attribute mismatches injected by browser extensions.

## Verification

- `npm run typecheck` — passed.
- `npm test` — passed.
- `npm run build` — passed.
- Local API smoke checks passed for registration, bcrypt-backed login, empty/case-insensitive global search, role-scoped report results, SQLite asset/report/audit filters, and report creation.
- Temporary smoke-test user and report were removed after verification.
- The reference SpeckleLab project remains read-only.

## Production boundary

The project is still a portfolio MVP, not certified production software. Apply shared rate limiting to public login/registration and sensitive mutations, configure backups/monitoring/security headers, and perform deployment-specific security and operational reviews before exposure to real users.


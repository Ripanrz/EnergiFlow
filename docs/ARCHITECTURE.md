# EnergiFlow Architecture Decision Record

## Selected architecture
- UI: Next.js App Router, React, TypeScript.
- Business API in this migration: Next.js route handlers, with server-side JWT session and RBAC.
- Embedded database: SQLite through Prisma. No database daemon and no Docker Desktop.
- Attachments: private S3-compatible object storage (Cloudflare R2/AWS S3), local private filesystem fallback.
- Rust service slice: Axum + Tokio + SQLx, sharing the SQLite file for health and aggregate read endpoints.

## Why this design
SQLite removes operational overhead for a single-instance portfolio deployment. Cloud object storage prevents user-uploaded photos and documents from being tied to one laptop's disk. Rust demonstrates a native, memory-safe backend service without forcing the entire UI to be rewritten. The Next.js API remains the authenticated system-of-record for business mutations until endpoint parity is ported and tested.

## Cloud object storage setup
Create a private R2 bucket and an API token scoped to that bucket. Configure `S3_ENDPOINT`, `S3_REGION=auto`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY`. Use a dedicated least-privilege credential; do not expose it to client bundles. Objects are stored under `inspection-evidence/`. Retrieval passes through the application authorization check; do not enable public bucket access.

## Operational limits
- SQLite is best for a single application instance and low-to-moderate write concurrency. Use backups and test restores. Move to a server database if concurrent writes, horizontal scaling, or multi-region operation become requirements.
- R2/S3 setup requires a real bucket and credentials; they are intentionally not embedded in this archive.
- The Rust sidecar is not yet the full business API. It binds to loopback by default and must not be exposed publicly as-is.
- This is a portfolio MVP, not a certified safety-critical or HSSE-compliant production system.

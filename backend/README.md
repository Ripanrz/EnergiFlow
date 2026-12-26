# EnergiFlow Rust API

Lightweight Axum/Tokio sidecar for database-backed system health and aggregate operational metrics. It shares the SQLite file used by the Next.js/Prisma MVP. It intentionally binds to loopback by default; do not expose it publicly without authentication, strict CORS, TLS termination, rate limiting, and a reviewed authorization layer.

Run from `backend/` with Rust stable installed:

```bash
cargo run --release
```

Environment: `DATABASE_URL=sqlite:../data/energiflow.db?mode=rwc`, `RUST_API_BIND=127.0.0.1:8081`, `RUST_LOG=info`.

Endpoints: `GET /health`, `GET /api/v1/summary`. The Next.js application remains the primary authenticated business API in this migration release; this Rust service is an independently runnable Rust service slice, not a claim that all business endpoints have already migrated.

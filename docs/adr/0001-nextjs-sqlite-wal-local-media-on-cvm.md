# Next.js App Router Standalone + SQLite (WAL) + Local Media Volume on Tencent Cloud CVM

Status: accepted (SQLite WAL & local media decisions remain active; Docker deployment superseded by ADR-0005)

We will run the entire SgtX application as a single Next.js App Router (TypeScript) full-stack container on the user's Tencent Cloud CVM, backed by SQLite in WAL mode via Drizzle ORM and a local mounted disk volume for media assets.

## Considered Options

- **Next.js App Router + SQLite (WAL) + Local Disk Volume (chosen)**: Single deployable container, low memory footprint suitable for 1C2G/2C2G Tencent Cloud instances, sub-millisecond local reads, trivial directory-level backups (`./data`), and zero external cloud vendor dependencies.
- **Next.js + Managed PostgreSQL + Tencent COS**: Adds external network latency, ongoing service provisioning, and credential management overhead that is unnecessary for a personal club site with modest write concurrency.
- **Separated Vite SPA + Standalone Node API**: Splits authentication enforcement across two build/runtime artifacts and weakens server-side gating of private pages and media.

## Consequences

- Database and media storage must be isolated behind clean internal modules (`db` handle injection and a `MediaStore` interface) so migrating to PostgreSQL or Tencent COS later only swaps the adapter.
- Deployments must run a single writer process against the SQLite file (`./data/db/sgtx.db`) with `WAL` mode and `busy_timeout` enabled.

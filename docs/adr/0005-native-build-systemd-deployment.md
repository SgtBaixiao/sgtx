# Native Standalone Build + systemd Deployment (No Docker)

Status: accepted (supersedes the Docker container deployment part of ADR-0001)

The SgtX application is deployed directly on the host server as a compiled Next.js standalone Node.js bundle managed by `systemd`, instead of running inside Docker / Docker Compose.

## Considered Options

- **Compiled Next.js standalone + systemd + Caddy/Nginx (chosen)**: Zero container daemon overhead on small 1C2G/2C2G servers, direct host filesystem persistence for SQLite and media, simpler native debugging and upgrades (`npm ci && npm run build:deploy && sudo systemctl restart sgtx`), and matches the Owner's explicit preference to remove Docker.
- **Docker Compose container deployment (superseded)**: Isolates runtime dependencies, but adds image build storage, daemon memory overhead, and UID/volume mapping complexity that is unnecessary for a single-site personal server.

## Consequences

- `Dockerfile`, `docker-compose.yml`, and `.dockerignore` are removed.
- Production builds run `npm run build:deploy`, which compiles Next.js standalone output, copies `public/` and `.next/static/` into `.next/standalone/`, and bundles only `seed-owner.cjs` (excluding `seed-demo.cjs`).
- Host servers must install Node.js 22 LTS, native build tools (for `better-sqlite3`), and `sqlite3` (for online backups via `scripts/backup.sh`), and run a single `systemd` process (`deploy/sgtx.service`) against `/opt/sgtx/data/db/sgtx.db` with absolute `DATABASE_PATH` and `MEDIA_DIR`.

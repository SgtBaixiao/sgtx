#!/usr/bin/env bash
set -euo pipefail

BACKUP_ROOT="${1:-./backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
TARGET="$BACKUP_ROOT/$STAMP"

mkdir -p "$TARGET"

if [ -f "./data/db/sgtx.db" ]; then
  sqlite3 "./data/db/sgtx.db" ".backup '$TARGET/sgtx.db'"
fi

if [ -d "./data/media" ]; then
  tar -czf "$TARGET/media.tar.gz" -C "./data" media
fi

echo "Backup created at $TARGET"

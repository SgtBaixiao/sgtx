#!/usr/bin/env bash
set -euo pipefail

BACKUP_ROOT="${1:-./backups}"
KEEP_BACKUPS="${KEEP_BACKUPS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"
TARGET="$BACKUP_ROOT/$STAMP"

if ! command -v sqlite3 >/dev/null 2>&1; then
  echo "错误：需要 sqlite3 命令用于在线热备份。" >&2
  exit 1
fi

mkdir -p "$TARGET"

if [ -f "./data/db/sgtx.db" ]; then
  sqlite3 "./data/db/sgtx.db" ".backup '$TARGET/sgtx.db'"
  CHECK="$(sqlite3 "$TARGET/sgtx.db" 'PRAGMA integrity_check;')"
  if [ "$CHECK" != "ok" ]; then
    echo "错误：数据库备份完整性检查失败：$CHECK" >&2
    rm -rf "$TARGET"
    exit 1
  fi
else
  echo "错误：未找到 ./data/db/sgtx.db" >&2
  rm -rf "$TARGET"
  exit 1
fi

if [ -d "./data/media" ]; then
  tar -czf "$TARGET/media.tar.gz" -C "./data" media
fi

echo "Backup created at $TARGET"

# 只保留最近 KEEP_BACKUPS 份时间戳目录
if [ "$KEEP_BACKUPS" -gt 0 ]; then
  ls -1dt "$BACKUP_ROOT"/*/ 2>/dev/null | tail -n +"$((KEEP_BACKUPS + 1))" | while read -r old; do
    rm -rf "$old"
  done
fi

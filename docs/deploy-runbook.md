# SgtX 部署与恢复手册

适用对象：在腾讯云 CVM / 轻量应用服务器（Ubuntu/Debian，1C2G 以上）用 Docker Compose 部署 `SgtX`。

## 1. 准备

```bash
sudo mkdir -p /opt/sgtx
# 将仓库内容放到 /opt/sgtx 后：
cd /opt/sgtx
# 在仓库根目录手动创建 .env（不要提交到仓库），至少包含：
cat > .env <<'ENV'
NODE_ENV=production
TZ=Asia/Shanghai
PORT=3000
DATABASE_PATH=/app/data/db/sgtx.db
MEDIA_DIR=/app/data/media
OWNER_USERNAME=sgtx
OWNER_DISPLAY_NAME=SgtX
OWNER_INITIAL_PASSWORD=请替换为高强度随机密码
COOKIE_INSECURE=false
ENV
```

创建持久化目录并交给容器内 `node` 用户（镜像内 UID/GID 1000）：

```bash
mkdir -p data/db data/media
sudo chown -R 1000:1000 data
```

> 不要在生产环境运行 `seed-demo`。该脚本会创建公开已知口令的演示账号（包括带 Secret Space Pass 的 `lover`）。生产只运行 `seed-owner`。

## 2. 构建与首次启动

```bash
docker compose build --no-cache
docker compose up -d
docker compose exec web node seed-owner.cjs
curl -fsS http://127.0.0.1:3000/api/health
```

健康检查应返回 `ok: true`、`journalMode: "wal"`、`foreignKeys: true`。

## 3. HTTPS 反向代理

推荐 Caddy（自动申请/续期证书），把 `deploy/Caddyfile` 中的 `sgtx.example.com` 改为实际域名后启用；或将 `deploy/nginx.conf` 复制到 `/etc/nginx/conf.d/sgtx.conf`，替换域名并按证书位置调整，然后：

```bash
sudo nginx -t && sudo systemctl reload nginx
```

- 通过 HTTPS 域名访问时，`.env` 保持 `COOKIE_INSECURE=false`。
- 仅当确实通过纯 HTTP 临时访问时，才设 `COOKIE_INSECURE=true`，并在暴露公网前改回。
- 反向代理必须覆盖 `X-Forwarded-For` 为真实对端（模板已处理）；应用只取最右侧有效地址。
- Compose 默认只把 3000 端口绑定到 `127.0.0.1`，公网只暴露反代 80/443。

## 4. 备份与恢复

备份（建议宿主机每日 cron）：

```bash
bash scripts/backup.sh /opt/sgtx-backups
# 默认保留最近 14 份，可用 KEEP_BACKUPS=30 调整
```

脚本会检查 SQLite 在线备份完整性并打包媒体目录。恢复步骤：

```bash
docker compose stop web
cp data/db/sgtx.db data/db/sgtx.db.before-restore 2>/dev/null || true
sqlite3 backups/<timestamp>/sgtx.db "PRAGMA integrity_check;"
cp backups/<timestamp>/sgtx.db data/db/sgtx.db
rm -rf data/media
tar -xzf backups/<timestamp>/media.tar.gz -C ./data
sudo chown -R 1000:1000 data
docker compose start web
curl -fsS http://127.0.0.1:3000/api/health
```

恢复后人工打开首页、登录站主、读取一篇带图文章和一个相册，确认媒体可访问。

## 5. 升级

```bash
git pull
docker compose build --no-cache
docker compose up -d
docker compose ps
```

升级前先做一次备份。若 `npm audit --omit=dev` 出现 high/critical，先评估并修复再上线。

## 6. 排障

- 登录后仍回到未登录：确认访问的是 HTTPS 域名且 `COOKIE_INSECURE=false`；检查反代是否传递 `Host` 与 `X-Forwarded-Proto`。
- 上传返回 400：检查文件是否为 JPEG/PNG/WebP/GIF 且小于 15MB。
- 健康检查失败：`docker compose logs --tail=200 web`，确认 `data` 目录对 UID 1000 可写。
- 备份失败：确认宿主机已安装 `sqlite3` 与 `tar`，并检查磁盘空间。

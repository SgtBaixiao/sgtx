# SgtX 编译部署与恢复手册（Node.js + systemd，无 Docker）

适用对象：在腾讯云 CVM / 轻量应用服务器（Ubuntu/Debian，1C2G 以上）直接编译并运行 `SgtX`。

## 1. 服务器环境准备

安装 Node.js 22 LTS、`better-sqlite3` 原生编译依赖以及 `sqlite3`（用于在线热备份）：

```bash
sudo apt-get update
sudo apt-get install -y build-essential python3 sqlite3 curl tar
# 若尚未安装 Node.js 22，可使用 NodeSource：
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v   # 期望 v22.x
which node # 记录绝对路径（若不是 /usr/bin/node，需同步修改 deploy/sgtx.service 的 ExecStart）
```

创建无登录权限的运行用户与目录：

```bash
sudo useradd --system --home /opt/sgtx --shell /usr/sbin/nologin sgtx || true
sudo mkdir -p /opt/sgtx/data/db /opt/sgtx/data/media
```

将仓库代码放到 `/opt/sgtx` 后，复制 `.env.example` 为 `.env`（不要提交到仓库），并按需填写真实配置：

```bash
cd /opt/sgtx
cp .env.example .env
chmod 600 .env
```

`.env` 至少包含以下字段（请使用**绝对路径**，避免 `systemd` 工作目录在 `.next/standalone` 下导致路径偏移）：

```ini
NODE_ENV=production
TZ=Asia/Shanghai
PORT=3000
DATABASE_PATH=/opt/sgtx/data/db/sgtx.db
MEDIA_DIR=/opt/sgtx/data/media
OWNER_USERNAME=Sgt.X
OWNER_DISPLAY_NAME=Sgt.X
OWNER_INITIAL_PASSWORD=请替换为高强度随机密码
COOKIE_INSECURE=false
```

> 不要在生产环境运行 `seed-demo`。该脚本会创建公开已知口令的演示账号（包括带 Secret Space Pass 的 `lover`）。生产只运行 `seed-owner.cjs`。

## 2. 编译、初始化站主与首次启动

```bash
cd /opt/sgtx
npm ci
npm run build:deploy
# 该命令会：next build → 复制 public 和 .next/static → 仅打包 seed-owner.cjs 到 .next/standalone/

# 幂等创建唯一站主账号（读取 .env 中的 OWNER_*）
set -a && source .env && set +a
node .next/standalone/seed-owner.cjs

# 收口目录权限
sudo chown -R sgtx:sgtx /opt/sgtx
sudo chmod 700 /opt/sgtx/data /opt/sgtx/data/db /opt/sgtx/data/media

# 安装并启动 systemd 服务
sudo cp deploy/sgtx.service /etc/systemd/system/sgtx.service
sudo systemctl daemon-reload
sudo systemctl enable --now sgtx
sudo systemctl status sgtx --no-pager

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
- `deploy/sgtx.service` 默认只把 3000 端口绑定到 `127.0.0.1`，公网只暴露反代 80/443。

## 4. 备份与恢复

备份（建议宿主机每日 cron，在 `/opt/sgtx` 目录下执行）：

```bash
cd /opt/sgtx && bash scripts/backup.sh /opt/sgtx-backups
# 默认保留最近 14 份，可用 KEEP_BACKUPS=30 调整
```

脚本会检查 SQLite 在线备份完整性并打包媒体目录。恢复步骤：

```bash
sudo systemctl stop sgtx
cp /opt/sgtx/data/db/sgtx.db /opt/sgtx/data/db/sgtx.db.before-restore 2>/dev/null || true
sqlite3 /opt/sgtx-backups/<timestamp>/sgtx.db "PRAGMA integrity_check;"
cp /opt/sgtx-backups/<timestamp>/sgtx.db /opt/sgtx/data/db/sgtx.db
rm -rf /opt/sgtx/data/media
tar -xzf /opt/sgtx-backups/<timestamp>/media.tar.gz -C /opt/sgtx/data
sudo chown -R sgtx:sgtx /opt/sgtx/data
sudo systemctl start sgtx
curl -fsS http://127.0.0.1:3000/api/health
```

恢复后人工打开首页、登录站主、读取一篇带图文章和一个相册，确认媒体可访问。

## 5. 升级

```bash
# 先做一次备份
cd /opt/sgtx && bash scripts/backup.sh /opt/sgtx-backups

git pull
npm ci
npm run build:deploy
sudo chown -R sgtx:sgtx /opt/sgtx/.next /opt/sgtx/node_modules
sudo systemctl restart sgtx
sudo systemctl status sgtx --no-pager
curl -fsS http://127.0.0.1:3000/api/health
```

若 `npm audit --omit=dev` 出现 high/critical，先评估并修复再上线。

## 6. 排障

- 登录后仍回到未登录：确认访问的是 HTTPS 域名且 `COOKIE_INSECURE=false`；检查反代是否传递 `Host` 与 `X-Forwarded-Proto`。
- 上传返回 400：检查文件是否为 JPEG/PNG/WebP/GIF 且小于 15MB。
- 启动失败或健康检查失败：执行 `sudo journalctl -u sgtx -n 200 --no-pager`，确认 Node 路径、`.env` 中绝对路径以及 `/opt/sgtx/data` 对 `sgtx` 用户可写。
- `better-sqlite3` 安装/加载失败：确认服务器已安装 `build-essential`、`python3`，且 Node 主版本与 `npm ci` 时一致；必要时执行 `npm rebuild better-sqlite3`。
- 备份失败：确认宿主机已安装 `sqlite3` 与 `tar`，并检查磁盘空间。

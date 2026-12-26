# SgtX — Sgt.X 孤心俱乐部

> a handmade place for stray thoughts · 晴日拼贴风个人主页与私密俱乐部

## 核心特性

- **明快拼贴首页**：晴日奶油纸 × 晴空蓝 × 向日葵黄 × 橘色 × 草叶绿的 Risograph 手账气质；折纸褶皱拉门扉页（「把这里拉开。」）、固定 `SgtX` 报头与 `Sgt.X 孤心俱乐部` 副标、票根入口 `01–04`（文章 / 缝影 / 来信 / 写点什么）、`ON THE TURNTABLE` 双唱片展位与互动「雨」字。
- **只保留可进入的栏目**：首页不再展示没有实际内容的占位房间；文章、缝影、来信均直达真实功能页，「写点什么」对站主进入原稿编辑器、对访客给出转去来信的提示（详见 `ADR-0004`）。
- **紫银红已移除，全站自托管字体**：全站 CSS Token、组件、SVG 插画、阴影与演示内容统一迁移到新色板；OFL 中英文字体全部本地加载，无外部 CDN 请求，低帧动效避开正文与输入区并尊重 `prefers-reduced-motion`。
- **Notion 块式文章编辑器 & 评论区**：TipTap `/` 斜杠命令、上下移动与拖拽排序、剪贴板/拖拽传图、草稿/发布与差异化权限；评论区支持 1 层回复、成员直出、访客评论先审后放。
- **相册「缝影」与全链路鉴权媒体流**：仅站主可新建与上传管理，服务端 `sharp` 自动剥离 EXIF 并生成 WebP 缩略图/大图，图片通过 `/api/media/[id]` 动态按相册权限流式下发（无权返回 404）。
- **来信模块**：访客信纸投递 + 公开意愿强制校验 + 站主后台审核与回信上墙。
- **秘密空间入口（揉皱纸团）**：无权限点击仅展示无害纸条彩蛋；持有站主授予的「秘密空间通行权」账号（含站主本人）方可进入空白专属空间。

## 本地快速启动 Demo

```bash
npm install

# 仅用于本地演示；生产环境已阻断 seed-demo
# 演示账号：站主 sgtx / sgtx-owner-demo、挚友 friend / demo-password、恋人 lover / demo-password
npm run seed:demo

npm run dev
```

访问 `http://localhost:3000`。

> 生产部署只用 `seed:owner` 初始化空白站主账号：
> `OWNER_USERNAME=Sgt.X OWNER_DISPLAY_NAME=Sgt.X OWNER_INITIAL_PASSWORD=你的强密码 npm run seed:owner`

## 验证与测试

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run build:deploy
npm run test:e2e   # 需要本机 Chrome；使用临时 SQLite/媒体目录启动真实 standalone 构建
```

## 腾讯云 CVM 编译部署（Node.js + systemd，无 Docker）

完整步骤（环境准备、HTTPS、备份恢复、升级与排障）见 [`docs/deploy-runbook.md`](docs/deploy-runbook.md)。最小流程：

1. 服务器准备 Node.js 22 LTS、原生构建工具（`build-essential python3` 用于 `better-sqlite3`）与 `sqlite3`，创建运行用户 `sgtx` 并将代码放到 `/opt/sgtx`。
2. 在仓库根目录复制 `.env.example` 为 `.env`（`cp .env.example .env`）并至少配置：
   ```ini
   NODE_ENV=production
   TZ=Asia/Shanghai
   PORT=3000
   DATABASE_PATH=/opt/sgtx/data/db/sgtx.db
   MEDIA_DIR=/opt/sgtx/data/media
   OWNER_USERNAME=Sgt.X
   OWNER_DISPLAY_NAME=Sgt.X
   OWNER_INITIAL_PASSWORD=请替换为高强度密码
   COOKIE_INSECURE=false
   ```
3. 准备持久化目录并编译生产产物：
   ```bash
   mkdir -p /opt/sgtx/data/db /opt/sgtx/data/media
   npm ci
   npm run build:deploy
   set -a && source .env && set +a && node .next/standalone/seed-owner.cjs
   ```
4. 安装并启动 `deploy/sgtx.service`（systemd）：
   ```bash
   sudo chown -R sgtx:sgtx /opt/sgtx
   sudo cp deploy/sgtx.service /etc/systemd/system/sgtx.service
   sudo systemctl daemon-reload
   sudo systemctl enable --now sgtx
   curl -fsS http://127.0.0.1:3000/api/health
   ```
5. 使用 `deploy/Caddyfile`（自动 HTTPS）或 `deploy/nginx.conf`（示例含 443 与证书路径）配置域名反代；通过 HTTPS 访问时保持 `COOKIE_INSECURE=false`。仅在纯 HTTP 临时访问时设为 `true`。
6. 定期运行 `bash scripts/backup.sh` 备份 `./data/db` 与 `./data/media`（默认保留最近 14 份并校验 SQLite 完整性）。

> 生产环境禁止运行 `seed-demo`（脚本会检查 `NODE_ENV=production` 并退出；只有显式设置 `ALLOW_DEMO_SEED=1` 才允许）。`npm run build:deploy` 产物仅打包 `seed-owner.cjs`，不包含 `seed-demo.cjs`。

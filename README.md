# SgtX — Sgt.X 孤心俱乐部

> a handmade place for stray thoughts · Indie 拼贴质感个人主页与私密俱乐部

## 核心特性

- **参考视频拼贴首页 + 固定文字 `SgtX`**：复刻几何折纸拉门扉页（「把这里拉开。」）、剪报主标 `SgtX` / `Sgt.X · 孤心俱乐部`、卡片 `01–08`（含新增相册「缝影」）、涂鸦彩蛋与 `ON THE TURNTABLE` 双唱片展位。
- **紫银 Indie / Pinterest 视觉一体性**：褪色旧纸 × 烟熏暮紫 × 哑光锡箔银 × Pavement《Crooked Rain, Crooked Rain》铁锈红手绘边框与瓦楞相框，全站自托管 OFL 中英文字体（无外部 CDN 依赖），低帧抽动颗粒动效严格避开正文阅读与输入区。
- **Notion 块式文章编辑器 & 评论区**：TipTap `/` 斜杠命令、块上下移动、剪贴板/拖拽传图、草稿/发布与差异化权限；评论区支持 1 层回复、成员直出、访客评论先审后放。
- **相册「缝影」与全链路鉴权媒体流**：仅站主可新建与上传管理，服务端 `sharp` 自动剥离 EXIF 并生成 WebP 缩略图/大图，图片通过 `/api/media/[id]` 动态按相册权限流式下发（无权返回 404）。
- **来信模块**：访客信纸投递 + 公开意愿强制校验 + 站主后台审核与回信上墙。
- **秘密空间入口（揉皱纸团）**：无权限点击仅展示无害纸条彩蛋；持有站主授予的「秘密空间通行权」账号（含站主本人）方可进入空白专属空间。

## 本地快速启动 Demo

```bash
npm install

# 写入演示数据（站主 sgtx / sgtx-owner-demo、挚友 friend / demo-password、恋人 lover / demo-password）
npm run seed:demo

# 开发模式启动
npm run dev
```

访问 `http://localhost:3000`。

> 若只初始化空白站主账号用于生产部署：
> `OWNER_USERNAME=sgtx OWNER_INITIAL_PASSWORD=你的强密码 npm run seed:owner`

## 验证与测试

```bash
npm run typecheck
npm test
npm run build
```

## 腾讯云 CVM 部署（Docker Compose）

1. 在项目根目录创建 `.env`（参考以下变量，务必修改 `OWNER_INITIAL_PASSWORD`；若用 Caddy 开启 HTTPS，保持 `COOKIE_INSECURE=false`）：
   ```ini
   NODE_ENV=production
   TZ=Asia/Shanghai
   DATABASE_PATH=/app/data/db/sgtx.db
   MEDIA_DIR=/app/data/media
   OWNER_USERNAME=sgtx
   OWNER_DISPLAY_NAME=SgtX
   OWNER_INITIAL_PASSWORD=请替换为高强度密码
   COOKIE_INSECURE=false
   ```
2. 构建并启动服务：
   ```bash
   docker compose up -d --build
   docker compose exec web node seed-owner.cjs
   ```
   > 如首次仅想快速验证演示数据，也可改跑 `docker compose exec web node seed-demo.cjs`；若暂时通过纯 HTTP（`http://服务器IP:3000`）访问而非 HTTPS 域名，请务必在 `.env` 中设 `COOKIE_INSECURE=true`，否则浏览器不会回传登录 Cookie。
3. 使用 `deploy/Caddyfile` 或 `deploy/nginx.conf` 配置域名反代与 HTTPS，定期运行 `bash scripts/backup.sh` 备份 `./data/db` 与 `./data/media`。

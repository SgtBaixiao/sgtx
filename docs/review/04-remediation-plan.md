# 审查建议与修复计划

按“先挡上线风险，再修数据一致性，最后补验收与体验”的顺序拆分。每项给出位置、动作、验证方式；未得到授权前不改代码，可由下一轮实现者按此执行。

## Phase 0 — 公网部署前必须处理

| 编号 | 动作 | 涉及文件 | 验证 |
| --- | --- | --- | --- |
| P0-1 | 阻断生产环境 `seed-demo`：检测 `NODE_ENV === "production"` 或要求显式 `ALLOW_DEMO_SEED=1`；README 删除服务器可跑 seed-demo 的说法，改为本地 Demo 专用 | `src/scripts/seed-demo.ts`、`README.md`、`docker-compose.yml` | 在 `NODE_ENV=production` 下执行 `docker compose exec web node seed-demo.cjs` 必须失败并非零退出；本地 `npm run seed:demo` 仍可运行 |
| P0-2 | 升级有安全公告的依赖：`sharp@0.35.6`、`zod@4.6.7+`、`drizzle-orm@0.45.4+`；评估 Next 16.5.2 或安全 PostCSS override | `package.json`、`package-lock.json` | `npm audit --omit=dev` 无 high；`typecheck`、`test`、`build`、`test:e2e` 全部通过 |
| P0-3 | 修部署代理与 Cookie：提供 HTTPS nginx 模板或只保留 Caddy 推荐；nginx 的 XFF 改为 `$remote_addr`；文档明确 `COOKIE_INSECURE` 与访问协议关系 | `deploy/nginx.conf`、`deploy/Caddyfile`、`README.md` | 在 HTTPS 反代下登录成功且 Cookie 带 Secure；伪造 XFF 不改变频控身份 |
| P0-4 | 增加 `.env.example` 与完整部署 runbook（初始化、HTTPS、备份/恢复、升级、演示种子禁用） | `.env.example`、`docs/deploy-runbook.md`、`README.md` | 按文档从空服务器可完成首次启动；恢复演练成功 |

## Phase 1 — 安全与数据一致性

| 编号 | 动作 | 涉及文件 | 验证 |
| --- | --- | --- | --- |
| P1-1 | 修频控：只统计失败登录、成功后清理、增加过期 bucket 清理、支持可信代理；考虑给登录成员的评论/来信加较高阈值 | `src/lib/http-auth.ts`、`src/modules/rate-limit/index.ts`、`src/app/api/auth/login/route.ts`、评论/来信路由 | 新增单测：11 次失败后 429、成功登录不消耗/重置；伪造 XFF 不绕过；旧 bucket 被清理 |
| P1-2 | 公开 DTO 脱敏：`ArticleSummaryDto` / `AlbumSummaryDto` 对非 Owner 不返回 `allowedCircleIds` / `allowedUserIds`；拆分 PublicViewModel | `src/modules/articles/index.ts`、`src/modules/albums/index.ts`、页面与 API | API 响应中访客/成员看不到白名单 UUID；Owner Studio 仍能编辑权限 |
| P1-3 | 修相册数据一致性：`reorderPhotos` 校验去重且全部属于当前相册；`updatePhotoMeta`/`deletePhoto` 校验 albumId；`saveAlbum` 更新时不丢未传字段 | `src/modules/albums/index.ts`、`src/app/api/studio/albums/[id]/photos/route.ts` | 新增越界/跨相册/缺字段测试 |
| P1-4 | 补媒体清理：删除文章清理正文图片与封面；替换 Turntable 封面清理旧资产；清理过期 `pending` 上传 | `src/modules/articles/index.ts`、`src/modules/turntable/index.ts`、`src/modules/media/index.ts` | 测试断言 `media_assets` 行与磁盘文件均删除，媒体 URL 返回 404 |
| P1-5 | 统一错误映射：JSON 解析错误、外键约束错误返回 400；写入前校验 circle/user ID 存在 | `src/lib/http-auth.ts` 或新增 `api-utils`，各写入模块 | 非法 ID/畸形 JSON 返回 400，不再出现 500 日志 |
| P1-6 | 补安全响应头：CSP、`frame-ancestors`/`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy`、`nosniff`，关闭 `X-Powered-By` | `next.config.ts` | 用 `curl -I` 或 Playwright 断言响应头；CSP 不破坏字体、内联脚本与页面脚本（必要时采用 nonce 或 hash） |
| P1-7 | 写接口加 Origin/Sec-Fetch-Site 校验作为 SameSite 的第二道防线 | 写路由公共封装 | 跨站来源请求被拒绝；同源正常请求通过 |

## Phase 2 — 补齐验收与测试门禁

| 编号 | 动作 | 涉及文件 | 验证 |
| --- | --- | --- | --- |
| P2-1 | 实现文章块拖拽排序（保留现有上移/下移按钮） | `src/components/studio/NotionBlockEditor.tsx` | E2E 验证拖拽后保存并重新打开顺序保持 |
| P2-2 | 补 `.env.example` 已在 P0-4；补部署与视觉审查记录 | `docs/review/`、`docs/deploy-runbook.md` | Issue #11 逐条可核对 |
| P2-3 | 禁用交互式 lint：安装 ESLint 配置与 `eslint` 依赖，使 `npm run lint` 非交互、可失败 | `package.json`、`eslint.config.*` | `npm run lint` 返回 0 或明确错误；可加入 CI |
| P2-4 | 补路由级测试与验收指定测试：文章 CRUD/slug、评论/来信蜜罐与频控、相册 6 角色、撤销 Secret Pass 旧会话、非法 JSON | `tests/` | 每个 Issue 勾选项都有对应自动化证据 |
| P2-5 | 修正秘密空间隐蔽性决策：如果要求源码级隐蔽，重命名 `/api/secret/knock` 等中性路径；否则在文档中记录“UI 伪装、源码可见”的残余风险 | 相关模块/路由/文档 | 与站主确认威胁模型后落地并更新测试 |
| P2-6 | 增加删除确认与错误反馈（圈层、照片、相册、文章、成员切换） | Studio 客户端组件 | 失败请求显示错误；误删有确认 |
| P2-7 | 独立 Docker 验证：显式声明 `esbuild`、非 root 运行、目录权限、验证 `docker compose build/up/seed-owner/health` | `Dockerfile`、`package.json`、`docker-compose.yml` | 在可用 Docker 环境执行并记录结果 |

## Phase 3 — 性能、可访问性与文档

| 编号 | 动作 | 涉及文件 | 验证 |
| --- | --- | --- | --- |
| P3-1 | 中文字体子集化：只保留实际字重，按字符集生成小 woff2 或使用 `unicode-range` 分段 | `src/app/layout.tsx`、字体文件 | 首页实际字体传输从约 4MB 降到目标值（建议 < 1MB，按设计确认）；核对中文无缺字 |
| P3-2 | JS 动效与 `prefers-reduced-motion` 对齐：雨字物理循环可暂停/降级，页面不可见时停止；检查移动端性能 | `InteractiveRainChar.tsx`、`CollagePrimitives.tsx` | Playwright 模拟 reduced-motion 断言无持续动画；低端设备录屏/性能观察 |
| P3-3 | 统一 Modal 组件：Esc、焦点陷阱、焦点恢复、关闭按钮 aria-label | `TopRightAuthBar.tsx`、`HomeCollageCanvas.tsx` | 键盘 Tab/Esc 走查；可加 axe 或人工清单 |
| P3-4 | 更新架构文档漂移（秘密接口路径、字体清单、MediaStore 接口、comments FK），补 `test:e2e` 命令 | `docs/architecture.md`、`docs/adr/0003`、`README.md`、`src/db/schema.ts` | 文档与代码逐项对齐 |
| P3-5 | 备份脚本加轮转、完整性检查与恢复手册 | `scripts/backup.sh`、`docs/deploy-runbook.md` | 备份文件可用 `sqlite3` 打开并恢复出可访问站点 |

## 上线门禁清单

- [ ] P0 全部完成并验证；`npm audit --omit=dev` 无 high，或每项有明确接受记录。
- [ ] `npm run typecheck`、`npm test`、`npm run build`、`npm run test:e2e`、`npm run lint` 均可在非交互模式通过。
- [ ] Docker 镜像在干净环境构建并启动；首次 `seed-owner` 成功；`/api/health` 返回 `ok: true`、`journalMode: "wal"`、`foreignKeys: true`。
- [ ] HTTPS 域名下登录 Cookie 带 `Secure; HttpOnly; SameSite=Lax` 且登录态保持；伪造 `X-Forwarded-For` 不绕过频控。
- [ ] 生产环境确认无法运行 `seed-demo`，且没有遗留 demo 账号。
- [ ] 公开 API 响应不包含白名单成员 ID 与圈层 ID。
- [ ] 删除文章/相册/照片后媒体文件与数据库行均清理，旧媒体 URL 404。
- [ ] 备份与恢复演练完成；确认 `data/db`、`data/media` 挂在持久卷。
- [ ] 至少一次移动端与 `prefers-reduced-motion` 人工/自动检查记录。
- [ ] GitHub Issues 按实际完成情况更新；推送 `main` 前处理未跟踪的 `screenshot/`。

## 交接提示

下一轮实现者建议按 P0 → P1 → P2 顺序做，每次只改一组并立即跑相应测试；不要在未修复 `npm audit` 的情况下宣称“生产就绪”。如果时间有限，至少先完成 P0-1、P0-2、P0-3 与 P1-2、P1-3，再安排公网访问。

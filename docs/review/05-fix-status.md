# 2026-12-16 修复与改版状态

本文件记录审查后已落地的修复和设计改版；`00`–`04` 保留为当时的审查快照。

## 已修复

| 项目 | 状态 | 证据 |
| --- | --- | --- |
| 生产环境禁止 `seed-demo` | 已修复 | `src/lib/seed-guard.ts`、`src/scripts/seed-demo.ts`；`tests/regression-fixes.test.ts` 覆盖 |
| 依赖安全公告 | 已修复（prod） | `next@16.5.2`、`drizzle-orm@0.45.4`、`sharp@0.35.6`、`zod@4.6.7`、`vitest@5.1.2`、`drizzle-kit@0.31.11`；`npm audit --omit=dev` 为 0 漏洞 |
| 登录频控只统计失败并清理内存桶 | 已修复 | `src/modules/rate-limit/index.ts`、`src/app/api/auth/login/route.ts`；测试覆盖 `peek/reset/过期` |
| 代理 IP 伪造与 XFF 处理 | 已修复 | `src/lib/http-auth.ts` 优先 `x-real-ip`、取最右侧有效 XFF；`deploy/nginx.conf` 覆盖为 `$remote_addr` |
| Nginx 无 HTTPS 与 Secure Cookie 冲突 | 已修复 | `deploy/nginx.conf` 增加 80→443 跳转与 443 TLS 模板；`docs/deploy-runbook.md` |
| 公开 DTO 泄露白名单/圈层 ID | 已修复 | `src/modules/articles/index.ts`、`src/modules/albums/index.ts` 拆分 Public / Owner DTO；测试覆盖 |
| 相册排序跨相册与元数据越界 | 已修复 | `reorderPhotos` 完整集合校验；`updatePhotoMeta` / `deletePhoto` 校验相册归属；测试覆盖 |
| 相册更新丢描述与文章更新改 slug | 已修复 | 更新时保留未提供的 `description` / `slug`；测试覆盖 |
| 删除文章不清理媒体、封面替换孤儿 | 已修复 | `deleteArticle` 清理关联媒体；Turntable 替换封面清理旧资产；upload 清理 24 小时前 pending 上传 |
| 无效圈层/成员 ID 与畸形 JSON 返回 400 | 已修复 | 写入前校验 ID；`jsonErrorResponse` 映射 `SyntaxError` / `SQLITE_CONSTRAINT_*`；测试覆盖 |
| 安全响应头与 Origin 校验 | 已修复 | `next.config.ts` 增加 CSP、XFO、nosniff、Referrer-Policy、Permissions-Policy；`src/proxy.ts` 对跨站写请求返回 403 |
| 纯色/弹层可访问性 | 已修复 | 新增 `src/components/ui/Modal.tsx`（Esc、焦点陷阱、焦点恢复、背景点击关闭），登录/写点什么/纸团弹层接入；`prefers-reduced-motion` 也暂停雨字 JS 循环 |
| 文章块拖拽排序 | 已修复 | `NotionBlockEditor.tsx` 增加拖拽手柄与块移动事务；保留上下移动按钮 |
| Lint 非交互门禁 | 已修复 | `eslint.config.mjs` + `npm run lint`（`eslint .`），当前通过 |
| 明快配色与首页收敛 | 已修复 | 新色板见 `ADR-0004`；移除紫色/银色/红色 Token 与旧视觉；首页只保留 文章/缝影/来信/写点什么 四个可进入入口与 Turntable、秘密纸团；删除 4 个占位路由及组件 |
| 部署文档与备份脚本 | 已修复 | 新增 `docs/deploy-runbook.md`；`scripts/backup.sh` 增加完整性校验与轮转；Dockerfile 显式 esbuild、非 root 用户 |
| 中文字体首屏体积 | 已优化 | `src/app/layout.tsx` 改用 `@fontsource` `unicode-range` 分块 CSS（400/700 sans + 700 serif）；实测首页唯一字体传输约 1.14MB（原来约 4.27MB） |

## 部署与性能补充验证（已完成）

- Docker 镜像构建成功；容器以 `node`（uid 1000）启动，`/api/health` 返回 `ok: true`、`journalMode: "wal"`、`foreignKeys: true`；`seed-owner` 成功，`seed-demo` 在生产模式下退出码 1；安全响应头正常；容器内 `sharp` 转码成功。
- 中文字体分块后首页唯一字体传输约 1.14MB。

## 仍需处理 / 条件限制

- **`.env.example`**：已于 2026-12-24 补齐根目录 `.env.example`，README 部署步骤同步改为从示例复制。
- **完整 `npm audit`**：生产依赖为 0 漏洞；开发依赖仍有少量 moderate 提示（如旧 esbuild 传递依赖），以实际运行结果为准。
- **GitHub Issues**：`#1`–`#11` 仍保持 OPEN，部分勾选项文字已被 `ADR-0004` 替代（如紫银配色、占位房间），需站主确认后再按实际状态整理或关闭。

## 2026-12-24 复核

- 代码已推送至 `origin/main`（`821568e`），本次补交 `.env.example`、文档更新与本地 `screenshot/` 忽略规则。
- 本机复跑：`npm run typecheck`、`npm run lint`、`npm test`（22 项）、`npm run build`、`npm run test:e2e`（4 条多角色旅程）全部通过；`npm audit --omit=dev` 为 0 漏洞。
- 腾讯云服务器（`122.51.96.246`，域名 `sgtxlonelyheart.club`）公网 80 端口由 Caddy 返回 308 跳转 HTTPS，但 443 在本机探测时被重置（与未备案域名被阻断的表现一致）；SSH 当前本机密钥未获授权，部署与真机验收仍未执行。

## 本轮新增/调整的测试

- `tests/regression-fixes.test.ts`：健康检查、频控、IP 解析、错误映射、seed 保护、DTO 脱敏、相册完整性与归属、ID 校验、文章媒体清理。
- E2E 更新：新文案、首页不再出现四个占位栏目、块拖拽手柄可见。

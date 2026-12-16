# 需求与 Issue 验收对照

对照对象：GitHub Issues #1–#11、`docs/plan.md`、`docs/architecture.md`。状态口径：

- **通过**：有代码实现，并有对应自动化验证或直接行为检查。
- **部分**：主流程可用，但验收项有缺项或测试覆盖不足。
- **未完成**：未找到实现或无法验证。

> Issue 状态说明：截至本次审查，GitHub 上 #1–#11 全部仍为 `OPEN`，标签均为 `ready-for-agent`。本地 `main` 有 2 个提交尚未推送到 `origin/main`，因此远端 GitHub 上看到的代码还不是最新视觉版本。

## 逐切片对照

| Issue | 切片 | 状态 | 已核对证据 | 主要缺口 / 风险 |
| --- | --- | --- | --- | --- |
| #2 | Slice 01 底座、设计系统、字体、SQLite 测试底座 | 部分 | `src/app/globals.css` 设计 Token；`src/db/migrate.ts` 全量表与索引；`tests/slice01-db-and-primitives.test.ts`；`/api/health` 返回 WAL 与外键；字体全部来自 `@fontsource` 本地包 | `npm run lint` 会进入交互式 ESLint 初始化，未配置 ESLint；首页字体请求体积约 4–5MB；Issue 要求的“可验证展示页”没有单独路由，视觉原语分散在页面中 |
| #3 | Slice 02 认证、邀请、圈层、权限与成员台 | 通过（有缺口） | `src/modules/auth/index.ts`；`src/modules/access/index.ts`；`tests/slice02-auth-and-access.test.ts`；成员台 `/studio/members`；单次邀请消费、过期、停用撤销会话均有测试 | 登录频控计入成功请求且依赖可伪造的 `X-Forwarded-For`；无效圈层/成员 ID 写入触发外键异常返回 500 而非 400；无 API 路由级测试 |
| #4 | Slice 03 拉门、首页、占位房间、Turntable 读取 | 通过（有缺口） | `src/components/home/GatefoldDoor.tsx`、`HomeCollageCanvas.tsx`；`tests/slice03-home-and-turntable.test.ts`；E2E 验证拉门、拖拽、雨字交互、占位卡与唱片读取 | 非站主点击「写点什么」的提示弹层没有自动化覆盖；缺少 reduced-motion 自动检查；没有视觉回归/截图基线 |
| #5 | Slice 04 鉴权媒体流水线 | 通过（有缺口） | `src/modules/media/index.ts`；`tests/slice04-media.test.ts`（魔数拒绝、EXIF 剥离、WebP、权限撤回）；`/api/media/[id]` 返回 `nosniff` 与私有缓存头 | `sharp` 存在高危依赖公告；`deleteArticle` 不清理媒体；`ingestImage` 先写文件再写库失败会留孤儿；路由层缓存头/404 无自动化 HTTP 测试 |
| #6 | Slice 05 块编辑器与文章 | 部分 | `NotionBlockEditor.tsx` 斜杠命令、上传、草稿/发布、权限抽屉；`ArticleBlockRenderer.tsx` 受控渲染；`tests/slice05-articles.test.ts` | **缺少拖拽块排序**（只有上移/下移按钮）；验收要求的 CRUD、slug 唯一性测试未覆盖更新/删除/冲突；公开 API 泄露策略 ID；`coverMediaId` 无编辑/展示入口 |
| #7 | Slice 06 文章评论 | 部分 | `src/modules/comments/index.ts`；`tests/slice06-comments.test.ts` 覆盖成员直出、访客待审、1 层回复、文章权限继承 | **缺少蜜罐与频控测试**（验收明确要求）；无 API 路由级测试；非法 JSON 会被 catch 成 500；登录成员无频控；评论父级删除后数据库级联存在但 Drizzle schema 未声明 FK |
| #8 | Slice 07 来信与回信墙 | 部分 | `src/modules/letters/index.ts`；`tests/slice07-letters.test.ts` 覆盖 allowPublic 强制、联系方式不入公开 DTO；审核台与回信墙页面 | **缺少频控/蜜罐测试**（验收明确要求）；无 API 路由级测试；来信 `POST` 非法 JSON 异常；审核台状态筛选在前端完成而非调用服务端筛选参数 |
| #9 | Slice 08 缝影相册 | 部分 | `src/modules/albums/index.ts`；`tests/slice08-fengying.test.ts` 覆盖 Owner 写权限、圈层隔离、排序、媒体清理；`FengyingLightboxGallery.tsx` 支持键盘左右/Esc | 排序与元数据接口缺少相册归属校验（可跨相册改顺序）；验收提到的拖拽排序未实现（目前上下移动按钮）；6 角色矩阵测试只覆盖了 Owner/圈层成员/圈外成员/访客，未覆盖普通成员、白名单成员、Secret-Pass 成员 |
| #10 | Slice 09 纸团与秘密空间 | 通过（有缺口） | `src/modules/secret/index.ts`；`src/app/api/secret/knock/route.ts`；`src/app/secret/page.tsx` 服务端 `notFound()`；`tests/slice09-secret-space.test.ts`；E2E 验证解密文与授权进入 | 单测的“撤销后立即生效”是重新登录后再断言，未验证已有会话的即时撤销（代码上 `resolveSession` 每次重查数据库，行为成立）；公开接口路径 `secret/knock` 会被前端源码看到，严格威胁模型下会暴露“有秘密入口”这一事实 |
| #11 | Slice 10 唱片编辑、视觉审查、E2E、部署包 | 部分 | `TurntableEditor.tsx`；`tests/e2e/sgtx.spec.ts` 4 条旅程通过；`Dockerfile`、`docker-compose.yml`、`deploy/Caddyfile`、`deploy/nginx.conf`、`scripts/backup.sh` | **缺少 `.env.example`**；**缺少独立部署 runbook**（README 仅简版）；Nginx 模板无 HTTPS 且代理 IP 可伪造；Docker 构建未实际验证（本机无守护进程）；视觉审查无书面记录/视觉回归；`npm run lint` 不可用 |

## Spec #1 核心用户故事核对

| 用户故事范围 | 结果 | 说明 |
| --- | --- | --- |
| 访客：拉门、公开浏览、来信、访客评论待审、纸团彩蛋、私有 404 | 通过 | E2E 1 覆盖；私密文章/相册/`/secret` 返回 404 |
| 访客/未授权成员：媒体直链不能越权 | 通过 | `tests/slice04-media.test.ts` 验证公开/受限/撤回 404；路由使用同一个模块 |
| 受邀成员：一次性邀请、圈层可见、成员评论直出 | 通过 | E2E 3 与 Slice 02/06 测试；过期与重放测试存在 |
| 持有 Secret Space Pass：纸团进入秘密空间 | 通过 | E2E 4；直接访问 `/secret` 的 404 由 E2E 1 验证 |
| 站主：块编辑器写作、发布、权限、相册、来信/评论审核、成员/圈层、唱片、邀请 | 部分 | 主流程 E2E 2 覆盖；但块编辑器缺拖拽排序、多项验收测试缺失、无 `.env.example` |
| 全站视觉一体性与无障碍 | 部分 | 代码与截图显示统一 Token 与字体；移动端 5 页无横向溢出；缺少 reduced-motion、焦点管理和颜色对比度的自动化/人工记录 |
| 腾讯云 CVM 部署与备份 | 部分 | Docker/Compose/Caddy/Nginx/backup 文件存在；未实际构建验证；Nginx 与 Secure Cookie 组合有缺陷 |

## 跨环节不变量核对

| 不变量 | 结论 | 证据 |
| --- | --- | --- |
| Visitor / Member / 圈层 Member / 白名单 Member / Secret-Pass Member / Owner 六角色策略 | 单测通过 | `tests/slice02-auth-and-access.test.ts` 的 6 角色政策矩阵；但接口级和全部资源类型未逐一覆盖 |
| 未授权统一 404（文章、相册、媒体、秘密空间） | 通过 | 页面 `notFound()`、模块抛 `NotFoundError`、E2E 与媒体单测；Studio API 对非 Owner 返回 403，属于管理端而非私密内容 |
| 草稿仅站主可见 | 通过 | `listVisibleArticles` 只查 `published`；`getVisibleArticleBySlug` 对非 Owner 抛 404；媒体草稿策略为 private |
| 评论 1 层回复与父文章权限继承 | 通过 | `createComment` 校验父评论 `parentId === null` 且父文章可见；单测覆盖 |
| 来信 `allowPublic=false` 禁止公开 | 通过 | `reviewLetter` 服务端硬校验；单测覆盖；公开 DTO 不含 contact |
| EXIF/GPS 剥离与 WebP 双尺寸 | 通过 | `sharp` 重编码不带 `withMetadata`；单测用带 EXIF 的 JPEG 验证 |
| Secret Space Pass 与 Circles 解耦 | 通过 | `canEnterSecretSpace` 只看 Owner 或 `hasSecretSpacePass`；单测覆盖 |

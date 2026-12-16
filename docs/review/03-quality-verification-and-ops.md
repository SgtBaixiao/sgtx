# 质量验证、性能与运维审查

## 1. 本次实际执行的验证

| 检查 | 命令 / 方法 | 结果 | 说明 |
| --- | --- | --- | --- |
| 类型检查 | `npm run typecheck` | 通过（退出码 0） | 输出无错误 |
| 单元/集成测试 | `npm test` | 通过：9 个测试文件，15 个测试，约 5.95s | 覆盖模块级权限、邀请、媒体、文章、评论、来信、相册、秘密空间 |
| 生产构建 | `npm run build` | 通过（退出码 0） | Next.js standalone 产物生成成功；构建输出显示各页面与 API 路由 |
| E2E | `npm run test:e2e` | 通过：4/4，18.5s | 针对真实 standalone 构建与临时 SQLite/媒体目录；覆盖访客、站主、受邀成员、Secret-Pass 成员四条旅程 |
| Lint | `npm run lint` | 未通过/不可用 | `next lint` 进入交互式 ESLint 初始化提示，仓库没有 ESLint 配置和依赖，无法作为 CI 门禁 |
| 依赖审计 | `npm audit --omit=dev` | 5 个漏洞（1 moderate，4 high） | 详见 `02-security-privacy-audit.md` |
| 首页字体请求 | 用 Playwright 启动生产构建并记录字体响应 | 16 个 `.woff2` 响应，累计约 5.23MB（含一次刷新重复请求） | 单次加载的唯一 CJK 字体约 4.27MB：Noto Sans SC 400/700、Noto Serif SC 700 及几款拉丁字体；构建目录 `.next/static/media` 约 16MB |
| 移动端横向溢出 | Playwright 390×844 访问 `/`、`/articles`、`/fengying`、`/letters`、`/studio` | 5 页均无横向溢出 | `/studio` 未登录会重定向，实际检查的是跳转后的页面；没有做视觉截图对比 |
| Docker 构建/启动 | `docker info` / 尝试连接守护进程 | 未执行 | 本机 Docker 守护进程未运行，只能静态审查 `Dockerfile` 与 `docker-compose.yml` |

## 2. 测试覆盖缺口

| 缺口 | 影响 | 建议补充 |
| --- | --- | --- |
| 没有路由处理器（HTTP 层）测试 | 模块测试无法发现 Cookie 属性、状态码、缓存头、错误映射、非法 JSON 等传输层问题 | 对关键 API 用真实 Request/NextRequest 调 handler：登录/登出、邀请激活、文章/相册 CRUD、媒体 404 与缓存头、评论/来信提交、Studio 非 Owner 403 |
| 缺少验收明确要求的测试 | Issue #6 要求 CRUD/slug 唯一性；#7/#8 要求蜜罐与频控；#9 要求 6 角色相册矩阵 | 增加对应测试后再勾选 Issue |
| 评论/来信防滥用测试缺失 | 无法证明蜜罐、429、IP 头处理有效 | 增加 `checkRateLimit` 单元测试 + 路由级 429/蜜罐测试 |
| 撤销 Secret Pass 的测试未覆盖已有会话 | 测试是重新登录后断言，没有证明当前 Cookie 立即失效 | 用旧会话 token 调 `resolveSession` / `knockPaperBall` 断言立即返回 decoy |
| 删除文章/替换封面未测试 | 孤儿媒体不会被发现 | 增加媒体资产与文件清理测试 |
| 无 E2E 非主流程 | 错误提示、空状态、删除确认、失败响应恢复未覆盖 | 增加上传失败、无权限 API、非法邀请、评论审核拒绝、移动端菜单等场景 |
| 无视觉回归/reduced-motion/可访问性自动检查 | 视觉一体性与无障碍只能靠人工观看 | 至少加 Playwright `prefers-reduced-motion` 检查、无横向溢出断言，关键页面截图基线可选 |
| `lint` 不可执行 | 代码风格与常见 React/Next 问题没有静态门禁 | 安装 ESLint 配置并让 `npm run lint` 非交互运行；加入 CI 或提交前检查 |

## 3. 性能审查

| 发现 | 证据 | 影响 | 建议 |
| --- | --- | --- | --- |
| 中文字体文件过大且没有按字符子集/unicode-range 拆分 | `src/app/layout.tsx:11-15` 引入 5 个完整 `chinese-simplified-*` 字体；`node_modules/@fontsource/noto-*/chinese-simplified-*.css` 每个只指向单个约 1.1–1.6MB 的 woff2；页面实际加载约 4.27MB 唯一字体 | 首次访问在移动网络/腾讯云小带宽下白屏或文字闪动明显；占用 CVM 带宽 | 只保留真正用到的字重；用 `glyphhanger`/`subset-font` 按站点常用字+标点生成小字体并自托管；或拆成 `unicode-range` 子集；验证首屏 LCP |
| 首页 `InteractiveRainChar` 使用常驻 `requestAnimationFrame` 与逐帧 `setState` | `src/components/home/InteractiveRainChar.tsx` 物理循环 | 在低端手机上持续占用主线程/电量；对 reduced-motion 未见暂停逻辑 | 尊重 `prefers-reduced-motion`（关闭或降频）；无雨滴时跳过状态更新；页面不可见时暂停 |
| 全局颗粒 SVG `feTurbulence` 动画 | `CollagePrimitives.tsx` 的 `PaperGrainOverlay` | 大面积滤镜重绘可能有性能成本 | 低端设备考虑降级为静态纹理或只在桌面启用 |
| 首页字体重复请求 | 本次刷新一次记录了拉丁字体重复项 | 主要是浏览器缓存策略/测试刷新造成；仍需用生产缓存头确认 | 部署后检查静态资源缓存头；Next 默认带 immutable hash，可接受 |
| 字体、CSS、JS 首屏开销 | 构建输出首页 First Load JS 约 103kB 共享；字体占主要部分 | 优化优先级：字体 > 动效 > JS | 先把字体体积降下来 |

移动端布局方面，本次检查的 5 个路由在 390px 宽度下 `scrollWidth === innerWidth`，没有横向溢出；但只覆盖了未登录访问和默认状态，弹窗/Studio 表单/长标题需要补充检查。

## 4. 可访问性与交互审查

| 发现 | 位置 | 建议 |
| --- | --- | --- |
| 登录弹层、写点什么提示、纸团彩蛋弹层没有 Escape 关闭和焦点陷阱/焦点恢复 | `TopRightAuthBar.tsx`、`HomeCollageCanvas.tsx` | 抽一个统一 Modal 组件：打开时聚焦首字段/标题，Tab 循环，Esc 关闭，关闭后还原焦点 |
| 图标按钮大量只靠 `title`，依赖浏览器生成可访问名称 | `NotionBlockEditor.tsx`、`FengyingAlbumEditor.tsx` 等 | 明确加 `aria-label`；装饰性图标加 `aria-hidden` |
| 卡片可点击区域是整张 Link（好），但主页部分装饰元素 `pointer-events-none` 与雨字动画重叠时可能遮挡交互 | `HomeCollageCanvas.tsx`、`InteractiveRainChar.tsx` | 检查雨字 pointer-events 与 z-index，确保移动端能点中按钮 |
| `prefers-reduced-motion` 只覆盖 CSS 动画，不覆盖 JS 物理循环与 Gatefold 过渡 | `globals.css`、`InteractiveRainChar.tsx` | 在 JS 中检测 `matchMedia("(prefers-reduced-motion: reduce)")` 并暂停/简化 |
| 视觉审查缺少书面清单与截图基线 | `screenshot/` 只有一张局部截图且未跟踪 | 关键路由补齐桌面/移动截图，记录检查结论；后续可做视觉回归 |
| 删除圈层/照片/相册/文章没有确认对话 | `MembersManager.tsx`、`FengyingAlbumEditor.tsx`、`NotionBlockEditor.tsx` | 增加二次确认；删除失败时提示错误，而不是静默 `refresh` |
| 部分 UI 操作忽略失败响应 | `MembersManager.tsx` 的 toggle/delete、`FengyingAlbumEditor.tsx` 的排序/删除 | 统一检查 `res.ok` 并把错误显示在顶部 notice |

## 5. 部署与运维检查清单

| 项目 | 当前状态 | 上线前动作 |
| --- | --- | --- |
| Docker 镜像构建 | 未验证（无 Docker 守护进程） | 在 CI 或云主机执行 `docker compose build --no-cache`；确认 `seed-owner.cjs` 在 runner 内能连上 `better-sqlite3` |
| 首次初始化 | `seed-owner.cjs` 可用，但 `.env.example` 缺失 | 增加 `.env.example`，列出 `NODE_ENV`、`TZ`、`DATABASE_PATH`、`MEDIA_DIR`、`OWNER_USERNAME`、`OWNER_DISPLAY_NAME`、`OWNER_INITIAL_PASSWORD`、`COOKIE_INSECURE`、`PORT` |
| 反向代理 HTTPS | Caddyfile 自动 TLS；nginx.conf 仅 80 | 明确推荐 Caddy 或补 nginx 443 模板；验证 Secure Cookie 能回传 |
| 代理 IP 头 | nginx 使用追加式 XFF，可伪造 | 改 `$remote_addr` 或配置可信代理白名单 |
| 演示种子保护 | 生产可直接跑 | 生产环境硬阻断 `seed-demo`，并清理已存在的 demo 账号 |
| 数据卷 | Compose 绑定 `./data/db`、`./data/media` | 确认目录权限与容器用户；备份脚本能读取 |
| 备份与恢复 | 仅提供备份脚本，无恢复演练 | 增加恢复步骤到 runbook；定期验证备份文件可打开 |
| 健康检查 | `/api/health` 返回 ok/WAL/外键 | 监控该接口；不要把详细信息暴露给公网（至少限制在反代内或减少字段） |
| 日志与告警 | 只有 `console.error` | 配置容器日志轮转；监控磁盘、内存、CPU、健康检查失败 |
| 密钥与口令 | Owner 初始密码由环境变量提供；演示口令公开 | 使用强随机密码；`.env` 不入库；首次登录后记录改密流程（当前没有改密功能，需要补或接受只用强初始密码） |

## 6. 文档与仓库状态漂移

| 漂移 | 位置 | 建议 |
| --- | --- | --- |
| 架构文档写 `/api/secret/check`，代码与接口总览是 `/api/secret/knock` | `docs/architecture.md` 2.1 vs 5/6 节 | 统一为实际路径 |
| 字体表列了 ZCOOL XiaoWei、LXGW WenKai 等，实际 `layout.tsx` 使用 Syne/Fraunces/Bricolage/Space Mono + Noto Sans/Serif SC | `docs/architecture.md`、`docs/adr/0003`、`src/app/layout.tsx` | 更新字体清单与体积优化说明 |
| `MediaStore` 文档写 `readStream`，实现是 `read` 返回 Buffer | `docs/architecture.md`、`src/modules/media/store.ts` | 改文档或改接口；图片最大 2048px，Buffer 读取当前可接受 |
| `comments.parent_id` 在 SQL 迁移有级联外键，Drizzle schema 未声明 reference | `src/db/migrate.ts`、`src/db/schema.ts` | 统一声明，避免未来 drizzle-kit 生成差异 |
| README 未列出 `npm run test:e2e`，未给出部署恢复与 Nginx HTTPS 说明 | `README.md` | 补全命令与部署章节 |
| 所有 Issue 仍 OPEN，远端落后 2 个提交 | GitHub Issues、`git status` | 完成修正后按验收结果更新/关闭；推送前确认 `screenshot/` 去留 |
| `.env.example` 被 `.gitignore` 例外保留但文件不存在 | `.gitignore`、根目录 | 按 Issue #11 创建 |

## 7. 建议补充的验证顺序

1. 修完 P0 后先跑：`npm run typecheck && npm test && npm run build && npm run test:e2e`。
2. 再跑 `npm audit --omit=dev` 确认高风险项清零或有书面接受记录。
3. 在云主机或本地启动 Docker 后执行：`docker compose build --no-cache`、`docker compose up -d`、`docker compose exec web node seed-owner.cjs`、访问 `/api/health`、验证 HTTPS 下登录 Cookie、跑一遍备份与恢复。
4. 用 Playwright 记录移动端与 reduced-motion 检查结果，并把结果补进本目录。

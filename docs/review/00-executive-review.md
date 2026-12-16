# SgtX 全量审查结论

## 结论

**作为本地演示和站主自用的完整站点，目前已经能跑通全部主流程；作为面向公网的生产站点，建议先处理 P0 项再上线。**

本次实际运行结果：`npm run typecheck` 通过，`npm test` 15/15 通过，`npm run build` 通过，`npm run test:e2e` 4/4 通过。核心安全模型（服务端 Visibility Policy、鉴权媒体流、秘密空间 404、来信公开同意校验）在现有代码与测试中成立。但生产部署链路、依赖版本、演示种子脚本和部分验收项还存在会影响上线或交接的缺口。

## 最高优先级问题

| 级别 | 问题 | 证据 | 影响 | 建议 |
| --- | --- | --- | --- | --- |
| P0 | 生产环境可误跑 `seed-demo`，创建公开已知口令账号，其中 `lover` 还带 Secret Space Pass | `README.md:57` 建议服务器可跑 `seed-demo.cjs`；`src/scripts/seed-demo.ts:43,88-97,301-302` | 任何部署者按 README 操作都可能留下可登录的演示账号，秘密空间失去保护 | 在 `seed-demo` 加 `NODE_ENV=production` 阻断或显式 `ALLOW_DEMO_SEED=1` 开关；README 删除生产环境 seed-demo 建议 |
| P0 | `npm audit --omit=dev` 报告 4 个 high、1 个 moderate 漏洞 | `sharp@0.33.5`（libvips/libheif/librsvg 多项 CVE）、`zod@3.24.2`（超大集合内存耗尽）、`drizzle-orm@0.41.0`（标识符 SQL 注入）、`next@15.5.29` 传递的 `postcss@8.4.31` | 图片解析、公开表单解析和构建链存在已知安全公告；当前代码对 `drizzle-orm` 公告的暴露面有限，但不能依赖“暂时没用到”作为长期状态 | 升级 `sharp`、`zod`、`drizzle-orm`；评估 Next 16 或临时 override `postcss`；升级后重跑 typecheck/test/build/e2e/audit |
| P0 | `deploy/nginx.conf` 只监听 80，而 README 要求 HTTPS 时 `COOKIE_INSECURE=false` | `deploy/nginx.conf:2,14`；`README.md:41-57`；`src/lib/http-auth.ts:35` | 按 nginx 模板部署时浏览器不会回传 Secure Cookie，登录态失效；同时 `$proxy_add_x_forwarded_for` 会被客户端伪造 | 提供带 443/TLS 的 nginx 模板或明确只用 Caddy；反向代理改为覆盖 `X-Forwarded-For`（或配置可信代理），服务端读取可信链路 |
| P1 | 登录和表单频控可绕过、计入成功登录且内存不清理 | `src/lib/http-auth.ts:49-51`；`src/app/api/auth/login/route.ts:11-18`；`src/modules/rate-limit/index.ts` | 伪造 `X-Forwarded-For` 可绕过 IP 频控；站主连续 10 次正常登录会被锁 15 分钟；长期运行 bucket Map 只增不减 | 只对失败登录计数并在成功后清理；按可信代理取 IP；增加过期 bucket 清理 |
| P1 | `deleteArticle` 不清理文章媒体资产和磁盘文件；封面替换和待绑定上传也会留下孤儿 | `src/modules/articles/index.ts:361-371`；`src/modules/media/index.ts:273-291`；`src/app/api/studio/media/upload/route.ts` | 长期使用后磁盘和数据库持续膨胀，且删除行为与 `deleteAlbum`/`deletePhoto` 不一致 | 删除文章时遍历引用媒体与封面调用 `deleteMediaAsset`；处理草稿替换封面和 pending 上传的过期清理 |
| P1 | 公共 API 把 `allowedCircleIds` / `allowedUserIds` 返回给普通成员和访客 | `src/modules/articles/index.ts:29-45,83-92,146-167`；`src/modules/albums/index.ts:39-52,124-143,198-219` | 有权限查看某篇受限内容的人会拿到其他白名单成员 UUID 和圈层 ID，属于不必要的授权元数据泄露 | 公开 DTO 去掉策略 ID 列表；Owner/Studio DTO 保留；补充接口级回归测试 |
| P1 | 相册照片排序不校验照片归属，且可跨相册改排序 | `src/modules/albums/index.ts:504-521`；`src/app/api/studio/albums/[id]/photos/route.ts:89-97` | 参数错误或构造请求会打乱其他相册的 `sort_order`；照片元数据/删除接口也忽略路径里的相册 ID | 校验所有传入 `photoId` 必须属于当前 album，且覆盖集合校验；元数据/删除同样校验归属 |
| P1 | 验收项有明确缺项：文章块拖拽排序、`.env.example`、部署手册、部分测试 | `src/components/studio/NotionBlockEditor.tsx:333-580` 仅有上移/下移按钮；根目录缺少 `.env.example`；`README.md` 只有简版部署步骤；测试无 API 路由级与频控/蜜罐测试 | Issue #6、#7、#8、#11 的勾选项不能全部如实关闭；交接时容易被误认为已完成 | 见 `04-remediation-plan.md` 的 Phase 2，逐项补齐或在 Issue 中明确降级并通过人类确认 |

## 总体判断

- **可以继续作为本地 Demo 和站主私有试用**：核心旅程已经通过真实生产构建的 Playwright 验证。
- **不建议直接公网开放**：先修 P0 三项（演示种子、依赖漏洞、Nginx/Secure Cookie 与代理 IP），再处理 P1 的数据一致性和验收缺口。
- **Docker 部署包未在本机完成真实构建验证**：本机 Docker 守护进程未启动，`Dockerfile` 与 `docker-compose.yml` 目前只有静态核对，需要在有 Docker 的环境补一次 `docker build` 和启动冒烟。

## 本次审查的边界

- 已核对：代码、迁移、测试、构建产物、GitHub Issues #1–#11、文档、依赖审计、5 个页面的 390px 移动端无横向溢出、首页实际字体请求体积。
- 未执行：真实 CVM 部署、Docker 构建、HTTPS/证书、长期并发与压力测试、真实用户可用性测试、屏幕阅读器测试。
- 不能把本报告的“测试通过”理解为所有验收项完成；`01-requirements-traceability.md` 列出了每一项的完成状态。

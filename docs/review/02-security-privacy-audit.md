# 安全与隐私审查

审查范围：认证与会话、授权与可见性、媒体上传与下发、公开表单防刷、秘密空间隐蔽性、依赖、HTTP 安全头、部署配置。严重度按对站点的现实影响判断，不把“Owner 才可触发”的问题一律视为无风险。

## 1. 依赖安全

实际执行 `npm audit --omit=dev`（2026-12-16），结果：**5 个漏洞（1 moderate，4 high）**。

| 包 | 当前版本 | 公告摘要 | 现实暴露面 | 建议 |
| --- | --- | --- | --- | --- |
| `sharp` | 0.33.5 | libvips/libheif/librsvg 多项 CVE（GHSA-f88m-g3jw-g9cj、GHSA-rgj7-g3m4-5g8c、GHSA-wq5f-xc86-pv6w 等） | 只处理 Owner 上传图片，但恶意/异常图片仍会进入 libvips 解析 | 升到修复版本 `sharp@0.35.6`，重跑图片单测与构建 |
| `zod` | 3.24.2 | 校验超大受限集合时可耗尽内存（GHSA-mrhx-c7xc-m3w5） | 公开接口 `login`、`comments`、`letters`、`invites` 都直接解析请求 JSON，属于可远程触达面 | 升到 `zod@4.6.7` 或确认 3.x 的已修复版本；补充请求体大小限制 |
| `drizzle-orm` | 0.41.0 | 标识符转义不当导致 SQL 注入（GHSA-gpj5-g38j-94v9） | 当前代码均使用查询构建器，未发现把用户输入拼进原始标识符；暴露面有限但升级成本低 | 升到 `0.45.4` 并重跑全部 DB 测试 |
| `next` + 传递 `postcss` | `next@15.5.29` 内置 `postcss@8.4.31` | PostCSS XSS/任意文件读取等（GHSA-qx2v-qp2m-jg93、GHSA-6g55-p6wh-862q、GHSA-fxqj-rqcc-2cmp、GHSA-r28c-9q8g-f849） | 主要在构建期处理 CSS，当前没有未信任 CSS 输入；仍属于供应链风险 | 评估升级 Next 16.5.2 的成本；或验证 `overrides` 固定安全 PostCSS 后重跑构建 |
| 根 `postcss` | 8.5.35 | 同系列公告中已较新，但审计仍把 Next 内置版本列为问题 | 与上项同源 | 同上 |

> 审计命令输出与建议命令：`npm audit --omit=dev`、`npm ls next drizzle-orm postcss sharp better-sqlite3`。升级涉及主版本变更，先建分支跑完 `typecheck`、`test`、`build`、`test:e2e`。

## 2. 认证、会话与请求伪造

| 发现 | 证据 | 影响 | 修补建议 |
| --- | --- | --- | --- |
| IP 来源可伪造：`getClientIp` 取 `X-Forwarded-For` 第一个值 | `src/lib/http-auth.ts:49-51`；`deploy/nginx.conf:14` 使用 `$proxy_add_x_forwarded_for` | 客户端可自行发送 `X-Forwarded-For` 绕过登录/评论/来信/邀请频控；在 Nginx 下会被追加成第一个值 | Nginx 改为 `proxy_set_header X-Forwarded-For $remote_addr;`；应用只信任已知代理或使用框架/代理注入的可信头；给 `getClientIp` 补测试 |
| 登录限流把成功登录也计入，且成功后不清理 | `src/app/api/auth/login/route.ts:11-18` | 站主 15 分钟内正常登录 10 次后会被锁；与文档“失败尝试 10 次”不符 | 登录失败才消耗次数；成功后重置该 IP 计数；保留适度的总请求保护 |
| 内存限流桶无清理 | `src/modules/rate-limit/index.ts:5-6` | 大量不同 IP 会持续增长 Map，长期运行内存上升；重启即清空，多实例不共享 | 增加过期条目清扫；若未来多实例，改用 Redis 等共享存储 |
| 修改成员/文章/相册时外键错误变成 500 | `src/modules/auth/index.ts`、`src/modules/articles/index.ts`、`src/modules/albums/index.ts` 的写入循环；`src/lib/http-auth.ts:56-67` 只转换自定义错误 | 传入不存在的 circleId/userId 或畸形 JSON 会返回 500，前端只看到通用错误，排障困难 | 写入前校验 ID 存在；把 `SQLITE_CONSTRAINT_*` 与 JSON 解析错误映射为 400；路由补异常处理 |
| 无显式安全响应头 | `next.config.ts` 仅配置 standalone 与图片 | 缺少 CSP、`X-Frame-Options`/`frame-ancestors`、`Referrer-Policy`、`Permissions-Policy`；`X-Powered-By` 默认可能仍开启 | 在 `next.config.ts` 的 `headers()` 统一加安全头；按 Next.js CSP 指南设计 nonce 或明确最小策略；关闭 `poweredByHeader` |
| CSRF 依赖 SameSite=Lax，无 Origin 校验 | `src/lib/http-auth.ts:25-42`；所有写接口为 POST/PATCH/DELETE | Lax 能挡住大多数跨站子请求，但同站子域或浏览器异常时缺少第二道防线 | 对写接口校验 `Origin`/`Sec-Fetch-Site`；保持 SameSite=Lax 与 JSON Content-Type |

已确认的正面项：密码使用 `crypto.scryptSync` + 16 字节随机盐 + `timingSafeEqual`；会话 Cookie `HttpOnly; SameSite=Lax; Path=/`，生产默认 Secure；Token 只存 SHA-256 摘要；停用账号立即删除全部会话；邀请消费在事务内原子占位；登录不返回明文密码。

## 3. 授权与数据暴露

| 发现 | 证据 | 影响 | 修补建议 |
| --- | --- | --- | --- |
| 公开文章/相册 DTO 暴露 `allowedCircleIds` 与 `allowedUserIds` | `src/modules/articles/index.ts:29-45,83-92`；`src/modules/albums/index.ts:39-52,124-143,198-219`；`/api/articles`、`/api/albums` 直接返回 | 能看到某篇受限内容的人会获得圈层 ID 与其他白名单成员 UUID；虽然不能直接提权，但泄露了社交关系与内部标识 | 拆出面向访客/成员的 DTO（不含策略 ID）；仅在 Owner Studio 接口返回完整策略；页面和 API 都用脱敏 DTO |
| 相册照片排序/元数据/删除未校验相册归属 | `src/modules/albums/index.ts:504-521`；`src/app/api/studio/albums/[id]/photos/route.ts:89-118` | Owner 误操作或脚本传错 ID 会把其他相册的 `sort_order` 覆盖；`DELETE` 路径里的相册 ID 实际未使用 | `reorderPhotos` 校验 ID 去重且全部属于该相册；`updatePhotoMeta`/`deletePhoto` 增加 `albumId` 参数并校验 |
| 文章更新省字段会清空相册描述 | `src/modules/albums/index.ts:314,327` 中 `description: (input.description ?? "").trim()` | 通过 API 省略 `description` 时，旧描述被清空 | 更新时保持 `undefined` 原值；或要求完整 payload 并在 Zod 中明确 |
| 删除文章不清理媒体 | `src/modules/articles/index.ts:361-371`；对比 `deleteAlbum` 的清理逻辑 | 媒体文件与 `media_assets` 行成为孤儿；磁盘和数据库逐渐膨胀 | 删除前收集正文图片和封面，调用 `deleteMediaAsset`；补“删除文章后媒体 404 且文件不存在”测试 |
| 待上传媒体与封面替换无回收 | `src/app/api/studio/media/upload/route.ts`；`TurntableEditor.tsx` | 反复上传封面/草稿插图会产生永久孤儿文件 | 记录上传时间与归属，定期清理未绑定 `pending` 资产；替换封面时删除旧资产或允许复选历史 |
| 草稿/受限内容策略判定正确 | `src/modules/articles/index.ts`、`src/modules/media/index.ts` 动态解析 | 未发现越权读取路径 | 保持服务端统一走 `access` 模块 |

已确认的正面项：未授权访问私密文章、相册、媒体、`/secret` 返回 404；媒体接口使用 `nosniff`，私有资源 `no-store`；`/api/media/[id]` 对不存在的 ID 返回 404；`saveArticle` 的块 Schema 是白名单并拒绝 `javascript:`；渲染层不使用 `dangerouslySetInnerHTML`（仅静态启动脚本使用）。

## 4. 公开表单、上传与防滥用

| 发现 | 证据 | 影响 | 修补建议 |
| --- | --- | --- | --- |
| 登录名/成员评论无服务端频控 | `src/app/api/articles/[slug]/comments/route.ts:55-63` 只对 `!viewer` 限流；`src/app/api/letters/route.ts` 同 | 被盗成员账号或恶意成员可无限制刷评论/来信 | 对登录成员也按 user ID 设较高阈值；给 Owner 留白名单或单独阈值 |
| 公开接口非法 JSON 会进入 500 | `src/app/api/articles/[slug]/comments/route.ts:44-46`、`src/app/api/letters/route.ts:35-38` 等 `await req.json()` 在 try 内但无 SyntaxError 转换 | 畸形请求返回 500 而非 400，可能污染日志 | 统一 `parseJsonBody` 工具返回 400；路由层测试覆盖 |
| 蜜罐先 Zod 校验再静默丢弃 | 评论/来信路由均先 `safeParse` 再判断 `website` | 机器人只填蜜罐不填正文时返回 400，未完全“静默成功”；更关键是验收要求的蜜罐/频控测试缺失 | 先读取并判断蜜罐，再校验业务字段；补路由级测试 |
| 上传只允许 Owner，魔数与 15MB 上限有效 | `src/modules/media/index.ts:104-118`；`tests/slice04-media.test.ts` | 未发现 Visitor/Member 上传路径 | 保留；增加对超大尺寸/解压炸弹/动图异常输入的测试 |
| 秘密空间掩码 | `src/modules/secret/index.ts`；`src/app/secret/page.tsx` | 无权限返回无害文案且 `/secret` 404；但 `/api/secret/knock` 路径与 `secret` 命名会出现在前端 JS 中，技术用户可推断“存在秘密入口”，只是看不到内容 | 若威胁模型要求对源码读者也隐蔽，重命名为中性路径并去掉模块/文件名中的 secret 提示；若只要求 UI 不泄露，可作为已知残余风险记录 |

## 5. 部署与运维安全

| 发现 | 证据 | 影响 | 修补建议 |
| --- | --- | --- | --- |
| 生产可执行演示种子 | `README.md:57`；`src/scripts/seed-demo.ts:43,88-97,301-302` | 创建 `friend` / `lover`（含 Secret Space Pass）等已知口令账号；如果 `.env` 没设强密码，Owner 也是默认口令 | 生产阻断 `seed-demo`；README 只在本地章节保留；已误部署时删除演示账号并轮换密码 |
| Nginx 模板仅 HTTP 且 Secure Cookie 冲突 | `deploy/nginx.conf`；`README.md:41-57`；`src/lib/http-auth.ts:35` | 按模板部署后无法保持登录 | 补 443 + 证书配置示例（或明确 Nginx 仅作为 Caddy/负载均衡后的内层）；文档写清 `COOKIE_INSECURE` 与访问方式必须匹配 |
| Dockerfile 构建依赖隐式 `esbuild` | `Dockerfile:12-13` 使用 `npx esbuild`；`package.json` 未声明 `esbuild` | 依赖 `tsx`/`vitest` 的传递依赖被提升；npm 解析变化时构建可能失败或联网下载 | 显式加入 `esbuild` devDependency，使用 `npx --no-install esbuild` 或本地 bin |
| 容器以 root 运行，挂载目录权限未收口 | `Dockerfile` 无 `USER`；`docker-compose.yml` 绑定 `./data` | 宿主机文件属主为 root，备份脚本和迁移容易出权限问题；攻击面更大 | 创建非 root 用户并 chown `/app`、`/app/data`；文档给出目录权限；用 `docker compose` 验证读写 |
| 备份脚本缺轮转与校验 | `scripts/backup.sh` | 备份只增不减；未校验 `.backup` 结果；依赖宿主机 `sqlite3` 命令 | 加保留策略、失败校验、可选加密；部署手册写出 cron 与恢复演练 |
| 无日志/监控说明 | 代码仅 `console.error`；无访问日志/审计日志配置 | 线上故障或入侵后缺少排查材料 | 在 runbook 中定义容器日志留存、健康检查、磁盘告警与恢复流程 |

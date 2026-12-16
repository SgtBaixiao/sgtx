# Sgt.X 孤心俱乐部（SgtX）— 实施计划与垂直切片路线图

> 历史计划快照：2026-12-16 已按 `ADR-0004` 改为晴日拼贴色板，移除占位房间，并完成后台修复与测试加固；当前状态见 `README.md`、`docs/review/05-fix-status.md`。


> 本计划汇总 `CONTEXT.md`、`docs/adr/0001`–`0003`、`docs/architecture.md` 与 GitHub Spec `#1`，按 Matt 垂直切片（Tracer-Bullet Vertical Slices）流程拆解为 10 个独立可验证的交付切片。所有切片已同步发布至 GitHub Issues（标签 `ready-for-agent`）并建立原生 `blocked_by` 依赖。

---

## 1. 产物索引

- **领域词汇表**：`CONTEXT.md`
- **架构决策记录（ADRs）**：
  - `docs/adr/0001-nextjs-sqlite-wal-local-media-on-cvm.md`
  - `docs/adr/0002-server-enforced-visibility-and-streamed-media-auth.md`
  - `docs/adr/0003-self-hosted-indie-typography-and-unified-collage-design-system.md`
- **详细系统架构与视觉设计规范**：`docs/architecture.md`
- **GitHub Master Spec**：`#1` — `[Spec] Sgt.X 孤心俱乐部（SgtX）个人主页全栈系统`

---

## 2. 垂直切片依赖图（Execution DAG）

```
#2 [Slice 01] 底座、全站一体化紫银拼贴设计系统、自托管 Indie 字体、SQLite WAL + Drizzle Schema、测试框架
 │
 ▼
#3 [Slice 02] 身份认证、站主初始化、邀请凭证、圈层管理、统一 Visibility Policy 与 Owner Studio 成员台
 ├──► #4 [Slice 03] Gatefold Door 拉门、SgtX 拼贴首页（01–08 卡 + 涂鸦）、4 占位轻页与 Turntable 展示
 │     └──► #10 [Slice 09] 揉皱纸团（Secret Paper Ball）彩蛋伪装 + 秘密空间空白专属页服务端鉴权
 │
 ├──► #5 [Slice 04] 鉴权媒体流水线（sharp WebP / EXIF 剥离 / MediaStore / 动态鉴权流式输出）
 │     ├──► #6 [Slice 05] Notion 块式编辑器（TipTap）与文章模块（草稿/发布/权限隔离阅读）
 │     │     └──► #7 [Slice 06] 文章评论区（1 层回复、成员直出、访客审核、继承父文章权限）
 │     │
 │     └──► #9 [Slice 08] 「缝影」相册模块（站主管理、多图上传、独立权限、Pinterest 拼贴瀑布流与灯箱）
 │
 └──► #8 [Slice 07] 来信模块（复古信纸表单、公开意愿强校验、站主审核回信、公开 Letter Wall）

汇聚终点：
#11 [Slice 10] 唱片展位后台编辑 + 全站视觉一体性审查 + Playwright 多角色安全 E2E + 腾讯云 CVM Docker 部署包
     (Blocked by: #4, #7, #8, #9, #10)
```

---

## 3. 切片清单与验收焦点

| GitHub Issue | 切片 | 前置阻塞 | 交付的端到端行为 |
| --- | --- | --- | --- |
| **#2** | Slice 01 — 底座与一体化设计系统 | 无（可立即开始） | Next.js App Router + 紫银旧纸/Pavement 拼贴原语 + 自托管中英 Indie 字体 + 低帧颗粒动效 + 完整 SQLite WAL Schema + 真实临时库 Vitest 底座 |
| **#3** | Slice 02 — 认证、邀请、圈层与权限核心 | `#2` | 站主初始化命令、`scrypt` 密码、HttpOnly 会话、右上角登录弹层、一次性邀请链接、圈层与秘密通行权管理、统一 `access` 策略模块与全角色权限单测 |
| **#4** | Slice 03 — 拉门扉页与 SgtX 拼贴首页 | `#2`, `#3` | 参考视频级折纸拉门（点击/拖拽/Enter）、固定 `SgtX` 报头与 `Sgt.X · 孤心俱乐部` 副标、卡片 `01–08`、涂鸦彩蛋、4 占位轻页、`ON THE TURNTABLE` 读取展示 |
| **#5** | Slice 04 — 鉴权媒体流水线 | `#3` | 仅站主上传、魔数校验、`sharp` 去 EXIF 生成 WebP `thumb`/`display`、非 `public/` 落盘、`/api/media/[id]` 动态按归属资源权限流式输出（无权 404） |
| **#6** | Slice 05 — Notion 块式编辑器与文章 | `#3`, `#5` | TipTap `/` 斜杠命令、拖拽排序、行内格式与鉴权插图块、草稿/发布与圈层/白名单可见性、受控 React 块渲染、无抖动正文阅读与权限隔离 |
| **#7** | Slice 06 — 文章评论区与审核 | `#6` | 1 层回复限制、成员直出、访客昵称提交后进入站主审核队列、蜜罐与频控、严格继承父文章可见权限 |
| **#8** | Slice 07 — 来信模块与公开回信墙 | `#3` | 复古信纸表单、公开意愿强制约束（未同意严禁上墙）、站主后台审核与手写风回信、公开 Letter Wall（隐藏私密联系方式） |
| **#9** | Slice 08 — 相册「缝影」 | `#5` | 仅站主建册/传图/排序/配文/设独立权限，授权用户以 Pinterest 复古拼贴瀑布流 + 瓦楞相框灯箱只读浏览，图片流实时鉴权 |
| **#10** | Slice 09 — 揉皱纸团与秘密空间 | `#4` | 首页揉皱纸团贴纸；无 `Secret Space Pass` 点击弹出无害诗意纸条彩蛋（不泄密）；持通行权/站主进入预留空白秘密空间，直访 `/secret` 服务端强制 404 隔离 |
| **#11** | Slice 10 — 唱片编辑、视觉终审、E2E 与腾讯云部署 | `#4`, `#7`, `#8`, `#9`, `#10` | 后台编辑 `ON THE TURNTABLE`、全站前后台一体性视觉与响应式审查、Playwright 4 角色全流程安全 E2E、腾讯云 CVM `Dockerfile` + `docker-compose.yml` + Caddy/Nginx + 热备份脚本 |

---

## 4. 实施阶段规则（进入 Implement 后遵循）

1. 按拓扑顺序逐切片推进（首战 **#2 Slice 01**），每个切片都包含 **Schema/Module → Route/UI → 真实 SQLite 行为测试** 完整闭环。
2. 每次完成切片前运行真实类型检查（`tsc --noEmit`）、构建（`npm run build`）与测试（`npm test`），不以“退出码为 0”替代行为验证。
3. 所有涉及权限隔离的功能必须在真实 SQLite + 真实媒体流测试中验证 **Visitor / 普通 Member / 圈层 Member / 白名单 Member / Secret-Pass Member / Owner** 6 类角色边界。

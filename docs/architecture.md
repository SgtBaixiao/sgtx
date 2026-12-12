# Sgt.X 孤心俱乐部（SgtX）— 全栈系统架构与一体化视觉设计文档

> 本文档严格使用 `CONTEXT.md` 中的领域词汇，并遵循 `docs/adr/0001`–`0003` 的架构决策。

---

## 1. 全站一体化视觉与排版设计系统（Unified Indie Collage Design System）

本项目的核心视觉目标是 **“全站一体性”**：从首次进入的 **Gatefold Door（拉门扉页）**、首页拼贴画布、**Article** 阅读页、**Notion 块式编辑器**、**Fengying Album（「缝影」相册）**、**Letter Wall（来信）**、登录弹层、**Secret Space（秘密空间）** 到 **Owner Studio（站主工作台）**，全部共享同一套 CSS Design Tokens、纸张肌理底纹、手绘边框组件与印刷排版层级，绝不出现“前台是复古拼贴、后台/编辑器退化为冰冷默认管理面板”的割裂感。

### 1.1 色彩系统：褪色旧纸 × 烟熏紫 × 锡箔银 × Pavement 墨红边框

摒弃参考视频中原色偏艳的荧光色块，改用低饱和、具胶片与印刷纸感（Pinterest / Indie Zine 美学）的紫银复古色板：

| Token | Hex | 角色与语义 | 使用场景 |
| --- | --- | --- | --- |
| `--paper-base` | `#F3EFE6` | 暖旧档案纸基底 | 全局背景、长文阅读底纸、编辑器画布 |
| `--paper-aged` | `#EAE3D5` | 泛黄折叠副纸 | 卡片底、侧边抽屉、引用块、后台工作台侧栏 |
| `--paper-card` | `#FAF7F0` | 亮米白裁切贴纸 | 信纸、宝丽来相纸边、登录卡、浮层弹窗 |
| `--ink-primary` | `#1C1A21` | 暖墨黑（带极微紫调） | 主标题、正文文字、手绘粗边框 |
| `--ink-muted` | `#5B5466` | 褪色紫灰墨水 | 副标题、日期、批注、占位提示 |
| `--purple-smoked` | `#6B5B95` | 烟熏暮紫（主品牌色） | 主拼贴卡、核心按钮、激活态标签、重点手绘下划线 |
| `--purple-dusk` | `#A697C4` | 灰调薰衣草（柔和辅助紫） | 次级拼贴纸条、拉门折纸色带、选中高亮、胶带底色 |
| `--purple-plum` | `#3D2B56` | 暗梅子紫（深色压轴） | 剪报大字、深色贴纸底、Hover 强对比边框、印章文字 |
| `--purple-mist` | `#E6E0F0` | 雾紫浅底 | 块编辑器选中态、表格/列表柔和高亮、评论气泡浅底 |
| `--silver-foil` | `#C5C9D1` | 锡箔银（核心金属中性色） | 和纸胶带、相框角贴、金属回形针、编辑器工具栏边框 |
| `--silver-pewter` | `#8E94A0` | 做旧铅银 | 虚线分割、元数据图标、边框次级阴影、折叠线 |
| `--silver-sheen` | `linear-gradient(135deg, #DDE1E8 0%, #B8BEC9 48%, #E5E8EE 100%)` | 哑光锡纸拉丝质感 | 徽章、相册「缝影」标签贴、按钮微压印高光 |
| `--pavement-rust` | `#7A2E2E` | Pavement 铁锈红 | *Crooked Rain* 致敬双层边框、红印章（「请勿保持整齐」）、删除/警示操作 |
| `--tape-olive` | `#8F9779` | 褪色苔绿（极克制点缀） | 仅用于“已发布/已通过”状态章与少量拼贴小贴纸 |

> **对比度红线**：正文文字（`--ink-primary` on `--paper-base` / `--paper-card`）对比度 > 12:1；烟熏紫底白字（`#FAF7F0` on `#6B5B95`）对比度 > 5.7:1，满足 WCAG AA 阅读清晰度。

### 1.2 Indie / Pinterest 风格中英文混排字体系统（全站自托管）

遵循 `ADR-0003`，所有字体采用开源可再分发（OFL）字体，经子集化后打包在 `public/fonts/`（纯静态字体资产，无敏感数据），通过 `next/font/local` 自托管加载，确保国内腾讯云服务器毫秒级稳定渲染：

| 排版层级 | 中文字体 | 英文字体 | 气质定位与用途 |
| --- | --- | --- | --- |
| **Display / 剪报标题** | `汇文明朝体`（或 `Noto Serif SC` SemiBold/Bold） | `Instrument Serif` + `Playfair Display` | 报头 `SgtX` 剪报字、拼贴卡片标题、文章大标题，复古铅印书刊感 |
| **Editorial Body / 长文正文** | `霞鹜文楷 (LXGW WenKai)` | `Newsreader` / `Lora` | 文章正文、Notion 块编辑器输入区、来信信纸正文，兼具柔和文艺感与长时间阅读舒适度 |
| **Handwritten & Stamp / 手写批注** | `霞鹜文楷`（斜体/轻字重 + 字距微调） | `Special Elite`（复古打字机） | Pavement 风格旁白小注、邮戳印章、唱片短评、揉皱纸团彩蛋纸条 |
| **Mono / 档案编号与代码** | 系统等宽回退 | `IBM Plex Mono` | 拼贴卡编号 `01`–`08`、时间戳、权限圈层标签、代码块、管理后台索引 |

### 1.3 致敬 Pavement《Crooked Rain, Crooked Rain》的拼贴 UI 原语

所有页面复用一套可组合的拼贴视觉原语组件（Collage Primitives）：

1. **双层手绘毛边框（`PavementFrame`）**：用细微不规则 SVG 路径或双层偏移实线（外层 `--ink-primary` 2px + 内侧局部铁锈红 `--pavement-rust` 断续描边）包裹核心画布、文章头图与灯箱。
2. **斜纹瓦楞相框（`CorrugatedMat`）**：致敬专辑封面中围绕手部照片的黑白斜纹剪纸边框，用于「缝影」相册主卡、灯箱照片托底与 `ON THE TURNTABLE` 唱片封套。
3. **撕纸毛边与锡箔胶带（`TornPaperCard` + `FoilTape`）**：采用 SVG `clip-path` / `mask` 模拟手工撕纸边缘，顶部斜贴半透明哑光锡箔银胶带，卡片带 `-1.8deg` ~ `+1.5deg` 轻微错落倾角（在编辑器正文区和后台表格中归零为 `0deg` 保证对齐与专注）。
4. **拱形剪纸标题与手写批注（`ArchCutoutHeading` / `MarginScribble`）**：文章列表页头、「缝影」展厅头、来信头使用轻微错位剪报字母底片 + 旁边斜体手写小注（如 *luck on every frame* / *a handmade place for stray thoughts*）。
5. **全局纸张肌理与低帧抽动颗粒（`PaperGrainOverlay`）**：
   - 全局 `pointer-events: none` 叠加层：SVG `feTurbulence` 细微纸纤维纹理 + 极低透明度胶片颗粒。
   - **低帧数抽动动效**：使用 CSS `@keyframes` 配合 `steps(4, end)` / `steps(5, end)` 以约 **6–7 fps** 驱动：
     - 纸张颗粒位置做 2px 级微跳；
     - 涂鸦元素（眼睛、小花、星星、空椅子、揉皱纸团）在静止态极慢微抖，Hover 时跳帧放大/微转；
     - 拼贴卡片 Hover 时像实体纸片被轻轻掀起（2 帧离散跃迁，而非丝滑贝塞尔缓动）。
   - **可读性与无障碍红线**：文章正文段落、编辑器输入区域、评论输入框、表单字段本体**禁止任何抖动动画**；当系统开启 `prefers-reduced-motion: reduce` 时，全局自动关闭抽动仅保留静态纸纹。

### 1.4 后台（Owner Studio）与块编辑器的一体化设计

- **Owner Studio** 以「俱乐部后台工作桌（Backstage Desk）」视觉呈现：暖旧纸桌面底、暗梅子紫索引标签页（文章 / 缝影 / 来信审核 / 评论审核 / 成员与圈层 / 唱片展位）、锡箔银回形针统计卡、印章式审核按钮（`通过并上墙` / `仅私存` / `退回`）。
- **Notion 块式编辑器** 以「手工原稿纸（Manuscript Desk）」呈现：居中纸页、左侧淡铅银拖拽手柄与 `+` 块插入按钮、输入 `/` 唤起紫银撕纸风斜杠菜单、右侧折叠式「档案卡抽屉」用于设置标题、Slug、摘要、草稿/发布状态与 **Visibility Policy（公开 / 仅站主 / 指定圈层 / 指定成员白名单）**。

---

## 2. 首页布局对齐（参考视频 + 需求融合）与全站路由地图

### 2.1 首页拼贴画布结构

1. **Gatefold Door（拉门扉页）**：
   - 全屏左右对开几何折纸拼贴幕布（紫银 × 暖白 × 铁锈红几何折线，致敬参考视频几何条纹）。
   - 中央贴纸卡：「手工制作 · 随时入场 / **把这里拉开。** / 门在中间，风从两边来。」+ 锡箔银拉杆按钮「← 拉一下 / 点一下 →」（支持点击、鼠标/触控横向拖拽、按 `Enter` 键拉开，低帧离散展开动效）。
   - 角落贴纸：「GOOD EVENING any time.」「此处可以走神。」与手绘小花/眼睛。
   - 会话记忆：`sessionStorage` 记录本次会话已入场，回首页不重复遮挡；顶部留一枚微小门扉图标可手动重看。
2. **顶部报头与右上角登录区**：
   - 左侧剪报主标：**严格保留固定文字 `SgtX`**（4 枚错落烟熏紫/暗梅子/锡箔银/铁锈红拼贴底片字母）。
   - 虚线下方副标：**`Sgt.X · 孤心俱乐部`** + 英文手写小注 `a handmade place for stray thoughts`。
   - **右上角固定区域**：未登录显示手绘铅笔框「**登录**」按钮（点击呼出复古通行证登录弹层）；已登录显示成员昵称印章 + 权限指示 + 登出按钮；若为 **Owner** 则额外显示「**工作台**」入口。
3. **主画布拼贴卡片群（`01`–`08`）与互动涂鸦**：
   - `01 文章`（烟熏紫贴纸）→ `/articles`
   - `02 缝影`（锡箔银 + 瓦楞相框特色主卡，新增核心栏目）→ `/fengying`
   - `03 音乐室`（灰调薰衣草）→ `/music`（复古拼贴占位轻页）
   - `04 放映室`（暗梅子紫）→ `/cinema`（复古拼贴占位轻页）
   - `05 来信`（淡雾紫信封卡）→ `/letters`
   - `06 写点什么`（暖纸手绘卡）→ 站主点击直达 `/studio/articles/new` 块编辑器；非站主点击弹出友好提示或跳转「来信」邀请留字
   - `07 听歌记录`（黑白双线剪纸卡）→ `/listening`（占位轻页）
   - `08 艺术工具`（铁锈红印章旁小卡）→ `/tools`（占位轻页）
   - 涂鸦元素：手绘眼睛、小花、星星、「给走神的人留的椅子」空椅、铁锈红印章「请勿保持整齐」。
   - **Secret Paper Ball（揉皱纸团）**：自然置于画布角落（如空椅子脚边或报头虚线下方），带微弱低帧抖动与手绘纸褶阴影。点击时走服务端 `/api/secret/check`（或已注入状态校验）：有 **Secret Space Pass** 直接进入 `/secret`；无通行权则弹出伪装手写纸条彩蛋（随机 2–3 句无害诗意草稿，不暴露秘密空间存在）。
4. **底部 `ON THE TURNTABLE` 双唱片展位**：
   - 左侧「今日，放在手边」+ 右侧「本周，反复想起」两张斜贴瓦楞相框唱片卡，支持 Owner 在后台编辑封面、唱片名、艺人、短评。

### 2.2 全站路由地图

| 路由 | 访问门槛 | 用途 |
| --- | --- | --- |
| `/` | 所有人 | Gatefold Door + SgtX 孤心俱乐部拼贴首页 |
| `/articles` | 所有人（列表按当前身份过滤） | 可见文章列表（含圈层徽标仅对有权限者可见） |
| `/articles/[slug]` | 受该文章 Visibility Policy 保护 | 文章阅读页（块渲染）+ 评论区 |
| `/fengying` | 所有人（列表按当前身份过滤） | 「缝影」相册列表页 |
| `/fengying/[slug]` | 受该相册 Visibility Policy 保护 | Pinterest 复古拼贴瀑布流相册 + 灯箱大图 |
| `/letters` | 所有人 | 访客寄信信纸表单 + 已公开精选 Letter Wall |
| `/secret` | **仅限持有 Secret Space Pass（含 Owner）** | 恋人专属空白秘密空间入口（无权统一 404） |
| `/music`, `/cinema`, `/listening`, `/tools` | 所有人 | 俱乐部复古拼贴占位轻页 |
| `/invite/[token]` | 持有效未用邀请链接者 | 受邀成员激活账号、设置昵称与密码 |
| `/studio` | **仅 Owner** | 站主后台工作台总览（待审来信/评论计数、快捷入口） |
| `/studio/articles` & `/studio/articles/new` & `/studio/articles/[id]` | **仅 Owner** | 文章列表管理 + Notion 块式编辑器 |
| `/studio/fengying` & `/studio/fengying/[id]` | **仅 Owner** | 「缝影」相册管理、批量传图、排序与权限配置 |
| `/studio/letters` | **仅 Owner** | 来信审核台（通过上墙+写回信 / 私密归档 / 拒绝） |
| `/studio/comments` | **仅 Owner** | 评论审核与删除管理台 |
| `/studio/members` | **仅 Owner** | 成员列表、生成一次性邀请链接、圈层管理、秘密空间通行权开关 |
| `/studio/turntable` | **仅 Owner** | 编辑 `ON THE TURNTABLE` 今日/本周唱片展位 |

---

## 3. 深度模块架构与 Seam 设计（Deep Modules）

遵循 `codebase-design` 原则：**少而深的模块，小而稳定的接口，仅在真正存在多适配器差异处设置 Seam**。业务逻辑完全位于 `src/modules/` 下，Next.js Server Components 和 Route Handlers 只是薄薄的传输与鉴权壳，调用模块接口并注入 `db`（以及媒体模块的 `mediaStore`）。

```
┌──────────────────────────────────────────────────────────────────────┐
│ Next.js App Router (Pages / Server Components / Route Handlers)      │
│  - Cookie 读取 -> auth.resolveSession()                              │
│  - HTTP 参数校验 (Zod) -> 调用 Deep Module -> 返回页面/JSON/流       │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ Clean Module Interfaces (Test Seam #1)
┌───────────────────────────────▼──────────────────────────────────────┐
│ Deep Domain Modules (src/modules/*)                                  │
│                                                                      │
│  ┌───────────┐  ┌──────────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │   auth    │  │    access    │  │ articles │  │     comments     │ │
│  │ 登录/会话 │  │ 统一可见策略 │  │ 块文CRUD │  │ 评论/回复/审核   │ │
│  │ 邀请/成员 │  │ 圈层/白名单  │  │ 权限过滤 │  │ 继承文章权限     │ │
│  │ 秘密通行权│  │ 秘密空间判定 │  │ 摘要生成 │  │ 频控与蜜罐       │ │
│  └─────┬─────┘  └──────┬───────┘  └────┬─────┘  └────────┬─────────┘ │
│  ┌─────┴─────┐  ┌──────┴───────┐  ┌────┴─────┐  ┌────────┴─────────┐ │
│  │  letters  │  │    albums    │  │  media   │  │    turntable     │ │
│  │ 访客来信  │  │ 缝影相册CRUD │  │ 魔数校验 │  │ 今日/本周唱片    │ │
│  │ 审核/回信 │  │ 照片排序配文 │  │ sharp转码│  │ 封面媒体关联     │ │
│  │ 公开墙查询│  │ 独立权限控制 │  │ 鉴权流式 │  │                  │ │
│  └───────────┘  └──────────────┘  └────┬─────┘  └──────────────────┘ │
└────────────────────────────────────────┼─────────────────────────────┘
                                         │ Adapter Seams (Test Seam #2)
                     ┌───────────────────┴───────────────────┐
                     ▼                                       ▼
          ┌─────────────────────┐                 ┌─────────────────────┐
          │ SQLite (WAL) +      │                 │ MediaStore Adapter  │
          │ Drizzle DB Handle   │                 │ - LocalDiskStore    │
          │ (Prod文件 / Test内存)│                 │ - TempDirStore(测试)│
          └─────────────────────┘                 │ - (未来可扩展 COS)  │
                                                  └─────────────────────┘
```

### 3.1 各深度模块职责与最小接口

1. **`access`（纯领域策略模块，无 I/O）**
   - `canViewResource(viewer, policy)`: 输入 `ViewerContext`（`null` 表示 Visitor；或 `{ userId, role, circleIds, hasSecretSpacePass }`）与 `VisibilityPolicy`（`{ visibility, allowedCircleIds, allowedUserIds }`），返回 `boolean`。
     - 规则：
       - `Owner` 永远返回 `true`；
       - `visibility === 'public'` 返回 `true`；
       - `visibility === 'private'` 仅 `Owner` 返回 `true`；
       - `visibility === 'restricted'`：仅已登录 `Member` 且（`userId ∈ allowedUserIds` 或 `circleIds ∩ allowedCircleIds ≠ ∅`）返回 `true`。
   - `canEnterSecretSpace(viewer)`: 仅 `Owner` 或 `viewer.hasSecretSpacePass === true` 返回 `true`。
   - 所有列表查询、详情查询、评论查询、媒体流式接口均通过该模块裁决，杜绝多处散落 `if` 导致越权。

2. **`auth`（身份、会话、邀请与圈层管理模块）**
   - 接口：`bootstrapOwner`, `login`, `logout`, `resolveSession`, `createInvite`, `acceptInvite`, `createMemberDirect`, `updateMemberAccess`（分配圈层 + `hasSecretSpacePass` + 停用账号）, `createCircle`, `deleteCircle`, `listMembersWithCircles`。
   - 内部封装密码哈希（Node 内置 `crypto.scrypt` + 16 字节随机盐 + `timingSafeEqual`）、会话令牌 SHA-256 摘要落库、单次邀请凭证原子消费（事务内校验未过期且未使用）。

3. **`articles`（文章与块文档模块）**
   - 接口：`listVisibleArticles(viewer)`, `getVisibleArticleBySlug(viewer, slug)`, `listAllArticlesForOwner()`, `saveArticle(owner, input)`（统一处理新建/更新、块 JSON 校验、自动纯文本摘要提取、Slug 唯一化、权限圈层/白名单事务同步）, `deleteArticle(owner, id)`。
   - **块文档结构**：使用 TipTap/ProseMirror 标准 JSON（`doc` -> `heading | paragraph | blockquote | bulletList | orderedList | taskList | codeBlock | horizontalRule | image`），服务端通过 Zod 校验白名单节点与属性，渲染时使用严格受控的 React Block Renderer（绝不使用 `dangerouslySetInnerHTML` 渲染未清洗 HTML）。

4. **`comments`（评论与审核模块）**
   - 接口：`listVisibleComments(viewer, articleId)`, `createComment(viewer, articleId, input)`, `listCommentsForOwner(filter)`, `moderateComment(owner, commentId, action)`。
   - 核心不变量：
     - 调用 `listVisibleComments` / `createComment` 前必先经 `articles` + `access` 校验 `viewer` 对父文章拥有查看权（且父文章已发布），否则抛出 `NotFound`；
     - 仅允许 **1 层回复**（若 `parentId` 指向的评论本身已有 `parentId`，服务端拒绝）；
     - `Member` / `Owner` 发表评论直接进入 `approved`；`Visitor` 评论进入 `pending`，经 Owner 审核后才对其他读者可见。

5. **`letters`（来信与审核回信模块）**
   - 接口：`submitLetter(viewer, input)`, `listPublicLetterWall()`, `listLettersForOwner(statusFilter)`, `reviewLetter(owner, letterId, decision)`。
   - 状态机：`pending` -> `approved_public`（前提：寄信人勾选 `allowPublic === true`，可同时附带 `ownerReply`） | `approved_private` | `rejected`。若寄信人未允许公开，服务端硬性禁止状态流转为 `approved_public`。

6. **`albums`（「缝影」相册与照片模块）**
   - 接口：`listVisibleAlbums(viewer)`, `getVisibleAlbumBySlug(viewer, slug)`, `listAllAlbumsForOwner()`, `saveAlbum(owner, input)`, `deleteAlbum(owner, albumId)`, `addPhotoToAlbum(owner, albumId, photoInput)`, `updatePhotoMeta(owner, photoId, meta)`, `reorderPhotos(owner, albumId, orderedIds)`, `deletePhoto(owner, photoId)`。
   - 仅 Owner 可写；Member / Visitor 仅按 `VisibilityPolicy` 只读。

7. **`media`（媒体处理与鉴权流式模块）**
   - 依赖注入的 `MediaStore` Seam：`put(key, buffer)`, `readStream(key)`, `delete(key)`。
   - 接口：`ingestImage(owner, file, ownerScope)`、`authorizeAndReadMedia(viewer, mediaId, variant: 'thumb' | 'display')`、`deleteMediaAsset(owner, mediaId)`。
   - 处理流水线：大小上限校验（如 15MB）→ 文件头魔数校验（仅 JPEG/PNG/WebP/GIF）→ `sharp` 自动旋正（`.rotate()`）并剥离 GPS/EXIF 隐私元数据 → 生成两份 WebP（`thumb` 宽 640px 用于瀑布流，`display` 最长边 2048px 用于灯箱与文章阅读）→ 写入 `./data/media/<uuid>/`。
   - **鉴权动态解析**：每次请求 `/api/media/[id]?v=thumb|display` 时，根据 `media_assets.scopeType` + `scopeId` 实时查询所属 `Article` / `Fengying Album` / `Turntable Slot` 的当前权限；未授权统一返回 `404`。

8. **`turntable`（`ON THE TURNTABLE` 唱片展位模块）**
   - 接口：`getTurntableSlots()`, `updateTurntableSlot(owner, slotKey: 'daily' | 'weekly', input)`。

---

## 4. 数据库 Schema 设计（SQLite WAL + Drizzle ORM）

SQLite 初始化时统一执行：
- `PRAGMA journal_mode = WAL;`
- `PRAGMA foreign_keys = ON;`
- `PRAGMA busy_timeout = 5000;`

### 核心表结构

| 表名 | 关键字段与约束 | 说明 |
| --- | --- | --- |
| `users` | `id (TEXT PK)`, `username (TEXT UNIQUE)`, `display_name (TEXT)`, `password_hash (TEXT)`, `role ('owner' \| 'member')`, `has_secret_space_pass (INTEGER DEFAULT 0)`, `is_active (INTEGER DEFAULT 1)`, `created_at`, `updated_at` | 账号主表（纯站主发放/邀请创建） |
| `sessions` | `id (TEXT PK)`, `user_id (FK -> users.id ON DELETE CASCADE)`, `token_hash (TEXT UNIQUE)`, `expires_at (INTEGER)`, `created_at` | 服务端不透明会话表 |
| `invite_tokens` | `id (TEXT PK)`, `token_hash (TEXT UNIQUE)`, `suggested_name (TEXT)`, `preset_circle_ids_json (TEXT)`, `grant_secret_space_pass (INTEGER DEFAULT 0)`, `expires_at (INTEGER)`, `used_at (INTEGER NULL)`, `used_by_user_id (FK NULL)`, `created_at` | 一次性邀请凭证（支持预设圈层与秘密通行权） |
| `circles` | `id (TEXT PK)`, `name (TEXT UNIQUE)`, `description (TEXT)`, `created_at` | 权限圈层（如 俱乐部成员、挚友） |
| `user_circles` | `user_id (FK)`, `circle_id (FK)`, `PRIMARY KEY (user_id, circle_id)` | 成员与圈层多对多关系 |
| `articles` | `id (TEXT PK)`, `slug (TEXT UNIQUE)`, `title (TEXT)`, `excerpt (TEXT)`, `blocks_json (TEXT)`, `cover_media_id (TEXT NULL)`, `status ('draft' \| 'published')`, `visibility ('public' \| 'private' \| 'restricted')`, `published_at (INTEGER NULL)`, `created_at`, `updated_at` | Notion 块式文章主表 |
| `article_circle_access` | `article_id (FK CASCADE)`, `circle_id (FK CASCADE)`, `PRIMARY KEY (article_id, circle_id)` | 文章可见圈层 |
| `article_user_access` | `article_id (FK CASCADE)`, `user_id (FK CASCADE)`, `PRIMARY KEY (article_id, user_id)` | 文章单人白名单 |
| `comments` | `id (TEXT PK)`, `article_id (FK -> articles.id CASCADE)`, `parent_id (FK -> comments.id CASCADE NULL)`, `author_user_id (FK -> users.id SET NULL NULL)`, `guest_name (TEXT NULL)`, `body (TEXT)`, `status ('pending' \| 'approved' \| 'rejected')`, `created_at` | 文章评论（索引 `(article_id, status, created_at)`） |
| `letters` | `id (TEXT PK)`, `sender_user_id (FK NULL)`, `sender_name (TEXT)`, `contact (TEXT NULL)`, `body (TEXT)`, `allow_public (INTEGER DEFAULT 0)`, `status ('pending' \| 'approved_public' \| 'approved_private' \| 'rejected')`, `owner_reply (TEXT NULL)`, `reviewed_at (INTEGER NULL)`, `created_at` | 来信与公开回信（索引 `(status, created_at)`） |
| `albums` | `id (TEXT PK)`, `slug (TEXT UNIQUE)`, `title (TEXT)`, `description (TEXT)`, `cover_photo_id (TEXT NULL)`, `visibility ('public' \| 'private' \| 'restricted')`, `sort_order (INTEGER DEFAULT 0)`, `created_at`, `updated_at` | 相册「缝影」主表 |
| `album_circle_access` | `album_id (FK CASCADE)`, `circle_id (FK CASCADE)`, `PRIMARY KEY (album_id, circle_id)` | 相册可见圈层 |
| `album_user_access` | `album_id (FK CASCADE)`, `user_id (FK CASCADE)`, `PRIMARY KEY (album_id, user_id)` | 相册单人白名单 |
| `photos` | `id (TEXT PK)`, `album_id (FK -> albums.id CASCADE)`, `media_asset_id (FK -> media_assets.id CASCADE)`, `caption (TEXT DEFAULT '')`, `taken_at (TEXT NULL)`, `sort_order (INTEGER DEFAULT 0)`, `created_at` | 相册内照片（索引 `(album_id, sort_order)`） |
| `media_assets` | `id (TEXT PK)`, `scope_type ('article' \| 'album' \| 'turntable')`, `scope_id (TEXT)`, `thumb_key (TEXT)`, `display_key (TEXT)`, `width (INTEGER)`, `height (INTEGER)`, `mime_type (TEXT)`, `size_bytes (INTEGER)`, `created_at` | 受鉴权媒体元数据（记录归属资源，动态鉴权） |
| `turntable_slots` | `slot_key ('daily' \| 'weekly' PK)`, `label_top (TEXT)`, `title (TEXT)`, `artist (TEXT)`, `note (TEXT)`, `cover_media_id (TEXT NULL)`, `updated_at` | 首页 `ON THE TURNTABLE` 双唱片位 |

---

## 5. 安全与权限边界规范

1. **零存在性泄露（Anti-Enumeration）**：
   - 未登录或无权限访问私密文章 `/articles/[slug]`、私密相册 `/fengying/[slug]`、受保护媒体 `/api/media/[id]` 或秘密空间 `/secret`，一律返回统一 `404`（不返回 `403` 暴露“资源存在但你没权限”）。
2. **秘密纸团隐蔽机制**：
   - 首页不向无权限客户端下发 `/secret` 路径标识或布尔提示；点击纸团时调用 `POST /api/secret/knock`：
     - 拥有 `Secret Space Pass`（含 Owner）：返回 `{ enter: true, destination: "/secret" }`，前端平滑展开进入空白专属页；
     - 无通行权：返回 `{ enter: false, note: "一张揉皱的草稿纸，上面只有被划掉的半句歌词。" }`（多条诗意随机文案），展示纸条彩蛋，无任何权限错误提示。
   - `/secret` 服务端页面本身再次校验 `canEnterSecretSpace(viewer)`，无权直接 `notFound()`。
3. **会话与认证安全**：
   - Cookie 名称：`sgtx_session`，属性 `HttpOnly; SameSite=Lax; Path=/`（生产 HTTPS 自动启用 `Secure`）。
   - 登录接口与邀请激活接口加滑动窗口速率限制（每 IP 15 分钟最多 10 次失败尝试）。
   - 停用账号（`is_active = 0`）立即清空该用户所有 `sessions` 并使其即时失效。
4. **访客公开表单防刷（来信 & 评论）**：
   - 隐藏蜜罐字段（honeypot）拦截自动爬虫；
   - 按 IP 滑动窗口频控（例如每 10 分钟最多提交 5 封来信 / 8 条评论）；
   - 严格字段长度校验（昵称 <= 40 字，评论 <= 1000 字，来信 <= 5000 字），纯文本转义渲染杜绝 XSS。
5. **上传与媒体安全**：
   - 仅 Owner 允许调用上传接口；
   - 严格校验二进制魔数（不信任客户端 `Content-Type` 或后缀名）；
   - `sharp` 重编码为 WebP，自动剔除所有潜在嵌入脚本与相机 EXIF/GPS 信息；
   - 受保护资产 HTTP 响应头强制 `Cache-Control: private, no-store`（或 `private, max-age=3600`）与 `X-Content-Type-Options: nosniff`。

---

## 6. HTTP API 契约总览

| 路径 | 方法 | 权限 | 行为摘要 |
| --- | --- | --- | --- |
| `/api/auth/login` | POST | Public | 用户名 + 密码登录，签发 `sgtx_session` Cookie |
| `/api/auth/logout` | POST | Auth | 销毁当前会话并清除 Cookie |
| `/api/auth/me` | GET | Public | 返回当前登录态基础信息（不含敏感内部字段） |
| `/api/invites/[token]` | GET / POST | Public | 校验邀请链接有效性 / 消费邀请并激活成员账号 |
| `/api/articles` | GET | Public（按权过滤） | 返回当前身份可见的已发布文章列表 |
| `/api/articles/[slug]` | GET | Visibility Policy | 返回单篇可见文章详情与块 JSON |
| `/api/articles/[slug]/comments` | GET / POST | 继承文章可见权 | 读取已审核评论 / 发表评论或 1 层回复 |
| `/api/letters` | GET / POST | Public | 读取公开 Letter Wall / 访客提交来信 |
| `/api/albums` | GET | Public（按权过滤） | 返回当前身份可见的「缝影」相册列表 |
| `/api/albums/[slug]` | GET | Visibility Policy | 返回单相册详情与有序照片列表 |
| `/api/media/[id]` | GET | 动态继承归属资源权限 | 流式输出 `thumb` 或 `display` WebP 图片 |
| `/api/secret/knock` | POST | Public | 纸团触发接口：有通行权返回入口，无权返回彩蛋纸条 |
| `/api/turntable` | GET | Public | 返回 `ON THE TURNTABLE` 双唱片位 |
| `/api/studio/articles` & `/[id]` | GET / POST / PATCH / DELETE | Owner | 文章草稿/发布、块内容与权限管理 |
| `/api/studio/albums` & `/[id]` & `/[id]/photos` | GET / POST / PATCH / DELETE | Owner | 相册管理、照片批量上传、配文编辑与拖拽排序 |
| `/api/studio/media/upload` | POST | Owner | 文章内插图或唱片封面上传 |
| `/api/studio/comments` & `/[id]` | GET / PATCH / DELETE | Owner | 评论审核通过 / 拒绝 / 删除 |
| `/api/studio/letters` & `/[id]` | GET / PATCH / DELETE | Owner | 来信审核（公开上墙+回信 / 私存 / 拒绝） |
| `/api/studio/members` & `/[id]` | GET / POST / PATCH | Owner | 直接建号、修改圈层归属、切换秘密空间通行权、停用 |
| `/api/studio/invites` | GET / POST / DELETE | Owner | 生成、查看与作废一次性邀请链接 |
| `/api/studio/circles` & `/[id]` | GET / POST / DELETE | Owner | 创建与删除权限圈层 |
| `/api/studio/turntable` | PATCH | Owner | 更新今日/本周唱片展位 |

---

## 7. 测试策略与最高 Seam 验证矩阵

遵循 TDD 与 `codebase-design` 的 **Replace-Don't-Layer** 测试哲学：

- **禁止 Mock 内部实现细节**：不使用假 ORM Mock。
- **Seam 1 — 模块与路由集成测试（Vitest + 真实临时 SQLite DB + 真实 Temp MediaStore）**：
  - 每个模块测试直接创建隔离的 SQLite 内存/临时库并执行完整 Drizzle 迁移，针对真实 SQL 约束、外键级联、事务回滚与权限策略矩阵进行黑盒行为验证：
    1. 权限矩阵测试：Visitor / 无圈层 Member / 指定圈层 Member / 单人白名单 Member / Secret-Pass Member / Owner 对文章、评论、相册、图片二进制流、秘密空间的完整允许/404 矩阵；
    2. 邀请链接单次消费、过期失效与并发重放测试；
    3. 评论 1 层回复约束、访客 pending 审核流与父文章权限变更后的联动隔离；
    4. 来信 `allowPublic=false` 时禁止公开上墙的不变量测试；
    5. `sharp` 图片转码、EXIF 剥离、非法伪装 MIME 拦截与权限撤回后图片流立即 404 测试。
- **Seam 2 — 端到端行为测试（Playwright）**：
  - 启动真实构建产物的 Next.js 服务，跑通 4 条核心用户旅程：
    1. Visitor 拉开 Gatefold Door → 浏览公开文章/缝影 → 寄出来信 → 点击揉皱纸团看到无害彩蛋 → 尝试直访 `/secret` 与私密资源得到 404；
    2. Owner 登录后台 → 用块编辑器发布圈层文章 + 新建私密「缝影」相册 + 审核来信并写公开回信 + 发放邀请链接；
    3. 受邀 Member 通过邀请链接激活账号 → 看到所属圈层文章与相册 → 发表直出评论 → 点击揉皱纸团仍只看彩蛋；
    4. 拥有 `Secret Space Pass` 的账号登录 → 点击首页揉皱纸团 → 成功进入空白专属秘密空间。

---

## 8. 腾讯云 CVM 部署与运维架构

面向腾讯云轻量应用服务器 / CVM（Ubuntu / Debian，1C2G 或 2C2G 以上）：

```
Internet (HTTPS 443)
        │
        ▼
┌────────────────────────────┐
│ Caddy (或 Nginx) 反向代理   │  <- 自动申请/续期 Let's Encrypt 证书，gzip/zstd，请求体上限 20MB
└─────────────┬──────────────┘
              │ HTTP :3000 (Docker 内网)
              ▼
┌────────────────────────────┐
│ Next.js Standalone 容器    │  <- Node 22 LTS + sharp，单进程，内存 ~150-250MB
│  - TZ=Asia/Shanghai        │
│  - ENV: SESSION_SECRET 等  │
└──────┬──────────────┬──────┘
       │              │
       ▼              ▼
  ./data/db/     ./data/media/   (宿主机 Bind Mount 持久化卷，权限 700)
   sgtx.db*       <uuid>/*.webp
```

- **站主初始化**：首次部署执行 `docker compose exec web npm run seed:owner`（读取 `.env` 中的 `OWNER_USERNAME` / `OWNER_DISPLAY_NAME` / `OWNER_INITIAL_PASSWORD`，幂等创建唯一站主账号与默认示例唱片槽）。
- **备份策略**：提供 `scripts/backup.sh`，使用 SQLite 在线热备份（`sqlite3 sgtx.db ".backup ..."`）结合 `tar.gz` 打包 `./data/media`，可配合宿主机 `cron` 每日归档至本地或腾讯云 COS。

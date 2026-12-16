import sharp from "sharp";
import { eq } from "drizzle-orm";
import { getDbHandle } from "@/db";
import { albums, articles, users } from "@/db/schema";
import {
  bootstrapOwner,
  createCircle,
  createMemberDirect,
  login,
} from "@/modules/auth";
import { saveArticle } from "@/modules/articles";
import { createComment } from "@/modules/comments";
import { reviewLetter, submitLetter } from "@/modules/letters";
import { addPhotoToAlbum, saveAlbum } from "@/modules/albums";
import { getMediaStore } from "@/modules/media/store";
import { updateTurntableSlot } from "@/modules/turntable";
import { assertDemoSeedAllowed } from "@/lib/seed-guard";

async function makeCollageSamplePng(
  bg: { r: number; g: number; b: number },
  accent: string,
  label: string,
  width = 800,
  height = 1000
): Promise<Buffer> {
  const svg = `
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="rgb(${bg.r},${bg.g},${bg.b})" />
    <rect x="44" y="44" width="${width - 88}" height="${height - 88}" fill="none" stroke="#1B2A41" stroke-width="6" />
    <rect x="56" y="56" width="${width - 112}" height="${height - 112}" fill="none" stroke="#C2410C" stroke-width="3" stroke-dasharray="14 8" />
    <polygon points="120,${height - 180} ${width / 2},180 ${width - 120},${height - 180}" fill="${accent}" opacity="0.88" />
    <circle cx="${width * 0.65}" cy="${height * 0.35}" r="90" fill="#FFE08A" stroke="#1B2A41" stroke-width="6" />
    <text x="${width / 2}" y="${height - 95}" font-family="serif" font-size="36" fill="#FFFDF6" text-anchor="middle">${label}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function main() {
  assertDemoSeedAllowed();
  const { db, close } = getDbHandle();
  const mediaStore = getMediaStore();

  try {
    const ownerUsername = process.env.OWNER_USERNAME || "sgtx";
    const ownerPassword = process.env.OWNER_INITIAL_PASSWORD || "sgtx-owner-demo";

    bootstrapOwner(db, {
      username: ownerUsername,
      displayName: "SgtX",
      password: ownerPassword,
    });

    const ownerUser = db
      .select()
      .from(users)
      .where(eq(users.username, ownerUsername))
      .limit(1)
      .get()!;

    const ownerViewer = {
      userId: ownerUser.id,
      username: ownerUser.username,
      displayName: ownerUser.displayName,
      role: "owner" as const,
      circleIds: [],
      hasSecretSpacePass: true,
    };

    // Idempotent check: if demo article already exists, skip duplicate seeding
    const existingArticle = db
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.slug, "welcome-to-lonely-hearts-club"))
      .limit(1)
      .get();

    if (existingArticle) {
      console.log("Demo data already seeded.");
      return;
    }

    const friendsCircle = createCircle(db, ownerViewer, {
      name: "挚友",
      description: "线下常见的朋友们",
    });

    createMemberDirect(db, ownerViewer, {
      username: "friend",
      displayName: "阿林",
      password: "demo-password",
      circleIds: [friendsCircle.id],
      hasSecretSpacePass: false,
    });
    createMemberDirect(db, ownerViewer, {
      username: "lover",
      displayName: "晚风",
      password: "demo-password",
      circleIds: [friendsCircle.id],
      hasSecretSpacePass: true,
    });

    const friendViewer = login(db, {
      username: "friend",
      password: "demo-password",
    })!.viewer;

    // 1. Public & Restricted Articles
    saveArticle(db, ownerViewer, {
      title: "在晴天与纸纹之间开一家孤心俱乐部",
      slug: "welcome-to-lonely-hearts-club",
      status: "published",
      visibility: "public",
      doc: {
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 2 },
            content: [{ type: "text", text: "晴空蓝、向日葵黄与旧纸拼贴档案" }],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "以晴空蓝、向日葵黄、橘色与草叶绿拼贴而成，像一本晒过太阳的手账。",
              },
            ],
          },
          {
            type: "blockquote",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: "Sgt.X 孤心俱乐部 · 块式正文示例。",
                  },
                ],
              },
            ],
          },
          {
            type: "taskList",
            content: [
              {
                type: "taskItem",
                attrs: { checked: true },
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "在首页贴好 SgtX 剪报报头与缝影入口" }],
                  },
                ],
              },
              {
                type: "taskItem",
                attrs: { checked: false },
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "把下周想听的黑胶换到 ON THE TURNTABLE" }],
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    saveArticle(db, ownerViewer, {
      title: "仅写给「挚友」圈层的夜车随笔",
      slug: "friends-night-train-notes",
      status: "published",
      visibility: "restricted",
      allowedCircleIds: [friendsCircle.id],
      doc: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "只有被站主分进「挚友」圈层登录后才能读到这一篇。未登录访客或无圈层成员连文章地址都无法打开。",
              },
            ],
          },
        ],
      },
    });

    // 2. Comments
    createComment(db, friendViewer, "welcome-to-lonely-hearts-club", {
      body: "拉门拉开的那一下太有独立杂志的味道了！",
    });

    // 3. Letters
    const l1 = submitLetter(db, null, {
      senderName: "路过听歌的人",
      contact: "hidden@example.com",
      body: "从朋友那里收到地址，很喜欢明快旧纸和瓦楞纸边框的搭配。",
      allowPublic: true,
    });
    reviewLetter(db, ownerViewer, l1.id, {
      status: "approved_public",
      ownerReply: "欢迎随时进来坐一会，椅子留着呢。",
    });

    // 4. Fengying Albums + Sample Artwork Photos
    const existingAlbum = db
      .select({ id: albums.id })
      .from(albums)
      .where(eq(albums.slug, "sunny-afternoons"))
      .limit(1)
      .get();

    if (!existingAlbum) {
      const publicAlbum = saveAlbum(db, ownerViewer, {
        title: "晴天的下午",
        slug: "sunny-afternoons",
        description: "公开的「缝影」明快拼贴样卷，点击可打开相框灯箱。",
        visibility: "public",
      });

      const p1 = await makeCollageSamplePng(
        { r: 47, g: 128, b: 237 },
        "#FFF2C2",
        "FENGYING · 01",
        720,
        960
      );
      const p2 = await makeCollageSamplePng(
        { r: 255, g: 211, b: 77 },
        "#7FC8FF",
        "CROOKED RAIN · 02",
        900,
        680
      );
      const p3 = await makeCollageSamplePng(
        { r: 232, g: 89, b: 12 },
        "#E3F2FF",
        "SILVER FOIL · 03",
        760,
        880
      );

      await addPhotoToAlbum(db, mediaStore, ownerViewer, publicAlbum.id, {
        buffer: p1,
        caption: "晴空蓝窗台与向日葵反光",
        takenAt: "2026.02",
      });
      await addPhotoToAlbum(db, mediaStore, ownerViewer, publicAlbum.id, {
        buffer: p2,
        caption: "录音室门口的暖黄剪影",
        takenAt: "2026.03",
      });
      await addPhotoToAlbum(db, mediaStore, ownerViewer, publicAlbum.id, {
        buffer: p3,
        caption: "橘色边框下的余晖",
        takenAt: "2026.03",
      });

      const friendsAlbum = saveAlbum(db, ownerViewer, {
        title: "天台胶片（挚友限定）",
        slug: "rooftop-friends-only",
        description: "仅「挚友」圈层可见的私藏相册。",
        visibility: "restricted",
        allowedCircleIds: [friendsCircle.id],
      });
      const p4 = await makeCollageSamplePng(
        { r: 47, g: 164, b: 107 },
        "#FFE08A",
        "FRIENDS ONLY",
        800,
        800
      );
      await addPhotoToAlbum(db, mediaStore, ownerViewer, friendsAlbum.id, {
        buffer: p4,
        caption: "天台吹风时拍的最后一张",
        takenAt: "2026.03",
      });
    }

    // 5. Turntable Slots
    updateTurntableSlot(db, ownerViewer, "daily", {
      labelTop: "今日，放在手边",
      title: "Crooked Rain, Crooked Rain",
      artist: "Pavement · 1994",
      note: "Gold Soundz 与 Range Life，把斜雨和手工剪贴留给今天。",
    });
    updateTurntableSlot(db, ownerViewer, "weekly", {
      labelTop: "本周，反复想起",
      title: "Sunny & Blue Loops",
      artist: "Sgt.X Club Tape",
      note: "低帧颗粒、旧纸摩擦声，和深夜还没写完的草稿。",
    });

    console.log("Demo data seeded successfully.");
    console.log(`Owner login: ${ownerUsername} / ${ownerPassword}`);
    console.log("Friends demo login: friend / demo-password");
    console.log("Secret-Pass partner demo login: lover / demo-password");
  } finally {
    close();
  }
}

main();

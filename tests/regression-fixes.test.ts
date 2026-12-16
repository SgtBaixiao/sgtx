import { describe, it, expect, afterEach } from "vitest";
import sharp from "sharp";
import { createTestContext, type TestContext } from "./helpers/test-env";
import {
  bootstrapOwner,
  createCircle,
  createInvite,
  createMemberDirect,
  login,
  updateMemberAccess,
} from "@/modules/auth";
import {
  getVisibleArticleBySlug,
  listVisibleArticles,
  saveArticle,
  deleteArticle,
} from "@/modules/articles";
import {
  addPhotoToAlbum,
  deletePhoto,
  getVisibleAlbumBySlug,
  listVisibleAlbums,
  reorderPhotos,
  saveAlbum,
  updatePhotoMeta,
} from "@/modules/albums";
import { authorizeAndReadMedia, ingestImage } from "@/modules/media";
import {
  checkRateLimit,
  peekRateLimit,
  resetRateLimit,
  resetRateLimiter,
} from "@/modules/rate-limit";
import { getClientIp, jsonErrorResponse } from "@/lib/http-auth";
import { assertDemoSeedAllowed } from "@/lib/seed-guard";
import { NotFoundError, ValidationError } from "@/modules/access";

describe("Security hardening — rate limits and IP resolution", () => {
  afterEach(() => resetRateLimiter());

  it("peek does not consume attempts, reset clears failures, and expired entries are released", () => {
    const now = 1_000_000;
    for (let i = 0; i < 20; i++) {
      expect(peekRateLimit("login:test", 2, 1000, now).allowed).toBe(true);
    }
    expect(checkRateLimit("login:test", 2, 1000, now).allowed).toBe(true);
    expect(checkRateLimit("login:test", 2, 1000, now).allowed).toBe(true);
    expect(peekRateLimit("login:test", 2, 1000, now).allowed).toBe(false);
    resetRateLimit("login:test");
    expect(checkRateLimit("login:test", 2, 1000, now).allowed).toBe(true);
    expect(peekRateLimit("login:expired", 1, 1000, now).allowed).toBe(true);
    expect(checkRateLimit("login:expired", 1, 1000, now).allowed).toBe(true);
    expect(peekRateLimit("login:expired", 1, 1000, now + 2000).allowed).toBe(true);
  });

  it("uses trusted real ip or right-most forwarded address and ignores invalid values", () => {
    expect(
      getClientIp({
        headers: new Headers({
          "x-forwarded-for": "1.2.3.4, 203.0.113.9",
          "x-real-ip": "198.51.100.2",
        }),
      })
    ).toBe("198.51.100.2");
    expect(
      getClientIp({
        headers: new Headers({ "x-forwarded-for": "1.2.3.4, 203.0.113.9" }),
      })
    ).toBe("203.0.113.9");
    expect(
      getClientIp({
        headers: new Headers({ "x-real-ip": "not-an-ip", "x-forwarded-for": "bad" }),
      })
    ).toBe("unknown");
  });

  it("maps malformed JSON and SQLite constraints to 400 responses", () => {
    expect(jsonErrorResponse(new SyntaxError("bad json")).status).toBe(400);
    const constraint = Object.assign(new Error("FOREIGN KEY constraint failed"), {
      code: "SQLITE_CONSTRAINT_FOREIGNKEY",
    });
    expect(jsonErrorResponse(constraint).status).toBe(400);
    expect(jsonErrorResponse(new ValidationError("bad")).status).toBe(400);
  });

  it("blocks demo seeding in production unless explicitly allowed", () => {
    expect(() =>
      assertDemoSeedAllowed({ NODE_ENV: "production" })
    ).toThrow(/production|生产环境/i);
    expect(() =>
      assertDemoSeedAllowed({ NODE_ENV: "production", ALLOW_DEMO_SEED: "1" })
    ).not.toThrow();
    expect(() => assertDemoSeedAllowed({ NODE_ENV: "development" })).not.toThrow();
  });
});

describe("Regression fixes — visibility DTOs, album integrity, media cleanup", () => {
  let ctx: TestContext | null = null;
  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("never exposes policy member/circle ids on public article and album DTOs", async () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;
    bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    const owner = login(db, { username: "sgtx", password: "owner-password-123" })!.viewer;
    const circle = createCircle(db, owner, { name: "挚友" });
    const friendMember = createMemberDirect(db, owner, {
      username: "friend",
      displayName: "Friend",
      password: "password-123",
      circleIds: [circle.id],
    });
    const friend = login(db, { username: "friend", password: "password-123" })!.viewer;

    const article = saveArticle(db, owner, {
      title: "Restricted",
      slug: "restricted",
      status: "published",
      visibility: "restricted",
      allowedCircleIds: [circle.id],
      allowedUserIds: [friendMember.id],
      doc: { type: "doc", content: [{ type: "paragraph" }] },
    });
    const album = saveAlbum(db, owner, {
      title: "Restricted Album",
      slug: "restricted-album",
      visibility: "restricted",
      allowedCircleIds: [circle.id],
      allowedUserIds: [friendMember.id],
    });

    const publicArticleList = listVisibleArticles(db, friend);
    const publicArticle = getVisibleArticleBySlug(db, friend, "restricted");
    const publicAlbumList = listVisibleAlbums(db, friend);
    const publicAlbum = getVisibleAlbumBySlug(db, friend, "restricted-album");

    for (const item of [publicArticleList[0]!, publicArticle, publicAlbumList[0]!, publicAlbum]) {
      expect("allowedCircleIds" in item).toBe(false);
      expect("allowedUserIds" in item).toBe(false);
    }
    // Owner Studio still receives policy ids for editing.
    expect(article.allowedUserIds).toEqual([friendMember.id]);
    expect(album.allowedUserIds).toEqual([friendMember.id]);
  });

  it("preserves album description when omitted and rejects cross-album photo operations", async () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;
    bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    const owner = login(db, { username: "sgtx", password: "owner-password-123" })!.viewer;

    const albumA = saveAlbum(db, owner, {
      title: "Album A",
      slug: "album-a",
      description: "keep this",
      visibility: "public",
    });
    const albumB = saveAlbum(db, owner, {
      title: "Album B",
      slug: "album-b",
      visibility: "public",
    });

    const updated = saveAlbum(db, owner, {
      id: albumA.id,
      title: "Album A Renamed",
      visibility: "public",
    });
    expect(updated.description).toBe("keep this");

    const imgBuf = await sharp({
      create: { width: 80, height: 80, channels: 3, background: { r: 255, g: 200, b: 60 } },
    })
      .png()
      .toBuffer();

    const pA = await addPhotoToAlbum(db, ctx.mediaStore, owner, albumA.id, {
      buffer: imgBuf,
      caption: "A1",
    });
    const pA2 = await addPhotoToAlbum(db, ctx.mediaStore, owner, albumA.id, {
      buffer: imgBuf,
      caption: "A2",
    });
    const pB = await addPhotoToAlbum(db, ctx.mediaStore, owner, albumB.id, {
      buffer: imgBuf,
      caption: "B1",
    });

    expect(() => reorderPhotos(db, owner, albumA.id, [pA.id, pB.id])).toThrow(
      ValidationError
    );
    expect(() => reorderPhotos(db, owner, albumA.id, [pA.id])).toThrow(
      ValidationError
    );
    expect(() => reorderPhotos(db, owner, albumA.id, [pA.id, pA.id])).toThrow(
      ValidationError
    );
    expect(() =>
      updatePhotoMeta(db, owner, pB.id, { caption: "cross" }, albumA.id)
    ).toThrow(NotFoundError);
    await expect(
      deletePhoto(db, ctx.mediaStore, owner, pB.id, albumA.id)
    ).rejects.toThrow(NotFoundError);

    // correct reorder still works
    reorderPhotos(db, owner, albumA.id, [pA2.id, pA.id]);
    expect(getVisibleAlbumBySlug(db, null, "album-a").photos[0]?.id).toBe(pA2.id);
  });

  it("validates circle/user ids and cleans up media when deleting an article", async () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;
    bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    const owner = login(db, { username: "sgtx", password: "owner-password-123" })!.viewer;

    expect(() =>
      saveArticle(db, owner, {
        title: "Bad Circle",
        status: "draft",
        visibility: "restricted",
        allowedCircleIds: ["missing-circle"],
        doc: { type: "doc", content: [{ type: "paragraph" }] },
      })
    ).toThrow(ValidationError);
    expect(() =>
      createMemberDirect(db, owner, {
        username: "bad",
        displayName: "Bad",
        password: "password-123",
        circleIds: ["missing-circle"],
      })
    ).toThrow(ValidationError);
    expect(() =>
      createInvite(db, owner, { presetCircleIds: ["missing-circle"] })
    ).toThrow(ValidationError);
    expect(() =>
      updateMemberAccess(db, owner, owner.userId, { circleIds: ["missing-circle"] })
    ).toThrow(ValidationError);

    const pngBuf = await sharp({
      create: { width: 100, height: 100, channels: 3, background: { r: 60, g: 140, b: 220 } },
    })
      .png()
      .toBuffer();
    const asset = await ingestImage(db, ctx.mediaStore, owner, {
      buffer: pngBuf,
      scopeType: "article",
      scopeId: "pending",
    });
    const article = saveArticle(db, owner, {
      title: "With Image",
      slug: "with-image",
      status: "published",
      visibility: "public",
      doc: {
        type: "doc",
        content: [{ type: "image", attrs: { src: asset.displayUrl, alt: "x" } }],
      },
    });
    expect(
      (await authorizeAndReadMedia(db, ctx.mediaStore, null, asset.id, "display")).contentType
    ).toBe("image/webp");

    await deleteArticle(db, ctx.mediaStore, owner, article.id);
    await expect(
      authorizeAndReadMedia(db, ctx.mediaStore, owner, asset.id, "display")
    ).rejects.toThrow(NotFoundError);
    expect(await ctx.mediaStore.read(`${asset.id}/display.webp`)).toBeNull();
  });
});

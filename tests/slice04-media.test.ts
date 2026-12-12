import { describe, it, expect, afterEach } from "vitest";
import sharp from "sharp";
import { createTestContext, type TestContext } from "./helpers/test-env";
import { bootstrapOwner, createCircle, createMemberDirect, login } from "@/modules/auth";
import { authorizeAndReadMedia, ingestImage } from "@/modules/media";
import { albums, albumCircleAccess } from "@/db/schema";
import { NotFoundError, ValidationError } from "@/modules/access";

describe("Slice 04 — Authenticated Media Pipeline", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("rejects spoofed non-image files and strips EXIF/GPS metadata into WebP variants", async () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;
    bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    const owner = login(db, {
      username: "sgtx",
      password: "owner-password-123",
    })!.viewer;

    // Spoofed script file
    await expect(
      ingestImage(db, ctx.mediaStore, owner, {
        buffer: Buffer.from("<script>alert(1)</script>"),
        scopeType: "turntable",
        scopeId: "daily",
      })
    ).rejects.toThrow(ValidationError);

    // Valid JPEG with EXIF metadata
    const jpegWithExif = await sharp({
      create: {
        width: 1200,
        height: 800,
        channels: 3,
        background: { r: 107, g: 91, b: 149 },
      },
    })
      .withMetadata({
        exif: {
          IFD0: {
            ImageDescription: "SECRET_CAMERA_TAG",
          },
        },
      })
      .jpeg()
      .toBuffer();

    const asset = await ingestImage(db, ctx.mediaStore, owner, {
      buffer: jpegWithExif,
      scopeType: "turntable",
      scopeId: "daily",
    });

    const served = await authorizeAndReadMedia(
      db,
      ctx.mediaStore,
      null,
      asset.id,
      "thumb"
    );
    expect(served.contentType).toBe("image/webp");
    const meta = await sharp(served.buffer).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.width).toBe(640);
    expect(meta.exif).toBeUndefined();
  });

  it("dynamically enforces owning album Visibility Policy and revokes media access immediately", async () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;
    bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    const owner = login(db, {
      username: "sgtx",
      password: "owner-password-123",
    })!.viewer;

    const friends = createCircle(db, owner, { name: "挚友" });
    createMemberDirect(db, owner, {
      username: "friend",
      displayName: "Friend",
      password: "password-123",
      circleIds: [friends.id],
    });
    createMemberDirect(db, owner, {
      username: "outsider",
      displayName: "Outsider",
      password: "password-123",
    });
    const friendViewer = login(db, {
      username: "friend",
      password: "password-123",
    })!.viewer;
    const outsiderViewer = login(db, {
      username: "outsider",
      password: "password-123",
    })!.viewer;

    const now = Date.now();
    db.insert(albums)
      .values({
        id: "album-1",
        slug: "late-autumn",
        title: "晚秋",
        description: "",
        visibility: "public",
        sortOrder: 0,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    const pngBuf = await sharp({
      create: {
        width: 200,
        height: 200,
        channels: 3,
        background: { r: 197, g: 201, b: 209 },
      },
    })
      .png()
      .toBuffer();

    const asset = await ingestImage(db, ctx.mediaStore, owner, {
      buffer: pngBuf,
      scopeType: "album",
      scopeId: "album-1",
    });

    // Public album -> visitor can read
    const publicRead = await authorizeAndReadMedia(
      db,
      ctx.mediaStore,
      null,
      asset.id,
      "display"
    );
    expect(publicRead.isPublic).toBe(true);

    // Restrict album to Friends circle
    const { eq } = await import("drizzle-orm");
    db.update(albums)
      .set({ visibility: "restricted" })
      .where(eq(albums.id, "album-1"))
      .run();
    db.insert(albumCircleAccess)
      .values({ albumId: "album-1", circleId: friends.id })
      .run();

    await expect(
      authorizeAndReadMedia(db, ctx.mediaStore, null, asset.id, "display")
    ).rejects.toThrow(NotFoundError);

    await expect(
      authorizeAndReadMedia(
        db,
        ctx.mediaStore,
        outsiderViewer,
        asset.id,
        "display"
      )
    ).rejects.toThrow(NotFoundError);

    const friendRead = await authorizeAndReadMedia(
      db,
      ctx.mediaStore,
      friendViewer,
      asset.id,
      "display"
    );
    expect(friendRead.isPublic).toBe(false);
  });
});

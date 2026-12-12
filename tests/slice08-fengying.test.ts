import { describe, it, expect, afterEach } from "vitest";
import sharp from "sharp";
import { createTestContext, type TestContext } from "./helpers/test-env";
import { bootstrapOwner, createCircle, createMemberDirect, login } from "@/modules/auth";
import {
  addPhotoToAlbum,
  deleteAlbum,
  deletePhoto,
  getVisibleAlbumBySlug,
  listVisibleAlbums,
  reorderPhotos,
  saveAlbum,
} from "@/modules/albums";
import { authorizeAndReadMedia } from "@/modules/media";
import { ForbiddenError, NotFoundError } from "@/modules/access";

describe("Slice 08 — Fengying Albums & Photo Access Control", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("enforces Owner-only album writes, independent per-album visibility, photo ordering, and media cleanup", async () => {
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
    const friend = login(db, {
      username: "friend",
      password: "password-123",
    })!.viewer;
    const outsider = login(db, {
      username: "outsider",
      password: "password-123",
    })!.viewer;

    // Member cannot create albums
    expect(() =>
      saveAlbum(db, friend, { title: "Hack Album", visibility: "public" })
    ).toThrow(ForbiddenError);

    const album = saveAlbum(db, owner, {
      title: "十月胶片",
      slug: "october-film",
      description: "Silver & purple twilight",
      visibility: "restricted",
      allowedCircleIds: [friends.id],
    });

    const imgBuf = await sharp({
      create: {
        width: 300,
        height: 400,
        channels: 3,
        background: { r: 166, g: 151, b: 196 },
      },
    })
      .png()
      .toBuffer();

    const p1 = await addPhotoToAlbum(db, ctx.mediaStore, owner, album.id, {
      buffer: imgBuf,
      caption: "第一张",
      takenAt: "2025.10",
    });
    const p2 = await addPhotoToAlbum(db, ctx.mediaStore, owner, album.id, {
      buffer: imgBuf,
      caption: "第二张",
    });

    reorderPhotos(db, owner, album.id, [p2.id, p1.id]);

    // Visibility checks
    expect(listVisibleAlbums(db, null)).toHaveLength(0);
    expect(listVisibleAlbums(db, outsider)).toHaveLength(0);
    expect(listVisibleAlbums(db, friend)).toHaveLength(1);
    expect(() =>
      getVisibleAlbumBySlug(db, outsider, "october-film")
    ).toThrow(NotFoundError);

    const friendView = getVisibleAlbumBySlug(db, friend, "october-film");
    expect(friendView.photos.map((p) => p.caption)).toEqual([
      "第二张",
      "第一张",
    ]);

    // Media stream works for friend, 404 for outsider
    await expect(
      authorizeAndReadMedia(
        db,
        ctx.mediaStore,
        outsider,
        p1.mediaAssetId,
        "thumb"
      )
    ).rejects.toThrow(NotFoundError);

    const okMedia = await authorizeAndReadMedia(
      db,
      ctx.mediaStore,
      friend,
      p1.mediaAssetId,
      "thumb"
    );
    expect(okMedia.contentType).toBe("image/webp");

    // Delete single photo cleans up media
    await deletePhoto(db, ctx.mediaStore, owner, p1.id);
    await expect(
      authorizeAndReadMedia(
        db,
        ctx.mediaStore,
        owner,
        p1.mediaAssetId,
        "thumb"
      )
    ).rejects.toThrow(NotFoundError);

    // Delete album cleans up remaining photo media
    await deleteAlbum(db, ctx.mediaStore, owner, album.id);
    expect(listVisibleAlbums(db, owner)).toHaveLength(0);
    await expect(
      authorizeAndReadMedia(
        db,
        ctx.mediaStore,
        owner,
        p2.mediaAssetId,
        "display"
      )
    ).rejects.toThrow(NotFoundError);
  });
});

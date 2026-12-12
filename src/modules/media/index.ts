import crypto from "node:crypto";
import sharp from "sharp";
import { eq } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import {
  albumCircleAccess,
  albums,
  albumUserAccess,
  articleCircleAccess,
  articles,
  articleUserAccess,
  mediaAssets,
} from "@/db/schema";
import {
  NotFoundError,
  ValidationError,
  canViewResource,
  requireOwner,
  type ViewerContext,
  type VisibilityPolicy,
} from "@/modules/access";
import type { MediaStore } from "./store";

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15MB

export type MediaScopeType = "article" | "album" | "turntable";
export type MediaVariant = "thumb" | "display";

export function detectImageFormat(
  buffer: Buffer
): "jpeg" | "png" | "gif" | "webp" | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // GIF: GIF87a or GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return "gif";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export async function ingestImage(
  db: AppDatabase,
  mediaStore: MediaStore,
  viewer: ViewerContext,
  input: {
    buffer: Buffer;
    scopeType: MediaScopeType;
    scopeId: string;
  }
) {
  requireOwner(viewer);

  if (input.buffer.length === 0) {
    throw new ValidationError("上传文件不能为空");
  }
  if (input.buffer.length > MAX_IMAGE_BYTES) {
    throw new ValidationError("图片大小不能超过 15MB");
  }

  const format = detectImageFormat(input.buffer);
  if (!format) {
    throw new ValidationError("仅支持 JPEG、PNG、WebP 或 GIF 图片格式");
  }

  // Auto-orient and strip EXIF/GPS metadata by omitting withMetadata()
  let thumbBuf: Buffer;
  let displayBuf: Buffer;
  let width = 0;
  let height = 0;

  try {
    const displayPipeline = sharp(input.buffer)
      .rotate()
      .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86 });
    const displayOut = await displayPipeline.toBuffer({
      resolveWithObject: true,
    });
    displayBuf = displayOut.data;
    width = displayOut.info.width;
    height = displayOut.info.height;

    thumbBuf = await sharp(input.buffer)
      .rotate()
      .resize(640, 640, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new ValidationError("图片解析失败，文件可能已损坏");
  }

  const id = crypto.randomUUID();
  const thumbKey = `${id}/thumb.webp`;
  const displayKey = `${id}/display.webp`;
  const now = Date.now();

  await mediaStore.put(thumbKey, thumbBuf);
  await mediaStore.put(displayKey, displayBuf);

  db.insert(mediaAssets)
    .values({
      id,
      scopeType: input.scopeType,
      scopeId: input.scopeId,
      thumbKey,
      displayKey,
      width,
      height,
      mimeType: "image/webp",
      sizeBytes: displayBuf.length,
      createdAt: now,
    })
    .run();

  return {
    id,
    width,
    height,
    sizeBytes: displayBuf.length,
    thumbUrl: `/api/media/${id}?v=thumb`,
    displayUrl: `/api/media/${id}?v=display`,
  };
}

export function resolveMediaVisibilityPolicy(
  db: AppDatabase,
  asset: typeof mediaAssets.$inferSelect
): VisibilityPolicy | null {
  if (asset.scopeType === "turntable") {
    return { visibility: "public", allowedCircleIds: [], allowedUserIds: [] };
  }

  if (asset.scopeType === "article") {
    if (asset.scopeId === "pending") {
      return { visibility: "private", allowedCircleIds: [], allowedUserIds: [] };
    }
    const article = db
      .select()
      .from(articles)
      .where(eq(articles.id, asset.scopeId))
      .limit(1)
      .get();
    if (!article) {
      return null;
    }
    if (article.status !== "published") {
      return { visibility: "private", allowedCircleIds: [], allowedUserIds: [] };
    }
    const circleIds = db
      .select({ circleId: articleCircleAccess.circleId })
      .from(articleCircleAccess)
      .where(eq(articleCircleAccess.articleId, article.id))
      .all()
      .map((r) => r.circleId);
    const userIds = db
      .select({ userId: articleUserAccess.userId })
      .from(articleUserAccess)
      .where(eq(articleUserAccess.articleId, article.id))
      .all()
      .map((r) => r.userId);
    return {
      visibility: article.visibility,
      allowedCircleIds: circleIds,
      allowedUserIds: userIds,
    };
  }

  if (asset.scopeType === "album") {
    const album = db
      .select()
      .from(albums)
      .where(eq(albums.id, asset.scopeId))
      .limit(1)
      .get();
    if (!album) {
      return null;
    }
    const circleIds = db
      .select({ circleId: albumCircleAccess.circleId })
      .from(albumCircleAccess)
      .where(eq(albumCircleAccess.albumId, album.id))
      .all()
      .map((r) => r.circleId);
    const userIds = db
      .select({ userId: albumUserAccess.userId })
      .from(albumUserAccess)
      .where(eq(albumUserAccess.albumId, album.id))
      .all()
      .map((r) => r.userId);
    return {
      visibility: album.visibility,
      allowedCircleIds: circleIds,
      allowedUserIds: userIds,
    };
  }

  return null;
}

export async function authorizeAndReadMedia(
  db: AppDatabase,
  mediaStore: MediaStore,
  viewer: ViewerContext,
  mediaId: string,
  variant: MediaVariant = "display"
): Promise<{
  buffer: Buffer;
  contentType: string;
  isPublic: boolean;
}> {
  const asset = db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, mediaId))
    .limit(1)
    .get();

  if (!asset) {
    throw new NotFoundError("Media not found");
  }

  const policy = resolveMediaVisibilityPolicy(db, asset);
  if (!policy || !canViewResource(viewer, policy)) {
    throw new NotFoundError("Media not found");
  }

  const key = variant === "thumb" ? asset.thumbKey : asset.displayKey;
  const buffer = await mediaStore.read(key);
  if (!buffer) {
    throw new NotFoundError("Media file missing");
  }

  return {
    buffer,
    contentType: asset.mimeType,
    isPublic: policy.visibility === "public",
  };
}

export async function deleteMediaAsset(
  db: AppDatabase,
  mediaStore: MediaStore,
  viewer: ViewerContext,
  mediaId: string
): Promise<void> {
  requireOwner(viewer);
  const asset = db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, mediaId))
    .limit(1)
    .get();
  if (!asset) return;

  await mediaStore.delete(asset.thumbKey);
  await mediaStore.delete(asset.displayKey);
  db.delete(mediaAssets).where(eq(mediaAssets.id, mediaId)).run();
}

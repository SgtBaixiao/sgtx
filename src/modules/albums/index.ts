import crypto from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import {
  albumCircleAccess,
  albums,
  albumUserAccess,
  circles,
  mediaAssets,
  photos,
  users,
} from "@/db/schema";
import {
  NotFoundError,
  ValidationError,
  canViewResource,
  requireOwner,
  type ResourceVisibility,
  type ViewerContext,
} from "@/modules/access";
import { deleteMediaAsset, ingestImage } from "@/modules/media";
import type { MediaStore } from "@/modules/media/store";

export interface PhotoDto {
  id: string;
  albumId: string;
  mediaAssetId: string;
  thumbUrl: string;
  displayUrl: string;
  width: number;
  height: number;
  caption: string;
  takenAt: string | null;
  sortOrder: number;
  createdAt: number;
}

export interface AlbumSummaryDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  coverPhotoId: string | null;
  coverMediaAssetId: string | null;
  photoCount: number;
  visibility: ResourceVisibility;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface AlbumDetailDto extends AlbumSummaryDto {
  photos: PhotoDto[];
}

export interface OwnerAlbumSummaryDto extends AlbumSummaryDto {
  allowedCircleIds: string[];
  allowedUserIds: string[];
}

export interface OwnerAlbumDetailDto extends OwnerAlbumSummaryDto {
  photos: PhotoDto[];
}

function slugify(raw: string): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `album-${crypto.randomBytes(3).toString("hex")}`;
}

function getPoliciesForAlbums(
  db: AppDatabase,
  albumIds: string[]
): Map<string, { circleIds: string[]; userIds: string[] }> {
  const map = new Map<string, { circleIds: string[]; userIds: string[] }>();
  for (const id of albumIds) {
    map.set(id, { circleIds: [], userIds: [] });
  }
  if (albumIds.length === 0) return map;

  const cRows = db
    .select()
    .from(albumCircleAccess)
    .where(inArray(albumCircleAccess.albumId, albumIds))
    .all();
  for (const r of cRows) {
    map.get(r.albumId)?.circleIds.push(r.circleId);
  }

  const uRows = db
    .select()
    .from(albumUserAccess)
    .where(inArray(albumUserAccess.albumId, albumIds))
    .all();
  for (const r of uRows) {
    map.get(r.albumId)?.userIds.push(r.userId);
  }

  return map;
}

function toPublicAlbumSummary(
  album: OwnerAlbumSummaryDto
): AlbumSummaryDto {
  return {
    id: album.id,
    slug: album.slug,
    title: album.title,
    description: album.description,
    coverPhotoId: album.coverPhotoId,
    coverMediaAssetId: album.coverMediaAssetId,
    photoCount: album.photoCount,
    visibility: album.visibility,
    sortOrder: album.sortOrder,
    createdAt: album.createdAt,
    updatedAt: album.updatedAt,
  };
}

function assertAlbumTargetsExist(
  db: AppDatabase,
  circleIds: string[],
  userIds: string[]
): void {
  if (circleIds.length > 0) {
    const found = db
      .select({ id: circles.id })
      .from(circles)
      .where(inArray(circles.id, circleIds))
      .all();
    if (found.length !== circleIds.length) {
      throw new ValidationError("圈层不存在，请刷新后重试");
    }
  }
  if (userIds.length > 0) {
    const found = db
      .select({ id: users.id })
      .from(users)
      .where(inArray(users.id, userIds))
      .all();
    if (found.length !== userIds.length) {
      throw new ValidationError("成员不存在，请刷新后重试");
    }
  }
}

function buildAlbumSummaryDtos(
  db: AppDatabase,
  rows: Array<typeof albums.$inferSelect>
): OwnerAlbumSummaryDto[] {
  if (rows.length === 0) return [];
  const albumIds = rows.map((r) => r.id);
  const accessMap = getPoliciesForAlbums(db, albumIds);

  const allPhotos = db
    .select()
    .from(photos)
    .where(inArray(photos.albumId, albumIds))
    .orderBy(asc(photos.sortOrder), asc(photos.createdAt))
    .all();

  const photosByAlbum = new Map<string, Array<typeof photos.$inferSelect>>();
  for (const p of allPhotos) {
    const arr = photosByAlbum.get(p.albumId) ?? [];
    arr.push(p);
    photosByAlbum.set(p.albumId, arr);
  }

  return rows.map((row) => {
    const acc = accessMap.get(row.id) ?? { circleIds: [], userIds: [] };
    const albumPhotos = photosByAlbum.get(row.id) ?? [];
    const coverPhoto =
      (row.coverPhotoId
        ? albumPhotos.find((p) => p.id === row.coverPhotoId)
        : undefined) ?? albumPhotos[0];

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      coverPhotoId: row.coverPhotoId,
      coverMediaAssetId: coverPhoto ? coverPhoto.mediaAssetId : null,
      photoCount: albumPhotos.length,
      visibility: row.visibility,
      allowedCircleIds: acc.circleIds,
      allowedUserIds: acc.userIds,
      sortOrder: row.sortOrder,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  });
}

function loadPhotosForAlbum(db: AppDatabase, albumId: string): PhotoDto[] {
  const rows = db
    .select({
      id: photos.id,
      albumId: photos.albumId,
      mediaAssetId: photos.mediaAssetId,
      caption: photos.caption,
      takenAt: photos.takenAt,
      sortOrder: photos.sortOrder,
      createdAt: photos.createdAt,
      width: mediaAssets.width,
      height: mediaAssets.height,
    })
    .from(photos)
    .innerJoin(mediaAssets, eq(photos.mediaAssetId, mediaAssets.id))
    .where(eq(photos.albumId, albumId))
    .orderBy(asc(photos.sortOrder), asc(photos.createdAt))
    .all();

  return rows.map((r) => ({
    id: r.id,
    albumId: r.albumId,
    mediaAssetId: r.mediaAssetId,
    thumbUrl: `/api/media/${r.mediaAssetId}?v=thumb`,
    displayUrl: `/api/media/${r.mediaAssetId}?v=display`,
    width: r.width,
    height: r.height,
    caption: r.caption,
    takenAt: r.takenAt,
    sortOrder: r.sortOrder,
    createdAt: r.createdAt,
  }));
}

export function listVisibleAlbums(
  db: AppDatabase,
  viewer: ViewerContext
): AlbumSummaryDto[] {
  const rows = db
    .select()
    .from(albums)
    .orderBy(asc(albums.sortOrder), desc(albums.createdAt))
    .all();

  return buildAlbumSummaryDtos(db, rows)
    .filter((album) =>
      canViewResource(viewer, {
        visibility: album.visibility,
        allowedCircleIds: album.allowedCircleIds,
        allowedUserIds: album.allowedUserIds,
      })
    )
    .map(toPublicAlbumSummary);
}

export function getVisibleAlbumBySlug(
  db: AppDatabase,
  viewer: ViewerContext,
  slug: string
): AlbumDetailDto {
  const row = db
    .select()
    .from(albums)
    .where(eq(albums.slug, slug))
    .limit(1)
    .get();
  if (!row) {
    throw new NotFoundError("Album not found");
  }

  const summary = buildAlbumSummaryDtos(db, [row])[0]!;
  if (
    !canViewResource(viewer, {
      visibility: summary.visibility,
      allowedCircleIds: summary.allowedCircleIds,
      allowedUserIds: summary.allowedUserIds,
    })
  ) {
    throw new NotFoundError("Album not found");
  }

  return {
    ...toPublicAlbumSummary(summary),
    photos: loadPhotosForAlbum(db, row.id),
  };
}

export function listAllAlbumsForOwner(
  db: AppDatabase,
  viewer: ViewerContext
): OwnerAlbumSummaryDto[] {
  requireOwner(viewer);
  const rows = db
    .select()
    .from(albums)
    .orderBy(asc(albums.sortOrder), desc(albums.createdAt))
    .all();
  return buildAlbumSummaryDtos(db, rows);
}

export function getAlbumForOwner(
  db: AppDatabase,
  viewer: ViewerContext,
  albumId: string
): OwnerAlbumDetailDto {
  requireOwner(viewer);
  const row = db
    .select()
    .from(albums)
    .where(eq(albums.id, albumId))
    .limit(1)
    .get();
  if (!row) {
    throw new NotFoundError("Album not found");
  }
  const summary = buildAlbumSummaryDtos(db, [row])[0]!;
  return {
    ...summary,
    photos: loadPhotosForAlbum(db, row.id),
  };
}

export function saveAlbum(
  db: AppDatabase,
  viewer: ViewerContext,
  input: {
    id?: string;
    title: string;
    slug?: string;
    description?: string;
    visibility: ResourceVisibility;
    allowedCircleIds?: string[];
    allowedUserIds?: string[];
    sortOrder?: number;
  }
): OwnerAlbumDetailDto {
  requireOwner(viewer);
  const title = input.title.trim();
  if (!title) {
    throw new ValidationError("相册名称不能为空");
  }

  const existing = input.id
    ? db.select().from(albums).where(eq(albums.id, input.id)).limit(1).get()
    : undefined;
  if (input.id && !existing) {
    throw new NotFoundError("Album not found");
  }

  const albumId = existing ? existing.id : crypto.randomUUID();
  let slug = slugify(
    input.slug?.trim() || (existing ? existing.slug : title)
  );

  const conflict = db
    .select({ id: albums.id })
    .from(albums)
    .where(eq(albums.slug, slug))
    .limit(1)
    .get();
  if (conflict && conflict.id !== albumId) {
    slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
  }

  const now = Date.now();
  const circleIds = Array.from(new Set(input.allowedCircleIds ?? []));
  const userIds = Array.from(new Set(input.allowedUserIds ?? []));
  if (input.visibility === "restricted") {
    assertAlbumTargetsExist(db, circleIds, userIds);
  }

  db.transaction((tx) => {
    if (existing) {
      tx.update(albums)
        .set({
          slug,
          title,
          description:
            input.description !== undefined
              ? input.description.trim()
              : existing.description,
          visibility: input.visibility,
          sortOrder: input.sortOrder ?? existing.sortOrder,
          updatedAt: now,
        })
        .where(eq(albums.id, albumId))
        .run();
    } else {
      tx.insert(albums)
        .values({
          id: albumId,
          slug,
          title,
          description: (input.description ?? "").trim(),
          coverPhotoId: null,
          visibility: input.visibility,
          sortOrder: input.sortOrder ?? 0,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }

    tx.delete(albumCircleAccess)
      .where(eq(albumCircleAccess.albumId, albumId))
      .run();
    tx.delete(albumUserAccess)
      .where(eq(albumUserAccess.albumId, albumId))
      .run();

    if (input.visibility === "restricted") {
      for (const cid of circleIds) {
        tx.insert(albumCircleAccess).values({ albumId, circleId: cid }).run();
      }
      for (const uid of userIds) {
        tx.insert(albumUserAccess).values({ albumId, userId: uid }).run();
      }
    }
  });

  return getAlbumForOwner(db, viewer, albumId);
}

export async function deleteAlbum(
  db: AppDatabase,
  mediaStore: MediaStore,
  viewer: ViewerContext,
  albumId: string
): Promise<void> {
  requireOwner(viewer);
  const album = db
    .select()
    .from(albums)
    .where(eq(albums.id, albumId))
    .limit(1)
    .get();
  if (!album) {
    throw new NotFoundError("Album not found");
  }

  const albumPhotos = db
    .select({ mediaAssetId: photos.mediaAssetId })
    .from(photos)
    .where(eq(photos.albumId, albumId))
    .all();

  db.delete(albums).where(eq(albums.id, albumId)).run();

  for (const p of albumPhotos) {
    await deleteMediaAsset(db, mediaStore, viewer, p.mediaAssetId);
  }
}

export async function addPhotoToAlbum(
  db: AppDatabase,
  mediaStore: MediaStore,
  viewer: ViewerContext,
  albumId: string,
  input: {
    buffer: Buffer;
    caption?: string;
    takenAt?: string | null;
  }
): Promise<PhotoDto> {
  requireOwner(viewer);
  const album = db
    .select()
    .from(albums)
    .where(eq(albums.id, albumId))
    .limit(1)
    .get();
  if (!album) {
    throw new NotFoundError("Album not found");
  }

  const asset = await ingestImage(db, mediaStore, viewer, {
    buffer: input.buffer,
    scopeType: "album",
    scopeId: albumId,
  });

  const existingPhotos = db
    .select({ sortOrder: photos.sortOrder })
    .from(photos)
    .where(eq(photos.albumId, albumId))
    .all();
  const nextOrder =
    existingPhotos.reduce((m, p) => Math.max(m, p.sortOrder), -1) + 1;

  const photoId = crypto.randomUUID();
  const now = Date.now();
  const caption = (input.caption ?? "").trim();
  const takenAt = input.takenAt?.trim() || null;

  db.insert(photos)
    .values({
      id: photoId,
      albumId,
      mediaAssetId: asset.id,
      caption,
      takenAt,
      sortOrder: nextOrder,
      createdAt: now,
    })
    .run();

  if (!album.coverPhotoId) {
    db.update(albums)
      .set({ coverPhotoId: photoId, updatedAt: now })
      .where(eq(albums.id, albumId))
      .run();
  }

  return {
    id: photoId,
    albumId,
    mediaAssetId: asset.id,
    thumbUrl: asset.thumbUrl,
    displayUrl: asset.displayUrl,
    width: asset.width,
    height: asset.height,
    caption,
    takenAt,
    sortOrder: nextOrder,
    createdAt: now,
  };
}

export function updatePhotoMeta(
  db: AppDatabase,
  viewer: ViewerContext,
  photoId: string,
  input: {
    caption?: string;
    takenAt?: string | null;
    setAsCover?: boolean;
  },
  expectedAlbumId?: string
): void {
  requireOwner(viewer);
  const photo = db
    .select()
    .from(photos)
    .where(eq(photos.id, photoId))
    .limit(1)
    .get();
  if (!photo || (expectedAlbumId && photo.albumId !== expectedAlbumId)) {
    throw new NotFoundError("Photo not found");
  }

  const now = Date.now();
  db.update(photos)
    .set({
      caption:
        input.caption !== undefined ? input.caption.trim() : photo.caption,
      takenAt:
        input.takenAt !== undefined
          ? input.takenAt?.trim() || null
          : photo.takenAt,
    })
    .where(eq(photos.id, photoId))
    .run();

  if (input.setAsCover) {
    db.update(albums)
      .set({ coverPhotoId: photoId, updatedAt: now })
      .where(eq(albums.id, photo.albumId))
      .run();
  }
}

export function reorderPhotos(
  db: AppDatabase,
  viewer: ViewerContext,
  albumId: string,
  orderedPhotoIds: string[]
): void {
  requireOwner(viewer);
  const album = db
    .select({ id: albums.id })
    .from(albums)
    .where(eq(albums.id, albumId))
    .limit(1)
    .get();
  if (!album) {
    throw new NotFoundError("Album not found");
  }

  const uniqueIds = new Set(orderedPhotoIds);
  if (uniqueIds.size !== orderedPhotoIds.length) {
    throw new ValidationError("照片排序列表包含重复项");
  }
  const existingIds = db
    .select({ id: photos.id })
    .from(photos)
    .where(eq(photos.albumId, albumId))
    .all()
    .map((row) => row.id);
  if (
    existingIds.length !== orderedPhotoIds.length ||
    existingIds.some((id) => !uniqueIds.has(id))
  ) {
    throw new ValidationError("照片排序列表必须完整且属于当前相册");
  }

  db.transaction((tx) => {
    orderedPhotoIds.forEach((pid, idx) => {
      tx.update(photos)
        .set({ sortOrder: idx })
        .where(and(eq(photos.id, pid), eq(photos.albumId, albumId)))
        .run();
    });
    tx.update(albums)
      .set({ updatedAt: Date.now() })
      .where(eq(albums.id, albumId))
      .run();
  });
}

export async function deletePhoto(
  db: AppDatabase,
  mediaStore: MediaStore,
  viewer: ViewerContext,
  photoId: string,
  expectedAlbumId?: string
): Promise<void> {
  requireOwner(viewer);
  const photo = db
    .select()
    .from(photos)
    .where(eq(photos.id, photoId))
    .limit(1)
    .get();
  if (!photo || (expectedAlbumId && photo.albumId !== expectedAlbumId)) {
    throw new NotFoundError("Photo not found");
  }

  const album = db
    .select()
    .from(albums)
    .where(eq(albums.id, photo.albumId))
    .limit(1)
    .get();

  db.delete(photos).where(eq(photos.id, photoId)).run();

  if (album && album.coverPhotoId === photoId) {
    const nextCover = db
      .select({ id: photos.id })
      .from(photos)
      .where(eq(photos.albumId, album.id))
      .orderBy(asc(photos.sortOrder))
      .limit(1)
      .get();
    db.update(albums)
      .set({ coverPhotoId: nextCover?.id ?? null, updatedAt: Date.now() })
      .where(eq(albums.id, album.id))
      .run();
  }

  await deleteMediaAsset(db, mediaStore, viewer, photo.mediaAssetId);
}

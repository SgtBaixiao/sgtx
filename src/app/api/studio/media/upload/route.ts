import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import {
  deleteMediaAsset,
  ingestImage,
  type MediaScopeType,
} from "@/modules/media";
import { getMediaStore } from "@/modules/media/store";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";
import { requireOwner, ValidationError } from "@/modules/access";
import { albums, articles, mediaAssets } from "@/db/schema";
import { and, eq, lt } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    requireOwner(viewer);

    const formData = await req.formData();
    const file = formData.get("file");
    const scopeTypeRaw = formData.get("scopeType");
    const scopeIdRaw = formData.get("scopeId");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "请选择要上传的图片" }, { status: 400 });
    }

    const scopeType: MediaScopeType =
      scopeTypeRaw === "album" || scopeTypeRaw === "turntable"
        ? scopeTypeRaw
        : "article";
    const scopeId =
      typeof scopeIdRaw === "string" && scopeIdRaw.trim()
        ? scopeIdRaw.trim()
        : "pending";

    const db = getDb();
    if (scopeType === "turntable") {
      if (scopeId !== "daily" && scopeId !== "weekly") {
        throw new ValidationError("唱片展位标识无效");
      }
    } else if (scopeType === "album") {
      const album = db
        .select({ id: albums.id })
        .from(albums)
        .where(eq(albums.id, scopeId))
        .limit(1)
        .get();
      if (!album) throw new ValidationError("相册不存在");
    } else if (scopeId !== "pending") {
      const article = db
        .select({ id: articles.id })
        .from(articles)
        .where(eq(articles.id, scopeId))
        .limit(1)
        .get();
      if (!article) throw new ValidationError("文章不存在");
    }

    // 清理超过 24 小时仍未绑定文章的待定上传，避免磁盘无限增长。
    const stalePending = db
      .select({ id: mediaAssets.id })
      .from(mediaAssets)
      .where(
        and(
          eq(mediaAssets.scopeType, "article"),
          eq(mediaAssets.scopeId, "pending"),
          lt(mediaAssets.createdAt, Date.now() - 24 * 60 * 60 * 1000)
        )
      )
      .all();
    for (const stale of stalePending) {
      await deleteMediaAsset(db, getMediaStore(), viewer, stale.id);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const asset = await ingestImage(db, getMediaStore(), viewer, {
      buffer,
      scopeType,
      scopeId,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

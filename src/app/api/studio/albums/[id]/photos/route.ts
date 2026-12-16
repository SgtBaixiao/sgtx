import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import {
  addPhotoToAlbum,
  deletePhoto,
  reorderPhotos,
  updatePhotoMeta,
} from "@/modules/albums";
import { getMediaStore } from "@/modules/media/store";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";
import { requireOwner } from "@/modules/access";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    requireOwner(viewer);
    const { id: albumId } = await context.params;

    const formData = await req.formData();
    const files = formData.getAll("files");
    const singleFile = formData.get("file");
    const uploadFiles: File[] = [];
    for (const f of files) {
      if (f instanceof File) uploadFiles.push(f);
    }
    if (uploadFiles.length === 0 && singleFile instanceof File) {
      uploadFiles.push(singleFile);
    }

    if (uploadFiles.length === 0) {
      return NextResponse.json({ error: "请选择照片文件" }, { status: 400 });
    }

    const caption =
      typeof formData.get("caption") === "string"
        ? (formData.get("caption") as string)
        : "";
    const takenAt =
      typeof formData.get("takenAt") === "string"
        ? (formData.get("takenAt") as string)
        : null;

    const created = [];
    for (const f of uploadFiles) {
      const buf = Buffer.from(await f.arrayBuffer());
      const photo = await addPhotoToAlbum(
        getDb(),
        getMediaStore(),
        viewer,
        albumId,
        { buffer: buf, caption, takenAt }
      );
      created.push(photo);
    }

    return NextResponse.json({ photos: created }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

const patchSchema = z.union([
  z.object({
    action: z.literal("reorder"),
    orderedPhotoIds: z.array(z.string()),
  }),
  z.object({
    action: z.literal("meta"),
    photoId: z.string(),
    caption: z.string().max(300).optional(),
    takenAt: z.string().max(40).nullable().optional(),
    setAsCover: z.boolean().optional(),
  }),
]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id: albumId } = await context.params;
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "参数无效" }, { status: 400 });
    }

    if (parsed.data.action === "reorder") {
      reorderPhotos(getDb(), viewer, albumId, parsed.data.orderedPhotoIds);
    } else {
      updatePhotoMeta(
        getDb(),
        viewer,
        parsed.data.photoId,
        {
          caption: parsed.data.caption,
          takenAt: parsed.data.takenAt,
          setAsCover: parsed.data.setAsCover,
        },
        albumId
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id: albumId } = await context.params;
    const photoId = req.nextUrl.searchParams.get("photoId");
    if (!photoId) {
      return NextResponse.json({ error: "缺少 photoId" }, { status: 400 });
    }
    await deletePhoto(getDb(), getMediaStore(), viewer, photoId, albumId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

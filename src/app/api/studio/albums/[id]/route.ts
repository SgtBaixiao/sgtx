import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { deleteAlbum, getAlbumForOwner, saveAlbum } from "@/modules/albums";
import { getMediaStore } from "@/modules/media/store";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const patchSchema = z.object({
  title: z.string().min(1).max(120),
  slug: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
  visibility: z.enum(["public", "private", "restricted"]),
  allowedCircleIds: z.array(z.string()).optional(),
  allowedUserIds: z.array(z.string()).optional(),
  sortOrder: z.number().int().optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    return NextResponse.json({
      album: getAlbumForOwner(getDb(), viewer, id),
    });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "相册参数无效" }, { status: 400 });
    }
    const album = saveAlbum(getDb(), viewer, { ...parsed.data, id });
    return NextResponse.json({ album });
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
    const { id } = await context.params;
    await deleteAlbum(getDb(), getMediaStore(), viewer, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

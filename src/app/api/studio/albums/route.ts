import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { listAllAlbumsForOwner, saveAlbum } from "@/modules/albums";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const saveSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(120),
  slug: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
  visibility: z.enum(["public", "private", "restricted"]),
  allowedCircleIds: z.array(z.string()).optional(),
  allowedUserIds: z.array(z.string()).optional(),
  sortOrder: z.number().int().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    return NextResponse.json({
      albums: listAllAlbumsForOwner(getDb(), viewer),
    });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = saveSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "相册参数无效" }, { status: 400 });
    }
    const album = saveAlbum(getDb(), viewer, parsed.data);
    return NextResponse.json({ album }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

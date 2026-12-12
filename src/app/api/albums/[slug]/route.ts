import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getVisibleAlbumBySlug } from "@/modules/albums";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { slug } = await context.params;
    const album = getVisibleAlbumBySlug(
      getDb(),
      viewer,
      decodeURIComponent(slug)
    );
    return NextResponse.json({ album });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { authorizeAndReadMedia, type MediaVariant } from "@/modules/media";
import { getMediaStore } from "@/modules/media/store";
import { getViewerFromRequest } from "@/lib/http-auth";
import { NotFoundError } from "@/modules/access";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const vParam = req.nextUrl.searchParams.get("v");
    const variant: MediaVariant = vParam === "thumb" ? "thumb" : "display";
    const viewer = getViewerFromRequest(req);

    const media = await authorizeAndReadMedia(
      getDb(),
      getMediaStore(),
      viewer,
      id,
      variant
    );

    return new NextResponse(new Uint8Array(media.buffer), {
      status: 200,
      headers: {
        "Content-Type": media.contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": media.isPublic
          ? "private, max-age=60, must-revalidate"
          : "private, no-store",
      },
    });
  } catch (err) {
    if (err instanceof NotFoundError) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

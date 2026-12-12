import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { getVisibleArticleBySlug } from "@/modules/articles";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { slug } = await context.params;
    const article = getVisibleArticleBySlug(getDb(), viewer, decodeURIComponent(slug));
    return NextResponse.json({ article });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

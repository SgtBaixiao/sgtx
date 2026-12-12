import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { listVisibleArticles } from "@/modules/articles";
import { getViewerFromRequest } from "@/lib/http-auth";

export async function GET(req: NextRequest) {
  const viewer = getViewerFromRequest(req);
  const items = listVisibleArticles(getDb(), viewer);
  return NextResponse.json({ articles: items });
}

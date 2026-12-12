import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { listVisibleAlbums } from "@/modules/albums";
import { getViewerFromRequest } from "@/lib/http-auth";

export async function GET(req: NextRequest) {
  const viewer = getViewerFromRequest(req);
  return NextResponse.json({ albums: listVisibleAlbums(getDb(), viewer) });
}

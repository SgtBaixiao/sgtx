import { NextRequest, NextResponse } from "next/server";
import { getViewerFromRequest } from "@/lib/http-auth";
import { knockPaperBall } from "@/modules/secret";

export async function POST(req: NextRequest) {
  const viewer = getViewerFromRequest(req);
  const result = knockPaperBall(viewer);
  return NextResponse.json(result);
}

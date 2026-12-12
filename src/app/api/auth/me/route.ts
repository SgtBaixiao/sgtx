import { NextRequest, NextResponse } from "next/server";
import { getViewerFromRequest } from "@/lib/http-auth";

export async function GET(req: NextRequest) {
  const viewer = getViewerFromRequest(req);
  if (!viewer) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: {
      userId: viewer.userId,
      username: viewer.username,
      displayName: viewer.displayName,
      role: viewer.role,
    },
  });
}

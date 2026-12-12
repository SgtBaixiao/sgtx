import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { listCommentsForOwner } from "@/modules/comments";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

export async function GET(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const status = req.nextUrl.searchParams.get("status");
    const filter =
      status === "pending" || status === "approved" || status === "rejected"
        ? status
        : undefined;
    return NextResponse.json({
      comments: listCommentsForOwner(getDb(), viewer, filter),
    });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

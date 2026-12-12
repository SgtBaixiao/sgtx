import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { listLettersForOwner } from "@/modules/letters";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

export async function GET(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const status = req.nextUrl.searchParams.get("status");
    const filter =
      status === "pending" ||
      status === "approved_public" ||
      status === "approved_private" ||
      status === "rejected"
        ? status
        : undefined;
    return NextResponse.json({
      letters: listLettersForOwner(getDb(), viewer, filter),
    });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

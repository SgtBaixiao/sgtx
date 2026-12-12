import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { deleteCircle } from "@/modules/auth";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    deleteCircle(getDb(), viewer, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { deleteLetter, reviewLetter } from "@/modules/letters";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const reviewSchema = z.object({
  status: z.enum(["approved_public", "approved_private", "rejected"]),
  ownerReply: z.string().max(3000).nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    const parsed = reviewSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "审核参数无效" }, { status: 400 });
    }
    const letter = reviewLetter(getDb(), viewer, id, parsed.data);
    return NextResponse.json({ letter });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    deleteLetter(getDb(), viewer, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

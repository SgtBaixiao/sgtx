import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { updateTurntableSlot } from "@/modules/turntable";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const patchSchema = z.object({
  slotKey: z.enum(["daily", "weekly"]),
  labelTop: z.string().min(1).max(60),
  title: z.string().min(1).max(120),
  artist: z.string().max(120),
  note: z.string().max(400),
  coverMediaId: z.string().nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "唱片信息无效" }, { status: 400 });
    }
    const slot = updateTurntableSlot(getDb(), viewer, parsed.data.slotKey, {
      labelTop: parsed.data.labelTop,
      title: parsed.data.title,
      artist: parsed.data.artist,
      note: parsed.data.note,
      coverMediaId: parsed.data.coverMediaId,
    });
    return NextResponse.json({ slot });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

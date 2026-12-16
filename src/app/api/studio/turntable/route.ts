import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { mediaAssets } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  getTurntableSlots,
  updateTurntableSlot,
} from "@/modules/turntable";
import { deleteMediaAsset } from "@/modules/media";
import { getMediaStore } from "@/modules/media/store";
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
    const db = getDb();
    const previous = getTurntableSlots(db).find(
      (item) => item.slotKey === parsed.data.slotKey
    );
    const slot = updateTurntableSlot(db, viewer, parsed.data.slotKey, {
      labelTop: parsed.data.labelTop,
      title: parsed.data.title,
      artist: parsed.data.artist,
      note: parsed.data.note,
      coverMediaId: parsed.data.coverMediaId,
    });
    const oldCoverId = previous?.coverMediaId;
    if (
      oldCoverId &&
      oldCoverId !== slot.coverMediaId &&
      !getTurntableSlots(db).some((item) => item.coverMediaId === oldCoverId)
    ) {
      const oldAsset = db
        .select({ id: mediaAssets.id })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, oldCoverId))
        .limit(1)
        .get();
      if (oldAsset) {
        await deleteMediaAsset(db, getMediaStore(), viewer, oldAsset.id);
      }
    }
    return NextResponse.json({ slot });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

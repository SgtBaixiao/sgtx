import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { ingestImage, type MediaScopeType } from "@/modules/media";
import { getMediaStore } from "@/modules/media/store";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";
import { requireOwner } from "@/modules/access";

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    requireOwner(viewer);

    const formData = await req.formData();
    const file = formData.get("file");
    const scopeTypeRaw = formData.get("scopeType");
    const scopeIdRaw = formData.get("scopeId");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "请选择要上传的图片" }, { status: 400 });
    }

    const scopeType: MediaScopeType =
      scopeTypeRaw === "album" || scopeTypeRaw === "turntable"
        ? scopeTypeRaw
        : "article";
    const scopeId =
      typeof scopeIdRaw === "string" && scopeIdRaw.trim()
        ? scopeIdRaw.trim()
        : "pending";

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const asset = await ingestImage(getDb(), getMediaStore(), viewer, {
      buffer,
      scopeType,
      scopeId,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

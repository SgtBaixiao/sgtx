import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { createCircle, listCircles } from "@/modules/auth";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const createSchema = z.object({
  name: z.string().min(1).max(40),
  description: z.string().max(200).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    return NextResponse.json({ circles: listCircles(getDb(), viewer) });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "圈层参数无效" }, { status: 400 });
    }
    const circle = createCircle(getDb(), viewer, parsed.data);
    return NextResponse.json({ circle }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

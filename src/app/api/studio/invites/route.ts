import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { createInvite, listInvites } from "@/modules/auth";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const createInviteSchema = z.object({
  suggestedName: z.string().max(40).optional(),
  presetCircleIds: z.array(z.string()).optional(),
  grantSecretSpacePass: z.boolean().optional(),
  expiresInHours: z.number().int().min(1).max(720).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    return NextResponse.json({ invites: listInvites(getDb(), viewer) });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = createInviteSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "邀请参数无效" }, { status: 400 });
    }
    const invite = createInvite(getDb(), viewer, parsed.data);
    return NextResponse.json({ invite }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

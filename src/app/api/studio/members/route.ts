import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { createMemberDirect, listMembersWithCircles } from "@/modules/auth";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const createMemberSchema = z.object({
  username: z.string().min(2).max(32),
  displayName: z.string().min(1).max(40),
  password: z.string().min(6).max(200),
  circleIds: z.array(z.string()).optional(),
  hasSecretSpacePass: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    return NextResponse.json({ members: listMembersWithCircles(getDb(), viewer) });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = createMemberSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "成员参数无效" }, { status: 400 });
    }
    const member = createMemberDirect(getDb(), viewer, parsed.data);
    return NextResponse.json({ member }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

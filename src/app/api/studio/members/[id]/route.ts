import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { updateMemberAccess } from "@/modules/auth";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const patchMemberSchema = z.object({
  displayName: z.string().min(1).max(40).optional(),
  circleIds: z.array(z.string()).optional(),
  hasSecretSpacePass: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    const parsed = patchMemberSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "更新参数无效" }, { status: 400 });
    }
    const member = updateMemberAccess(getDb(), viewer, id, parsed.data);
    return NextResponse.json({ member });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

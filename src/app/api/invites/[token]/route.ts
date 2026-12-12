import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { acceptInvite, inspectInvite } from "@/modules/auth";
import { checkRateLimit } from "@/modules/rate-limit";
import {
  getClientIp,
  jsonErrorResponse,
  setSessionCookie,
} from "@/lib/http-auth";

const acceptSchema = z.object({
  username: z.string().min(2).max(32),
  displayName: z.string().min(1).max(40),
  password: z.string().min(6).max(200),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const info = inspectInvite(getDb(), token);
  if (!info.valid) {
    return NextResponse.json({ valid: false }, { status: 404 });
  }
  return NextResponse.json(info);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`invite:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "操作过于频繁，请稍后再试" },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求体无效" }, { status: 400 });
  }

  const parsed = acceptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "请检查用户名（至少2位）、昵称和密码（至少6位）" },
      { status: 400 }
    );
  }

  try {
    const { token } = await context.params;
    const result = acceptInvite(getDb(), token, parsed.data);
    const res = NextResponse.json({
      user: {
        userId: result.viewer.userId,
        username: result.viewer.username,
        displayName: result.viewer.displayName,
        role: result.viewer.role,
      },
    });
    setSessionCookie(res, result.rawToken, result.expiresAt);
    return res;
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

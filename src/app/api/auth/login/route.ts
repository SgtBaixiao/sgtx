import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { login } from "@/modules/auth";
import {
  checkRateLimit,
  peekRateLimit,
  resetRateLimit,
} from "@/modules/rate-limit";
import { getClientIp, setSessionCookie } from "@/lib/http-auth";

const loginSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(200),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const bucketKey = `login:${ip}`;
  const rate = peekRateLimit(bucketKey, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "尝试过于频繁，请稍后再试" },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求体无效" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "请输入用户名和密码" }, { status: 400 });
  }

  const result = login(getDb(), parsed.data);
  if (!result) {
    checkRateLimit(bucketKey, 10, 15 * 60 * 1000);
    return NextResponse.json(
      { error: "用户名或密码不正确，或账号已停用" },
      { status: 401 }
    );
  }

  resetRateLimit(bucketKey);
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
}

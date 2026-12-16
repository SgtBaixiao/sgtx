import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { isIP } from "node:net";
import { getDb } from "@/db";
import { resolveSession } from "@/modules/auth";
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
  type ViewerContext,
} from "@/modules/access";

export const SESSION_COOKIE_NAME = "sgtx_session";

export async function getViewerFromCookies(): Promise<ViewerContext> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return resolveSession(getDb(), token);
}

export function getViewerFromRequest(req: NextRequest): ViewerContext {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return resolveSession(getDb(), token);
}

export function setSessionCookie(
  res: NextResponse,
  rawToken: string,
  expiresAt: number
): void {
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_INSECURE !== "true",
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function getClientIp(req: { headers: Headers }): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp && isIP(realIp)) {
    return realIp;
  }
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    // 反向代理会把真实对端地址追加在右侧；取最右侧有效地址，避免客户端伪造首项绕过频控。
    const candidates = forwarded
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    for (let i = candidates.length - 1; i >= 0; i--) {
      const candidate = candidates[i];
      if (candidate && isIP(candidate)) {
        return candidate;
      }
    }
  }
  return "unknown";
}

export function jsonErrorResponse(err: unknown) {
  if (err instanceof ValidationError) {
    return Response.json({ error: err.message }, { status: 400 });
  }
  if (err instanceof SyntaxError) {
    return Response.json({ error: "请求体格式无效" }, { status: 400 });
  }
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code?: unknown }).code === "string" &&
    (err as { code: string }).code.startsWith("SQLITE_CONSTRAINT")
  ) {
    return Response.json({ error: "关联数据不存在或参数无效" }, { status: 400 });
  }
  if (err instanceof ForbiddenError) {
    return Response.json({ error: err.message }, { status: 403 });
  }
  if (err instanceof NotFoundError) {
    return Response.json({ error: err.message }, { status: 404 });
  }
  console.error(err);
  return Response.json({ error: "Internal server error" }, { status: 500 });
}

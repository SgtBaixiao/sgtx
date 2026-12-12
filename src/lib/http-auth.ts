import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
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

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

export function jsonErrorResponse(err: unknown) {
  if (err instanceof ValidationError) {
    return Response.json({ error: err.message }, { status: 400 });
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

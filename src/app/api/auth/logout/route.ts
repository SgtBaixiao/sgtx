import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { logout } from "@/modules/auth";
import { clearSessionCookie, SESSION_COOKIE_NAME } from "@/lib/http-auth";

export async function POST(req: NextRequest) {
  const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  logout(getDb(), rawToken);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}

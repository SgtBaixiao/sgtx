import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { listPublicLetterWall, submitLetter } from "@/modules/letters";
import { checkRateLimit } from "@/modules/rate-limit";
import {
  getClientIp,
  getViewerFromRequest,
  jsonErrorResponse,
} from "@/lib/http-auth";

const submitSchema = z.object({
  senderName: z.string().max(40).optional(),
  contact: z.string().max(120).optional(),
  body: z.string().min(1).max(5000),
  allowPublic: z.boolean().default(false),
  website: z.string().optional(), // honeypot
});

export async function GET() {
  return NextResponse.json({ letters: listPublicLetterWall(getDb()) });
}

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = submitSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "来信内容格式无效" }, { status: 400 });
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    if (!viewer) {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`letter:${ip}`, 5, 10 * 60 * 1000);
      if (!rate.allowed) {
        return NextResponse.json(
          { error: "投递过于频繁，请稍后再试" },
          { status: 429 }
        );
      }
    }

    const result = submitLetter(getDb(), viewer, {
      senderName: parsed.data.senderName,
      contact: parsed.data.contact,
      body: parsed.data.body,
      allowPublic: parsed.data.allowPublic,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

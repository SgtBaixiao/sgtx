import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { createComment, listVisibleComments } from "@/modules/comments";
import { checkRateLimit } from "@/modules/rate-limit";
import {
  getClientIp,
  getViewerFromRequest,
  jsonErrorResponse,
} from "@/lib/http-auth";

const createCommentSchema = z.object({
  body: z.string().min(1).max(1000),
  guestName: z.string().max(40).optional(),
  parentId: z.string().nullable().optional(),
  website: z.string().optional(), // honeypot
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { slug } = await context.params;
    const comments = listVisibleComments(
      getDb(),
      viewer,
      decodeURIComponent(slug)
    );
    return NextResponse.json({ comments });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = createCommentSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "评论内容格式无效" }, { status: 400 });
    }

    // Silent honeypot drop
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, requiresModeration: true }, { status: 201 });
    }

    if (!viewer) {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`comment:${ip}`, 8, 10 * 60 * 1000);
      if (!rate.allowed) {
        return NextResponse.json(
          { error: "评论过于频繁，请稍后再试" },
          { status: 429 }
        );
      }
    }

    const { slug } = await context.params;
    const result = createComment(getDb(), viewer, decodeURIComponent(slug), {
      body: parsed.data.body,
      guestName: parsed.data.guestName,
      parentId: parsed.data.parentId,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

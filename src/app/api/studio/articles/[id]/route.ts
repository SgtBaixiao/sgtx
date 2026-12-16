import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import {
  deleteArticle,
  getArticleForOwner,
  saveArticle,
} from "@/modules/articles";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";
import { getMediaStore } from "@/modules/media/store";

const patchSchema = z.object({
  title: z.string().min(1).max(160),
  slug: z.string().max(160).optional(),
  excerpt: z.string().max(500).optional(),
  doc: z.record(z.string(), z.unknown()),
  coverMediaId: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]),
  visibility: z.enum(["public", "private", "restricted"]),
  allowedCircleIds: z.array(z.string()).optional(),
  allowedUserIds: z.array(z.string()).optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    return NextResponse.json({
      article: getArticleForOwner(getDb(), viewer, id),
    });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "文章参数无效" }, { status: 400 });
    }
    const article = saveArticle(getDb(), viewer, { ...parsed.data, id });
    return NextResponse.json({ article });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = getViewerFromRequest(req);
    const { id } = await context.params;
    await deleteArticle(getDb(), getMediaStore(), viewer, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

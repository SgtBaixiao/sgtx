import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { listAllArticlesForOwner, saveArticle } from "@/modules/articles";
import { getViewerFromRequest, jsonErrorResponse } from "@/lib/http-auth";

const saveSchema = z.object({
  id: z.string().optional(),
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

export async function GET(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    return NextResponse.json({
      articles: listAllArticlesForOwner(getDb(), viewer),
    });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const viewer = getViewerFromRequest(req);
    const parsed = saveSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "文章参数无效" }, { status: 400 });
    }
    const article = saveArticle(getDb(), viewer, parsed.data);
    return NextResponse.json({ article }, { status: 201 });
  } catch (err) {
    return jsonErrorResponse(err);
  }
}

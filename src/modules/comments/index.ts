import crypto from "node:crypto";
import { and, asc, desc, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import { articles, comments, users } from "@/db/schema";
import {
  NotFoundError,
  ValidationError,
  requireOwner,
  type ViewerContext,
} from "@/modules/access";
import { getVisibleArticleBySlug } from "@/modules/articles";

export interface CommentDto {
  id: string;
  articleId: string;
  parentId: string | null;
  authorDisplayName: string;
  authorRole: "owner" | "member" | "visitor";
  body: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
  replies: CommentDto[];
}

export interface OwnerCommentDto {
  id: string;
  articleId: string;
  articleTitle: string;
  articleSlug: string;
  parentId: string | null;
  authorDisplayName: string;
  authorRole: "owner" | "member" | "visitor";
  body: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
}

export function listVisibleComments(
  db: AppDatabase,
  viewer: ViewerContext,
  articleSlug: string
): CommentDto[] {
  const article = getVisibleArticleBySlug(db, viewer, articleSlug);
  if (article.status !== "published") {
    return [];
  }

  const rows = db
    .select({
      id: comments.id,
      articleId: comments.articleId,
      parentId: comments.parentId,
      authorUserId: comments.authorUserId,
      guestName: comments.guestName,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
      userDisplayName: users.displayName,
      userRole: users.role,
    })
    .from(comments)
    .leftJoin(users, eq(comments.authorUserId, users.id))
    .where(
      and(eq(comments.articleId, article.id), eq(comments.status, "approved"))
    )
    .orderBy(asc(comments.createdAt))
    .all();

  const topLevel: CommentDto[] = [];
  const byId = new Map<string, CommentDto>();

  for (const r of rows) {
    const dto: CommentDto = {
      id: r.id,
      articleId: r.articleId,
      parentId: r.parentId,
      authorDisplayName: r.userDisplayName ?? r.guestName ?? "匿名访客",
      authorRole: r.userRole ?? "visitor",
      body: r.body,
      status: r.status,
      createdAt: r.createdAt,
      replies: [],
    };
    byId.set(dto.id, dto);
    if (!dto.parentId) {
      topLevel.push(dto);
    }
  }

  for (const dto of byId.values()) {
    if (dto.parentId) {
      const parent = byId.get(dto.parentId);
      if (parent) {
        parent.replies.push(dto);
      }
    }
  }

  return topLevel;
}

export function createComment(
  db: AppDatabase,
  viewer: ViewerContext,
  articleSlug: string,
  input: {
    body: string;
    guestName?: string;
    parentId?: string | null;
  }
): {
  comment: CommentDto;
  requiresModeration: boolean;
} {
  const article = getVisibleArticleBySlug(db, viewer, articleSlug);
  if (article.status !== "published") {
    throw new NotFoundError("Article not found");
  }

  const body = input.body.trim();
  if (!body || body.length > 1000) {
    throw new ValidationError("评论内容需在 1 至 1000 字之间");
  }

  let guestName: string | null = null;
  if (!viewer) {
    const trimmedName = (input.guestName ?? "").trim();
    if (!trimmedName || trimmedName.length > 40) {
      throw new ValidationError("访客评论请填写 1 至 40 字的署名昵称");
    }
    guestName = trimmedName;
  }

  let parentId: string | null = null;
  if (input.parentId) {
    const parent = db
      .select()
      .from(comments)
      .where(
        and(
          eq(comments.id, input.parentId),
          eq(comments.articleId, article.id),
          eq(comments.status, "approved")
        )
      )
      .limit(1)
      .get();

    if (!parent) {
      throw new ValidationError("所回复的评论不存在");
    }
    if (parent.parentId !== null) {
      throw new ValidationError("评论区最多仅支持 1 层回复");
    }
    parentId = parent.id;
  }

  const now = Date.now();
  const id = crypto.randomUUID();
  const status: "approved" | "pending" = viewer ? "approved" : "pending";

  db.insert(comments)
    .values({
      id,
      articleId: article.id,
      parentId,
      authorUserId: viewer ? viewer.userId : null,
      guestName,
      body,
      status,
      createdAt: now,
    })
    .run();

  return {
    requiresModeration: status === "pending",
    comment: {
      id,
      articleId: article.id,
      parentId,
      authorDisplayName: viewer ? viewer.displayName : guestName!,
      authorRole: viewer ? viewer.role : "visitor",
      body,
      status,
      createdAt: now,
      replies: [],
    },
  };
}

export function listCommentsForOwner(
  db: AppDatabase,
  viewer: ViewerContext,
  statusFilter?: "pending" | "approved" | "rejected"
): OwnerCommentDto[] {
  requireOwner(viewer);

  const query = db
    .select({
      id: comments.id,
      articleId: comments.articleId,
      articleTitle: articles.title,
      articleSlug: articles.slug,
      parentId: comments.parentId,
      guestName: comments.guestName,
      userDisplayName: users.displayName,
      userRole: users.role,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
    })
    .from(comments)
    .innerJoin(articles, eq(comments.articleId, articles.id))
    .leftJoin(users, eq(comments.authorUserId, users.id));

  const rows = (
    statusFilter
      ? query.where(eq(comments.status, statusFilter))
      : query
  )
    .orderBy(desc(comments.createdAt))
    .all();

  return rows.map((r) => ({
    id: r.id,
    articleId: r.articleId,
    articleTitle: r.articleTitle,
    articleSlug: r.articleSlug,
    parentId: r.parentId,
    authorDisplayName: r.userDisplayName ?? r.guestName ?? "匿名访客",
    authorRole: r.userRole ?? "visitor",
    body: r.body,
    status: r.status,
    createdAt: r.createdAt,
  }));
}

export function moderateComment(
  db: AppDatabase,
  viewer: ViewerContext,
  commentId: string,
  action: "approve" | "reject" | "delete"
): void {
  requireOwner(viewer);
  if (action === "delete") {
    const res = db.delete(comments).where(eq(comments.id, commentId)).run();
    if (res.changes === 0) throw new NotFoundError("Comment not found");
    return;
  }

  const nextStatus = action === "approve" ? "approved" : "rejected";
  const res = db
    .update(comments)
    .set({ status: nextStatus })
    .where(eq(comments.id, commentId))
    .run();
  if (res.changes === 0) {
    throw new NotFoundError("Comment not found");
  }
}

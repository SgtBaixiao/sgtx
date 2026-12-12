import crypto from "node:crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import {
  articleCircleAccess,
  articles,
  articleUserAccess,
  mediaAssets,
} from "@/db/schema";
import {
  NotFoundError,
  ValidationError,
  canViewResource,
  isOwner,
  requireOwner,
  type ResourceVisibility,
  type ViewerContext,
  type VisibilityPolicy,
} from "@/modules/access";
import {
  articleDocSchema,
  extractArticleMediaIds,
  extractPlainTextExcerpt,
  type ArticleDoc,
} from "./blocks";

export interface ArticleSummaryDto {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverMediaId: string | null;
  status: "draft" | "published";
  visibility: ResourceVisibility;
  allowedCircleIds: string[];
  allowedUserIds: string[];
  publishedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface ArticleDetailDto extends ArticleSummaryDto {
  doc: ArticleDoc;
}

function getPoliciesForArticles(
  db: AppDatabase,
  articleIds: string[]
): Map<string, { circleIds: string[]; userIds: string[] }> {
  const map = new Map<string, { circleIds: string[]; userIds: string[] }>();
  for (const id of articleIds) {
    map.set(id, { circleIds: [], userIds: [] });
  }
  if (articleIds.length === 0) return map;

  const circleRows = db
    .select()
    .from(articleCircleAccess)
    .where(inArray(articleCircleAccess.articleId, articleIds))
    .all();
  for (const r of circleRows) {
    map.get(r.articleId)?.circleIds.push(r.circleId);
  }

  const userRows = db
    .select()
    .from(articleUserAccess)
    .where(inArray(articleUserAccess.articleId, articleIds))
    .all();
  for (const r of userRows) {
    map.get(r.articleId)?.userIds.push(r.userId);
  }

  return map;
}

function toDto(
  row: typeof articles.$inferSelect,
  access: { circleIds: string[]; userIds: string[] }
): ArticleSummaryDto {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverMediaId: row.coverMediaId,
    status: row.status,
    visibility: row.visibility,
    allowedCircleIds: access.circleIds,
    allowedUserIds: access.userIds,
    publishedAt: row.publishedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function slugify(raw: string): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `entry-${crypto.randomBytes(3).toString("hex")}`;
}

export function listVisibleArticles(
  db: AppDatabase,
  viewer: ViewerContext
): ArticleSummaryDto[] {
  const rows = db
    .select()
    .from(articles)
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
    .all();

  const accessMap = getPoliciesForArticles(
    db,
    rows.map((r) => r.id)
  );

  return rows
    .filter((row) => {
      const acc = accessMap.get(row.id) ?? { circleIds: [], userIds: [] };
      const policy: VisibilityPolicy = {
        visibility: row.visibility,
        allowedCircleIds: acc.circleIds,
        allowedUserIds: acc.userIds,
      };
      return canViewResource(viewer, policy);
    })
    .map((row) =>
      toDto(row, accessMap.get(row.id) ?? { circleIds: [], userIds: [] })
    );
}

export function getVisibleArticleBySlug(
  db: AppDatabase,
  viewer: ViewerContext,
  slug: string
): ArticleDetailDto {
  const row = db
    .select()
    .from(articles)
    .where(eq(articles.slug, slug))
    .limit(1)
    .get();

  if (!row) {
    throw new NotFoundError("Article not found");
  }

  if (row.status !== "published" && !isOwner(viewer)) {
    throw new NotFoundError("Article not found");
  }

  const access = getPoliciesForArticles(db, [row.id]).get(row.id) ?? {
    circleIds: [],
    userIds: [],
  };

  if (
    !canViewResource(viewer, {
      visibility: row.visibility,
      allowedCircleIds: access.circleIds,
      allowedUserIds: access.userIds,
    })
  ) {
    throw new NotFoundError("Article not found");
  }

  const parsedDoc = articleDocSchema.parse(JSON.parse(row.blocksJson));
  return {
    ...toDto(row, access),
    doc: parsedDoc,
  };
}

export function listAllArticlesForOwner(
  db: AppDatabase,
  viewer: ViewerContext
): ArticleSummaryDto[] {
  requireOwner(viewer);
  const rows = db
    .select()
    .from(articles)
    .orderBy(desc(articles.updatedAt))
    .all();
  const accessMap = getPoliciesForArticles(
    db,
    rows.map((r) => r.id)
  );
  return rows.map((row) =>
    toDto(row, accessMap.get(row.id) ?? { circleIds: [], userIds: [] })
  );
}

export function getArticleForOwner(
  db: AppDatabase,
  viewer: ViewerContext,
  id: string
): ArticleDetailDto {
  requireOwner(viewer);
  const row = db
    .select()
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1)
    .get();
  if (!row) {
    throw new NotFoundError("Article not found");
  }
  const access = getPoliciesForArticles(db, [row.id]).get(row.id) ?? {
    circleIds: [],
    userIds: [],
  };
  const parsedDoc = articleDocSchema.parse(JSON.parse(row.blocksJson));
  return {
    ...toDto(row, access),
    doc: parsedDoc,
  };
}

export function saveArticle(
  db: AppDatabase,
  viewer: ViewerContext,
  input: {
    id?: string;
    title: string;
    slug?: string;
    excerpt?: string;
    doc: unknown;
    coverMediaId?: string | null;
    status: "draft" | "published";
    visibility: ResourceVisibility;
    allowedCircleIds?: string[];
    allowedUserIds?: string[];
  }
): ArticleDetailDto {
  requireOwner(viewer);

  const title = input.title.trim();
  if (!title) {
    throw new ValidationError("文章标题不能为空");
  }

  const parsedDoc = articleDocSchema.safeParse(input.doc);
  if (!parsedDoc.success) {
    throw new ValidationError("文章块数据格式不合法");
  }

  const excerpt =
    (input.excerpt ?? "").trim() || extractPlainTextExcerpt(parsedDoc.data);
  const now = Date.now();

  const existing = input.id
    ? db.select().from(articles).where(eq(articles.id, input.id)).limit(1).get()
    : undefined;
  if (input.id && !existing) {
    throw new NotFoundError("Article not found");
  }

  const articleId = existing ? existing.id : crypto.randomUUID();
  let slug = slugify(input.slug?.trim() || title);

  // Ensure slug uniqueness
  const slugConflict = db
    .select({ id: articles.id })
    .from(articles)
    .where(eq(articles.slug, slug))
    .limit(1)
    .get();
  if (slugConflict && slugConflict.id !== articleId) {
    slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
  }

  const publishedAt =
    input.status === "published"
      ? existing?.publishedAt ?? now
      : null;

  const circleIds = Array.from(new Set(input.allowedCircleIds ?? []));
  const userIds = Array.from(new Set(input.allowedUserIds ?? []));
  const referencedMediaIds = extractArticleMediaIds(parsedDoc.data);

  db.transaction((tx) => {
    if (existing) {
      tx.update(articles)
        .set({
          slug,
          title,
          excerpt,
          blocksJson: JSON.stringify(parsedDoc.data),
          coverMediaId:
            input.coverMediaId !== undefined
              ? input.coverMediaId
              : existing.coverMediaId,
          status: input.status,
          visibility: input.visibility,
          publishedAt,
          updatedAt: now,
        })
        .where(eq(articles.id, articleId))
        .run();
    } else {
      tx.insert(articles)
        .values({
          id: articleId,
          slug,
          title,
          excerpt,
          blocksJson: JSON.stringify(parsedDoc.data),
          coverMediaId: input.coverMediaId ?? null,
          status: input.status,
          visibility: input.visibility,
          publishedAt,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }

    tx.delete(articleCircleAccess)
      .where(eq(articleCircleAccess.articleId, articleId))
      .run();
    tx.delete(articleUserAccess)
      .where(eq(articleUserAccess.articleId, articleId))
      .run();

    if (input.visibility === "restricted") {
      for (const cid of circleIds) {
        tx.insert(articleCircleAccess)
          .values({ articleId, circleId: cid })
          .run();
      }
      for (const uid of userIds) {
        tx.insert(articleUserAccess)
          .values({ articleId, userId: uid })
          .run();
      }
    }

    // Bind any pending uploaded images inside this article to articleId
    if (referencedMediaIds.length > 0) {
      tx.update(mediaAssets)
        .set({ scopeId: articleId })
        .where(
          and(
            eq(mediaAssets.scopeType, "article"),
            eq(mediaAssets.scopeId, "pending"),
            inArray(mediaAssets.id, referencedMediaIds)
          )
        )
        .run();
    }
  });

  return getArticleForOwner(db, viewer, articleId);
}

export function deleteArticle(
  db: AppDatabase,
  viewer: ViewerContext,
  id: string
): void {
  requireOwner(viewer);
  const res = db.delete(articles).where(eq(articles.id, id)).run();
  if (res.changes === 0) {
    throw new NotFoundError("Article not found");
  }
}

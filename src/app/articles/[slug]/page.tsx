import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { getVisibleArticleBySlug } from "@/modules/articles";
import { listVisibleComments } from "@/modules/comments";
import { NotFoundError } from "@/modules/access";
import { SiteHeader } from "@/components/collage/SiteHeader";
import { ArticleBlockRenderer } from "@/components/articles/ArticleBlockRenderer";
import { ArticleCommentsSection } from "@/components/articles/ArticleCommentsSection";
import {
  FoilTape,
  PavementFrame,
  StampBadge,
} from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const viewer = await getViewerFromCookies();

  const db = getDb();
  const decodedSlug = decodeURIComponent(slug);
  let article;
  try {
    article = getVisibleArticleBySlug(db, viewer, decodedSlug);
  } catch (err) {
    if (err instanceof NotFoundError) {
      notFound();
    }
    throw err;
  }

  const comments =
    article.status === "published"
      ? listVisibleComments(db, viewer, decodedSlug)
      : [];

  return (
    <div className="min-h-screen">
      <SiteHeader
        viewer={
          viewer
            ? {
                userId: viewer.userId,
                username: viewer.username,
                displayName: viewer.displayName,
                role: viewer.role,
              }
            : null
        }
        sectionLabel="文章"
      />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/articles"
            className="font-mono text-xs text-ink-muted hover:text-purple-plum"
          >
            ← 返回文章列表
          </Link>
          {viewer?.role === "owner" && (
            <Link
              href={`/studio/articles/${article.id}`}
              className="border border-ink-primary bg-paper-aged px-2.5 py-1 font-mono text-xs"
            >
              编辑此文
            </Link>
          )}
        </div>

        <article>
          <PavementFrame boiling className="p-6 sm:p-10">
            <FoilTape
              rotate={-2}
              className="absolute -top-2.5 left-1/2 -translate-x-1/2"
            />
            <header className="border-b-2 border-dashed border-ink-primary/40 pb-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-crimson-indie">
                  {new Date(
                    article.publishedAt ?? article.createdAt
                  ).toLocaleDateString("zh-CN")}
                </span>
                {article.status === "draft" && (
                  <StampBadge tone="silver">草稿</StampBadge>
                )}
                {article.visibility !== "public" && (
                  <StampBadge tone="purple">
                    {article.visibility === "private" ? "仅站主" : "圈层限定"}
                  </StampBadge>
                )}
              </div>
              <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-purple-plum sm:text-5xl">
                {article.title}
              </h1>
            </header>

            <div className="mt-6">
              <ArticleBlockRenderer doc={article.doc} />
            </div>
          </PavementFrame>
        </article>

        {article.status === "published" && (
          <ArticleCommentsSection
            slug={article.slug}
            viewer={
              viewer
                ? {
                    userId: viewer.userId,
                    username: viewer.username,
                    displayName: viewer.displayName,
                    role: viewer.role,
                  }
                : null
            }
            initialComments={comments}
          />
        )}
      </main>
    </div>
  );
}

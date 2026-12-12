import Link from "next/link";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { listVisibleArticles } from "@/modules/articles";
import { SiteHeader } from "@/components/collage/SiteHeader";
import {
  FoilTape,
  MarginScribble,
  StampBadge,
} from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function ArticlesListPage() {
  const viewer = await getViewerFromCookies();
  const items = listVisibleArticles(getDb(), viewer);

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
        sectionLabel="01 · 文章"
      />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink-primary pb-4">
          <div>
            <MarginScribble>01 · READ THE SMALL PRINT</MarginScribble>
            <h1 className="mt-1 font-display text-4xl text-purple-plum sm:text-5xl">
              纸上的事，慢慢看
            </h1>
          </div>
          {viewer?.role === "owner" && (
            <Link
              href="/studio/articles/new"
              className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1C1A21]"
            >
              + 写新文章
            </Link>
          )}
        </div>

        {items.length === 0 ? (
          <div className="border-2 border-dashed border-ink-primary/50 bg-paper-card p-10 text-center">
            <p className="font-editorial text-base text-ink-muted">
              桌面上还没有对你开放的文章，过一会儿再来翻翻看。
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {items.map((article, idx) => (
              <Link
                key={article.id}
                href={`/articles/${encodeURIComponent(article.slug)}`}
                style={{
                  transform:
                    idx % 2 === 0 ? "rotate(-0.4deg)" : "rotate(0.4deg)",
                }}
                className="collage-card-hover relative block border-2 border-ink-primary bg-paper-card p-6 collage-shadow"
              >
                <FoilTape
                  rotate={idx % 2 === 0 ? -3 : 3}
                  className="absolute -top-2 right-8"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-ink-muted">
                    {new Date(
                      article.publishedAt ?? article.createdAt
                    ).toLocaleDateString("zh-CN")}
                  </span>
                  {article.visibility !== "public" && (
                    <StampBadge
                      tone={
                        article.visibility === "private" ? "rust" : "purple"
                      }
                    >
                      {article.visibility === "private"
                        ? "仅站主"
                        : "圈层限定"}
                    </StampBadge>
                  )}
                </div>
                <h2 className="mt-2 font-display text-3xl text-purple-plum">
                  {article.title}
                </h2>
                {article.excerpt && (
                  <p className="mt-2 font-editorial text-sm leading-relaxed text-ink-muted">
                    {article.excerpt}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

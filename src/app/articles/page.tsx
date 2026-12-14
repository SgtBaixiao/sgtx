import Link from "next/link";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { listVisibleArticles } from "@/modules/articles";
import { SiteHeader } from "@/components/collage/SiteHeader";
import {
  SilverPaperclip,
  StampBadge,
  VintageTicketStub,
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
          <h1 className="font-display text-5xl font-extrabold text-purple-plum sm:text-6xl">
            文章
          </h1>
          {viewer?.role === "owner" && (
            <Link
              href="/studio/articles/new"
              className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs font-bold text-paper-card shadow-[2px_2px_0_#18141E]"
            >
              + 新建文章
            </Link>
          )}
        </div>

        {items.length === 0 ? (
          <VintageTicketStub serial="EMPTY" stubLabel="01" tone="paper">
            <p className="py-4 text-center font-editorial text-sm text-ink-muted">
              暂无可阅读的文章。
            </p>
          </VintageTicketStub>
        ) : (
          <div className="grid gap-7">
            {items.map((article, idx) => (
              <Link
                key={article.id}
                href={`/articles/${encodeURIComponent(article.slug)}`}
                className="block"
              >
                <VintageTicketStub
                  serial={`ART.${String(idx + 1).padStart(2, "0")}`}
                  stubLabel="READ"
                  tone={idx % 2 === 0 ? "paper" : "mist"}
                  tilt={idx % 2 === 0 ? -0.6 : 0.6}
                  interactive
                  boiling
                >
                  {idx === 0 && (
                    <SilverPaperclip
                      rotate={12}
                      className="absolute -top-6 right-4 z-20"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-crimson-indie">
                      {new Date(
                        article.publishedAt ?? article.createdAt
                      ).toLocaleDateString("zh-CN")}
                    </span>
                    {article.visibility !== "public" && (
                      <StampBadge
                        tone={
                          article.visibility === "private" ? "crimson" : "purple"
                        }
                      >
                        {article.visibility === "private"
                          ? "仅站主"
                          : "圈层限定"}
                      </StampBadge>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-3xl font-bold text-purple-plum">
                    {article.title}
                  </h2>
                  {article.excerpt && (
                    <p className="mt-2 font-editorial text-sm leading-relaxed text-ink-muted">
                      {article.excerpt}
                    </p>
                  )}
                </VintageTicketStub>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

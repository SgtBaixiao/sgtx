import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import { listAllArticlesForOwner } from "@/modules/articles";
import { StudioShell } from "@/components/studio/StudioShell";
import { PavementFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function StudioArticlesPage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const items = listAllArticlesForOwner(getDb(), viewer);

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/articles"
      title="文章原稿与权限管理"
      subtitle="使用 Notion 块式原稿编辑器写字，并独立控制每篇文章的可见圈层与成员。"
    >
      <div className="mb-5 flex justify-end">
        <Link
          href="/studio/articles/new"
          className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1C1A21]"
        >
          + 新建原稿
        </Link>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <PavementFrame className="p-8 text-center">
            <p className="font-editorial text-sm text-ink-muted">
              还没有写过文章，点击右上角「新建原稿」开始吧。
            </p>
          </PavementFrame>
        ) : (
          items.map((a) => (
            <div
              key={a.id}
              className="flex flex-col justify-between gap-3 border-2 border-ink-primary bg-paper-card p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StampBadge
                    tone={a.status === "published" ? "olive" : "silver"}
                  >
                    {a.status === "published" ? "已发布" : "草稿"}
                  </StampBadge>
                  <StampBadge
                    tone={a.visibility === "public" ? "ink" : "purple"}
                  >
                    {a.visibility === "public"
                      ? "公开"
                      : a.visibility === "private"
                        ? "仅站主"
                        : "圈层/白名单"}
                  </StampBadge>
                  <span className="font-mono text-xs text-ink-muted">
                    /{a.slug}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl text-purple-plum">
                  {a.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {a.status === "published" && (
                  <Link
                    href={`/articles/${encodeURIComponent(a.slug)}`}
                    className="border border-ink-primary bg-paper-base px-3 py-1.5 font-mono text-xs"
                  >
                    阅读页
                  </Link>
                )}
                <Link
                  href={`/studio/articles/${a.id}`}
                  className="border-2 border-ink-primary bg-purple-mist px-3 py-1.5 font-mono text-xs text-purple-plum"
                >
                  打开编辑器
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </StudioShell>
  );
}

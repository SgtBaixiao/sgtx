import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { getVisibleAlbumBySlug } from "@/modules/albums";
import { NotFoundError } from "@/modules/access";
import { SiteHeader } from "@/components/collage/SiteHeader";
import { FengyingLightboxGallery } from "@/components/fengying/FengyingLightboxGallery";
import { StampBadge } from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function FengyingAlbumPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const viewer = await getViewerFromCookies();

  let album;
  try {
    album = getVisibleAlbumBySlug(getDb(), viewer, decodeURIComponent(slug));
  } catch (err) {
    if (err instanceof NotFoundError) {
      notFound();
    }
    throw err;
  }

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
        sectionLabel={`缝影 / ${album.title}`}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink-primary pb-5">
          <div>
            <Link
              href="/fengying"
              className="font-mono text-xs text-ink-muted hover:text-purple-plum"
            >
              ← 返回「缝影」展厅
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-4xl text-purple-plum sm:text-5xl">
                {album.title}
              </h1>
              {album.visibility !== "public" && (
                <StampBadge
                  tone={album.visibility === "private" ? "rust" : "purple"}
                >
                  {album.visibility === "private" ? "仅站主" : "圈层限定"}
                </StampBadge>
              )}
            </div>
            {album.description && (
              <p className="mt-2 max-w-2xl font-editorial text-sm leading-relaxed text-ink-muted">
                {album.description}
              </p>
            )}
          </div>

          {viewer?.role === "owner" && (
            <Link
              href={`/studio/fengying/${album.id}`}
              className="border-2 border-ink-primary bg-paper-aged px-3 py-1.5 font-mono text-xs"
            >
              编辑此相册与照片
            </Link>
          )}
        </div>

        <FengyingLightboxGallery photos={album.photos} />
      </main>
    </div>
  );
}

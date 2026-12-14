import Link from "next/link";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { listVisibleAlbums } from "@/modules/albums";
import { SiteHeader } from "@/components/collage/SiteHeader";
import {
  BoilFrame,
  CorrugatedMat,
  FoilTape,
  MarginScribble,
  SilverPaperclip,
  StampBadge,
} from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function FengyingListPage() {
  const viewer = await getViewerFromCookies();
  const albums = listVisibleAlbums(getDb(), viewer);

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
        sectionLabel="02 · 缝影"
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink-primary pb-4">
          <div>
            <MarginScribble>02 · FENGYING · SEAMS OF LIGHT</MarginScribble>
            <h1 className="mt-1 font-display text-4xl text-purple-plum sm:text-5xl">
              缝影
            </h1>
            <p className="mt-1 font-typewriter text-xs text-ink-muted">
              在纸缝与胶片之间，藏住光线、银箔与旧日角落。
            </p>
          </div>

          {viewer?.role === "owner" && (
            <Link
              href="/studio/fengying"
              className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1C1A21]"
            >
              管理「缝影」相册 →
            </Link>
          )}
        </div>

        {albums.length === 0 ? (
          <div className="border-2 border-dashed border-ink-primary/50 bg-paper-card p-12 text-center">
            <p className="font-editorial text-base text-ink-muted">
              当前还没有对你开放的「缝影」相册。
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, idx) => (
              <Link
                key={album.id}
                href={`/fengying/${encodeURIComponent(album.slug)}`}
                style={{
                  transform:
                    idx % 3 === 0
                      ? "rotate(-1.2deg)"
                      : idx % 3 === 1
                        ? "rotate(0.9deg)"
                        : "rotate(-0.5deg)",
                }}
                className="collage-card-hover group relative block"
              >
                <CorrugatedMat>
                  <div className="relative p-3">
                    <BoilFrame stroke="#18141E" accentStroke="#C82829" />
                    <FoilTape
                      variant={idx % 2 === 0 ? "silver" : "crimson"}
                      rotate={idx % 2 === 0 ? -4 : 4}
                      className="absolute -top-4 left-1/2 z-20 -translate-x-1/2"
                    />
                    {idx % 2 === 0 && (
                      <SilverPaperclip
                        rotate={-10}
                        className="absolute -right-2 -top-6 z-20"
                      />
                    )}
                    <div className="relative z-10 aspect-[4/3] overflow-hidden border border-ink-primary bg-paper-aged">
                      {album.coverMediaAssetId ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`/api/media/${album.coverMediaAssetId}?v=thumb`}
                          alt={album.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-purple-mist/50 font-typewriter text-xs text-ink-muted">
                          待装入相片
                        </div>
                      )}
                    </div>

                    <div className="mt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-ink-muted">
                          {album.photoCount} 张相片
                        </span>
                        {album.visibility !== "public" && (
                          <StampBadge
                            tone={
                              album.visibility === "private"
                                ? "rust"
                                : "purple"
                            }
                          >
                            {album.visibility === "private"
                              ? "仅站主"
                              : "圈层限定"}
                          </StampBadge>
                        )}
                      </div>
                      <h2 className="mt-1 font-display text-2xl text-purple-plum">
                        {album.title}
                      </h2>
                      {album.description && (
                        <p className="mt-1 line-clamp-2 font-editorial text-xs leading-relaxed text-ink-muted">
                          {album.description}
                        </p>
                      )}
                    </div>
                  </div>
                </CorrugatedMat>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

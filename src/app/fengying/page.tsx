import Link from "next/link";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { listVisibleAlbums } from "@/modules/albums";
import { SiteHeader } from "@/components/collage/SiteHeader";
import {
  CorrugatedMat,
  SilverPaperclip,
  StampBadge,
  VintageTicketStub,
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
          <h1 className="font-display text-5xl font-extrabold text-purple-plum sm:text-6xl">
            缝影
          </h1>

          {viewer?.role === "owner" && (
            <Link
              href="/studio/fengying"
              className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs font-bold text-paper-card shadow-[2px_2px_0_#18141E]"
            >
              管理「缝影」 →
            </Link>
          )}
        </div>

        {albums.length === 0 ? (
          <VintageTicketStub serial="EMPTY" stubLabel="02" tone="silver">
            <p className="py-4 text-center font-editorial text-sm text-ink-muted">
              暂无可浏览的相册。
            </p>
          </VintageTicketStub>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, idx) => (
              <Link
                key={album.id}
                href={`/fengying/${encodeURIComponent(album.slug)}`}
                className="block"
              >
                <VintageTicketStub
                  serial={`FY.${String(idx + 1).padStart(2, "0")}`}
                  stubLabel="FILM"
                  tone={idx % 2 === 0 ? "paper" : "silver"}
                  tilt={
                    idx % 3 === 0 ? -1.1 : idx % 3 === 1 ? 0.9 : -0.5
                  }
                  compact
                  interactive
                  boiling
                >
                  {idx % 2 === 0 && (
                    <SilverPaperclip
                      rotate={-10}
                      className="absolute -right-2 -top-6 z-20"
                    />
                  )}
                  <CorrugatedMat className="mb-3">
                    <div className="aspect-[4/3] overflow-hidden bg-paper-aged">
                      {album.coverMediaAssetId ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`/api/media/${album.coverMediaAssetId}?v=thumb`}
                          alt={album.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-mono text-xs text-ink-muted">
                          EMPTY
                        </div>
                      )}
                    </div>
                  </CorrugatedMat>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-crimson-indie">
                      {album.photoCount} FRAMES
                    </span>
                    {album.visibility !== "public" && (
                      <StampBadge
                        tone={
                          album.visibility === "private"
                            ? "crimson"
                            : "purple"
                        }
                      >
                        {album.visibility === "private" ? "仅站主" : "圈层限定"}
                      </StampBadge>
                    )}
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-purple-plum">
                    {album.title}
                  </h2>
                </VintageTicketStub>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { getViewerFromCookies } from "@/lib/http-auth";
import { canEnterSecretSpace } from "@/modules/access";
import { SiteHeader } from "@/components/collage/SiteHeader";
import {
  FoilTape,
  MarginScribble,
  PavementFrame,
  StampBadge,
} from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function SecretSpacePage() {
  const viewer = await getViewerFromCookies();
  if (!canEnterSecretSpace(viewer)) {
    notFound();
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
        sectionLabel="秘密空间"
      />

      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
        <PavementFrame className="p-8 sm:p-12">
          <FoilTape
            rotate={-2}
            className="absolute -top-2.5 left-1/2 -translate-x-1/2"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StampBadge tone="purple">PRIVATE SANCTUARY · 专属留白</StampBadge>
            <MarginScribble>just the two of us</MarginScribble>
          </div>

          <h1 className="mt-6 font-display text-4xl text-purple-plum sm:text-5xl">
            拾起这张纸团以后
          </h1>
          <p className="mt-4 font-editorial text-base leading-relaxed text-ink-primary">
            这里是预留给站主与恋人的专属空白区域。
          </p>
          <p className="mt-2 font-typewriter text-xs text-ink-muted">
            只有拥有指定特殊通行权的账号能打开这扇暗门；此刻先静静留白，等你们以后把故事填进来。
          </p>

          <div className="mt-10 border-t border-dashed border-ink-primary/35 pt-6">
            <Link
              href="/"
              className="border-2 border-ink-primary bg-paper-aged px-4 py-2 font-mono text-xs text-ink-primary hover:bg-purple-mist"
            >
              ← 折回纸团，回到 SgtX 首页
            </Link>
          </div>
        </PavementFrame>
      </main>
    </div>
  );
}

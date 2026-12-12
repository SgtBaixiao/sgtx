import Link from "next/link";
import { getViewerFromCookies } from "@/lib/http-auth";
import { SiteHeader } from "@/components/collage/SiteHeader";
import {
  CorrugatedMat,
  PavementFrame,
  StampBadge,
} from "@/components/collage/CollagePrimitives";

export async function PlaceholderRoomView({
  code,
  title,
  englishTag,
  description,
}: {
  code: string;
  title: string;
  englishTag: string;
  description: string;
}) {
  const viewer = await getViewerFromCookies();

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
        sectionLabel={title}
      />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <CorrugatedMat>
          <PavementFrame className="p-8 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StampBadge tone="purple">
                {code} · {englishTag}
              </StampBadge>
              <StampBadge tone="silver">CLUB ROOM · 筹备中</StampBadge>
            </div>
            <h1 className="mt-5 font-display text-5xl text-purple-plum">
              {title}
            </h1>
            <p className="mt-4 font-editorial text-base leading-relaxed text-ink-primary">
              {description}
            </p>
            <p className="mt-4 font-typewriter text-xs text-ink-muted">
              这个房间先替孤心俱乐部留着灯。你可以先去读几篇文章、逛逛「缝影」，或者去信箱留一张便签。
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/"
                className="border-2 border-ink-primary bg-paper-aged px-4 py-2 font-mono text-xs text-ink-primary hover:bg-purple-mist"
              >
                ← 回到首页拼贴画布
              </Link>
              <Link
                href="/fengying"
                className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card"
              >
                去看看「缝影」相册 →
              </Link>
            </div>
          </PavementFrame>
        </CorrugatedMat>
      </main>
    </div>
  );
}

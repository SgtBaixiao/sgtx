import Link from "next/link";
import { getViewerFromCookies } from "@/lib/http-auth";
import { SiteHeader } from "@/components/collage/SiteHeader";
import {
  StampBadge,
  VintageTicketStub,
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
        <VintageTicketStub
          serial={`NO.${code}`}
          stubLabel={englishTag.slice(0, 5)}
          tone="paper"
          boiling
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StampBadge tone="purple">
              {code} · {englishTag}
            </StampBadge>
            <StampBadge tone="silver">RESERVED</StampBadge>
          </div>
          <h1 className="mt-5 font-display text-5xl font-extrabold text-purple-plum">
            {title}
          </h1>
          <p className="mt-4 font-editorial text-base leading-relaxed text-ink-primary">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="border-2 border-ink-primary bg-paper-aged px-4 py-2 font-mono text-xs text-ink-primary hover:bg-purple-mist"
            >
              ← 返回首页
            </Link>
            <Link
              href="/fengying"
              className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card"
            >
              缝影 →
            </Link>
          </div>
        </VintageTicketStub>
      </main>
    </div>
  );
}

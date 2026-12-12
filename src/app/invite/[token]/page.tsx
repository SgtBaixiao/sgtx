import Link from "next/link";
import { getDb } from "@/db";
import { inspectInvite } from "@/modules/auth";
import { getViewerFromCookies } from "@/lib/http-auth";
import { SiteHeader } from "@/components/collage/SiteHeader";
import { InviteAcceptForm } from "@/components/auth/InviteAcceptForm";
import { PavementFrame } from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const viewer = await getViewerFromCookies();
  const info = inspectInvite(getDb(), token);

  return (
    <div className="min-h-screen">
      <SiteHeader viewer={viewer} sectionLabel="INVITE" />
      <main className="mx-auto max-w-3xl px-4 py-12">
        {info.valid ? (
          <InviteAcceptForm token={token} suggestedName={info.suggestedName} />
        ) : (
          <PavementFrame className="mx-auto max-w-md p-6 text-center">
            <p className="font-mono text-xs uppercase text-pavement-rust">
              EXPIRED OR USED
            </p>
            <h1 className="mt-2 font-display text-2xl text-purple-plum">
              这张邀请函已经失效或被领走了
            </h1>
            <p className="mt-2 font-editorial text-sm text-ink-muted">
              如果你是受邀成员，请联系站主 SgtX 重新签发一张新卡片。
            </p>
            <Link
              href="/"
              className="mt-5 inline-block border-2 border-ink-primary bg-paper-aged px-4 py-2 font-mono text-xs"
            >
              返回俱乐部首页
            </Link>
          </PavementFrame>
        )}
      </main>
    </div>
  );
}

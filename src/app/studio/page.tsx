import { redirect } from "next/navigation";
import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { albums, articles, comments, letters, users } from "@/db/schema";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import { StudioShell } from "@/components/studio/StudioShell";
import { PavementFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export const dynamic = "force-dynamic";

export default async function StudioOverviewPage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const db = getDb();
  const articleCount = db.select({ n: count() }).from(articles).get()?.n ?? 0;
  const albumCount = db.select({ n: count() }).from(albums).get()?.n ?? 0;
  const pendingLetters =
    db
      .select({ n: count() })
      .from(letters)
      .where(eq(letters.status, "pending"))
      .get()?.n ?? 0;
  const pendingComments =
    db
      .select({ n: count() })
      .from(comments)
      .where(eq(comments.status, "pending"))
      .get()?.n ?? 0;
  const memberCount =
    db
      .select({ n: count() })
      .from(users)
      .where(eq(users.role, "member"))
      .get()?.n ?? 0;

  const cards = [
    {
      label: "文章总篇数",
      value: articleCount,
      hint: "Notion 块式原稿",
      href: "/studio/articles",
      action: "写新文章 / 管理",
      tone: "purple" as const,
    },
    {
      label: "缝影相册",
      value: albumCount,
      hint: "独立权限控制",
      href: "/studio/fengying",
      action: "管理相册与传图",
      tone: "silver" as const,
    },
    {
      label: "待审来信",
      value: pendingLetters,
      hint: "访客寄来的信",
      href: "/studio/letters",
      action: "去审核与回信",
      tone: "rust" as const,
    },
    {
      label: "待审访客评论",
      value: pendingComments,
      hint: "文章评论区",
      href: "/studio/comments",
      action: "去审核评论",
      tone: "ink" as const,
    },
    {
      label: "俱乐部成员",
      value: memberCount,
      hint: "圈层与秘密通行权",
      href: "/studio/members",
      action: "管理成员与邀请",
      tone: "purple" as const,
    },
  ];

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio"
      title="俱乐部后台工作桌"
      subtitle="在此写作、剪贴缝影、批阅来信、管理圈层通行证与今晚的唱片展位。"
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <PavementFrame key={c.label} className="p-5">
            <div className="flex items-start justify-between">
              <StampBadge tone={c.tone}>{c.label}</StampBadge>
              <span className="font-mono text-xs text-ink-muted">{c.hint}</span>
            </div>
            <p className="mt-4 font-display text-5xl text-purple-plum">
              {c.value}
            </p>
            <Link
              href={c.href}
              className="mt-5 inline-block border-2 border-ink-primary bg-paper-aged px-3 py-1.5 font-mono text-xs text-ink-primary hover:bg-purple-mist"
            >
              {c.action} →
            </Link>
          </PavementFrame>
        ))}
      </div>
    </StudioShell>
  );
}

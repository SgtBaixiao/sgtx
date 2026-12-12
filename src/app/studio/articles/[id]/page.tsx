import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner, NotFoundError } from "@/modules/access";
import { getArticleForOwner } from "@/modules/articles";
import { listCircles, listMembersWithCircles } from "@/modules/auth";
import { StudioShell } from "@/components/studio/StudioShell";
import { NotionBlockEditor } from "@/components/studio/NotionBlockEditor";

export const dynamic = "force-dynamic";

export default async function StudioEditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const { id } = await params;
  const { saved } = await searchParams;
  const initialFeedback =
    saved === "published"
      ? "已发布并同步权限"
      : saved === "draft"
        ? "已存为草稿"
        : null;
  const db = getDb();

  let article;
  try {
    article = getArticleForOwner(db, viewer, id);
  } catch (err) {
    if (err instanceof NotFoundError) {
      notFound();
    }
    throw err;
  }

  const circles = listCircles(db, viewer);
  const members = listMembersWithCircles(db, viewer);

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/articles"
      title={`编辑：${article.title}`}
      subtitle="支持 / 斜杠命令、块上下移动、粘贴/拖拽图片上传及实时权限设置。"
    >
      <NotionBlockEditor
        initialArticle={article}
        circles={circles}
        members={members}
        initialFeedback={initialFeedback}
      />
    </StudioShell>
  );
}

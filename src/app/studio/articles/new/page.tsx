import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import { listCircles, listMembersWithCircles } from "@/modules/auth";
import { StudioShell } from "@/components/studio/StudioShell";
import { NotionBlockEditor } from "@/components/studio/NotionBlockEditor";

export const dynamic = "force-dynamic";

export default async function StudioNewArticlePage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const db = getDb();
  const circles = listCircles(db, viewer);
  const members = listMembersWithCircles(db, viewer);

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/articles"
      title="新建文章（手工原稿纸）"
      subtitle="支持 / 斜杠命令、块上下移动、粘贴/拖拽图片上传及实时权限设置。"
    >
      <NotionBlockEditor circles={circles} members={members} />
    </StudioShell>
  );
}

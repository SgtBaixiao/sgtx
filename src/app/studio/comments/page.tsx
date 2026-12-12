import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import { listCommentsForOwner } from "@/modules/comments";
import { StudioShell } from "@/components/studio/StudioShell";
import { CommentsModerationManager } from "@/components/studio/CommentsModerationManager";

export const dynamic = "force-dynamic";

export default async function StudioCommentsPage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const comments = listCommentsForOwner(getDb(), viewer);

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/comments"
      title="文章评论审核台"
      subtitle="访客评论先审后放，俱乐部成员评论直接公开；在此集中放行或清理。"
    >
      <CommentsModerationManager initialComments={comments} />
    </StudioShell>
  );
}

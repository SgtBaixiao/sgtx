import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner, NotFoundError } from "@/modules/access";
import { getAlbumForOwner } from "@/modules/albums";
import { listCircles, listMembersWithCircles } from "@/modules/auth";
import { StudioShell } from "@/components/studio/StudioShell";
import { FengyingAlbumEditor } from "@/components/studio/FengyingAlbumEditor";

export const dynamic = "force-dynamic";

export default async function StudioFengyingEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const { id } = await params;
  const db = getDb();

  let album;
  try {
    album = getAlbumForOwner(db, viewer, id);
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
      activePath="/studio/fengying"
      title={`缝影相册：${album.title}`}
      subtitle="批量上传照片、调整顺序、编辑配文与设置独立访问圈层。"
    >
      <FengyingAlbumEditor
        initialAlbum={album}
        circles={circles}
        members={members}
      />
    </StudioShell>
  );
}

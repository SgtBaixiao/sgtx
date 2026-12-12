import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import { listAllAlbumsForOwner } from "@/modules/albums";
import { StudioShell } from "@/components/studio/StudioShell";
import { FengyingStudioList } from "@/components/studio/FengyingStudioList";

export const dynamic = "force-dynamic";

export default async function StudioFengyingPage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const albums = listAllAlbumsForOwner(getDb(), viewer);

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/fengying"
      title="「缝影」相册管理"
      subtitle="只有站主可以新建、管理相册与照片；每个相册可独立配置查看圈层与白名单。"
    >
      <FengyingStudioList initialAlbums={albums} />
    </StudioShell>
  );
}

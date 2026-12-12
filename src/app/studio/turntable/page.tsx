import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import { getTurntableSlots } from "@/modules/turntable";
import { StudioShell } from "@/components/studio/StudioShell";
import { TurntableEditor } from "@/components/studio/TurntableEditor";

export const dynamic = "force-dynamic";

export default async function StudioTurntablePage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const slots = getTurntableSlots(getDb());

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/turntable"
      title="ON THE TURNTABLE 唱片展位"
      subtitle="更新首页底部的「今日唱片」与「本周唱片」拼贴卡片。"
    >
      <TurntableEditor initialSlots={slots} />
    </StudioShell>
  );
}

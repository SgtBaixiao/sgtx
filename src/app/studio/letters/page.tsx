import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import { listLettersForOwner } from "@/modules/letters";
import { StudioShell } from "@/components/studio/StudioShell";
import { LettersModerationManager } from "@/components/studio/LettersModerationManager";

export const dynamic = "force-dynamic";

export default async function StudioLettersPage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const items = listLettersForOwner(getDb(), viewer);

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/letters"
      title="来信收件与审核台"
      subtitle="尊重寄信人意愿：只有勾选「允许公开」的来信才能贴上回信墙。"
    >
      <LettersModerationManager initialLetters={items} />
    </StudioShell>
  );
}

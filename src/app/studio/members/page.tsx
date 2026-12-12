import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { isOwner } from "@/modules/access";
import {
  listCircles,
  listInvites,
  listMembersWithCircles,
} from "@/modules/auth";
import { StudioShell } from "@/components/studio/StudioShell";
import { MembersManager } from "@/components/studio/MembersManager";

export const dynamic = "force-dynamic";

export default async function StudioMembersPage() {
  const viewer = await getViewerFromCookies();
  if (!isOwner(viewer)) {
    redirect("/");
  }

  const db = getDb();
  const circles = listCircles(db, viewer);
  const members = listMembersWithCircles(db, viewer);
  const invites = listInvites(db, viewer);

  return (
    <StudioShell
      viewer={viewer}
      activePath="/studio/members"
      title="成员、圈层与通行权限"
      subtitle="在此签发一次性邀请链接、分配圈层权限，以及单独授予「秘密空间通行权」。"
    >
      <MembersManager
        initialCircles={circles}
        initialMembers={members}
        initialInvites={invites}
      />
    </StudioShell>
  );
}

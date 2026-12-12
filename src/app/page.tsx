import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { getTurntableSlots } from "@/modules/turntable";
import { HomeCollageCanvas } from "@/components/home/HomeCollageCanvas";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const viewer = await getViewerFromCookies();
  const slots = getTurntableSlots(getDb());

  return (
    <HomeCollageCanvas
      viewer={
        viewer
          ? {
              userId: viewer.userId,
              username: viewer.username,
              displayName: viewer.displayName,
              role: viewer.role,
            }
          : null
      }
      turntableSlots={slots}
    />
  );
}

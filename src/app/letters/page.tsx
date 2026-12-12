import { getDb } from "@/db";
import { getViewerFromCookies } from "@/lib/http-auth";
import { listPublicLetterWall } from "@/modules/letters";
import { SiteHeader } from "@/components/collage/SiteHeader";
import { LettersBoard } from "@/components/letters/LettersBoard";

export const dynamic = "force-dynamic";

export default async function LettersPage() {
  const viewer = await getViewerFromCookies();
  const publicLetters = listPublicLetterWall(getDb());

  return (
    <div className="min-h-screen">
      <SiteHeader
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
        sectionLabel="05 · 来信"
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
        <LettersBoard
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
          initialPublicLetters={publicLetters}
        />
      </main>
    </div>
  );
}

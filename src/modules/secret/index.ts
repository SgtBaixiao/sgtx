import { canEnterSecretSpace, type ViewerContext } from "@/modules/access";

const DECOY_NOTES = [
  "一张揉皱的草稿纸，上面只有被划掉的半句歌词。",
  "纸团里包着半张褪色的电影票根，日期已经看不清了。",
  "上面用铅笔写着：今晚风太大，这页先留着走神用。",
];

export type PaperBallKnockResult =
  | { enter: true; destination: "/secret" }
  | { enter: false; note: string };

export function knockPaperBall(
  viewer: ViewerContext,
  seed = Date.now()
): PaperBallKnockResult {
  if (canEnterSecretSpace(viewer)) {
    return { enter: true, destination: "/secret" };
  }
  const idx = Math.abs(seed) % DECOY_NOTES.length;
  return {
    enter: false,
    note: DECOY_NOTES[idx] ?? DECOY_NOTES[0]!,
  };
}

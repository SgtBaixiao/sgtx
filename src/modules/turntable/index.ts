import { eq } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import { turntableSlots } from "@/db/schema";
import { requireOwner, ValidationError, type ViewerContext } from "@/modules/access";

export type TurntableSlotKey = "daily" | "weekly";

export interface TurntableSlotDto {
  slotKey: TurntableSlotKey;
  labelTop: string;
  title: string;
  artist: string;
  note: string;
  coverMediaId: string | null;
  updatedAt: number;
}

const DEFAULT_SLOTS: Record<TurntableSlotKey, TurntableSlotDto> = {
  daily: {
    slotKey: "daily",
    labelTop: "今日，放在手边",
    title: "今日的唱片，稍后贴上",
    artist: "站主的手选唱片 · Pavement / Crooked Rain",
    note: "唱片还没选好。先逛逛，等耳朵带回一点新东西。",
    coverMediaId: null,
    updatedAt: 0,
  },
  weekly: {
    slotKey: "weekly",
    labelTop: "本周，反复想起",
    title: "留一小块地方给本周",
    artist: "站主的手选唱片 · Silver & Violet Loops",
    note: "在纸纹和低帧颗粒里循环播放的夜晚。",
    coverMediaId: null,
    updatedAt: 0,
  },
};

export function getTurntableSlots(db: AppDatabase): TurntableSlotDto[] {
  const rows = db.select().from(turntableSlots).all();
  const byKey = new Map(rows.map((r) => [r.slotKey, r]));

  const daily = byKey.get("daily");
  const weekly = byKey.get("weekly");

  return [
    daily
      ? {
          slotKey: "daily",
          labelTop: daily.labelTop,
          title: daily.title,
          artist: daily.artist,
          note: daily.note,
          coverMediaId: daily.coverMediaId,
          updatedAt: daily.updatedAt,
        }
      : DEFAULT_SLOTS.daily,
    weekly
      ? {
          slotKey: "weekly",
          labelTop: weekly.labelTop,
          title: weekly.title,
          artist: weekly.artist,
          note: weekly.note,
          coverMediaId: weekly.coverMediaId,
          updatedAt: weekly.updatedAt,
        }
      : DEFAULT_SLOTS.weekly,
  ];
}

export function updateTurntableSlot(
  db: AppDatabase,
  viewer: ViewerContext,
  slotKey: TurntableSlotKey,
  input: {
    labelTop: string;
    title: string;
    artist: string;
    note: string;
    coverMediaId?: string | null;
  }
): TurntableSlotDto {
  requireOwner(viewer);
  const title = input.title.trim();
  const labelTop = input.labelTop.trim();
  const artist = input.artist.trim();
  const note = input.note.trim();

  if (!title || !labelTop) {
    throw new ValidationError("唱片标题与角标不能为空");
  }

  const now = Date.now();
  const existing = db
    .select()
    .from(turntableSlots)
    .where(eq(turntableSlots.slotKey, slotKey))
    .limit(1)
    .get();

  const coverMediaId =
    input.coverMediaId !== undefined
      ? input.coverMediaId
      : existing?.coverMediaId ?? null;

  if (existing) {
    db.update(turntableSlots)
      .set({
        labelTop,
        title,
        artist,
        note,
        coverMediaId,
        updatedAt: now,
      })
      .where(eq(turntableSlots.slotKey, slotKey))
      .run();
  } else {
    db.insert(turntableSlots)
      .values({
        slotKey,
        labelTop,
        title,
        artist,
        note,
        coverMediaId,
        updatedAt: now,
      })
      .run();
  }

  return {
    slotKey,
    labelTop,
    title,
    artist,
    note,
    coverMediaId,
    updatedAt: now,
  };
}

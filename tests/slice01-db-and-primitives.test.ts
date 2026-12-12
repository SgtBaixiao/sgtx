import { describe, it, expect, afterEach } from "vitest";
import { createTestContext, type TestContext } from "./helpers/test-env";

describe("Slice 01 — SQLite WAL schema & LocalDiskMediaStore", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("initializes SQLite in WAL mode with foreign keys enabled and all core tables present", () => {
    ctx = createTestContext();
    const { sqlite } = ctx.dbHandle;

    const journalMode = sqlite.pragma("journal_mode", { simple: true });
    const foreignKeys = sqlite.pragma("foreign_keys", { simple: true });

    expect(journalMode).toBe("wal");
    expect(foreignKeys).toBe(1);

    const tables = sqlite
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name ASC"
      )
      .all()
      .map((r) => (r as { name: string }).name);

    expect(tables).toEqual(
      expect.arrayContaining([
        "users",
        "sessions",
        "invite_tokens",
        "circles",
        "user_circles",
        "articles",
        "article_circle_access",
        "article_user_access",
        "comments",
        "letters",
        "albums",
        "album_circle_access",
        "album_user_access",
        "media_assets",
        "photos",
        "turntable_slots",
      ])
    );
  });

  it("writes, reads, and deletes files safely via LocalDiskMediaStore and rejects path traversal", async () => {
    ctx = createTestContext();
    const payload = Buffer.from("sgtx-collage-bytes");

    await ctx.mediaStore.put("test-asset/thumb.webp", payload);
    const readBack = await ctx.mediaStore.read("test-asset/thumb.webp");
    expect(readBack?.equals(payload)).toBe(true);

    await ctx.mediaStore.delete("test-asset/thumb.webp");
    expect(await ctx.mediaStore.read("test-asset/thumb.webp")).toBeNull();

    await expect(
      ctx.mediaStore.put("../../outside.txt", payload)
    ).rejects.toThrow("Invalid media storage key");
  });
});

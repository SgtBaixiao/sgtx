import { describe, it, expect, afterEach } from "vitest";
import { createTestContext, type TestContext } from "./helpers/test-env";
import { bootstrapOwner, createMemberDirect, login } from "@/modules/auth";
import { getTurntableSlots, updateTurntableSlot } from "@/modules/turntable";
import { ForbiddenError } from "@/modules/access";

describe("Slice 03 — Turntable Slots & Homepage Data", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("returns default turntable slots when unseeded and allows only Owner to update them", () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;

    const defaults = getTurntableSlots(db);
    expect(defaults).toHaveLength(2);
    expect(defaults[0]?.slotKey).toBe("daily");
    expect(defaults[1]?.slotKey).toBe("weekly");

    bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    const owner = login(db, {
      username: "sgtx",
      password: "owner-password-123",
    })!.viewer;

    createMemberDirect(db, owner, {
      username: "member",
      displayName: "Member",
      password: "password-123",
    });
    const member = login(db, {
      username: "member",
      password: "password-123",
    })!.viewer;

    expect(() =>
      updateTurntableSlot(db, member, "daily", {
        labelTop: "今日",
        title: "Hack",
        artist: "X",
        note: "Y",
      })
    ).toThrow(ForbiddenError);

    updateTurntableSlot(db, owner, "daily", {
      labelTop: "今日，放在手边",
      title: "Crooked Rain, Crooked Rain",
      artist: "Pavement",
      note: "Range Life & Gold Soundz.",
    });

    const updated = getTurntableSlots(db);
    expect(updated[0]?.title).toBe("Crooked Rain, Crooked Rain");
    expect(updated[0]?.artist).toBe("Pavement");
  });
});

import { describe, it, expect, afterEach } from "vitest";
import { createTestContext, type TestContext } from "./helpers/test-env";
import { bootstrapOwner, createMemberDirect, login } from "@/modules/auth";
import {
  listLettersForOwner,
  listPublicLetterWall,
  reviewLetter,
  submitLetter,
} from "@/modules/letters";
import { ForbiddenError, ValidationError } from "@/modules/access";

describe("Slice 07 — Letters & Consent-Gated Moderation", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("enforces sender allowPublic consent and redacts private contact info from the public Letter Wall", () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;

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
      displayName: "小周",
      password: "password-123",
    });
    const member = login(db, {
      username: "member",
      password: "password-123",
    })!.viewer;

    // Private-only letter (allowPublic = false)
    const privateLetter = submitLetter(db, null, {
      senderName: "匿名朋友",
      contact: "secret@example.com",
      body: "这封信只给你看。",
      allowPublic: false,
    });

    // Consenting public letter
    const publicLetter = submitLetter(db, member, {
      contact: "wechat:zhou",
      body: "很喜欢你选的 Pavement！",
      allowPublic: true,
    });

    // Non-owner cannot list moderation queue
    expect(() => listLettersForOwner(db, member)).toThrow(ForbiddenError);

    // Owner cannot publish a non-consenting letter
    expect(() =>
      reviewLetter(db, owner, privateLetter.id, {
        status: "approved_public",
        ownerReply: "尝试公开",
      })
    ).toThrow(ValidationError);

    reviewLetter(db, owner, privateLetter.id, {
      status: "approved_private",
    });
    reviewLetter(db, owner, publicLetter.id, {
      status: "approved_public",
      ownerReply: "谢谢！今晚也在循环 Gold Soundz。",
    });

    const wall = listPublicLetterWall(db);
    expect(wall).toHaveLength(1);
    expect(wall[0]?.senderName).toBe("小周");
    expect(wall[0]?.ownerReply).toContain("Gold Soundz");
    // Contact must never exist on public DTO
    expect("contact" in (wall[0] as object)).toBe(false);
  });
});

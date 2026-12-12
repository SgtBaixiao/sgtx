import { describe, it, expect, afterEach } from "vitest";
import { createTestContext, type TestContext } from "./helpers/test-env";
import { bootstrapOwner, createCircle, createMemberDirect, login } from "@/modules/auth";
import { saveArticle } from "@/modules/articles";
import {
  createComment,
  listVisibleComments,
  moderateComment,
} from "@/modules/comments";
import { NotFoundError, ValidationError } from "@/modules/access";

describe("Slice 06 — Article Comments & Moderation", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("publishes member comments immediately, holds visitor comments pending until approved, and limits replies to 1 level", () => {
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
      displayName: "阿白",
      password: "password-123",
    });
    const member = login(db, {
      username: "member",
      password: "password-123",
    })!.viewer;

    saveArticle(db, owner, {
      title: "Public Essay",
      slug: "public-essay",
      status: "published",
      visibility: "public",
      doc: { type: "doc", content: [{ type: "paragraph" }] },
    });

    // Visitor comment -> pending
    const vRes = createComment(db, null, "public-essay", {
      guestName: "路人甲",
      body: "写得真好",
    });
    expect(vRes.requiresModeration).toBe(true);
    expect(listVisibleComments(db, null, "public-essay")).toHaveLength(0);

    // Owner approves visitor comment
    moderateComment(db, owner, vRes.comment.id, "approve");
    expect(listVisibleComments(db, null, "public-essay")).toHaveLength(1);

    // Member replies -> immediately approved (level 1)
    const mReply = createComment(db, member, "public-essay", {
      body: "同感！",
      parentId: vRes.comment.id,
    });
    expect(mReply.requiresModeration).toBe(false);

    const tree = listVisibleComments(db, null, "public-essay");
    expect(tree).toHaveLength(1);
    expect(tree[0]?.replies).toHaveLength(1);
    expect(tree[0]?.replies[0]?.authorDisplayName).toBe("阿白");

    // Replying to a reply (level 2) must be rejected
    expect(() =>
      createComment(db, member, "public-essay", {
        body: "套娃回复",
        parentId: mReply.comment.id,
      })
    ).toThrow(ValidationError);
  });

  it("strictly inherits parent article Visibility Policy and blocks unauthorized comment reads/writes", () => {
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

    const friends = createCircle(db, owner, { name: "挚友" });
    createMemberDirect(db, owner, {
      username: "friend",
      displayName: "Friend",
      password: "password-123",
      circleIds: [friends.id],
    });
    createMemberDirect(db, owner, {
      username: "outsider",
      displayName: "Outsider",
      password: "password-123",
    });
    const friend = login(db, {
      username: "friend",
      password: "password-123",
    })!.viewer;
    const outsider = login(db, {
      username: "outsider",
      password: "password-123",
    })!.viewer;

    saveArticle(db, owner, {
      title: "Circle Only",
      slug: "circle-only",
      status: "published",
      visibility: "restricted",
      allowedCircleIds: [friends.id],
      doc: { type: "doc", content: [{ type: "paragraph" }] },
    });

    createComment(db, friend, "circle-only", { body: "圈内可见留言" });
    expect(listVisibleComments(db, friend, "circle-only")).toHaveLength(1);

    expect(() => listVisibleComments(db, null, "circle-only")).toThrow(
      NotFoundError
    );
    expect(() => listVisibleComments(db, outsider, "circle-only")).toThrow(
      NotFoundError
    );
    expect(() =>
      createComment(db, outsider, "circle-only", { body: "越权留言" })
    ).toThrow(NotFoundError);
  });
});

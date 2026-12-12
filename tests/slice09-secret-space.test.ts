import { describe, it, expect, afterEach } from "vitest";
import { createTestContext, type TestContext } from "./helpers/test-env";
import {
  bootstrapOwner,
  createCircle,
  createMemberDirect,
  login,
  updateMemberAccess,
} from "@/modules/auth";
import { canEnterSecretSpace } from "@/modules/access";
import { knockPaperBall } from "@/modules/secret";

describe("Slice 09 — Secret Paper Ball & Secret Space Gating", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("returns harmless decoy notes to unauthorized actors, allows Secret Space Pass holders, and revokes immediately", () => {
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
      hasSecretSpacePass: false,
    });
    const lover = createMemberDirect(db, owner, {
      username: "lover",
      displayName: "Lover",
      password: "password-123",
      hasSecretSpacePass: true,
    });

    const friendViewer = login(db, {
      username: "friend",
      password: "password-123",
    })!.viewer;
    const loverViewer = login(db, {
      username: "lover",
      password: "password-123",
    })!.viewer;

    // Visitor -> decoy
    const visitorKnock = knockPaperBall(null);
    expect(visitorKnock.enter).toBe(false);
    if (!visitorKnock.enter) {
      expect(visitorKnock.note).not.toContain("权限");
      expect(visitorKnock.note).not.toContain("secret");
    }
    expect(canEnterSecretSpace(null)).toBe(false);

    // Circle friend without Secret Space Pass -> decoy
    expect(knockPaperBall(friendViewer).enter).toBe(false);
    expect(canEnterSecretSpace(friendViewer)).toBe(false);

    // Owner and Secret-Pass holder -> enter
    expect(knockPaperBall(owner)).toEqual({
      enter: true,
      destination: "/secret",
    });
    expect(knockPaperBall(loverViewer)).toEqual({
      enter: true,
      destination: "/secret",
    });
    expect(canEnterSecretSpace(loverViewer)).toBe(true);

    // Revoke Secret Space Pass -> immediate block
    updateMemberAccess(db, owner, lover.id, { hasSecretSpacePass: false });
    const refreshedLover = login(db, {
      username: "lover",
      password: "password-123",
    })!.viewer;
    expect(knockPaperBall(refreshedLover).enter).toBe(false);
    expect(canEnterSecretSpace(refreshedLover)).toBe(false);
  });
});

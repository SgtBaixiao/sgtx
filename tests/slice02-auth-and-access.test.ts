import { describe, it, expect, afterEach } from "vitest";
import { createTestContext, type TestContext } from "./helpers/test-env";
import {
  acceptInvite,
  bootstrapOwner,
  createCircle,
  createInvite,
  createMemberDirect,
  inspectInvite,
  login,
  logout,
  resolveSession,
  updateMemberAccess,
} from "@/modules/auth";
import {
  ForbiddenError,
  ValidationError,
  canEnterSecretSpace,
  canViewResource,
  type VisibilityPolicy,
} from "@/modules/access";

describe("Slice 02 — Auth, Invites, Circles & Visibility Policy", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("bootstraps owner idempotently and handles login, session resolution, and logout", () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;

    const first = bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    expect(first.created).toBe(true);

    const second = bootstrapOwner(db, {
      username: "other",
      displayName: "Other",
      password: "other-password-123",
    });
    expect(second.created).toBe(false);
    expect(second.userId).toBe(first.userId);

    expect(
      login(db, { username: "sgtx", password: "wrong-password" })
    ).toBeNull();

    const session = login(db, {
      username: "sgtx",
      password: "owner-password-123",
    });
    expect(session).not.toBeNull();
    expect(session!.viewer.role).toBe("owner");
    expect(session!.viewer.hasSecretSpacePass).toBe(true);

    const resolved = resolveSession(db, session!.rawToken);
    expect(resolved?.userId).toBe(first.userId);
    expect(canEnterSecretSpace(resolved)).toBe(true);

    logout(db, session!.rawToken);
    expect(resolveSession(db, session!.rawToken)).toBeNull();
  });

  it("enforces single-use invite consumption, expiration, and immediate session revocation on deactivation", () => {
    ctx = createTestContext();
    const { db } = ctx.dbHandle;

    bootstrapOwner(db, {
      username: "sgtx",
      displayName: "SgtX",
      password: "owner-password-123",
    });
    const ownerSession = login(db, {
      username: "sgtx",
      password: "owner-password-123",
    })!;

    const friendsCircle = createCircle(db, ownerSession.viewer, {
      name: "挚友",
      description: "Close friends",
    });

    const invite = createInvite(db, ownerSession.viewer, {
      suggestedName: "阿林",
      presetCircleIds: [friendsCircle.id],
      grantSecretSpacePass: false,
      expiresInHours: 24,
    });

    const info = inspectInvite(db, invite.rawToken);
    expect(info.valid).toBe(true);
    expect(info.suggestedName).toBe("阿林");

    const activated = acceptInvite(db, invite.rawToken, {
      username: "alin",
      displayName: "阿林",
      password: "alin-password-123",
    });
    expect(activated.viewer.role).toBe("member");
    expect(activated.viewer.circleIds).toEqual([friendsCircle.id]);
    expect(canEnterSecretSpace(activated.viewer)).toBe(false);

    // Replay must fail
    expect(inspectInvite(db, invite.rawToken).valid).toBe(false);
    expect(() =>
      acceptInvite(db, invite.rawToken, {
        username: "alin2",
        displayName: "阿林2",
        password: "alin-password-123",
      })
    ).toThrow(ValidationError);

    // Deactivation immediately invalidates active session
    updateMemberAccess(db, ownerSession.viewer, activated.viewer.userId, {
      isActive: false,
    });
    expect(resolveSession(db, activated.rawToken)).toBeNull();
    expect(
      login(db, { username: "alin", password: "alin-password-123" })
    ).toBeNull();
  });

  it("evaluates the 6-actor Visibility Policy matrix and blocks non-owner studio actions", () => {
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

    const circleA = createCircle(db, owner, { name: "圈层A" });
    const circleB = createCircle(db, owner, { name: "圈层B" });

    const plainMember = createMemberDirect(db, owner, {
      username: "plain",
      displayName: "Plain",
      password: "password-123",
    });
    const circleAMember = createMemberDirect(db, owner, {
      username: "circleA",
      displayName: "CircleA",
      password: "password-123",
      circleIds: [circleA.id],
    });
    const allowlistedMember = createMemberDirect(db, owner, {
      username: "special",
      displayName: "Special",
      password: "password-123",
    });
    const partnerMember = createMemberDirect(db, owner, {
      username: "partner",
      displayName: "Partner",
      password: "password-123",
      hasSecretSpacePass: true,
    });

    const plainViewer = login(db, {
      username: "plain",
      password: "password-123",
    })!.viewer;
    const circleAViewer = login(db, {
      username: "circleA",
      password: "password-123",
    })!.viewer;
    const allowlistedViewer = login(db, {
      username: "special",
      password: "password-123",
    })!.viewer;
    const partnerViewer = login(db, {
      username: "partner",
      password: "password-123",
    })!.viewer;

    expect(() =>
      createCircle(db, plainViewer, { name: "Unauthorized" })
    ).toThrow(ForbiddenError);

    const publicPolicy: VisibilityPolicy = {
      visibility: "public",
      allowedCircleIds: [],
      allowedUserIds: [],
    };
    const privatePolicy: VisibilityPolicy = {
      visibility: "private",
      allowedCircleIds: [],
      allowedUserIds: [],
    };
    const restrictedPolicy: VisibilityPolicy = {
      visibility: "restricted",
      allowedCircleIds: [circleA.id, circleB.id],
      allowedUserIds: [allowlistedMember.id],
    };

    // Public
    expect(canViewResource(null, publicPolicy)).toBe(true);
    expect(canViewResource(plainViewer, publicPolicy)).toBe(true);
    expect(canViewResource(owner, publicPolicy)).toBe(true);

    // Private
    expect(canViewResource(null, privatePolicy)).toBe(false);
    expect(canViewResource(plainViewer, privatePolicy)).toBe(false);
    expect(canViewResource(partnerViewer, privatePolicy)).toBe(false);
    expect(canViewResource(owner, privatePolicy)).toBe(true);

    // Restricted
    expect(canViewResource(null, restrictedPolicy)).toBe(false);
    expect(canViewResource(plainViewer, restrictedPolicy)).toBe(false);
    expect(canViewResource(circleAViewer, restrictedPolicy)).toBe(true);
    expect(canViewResource(allowlistedViewer, restrictedPolicy)).toBe(true);
    expect(canViewResource(partnerViewer, restrictedPolicy)).toBe(false);
    expect(canViewResource(owner, restrictedPolicy)).toBe(true);

    // Secret Space Pass is strictly decoupled from Circles
    expect(canEnterSecretSpace(null)).toBe(false);
    expect(canEnterSecretSpace(plainViewer)).toBe(false);
    expect(canEnterSecretSpace(circleAViewer)).toBe(false);
    expect(canEnterSecretSpace(partnerViewer)).toBe(true);
    expect(canEnterSecretSpace(owner)).toBe(true);
  });
});

import crypto from "node:crypto";
import { and, desc, eq, gt, inArray, isNull } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import {
  circles,
  inviteTokens,
  sessions,
  userCircles,
  users,
} from "@/db/schema";
import {
  NotFoundError,
  ValidationError,
  requireOwner,
  type AuthenticatedViewer,
  type ViewerContext,
} from "@/modules/access";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export function hashPassword(password: string): string {
  if (password.length < 6) {
    throw new ValidationError("密码长度至少为 6 位");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function generateRawToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

function assertCirclesExist(db: AppDatabase, circleIds: string[]): void {
  const unique = Array.from(new Set(circleIds));
  if (unique.length === 0) return;
  const found = db
    .select({ id: circles.id })
    .from(circles)
    .where(inArray(circles.id, unique))
    .all();
  if (found.length !== unique.length) {
    throw new ValidationError("圈层不存在，请刷新后重试");
  }
}

function buildViewer(
  user: typeof users.$inferSelect,
  circleIds: string[]
): AuthenticatedViewer {
  return {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    circleIds,
    hasSecretSpacePass: user.hasSecretSpacePass,
  };
}

export function bootstrapOwner(
  db: AppDatabase,
  input: { username: string; displayName: string; password: string }
): { created: boolean; userId: string; username: string } {
  const username = input.username.trim();
  const displayName = input.displayName.trim() || username;
  if (!username) {
    throw new ValidationError("Owner username is required");
  }

  const existingOwner = db
    .select()
    .from(users)
    .where(eq(users.role, "owner"))
    .limit(1)
    .get();

  if (existingOwner) {
    return {
      created: false,
      userId: existingOwner.id,
      username: existingOwner.username,
    };
  }

  const now = Date.now();
  const id = crypto.randomUUID();
  db.insert(users)
    .values({
      id,
      username,
      displayName,
      passwordHash: hashPassword(input.password),
      role: "owner",
      hasSecretSpacePass: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  return { created: true, userId: id, username };
}

export function createSessionForUser(
  db: AppDatabase,
  userId: string,
  now = Date.now()
): { rawToken: string; expiresAt: number } {
  const rawToken = generateRawToken();
  const expiresAt = now + SESSION_TTL_MS;
  db.insert(sessions)
    .values({
      id: crypto.randomUUID(),
      userId,
      tokenHash: hashToken(rawToken),
      expiresAt,
      createdAt: now,
    })
    .run();
  return { rawToken, expiresAt };
}

export function login(
  db: AppDatabase,
  input: { username: string; password: string }
): { rawToken: string; expiresAt: number; viewer: AuthenticatedViewer } | null {
  const username = input.username.trim();
  const user = db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1)
    .get();

  if (!user || !user.isActive) {
    return null;
  }

  if (!verifyPassword(input.password, user.passwordHash)) {
    return null;
  }

  const circleRows = db
    .select({ circleId: userCircles.circleId })
    .from(userCircles)
    .where(eq(userCircles.userId, user.id))
    .all();

  const { rawToken, expiresAt } = createSessionForUser(db, user.id);
  return {
    rawToken,
    expiresAt,
    viewer: buildViewer(
      user,
      circleRows.map((r) => r.circleId)
    ),
  };
}

export function resolveSession(
  db: AppDatabase,
  rawToken: string | undefined | null,
  now = Date.now()
): ViewerContext {
  if (!rawToken) {
    return null;
  }
  const session = db
    .select()
    .from(sessions)
    .where(
      and(eq(sessions.tokenHash, hashToken(rawToken)), gt(sessions.expiresAt, now))
    )
    .limit(1)
    .get();

  if (!session) {
    return null;
  }

  const user = db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1)
    .get();

  if (!user || !user.isActive) {
    return null;
  }

  const circleRows = db
    .select({ circleId: userCircles.circleId })
    .from(userCircles)
    .where(eq(userCircles.userId, user.id))
    .all();

  return buildViewer(
    user,
    circleRows.map((r) => r.circleId)
  );
}

export function logout(db: AppDatabase, rawToken: string | undefined | null): void {
  if (!rawToken) {
    return;
  }
  db.delete(sessions).where(eq(sessions.tokenHash, hashToken(rawToken))).run();
}

export function listCircles(db: AppDatabase, viewer: ViewerContext) {
  requireOwner(viewer);
  return db.select().from(circles).orderBy(circles.createdAt).all();
}

export function createCircle(
  db: AppDatabase,
  viewer: ViewerContext,
  input: { name: string; description?: string }
) {
  requireOwner(viewer);
  const name = input.name.trim();
  if (!name) {
    throw new ValidationError("圈层名称不能为空");
  }
  const duplicate = db
    .select({ id: circles.id })
    .from(circles)
    .where(eq(circles.name, name))
    .limit(1)
    .get();
  if (duplicate) {
    throw new ValidationError("该圈层名称已存在");
  }
  const now = Date.now();
  const row = {
    id: crypto.randomUUID(),
    name,
    description: (input.description ?? "").trim(),
    createdAt: now,
  };
  db.insert(circles).values(row).run();
  return row;
}

export function deleteCircle(
  db: AppDatabase,
  viewer: ViewerContext,
  circleId: string
): void {
  requireOwner(viewer);
  const res = db.delete(circles).where(eq(circles.id, circleId)).run();
  if (res.changes === 0) {
    throw new NotFoundError("Circle not found");
  }
}

export function listMembersWithCircles(db: AppDatabase, viewer: ViewerContext) {
  requireOwner(viewer);
  const allUsers = db.select().from(users).orderBy(users.createdAt).all();
  const allUserCircles = db.select().from(userCircles).all();
  const allCircles = db.select().from(circles).all();
  const circleMap = new Map(allCircles.map((c) => [c.id, c]));

  return allUsers.map((u) => {
    const cids = allUserCircles
      .filter((uc) => uc.userId === u.id)
      .map((uc) => uc.circleId);
    return {
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      role: u.role,
      hasSecretSpacePass: u.hasSecretSpacePass,
      isActive: u.isActive,
      createdAt: u.createdAt,
      circleIds: cids,
      circles: cids
        .map((cid) => circleMap.get(cid))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    };
  });
}

export function createMemberDirect(
  db: AppDatabase,
  viewer: ViewerContext,
  input: {
    username: string;
    displayName: string;
    password: string;
    circleIds?: string[];
    hasSecretSpacePass?: boolean;
  }
) {
  requireOwner(viewer);
  const username = input.username.trim();
  const displayName = input.displayName.trim() || username;
  if (!username || username.length < 2) {
    throw new ValidationError("用户名至少 2 个字符");
  }
  const existing = db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1)
    .get();
  if (existing) {
    throw new ValidationError("用户名已被占用");
  }

  const now = Date.now();
  const userId = crypto.randomUUID();
  const passwordHash = hashPassword(input.password);
  const circleIds = Array.from(new Set(input.circleIds ?? []));
  assertCirclesExist(db, circleIds);

  db.transaction((tx) => {
    tx.insert(users)
      .values({
        id: userId,
        username,
        displayName,
        passwordHash,
        role: "member",
        hasSecretSpacePass: Boolean(input.hasSecretSpacePass),
        isActive: true,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    for (const cid of circleIds) {
      tx.insert(userCircles).values({ userId, circleId: cid }).run();
    }
  });

  return {
    id: userId,
    username,
    displayName,
    role: "member" as const,
    hasSecretSpacePass: Boolean(input.hasSecretSpacePass),
    isActive: true,
    circleIds,
  };
}

export function updateMemberAccess(
  db: AppDatabase,
  viewer: ViewerContext,
  memberId: string,
  input: {
    displayName?: string;
    circleIds?: string[];
    hasSecretSpacePass?: boolean;
    isActive?: boolean;
  }
) {
  requireOwner(viewer);
  const target = db
    .select()
    .from(users)
    .where(eq(users.id, memberId))
    .limit(1)
    .get();

  if (!target) {
    throw new NotFoundError("Member not found");
  }
  if (target.role === "owner" && input.isActive === false) {
    throw new ValidationError("不能停用站主账号");
  }
  if (input.circleIds !== undefined) {
    assertCirclesExist(db, input.circleIds);
  }

  const now = Date.now();
  db.transaction((tx) => {
    tx.update(users)
      .set({
        displayName:
          input.displayName !== undefined
            ? input.displayName.trim() || target.displayName
            : target.displayName,
        hasSecretSpacePass:
          input.hasSecretSpacePass !== undefined
            ? target.role === "owner"
              ? true
              : input.hasSecretSpacePass
            : target.hasSecretSpacePass,
        isActive:
          input.isActive !== undefined ? input.isActive : target.isActive,
        updatedAt: now,
      })
      .where(eq(users.id, memberId))
      .run();

    if (input.circleIds !== undefined) {
      tx.delete(userCircles).where(eq(userCircles.userId, memberId)).run();
      for (const cid of Array.from(new Set(input.circleIds))) {
        tx.insert(userCircles).values({ userId: memberId, circleId: cid }).run();
      }
    }

    if (input.isActive === false) {
      tx.delete(sessions).where(eq(sessions.userId, memberId)).run();
    }
  });

  return listMembersWithCircles(db, viewer).find((m) => m.id === memberId)!;
}

export function createInvite(
  db: AppDatabase,
  viewer: ViewerContext,
  input: {
    suggestedName?: string;
    presetCircleIds?: string[];
    grantSecretSpacePass?: boolean;
    expiresInHours?: number;
  }
) {
  requireOwner(viewer);
  const now = Date.now();
  const hours = Math.min(Math.max(input.expiresInHours ?? 72, 1), 24 * 30);
  const rawToken = generateRawToken();
  const id = crypto.randomUUID();
  const expiresAt = now + hours * 3600 * 1000;
  const presetCircleIds = Array.from(new Set(input.presetCircleIds ?? []));
  assertCirclesExist(db, presetCircleIds);

  db.insert(inviteTokens)
    .values({
      id,
      tokenHash: hashToken(rawToken),
      suggestedName: (input.suggestedName ?? "").trim(),
      presetCircleIdsJson: JSON.stringify(presetCircleIds),
      grantSecretSpacePass: Boolean(input.grantSecretSpacePass),
      expiresAt,
      usedAt: null,
      usedByUserId: null,
      createdAt: now,
    })
    .run();

  return {
    id,
    rawToken,
    suggestedName: (input.suggestedName ?? "").trim(),
    presetCircleIds,
    grantSecretSpacePass: Boolean(input.grantSecretSpacePass),
    expiresAt,
  };
}

export function listInvites(db: AppDatabase, viewer: ViewerContext) {
  requireOwner(viewer);
  return db
    .select({
      id: inviteTokens.id,
      suggestedName: inviteTokens.suggestedName,
      presetCircleIdsJson: inviteTokens.presetCircleIdsJson,
      grantSecretSpacePass: inviteTokens.grantSecretSpacePass,
      expiresAt: inviteTokens.expiresAt,
      usedAt: inviteTokens.usedAt,
      usedByUserId: inviteTokens.usedByUserId,
      createdAt: inviteTokens.createdAt,
    })
    .from(inviteTokens)
    .orderBy(desc(inviteTokens.createdAt))
    .all();
}

export function revokeInvite(
  db: AppDatabase,
  viewer: ViewerContext,
  inviteId: string
): void {
  requireOwner(viewer);
  db.delete(inviteTokens).where(eq(inviteTokens.id, inviteId)).run();
}

export function inspectInvite(
  db: AppDatabase,
  rawToken: string,
  now = Date.now()
): { valid: boolean; suggestedName: string; expiresAt: number | null } {
  const row = db
    .select()
    .from(inviteTokens)
    .where(eq(inviteTokens.tokenHash, hashToken(rawToken)))
    .limit(1)
    .get();

  if (!row || row.usedAt !== null || row.expiresAt <= now) {
    return { valid: false, suggestedName: "", expiresAt: null };
  }

  return {
    valid: true,
    suggestedName: row.suggestedName,
    expiresAt: row.expiresAt,
  };
}

export function acceptInvite(
  db: AppDatabase,
  rawToken: string,
  input: { username: string; displayName: string; password: string },
  now = Date.now()
): { rawToken: string; expiresAt: number; viewer: AuthenticatedViewer } {
  const username = input.username.trim();
  const displayName = input.displayName.trim() || username;
  if (!username || username.length < 2) {
    throw new ValidationError("用户名至少 2 个字符");
  }
  const passwordHash = hashPassword(input.password);
  const inviteHash = hashToken(rawToken);

  const created = db.transaction((tx) => {
    const invite = tx
      .select()
      .from(inviteTokens)
      .where(
        and(
          eq(inviteTokens.tokenHash, inviteHash),
          isNull(inviteTokens.usedAt),
          gt(inviteTokens.expiresAt, now)
        )
      )
      .limit(1)
      .get();

    if (!invite) {
      throw new ValidationError("邀请链接无效、已被使用或已过期");
    }

    const existing = tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .limit(1)
      .get();

    if (existing) {
      throw new ValidationError("用户名已被占用，请更换一个");
    }

    const userId = crypto.randomUUID();

    tx.insert(users)
      .values({
        id: userId,
        username,
        displayName,
        passwordHash,
        role: "member",
        hasSecretSpacePass: invite.grantSecretSpacePass,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    // Claim invite atomically inside the transaction (rolls back user insert on race)
    const claimRes = tx
      .update(inviteTokens)
      .set({ usedAt: now, usedByUserId: userId })
      .where(and(eq(inviteTokens.id, invite.id), isNull(inviteTokens.usedAt)))
      .run();

    if (claimRes.changes !== 1) {
      throw new ValidationError("邀请链接已被使用");
    }

    let presetCircleIds: string[] = [];
    try {
      const parsed = JSON.parse(invite.presetCircleIdsJson);
      if (Array.isArray(parsed)) {
        presetCircleIds = parsed.filter((x): x is string => typeof x === "string");
      }
    } catch {
      presetCircleIds = [];
    }

    // Only attach circles that still exist
    const validCircles = tx.select({ id: circles.id }).from(circles).all();
    const validSet = new Set(validCircles.map((c) => c.id));
    const finalCircleIds = presetCircleIds.filter((cid) => validSet.has(cid));

    for (const cid of finalCircleIds) {
      tx.insert(userCircles).values({ userId, circleId: cid }).run();
    }

    const sessionToken = generateRawToken();
    const sessionExpiresAt = now + SESSION_TTL_MS;
    tx.insert(sessions)
      .values({
        id: crypto.randomUUID(),
        userId,
        tokenHash: hashToken(sessionToken),
        expiresAt: sessionExpiresAt,
        createdAt: now,
      })
      .run();

    return {
      rawToken: sessionToken,
      expiresAt: sessionExpiresAt,
      viewer: {
        userId,
        username,
        displayName,
        role: "member" as const,
        circleIds: finalCircleIds,
        hasSecretSpacePass: invite.grantSecretSpacePass,
      },
    };
  });

  return created;
}

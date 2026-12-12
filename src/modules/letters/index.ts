import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import { letters } from "@/db/schema";
import {
  NotFoundError,
  ValidationError,
  requireOwner,
  type ViewerContext,
} from "@/modules/access";

export interface PublicLetterDto {
  id: string;
  senderName: string;
  body: string;
  ownerReply: string | null;
  reviewedAt: number | null;
  createdAt: number;
}

export interface OwnerLetterDto extends PublicLetterDto {
  contact: string | null;
  allowPublic: boolean;
  status: "pending" | "approved_public" | "approved_private" | "rejected";
}

export function submitLetter(
  db: AppDatabase,
  viewer: ViewerContext,
  input: {
    senderName?: string;
    contact?: string;
    body: string;
    allowPublic: boolean;
  }
) {
  const senderName = (
    input.senderName?.trim() ||
    viewer?.displayName ||
    ""
  ).trim();
  const body = input.body.trim();
  const contact = (input.contact ?? "").trim() || null;

  if (!senderName || senderName.length > 40) {
    throw new ValidationError("请填写 1 至 40 字的署名");
  }
  if (!body || body.length > 5000) {
    throw new ValidationError("来信内容需在 1 至 5000 字之间");
  }
  if (contact && contact.length > 120) {
    throw new ValidationError("联系方式最多 120 字");
  }

  const now = Date.now();
  const id = crypto.randomUUID();

  db.insert(letters)
    .values({
      id,
      senderUserId: viewer ? viewer.userId : null,
      senderName,
      contact,
      body,
      allowPublic: Boolean(input.allowPublic),
      status: "pending",
      ownerReply: null,
      reviewedAt: null,
      createdAt: now,
    })
    .run();

  return { id, status: "pending" as const, createdAt: now };
}

export function listPublicLetterWall(db: AppDatabase): PublicLetterDto[] {
  const rows = db
    .select({
      id: letters.id,
      senderName: letters.senderName,
      body: letters.body,
      ownerReply: letters.ownerReply,
      reviewedAt: letters.reviewedAt,
      createdAt: letters.createdAt,
    })
    .from(letters)
    .where(eq(letters.status, "approved_public"))
    .orderBy(desc(letters.reviewedAt), desc(letters.createdAt))
    .all();

  return rows;
}

export function listLettersForOwner(
  db: AppDatabase,
  viewer: ViewerContext,
  statusFilter?: "pending" | "approved_public" | "approved_private" | "rejected"
): OwnerLetterDto[] {
  requireOwner(viewer);

  const query = db.select().from(letters);
  const rows = (
    statusFilter ? query.where(eq(letters.status, statusFilter)) : query
  )
    .orderBy(desc(letters.createdAt))
    .all();

  return rows.map((r) => ({
    id: r.id,
    senderName: r.senderName,
    contact: r.contact,
    body: r.body,
    allowPublic: r.allowPublic,
    status: r.status,
    ownerReply: r.ownerReply,
    reviewedAt: r.reviewedAt,
    createdAt: r.createdAt,
  }));
}

export function reviewLetter(
  db: AppDatabase,
  viewer: ViewerContext,
  letterId: string,
  decision: {
    status: "approved_public" | "approved_private" | "rejected";
    ownerReply?: string | null;
  }
): OwnerLetterDto {
  requireOwner(viewer);
  const existing = db
    .select()
    .from(letters)
    .where(eq(letters.id, letterId))
    .limit(1)
    .get();

  if (!existing) {
    throw new NotFoundError("Letter not found");
  }

  if (decision.status === "approved_public" && !existing.allowPublic) {
    throw new ValidationError(
      "寄信人未勾选允许公开展示，不能公开发布到回信墙"
    );
  }

  const now = Date.now();
  const reply =
    decision.ownerReply !== undefined
      ? decision.ownerReply?.trim() || null
      : existing.ownerReply;

  db.update(letters)
    .set({
      status: decision.status,
      ownerReply: reply,
      reviewedAt: now,
    })
    .where(eq(letters.id, letterId))
    .run();

  return listLettersForOwner(db, viewer).find((l) => l.id === letterId)!;
}

export function deleteLetter(
  db: AppDatabase,
  viewer: ViewerContext,
  letterId: string
): void {
  requireOwner(viewer);
  const res = db.delete(letters).where(eq(letters.id, letterId)).run();
  if (res.changes === 0) {
    throw new NotFoundError("Letter not found");
  }
}

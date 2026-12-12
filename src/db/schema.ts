import {
  sqliteTable,
  text,
  integer,
  primaryKey,
  index,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["owner", "member"] }).notNull(),
  hasSecretSpacePass: integer("has_secret_space_pass", { mode: "boolean" })
    .notNull()
    .default(false),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: integer("expires_at").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const inviteTokens = sqliteTable("invite_tokens", {
  id: text("id").primaryKey(),
  tokenHash: text("token_hash").notNull().unique(),
  suggestedName: text("suggested_name").notNull().default(""),
  presetCircleIdsJson: text("preset_circle_ids_json").notNull().default("[]"),
  grantSecretSpacePass: integer("grant_secret_space_pass", { mode: "boolean" })
    .notNull()
    .default(false),
  expiresAt: integer("expires_at").notNull(),
  usedAt: integer("used_at"),
  usedByUserId: text("used_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: integer("created_at").notNull(),
});

export const circles = sqliteTable("circles", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description").notNull().default(""),
  createdAt: integer("created_at").notNull(),
});

export const userCircles = sqliteTable(
  "user_circles",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    circleId: text("circle_id")
      .notNull()
      .references(() => circles.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.circleId] })]
);

export const articles = sqliteTable("articles", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  blocksJson: text("blocks_json").notNull(),
  coverMediaId: text("cover_media_id"),
  status: text("status", { enum: ["draft", "published"] })
    .notNull()
    .default("draft"),
  visibility: text("visibility", { enum: ["public", "private", "restricted"] })
    .notNull()
    .default("public"),
  publishedAt: integer("published_at"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const articleCircleAccess = sqliteTable(
  "article_circle_access",
  {
    articleId: text("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    circleId: text("circle_id")
      .notNull()
      .references(() => circles.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.articleId, table.circleId] })]
);

export const articleUserAccess = sqliteTable(
  "article_user_access",
  {
    articleId: text("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.articleId, table.userId] })]
);

export const comments = sqliteTable(
  "comments",
  {
    id: text("id").primaryKey(),
    articleId: text("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    authorUserId: text("author_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    guestName: text("guest_name"),
    body: text("body").notNull(),
    status: text("status", { enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_comments_article_status_created").on(
      table.articleId,
      table.status,
      table.createdAt
    ),
  ]
);

export const letters = sqliteTable(
  "letters",
  {
    id: text("id").primaryKey(),
    senderUserId: text("sender_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    senderName: text("sender_name").notNull(),
    contact: text("contact"),
    body: text("body").notNull(),
    allowPublic: integer("allow_public", { mode: "boolean" })
      .notNull()
      .default(false),
    status: text("status", {
      enum: ["pending", "approved_public", "approved_private", "rejected"],
    })
      .notNull()
      .default("pending"),
    ownerReply: text("owner_reply"),
    reviewedAt: integer("reviewed_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("idx_letters_status_created").on(table.status, table.createdAt)]
);

export const albums = sqliteTable("albums", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  coverPhotoId: text("cover_photo_id"),
  visibility: text("visibility", { enum: ["public", "private", "restricted"] })
    .notNull()
    .default("public"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const albumCircleAccess = sqliteTable(
  "album_circle_access",
  {
    albumId: text("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
    circleId: text("circle_id")
      .notNull()
      .references(() => circles.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.albumId, table.circleId] })]
);

export const albumUserAccess = sqliteTable(
  "album_user_access",
  {
    albumId: text("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.albumId, table.userId] })]
);

export const mediaAssets = sqliteTable("media_assets", {
  id: text("id").primaryKey(),
  scopeType: text("scope_type", {
    enum: ["article", "album", "turntable"],
  }).notNull(),
  scopeId: text("scope_id").notNull(),
  thumbKey: text("thumb_key").notNull(),
  displayKey: text("display_key").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const photos = sqliteTable(
  "photos",
  {
    id: text("id").primaryKey(),
    albumId: text("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
    mediaAssetId: text("media_asset_id")
      .notNull()
      .references(() => mediaAssets.id, { onDelete: "cascade" }),
    caption: text("caption").notNull().default(""),
    takenAt: text("taken_at"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("idx_photos_album_order").on(table.albumId, table.sortOrder)]
);

export const turntableSlots = sqliteTable("turntable_slots", {
  slotKey: text("slot_key", { enum: ["daily", "weekly"] }).primaryKey(),
  labelTop: text("label_top").notNull(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  note: text("note").notNull(),
  coverMediaId: text("cover_media_id"),
  updatedAt: integer("updated_at").notNull(),
});

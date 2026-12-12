import { describe, it, expect, afterEach } from "vitest";
import sharp from "sharp";
import { createTestContext, type TestContext } from "./helpers/test-env";
import { bootstrapOwner, createCircle, createMemberDirect, login } from "@/modules/auth";
import {
  getVisibleArticleBySlug,
  listVisibleArticles,
  saveArticle,
} from "@/modules/articles";
import { authorizeAndReadMedia, ingestImage } from "@/modules/media";
import { NotFoundError, ValidationError } from "@/modules/access";

describe("Slice 05 — Articles & Notion Block Documents", () => {
  let ctx: TestContext | null = null;

  afterEach(() => {
    ctx?.cleanup();
    ctx = null;
  });

  it("validates block schema, rejects unsafe URLs, and enforces draft + visibility matrix", () => {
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
      username: "other",
      displayName: "Other",
      password: "password-123",
    });
    const friendViewer = login(db, {
      username: "friend",
      password: "password-123",
    })!.viewer;
    const otherViewer = login(db, {
      username: "other",
      password: "password-123",
    })!.viewer;

    // Reject javascript: link
    expect(() =>
      saveArticle(db, owner, {
        title: "Bad Link",
        status: "published",
        visibility: "public",
        doc: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "click",
                  marks: [
                    { type: "link", attrs: { href: "javascript:alert(1)" } },
                  ],
                },
              ],
            },
          ],
        },
      })
    ).toThrow(ValidationError);

    // Draft article
    const draft = saveArticle(db, owner, {
      title: "Midnight Draft",
      slug: "midnight-draft",
      status: "draft",
      visibility: "public",
      doc: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Secret draft body" }],
          },
        ],
      },
    });
    expect(draft.excerpt).toBe("Secret draft body");
    expect(listVisibleArticles(db, null)).toHaveLength(0);
    expect(() => getVisibleArticleBySlug(db, null, "midnight-draft")).toThrow(
      NotFoundError
    );
    expect(getVisibleArticleBySlug(db, owner, "midnight-draft").title).toBe(
      "Midnight Draft"
    );

    // Circle-restricted published article
    saveArticle(db, owner, {
      title: "For Friends Only",
      slug: "for-friends",
      status: "published",
      visibility: "restricted",
      allowedCircleIds: [friends.id],
      doc: {
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Dear friends" }],
          },
        ],
      },
    });

    expect(listVisibleArticles(db, null)).toHaveLength(0);
    expect(listVisibleArticles(db, otherViewer)).toHaveLength(0);
    expect(listVisibleArticles(db, friendViewer)).toHaveLength(1);
    expect(getVisibleArticleBySlug(db, friendViewer, "for-friends").title).toBe(
      "For Friends Only"
    );
    expect(() =>
      getVisibleArticleBySlug(db, otherViewer, "for-friends")
    ).toThrow(NotFoundError);
  });

  it("binds pending uploaded article images on save so media inherits article visibility", async () => {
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
    const friendViewer = login(db, {
      username: "friend",
      password: "password-123",
    })!.viewer;

    const pngBuf = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 61, g: 43, b: 86 },
      },
    })
      .png()
      .toBuffer();

    const asset = await ingestImage(db, ctx.mediaStore, owner, {
      buffer: pngBuf,
      scopeType: "article",
      scopeId: "pending",
    });

    // While pending, only owner can read it
    await expect(
      authorizeAndReadMedia(db, ctx.mediaStore, friendViewer, asset.id, "display")
    ).rejects.toThrow(NotFoundError);

    saveArticle(db, owner, {
      title: "With Bound Image",
      slug: "with-image",
      status: "published",
      visibility: "restricted",
      allowedCircleIds: [friends.id],
      doc: {
        type: "doc",
        content: [
          { type: "image", attrs: { src: asset.displayUrl, alt: "tape" } },
        ],
      },
    });

    // Now friendViewer can read the media, while visitor still gets 404
    const friendMedia = await authorizeAndReadMedia(
      db,
      ctx.mediaStore,
      friendViewer,
      asset.id,
      "display"
    );
    expect(friendMedia.contentType).toBe("image/webp");

    await expect(
      authorizeAndReadMedia(db, ctx.mediaStore, null, asset.id, "display")
    ).rejects.toThrow(NotFoundError);
  });
});

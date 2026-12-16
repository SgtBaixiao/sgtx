import { z } from "zod";

const SAFE_URL_REGEX = /^(https?:\/\/|\/)/i;

const markSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bold") }),
  z.object({ type: z.literal("italic") }),
  z.object({ type: z.literal("strike") }),
  z.object({ type: z.literal("code") }),
  z.object({
    type: z.literal("link"),
    attrs: z.object({
      href: z
        .string()
        .max(2000)
        .refine((v) => SAFE_URL_REGEX.test(v), "Invalid link href"),
      target: z.string().max(40).nullable().optional(),
    }),
  }),
]);

export interface BlockNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: BlockNode[];
  marks?: Array<z.infer<typeof markSchema>>;
  text?: string;
}

const blockNodeSchema: z.ZodType<BlockNode> = z.lazy(() =>
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("doc"),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("paragraph"),
      attrs: z.record(z.string(), z.unknown()).optional(),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("heading"),
      attrs: z.object({
        level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      }),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("blockquote"),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("bulletList"),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("orderedList"),
      attrs: z.object({ start: z.number().int().optional() }).optional(),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("listItem"),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("taskList"),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("taskItem"),
      attrs: z.object({ checked: z.boolean().default(false) }),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("codeBlock"),
      attrs: z.object({ language: z.string().max(40).nullable().optional() }).optional(),
      content: z.array(blockNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("horizontalRule"),
    }),
    z.object({
      type: z.literal("hardBreak"),
    }),
    z.object({
      type: z.literal("image"),
      attrs: z.object({
        src: z
          .string()
          .max(2000)
          .refine((v) => SAFE_URL_REGEX.test(v), "Invalid image src"),
        alt: z.string().max(400).nullable().optional(),
        title: z.string().max(400).nullable().optional(),
      }),
    }),
    z.object({
      type: z.literal("text"),
      text: z.string(),
      marks: z.array(markSchema).optional(),
    }),
  ])
);

export const articleDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(blockNodeSchema).default([]),
});

export type ArticleDoc = z.infer<typeof articleDocSchema>;

export const EMPTY_ARTICLE_DOC: ArticleDoc = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export function extractPlainTextExcerpt(doc: ArticleDoc, maxLength = 140): string {
  const chunks: string[] = [];

  function walk(node: BlockNode) {
    if (node.type === "text" && node.text) {
      chunks.push(node.text);
      return;
    }
    if (node.content) {
      for (const child of node.content) {
        walk(child);
      }
      if (
        node.type === "paragraph" ||
        node.type === "heading" ||
        node.type === "blockquote" ||
        node.type === "listItem" ||
        node.type === "taskItem"
      ) {
        chunks.push(" ");
      }
    }
  }

  walk(doc);
  const text = chunks.join("").replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

export function extractArticleMediaIds(doc: ArticleDoc): string[] {
  const ids = new Set<string>();
  function walk(node: BlockNode) {
    if (node.type === "image" && typeof node.attrs?.src === "string") {
      const m = node.attrs.src.match(/^\/api\/media\/([a-zA-Z0-9-]+)(?:\?|$)/);
      if (m?.[1]) {
        ids.add(m[1]);
      }
    }
    if (node.content) {
      for (const child of node.content) {
        walk(child);
      }
    }
  }
  walk(doc);
  return Array.from(ids);
}

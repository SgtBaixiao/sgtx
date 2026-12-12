import React from "react";
import type { ArticleDoc, BlockNode } from "@/modules/articles/blocks";
import { CorrugatedMat } from "@/components/collage/CollagePrimitives";

function renderInlineMarks(node: BlockNode, key: React.Key): React.ReactNode {
  let content: React.ReactNode = node.text ?? "";
  if (!node.marks || node.marks.length === 0) {
    return <React.Fragment key={key}>{content}</React.Fragment>;
  }

  for (const mark of node.marks) {
    if (mark.type === "bold") {
      content = <strong className="font-semibold text-ink-primary">{content}</strong>;
    } else if (mark.type === "italic") {
      content = <em className="italic">{content}</em>;
    } else if (mark.type === "strike") {
      content = <s className="line-through opacity-75">{content}</s>;
    } else if (mark.type === "code") {
      content = <code>{content}</code>;
    } else if (mark.type === "link" && mark.attrs?.href) {
      const href = String(mark.attrs.href);
      content = (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          className="border-b border-purple-smoked text-purple-plum underline decoration-purple-dusk underline-offset-4 hover:bg-purple-mist"
        >
          {content}
        </a>
      );
    }
  }

  return <React.Fragment key={key}>{content}</React.Fragment>;
}

function renderBlock(node: BlockNode, key: React.Key): React.ReactNode {
  const children = node.content?.map((child, idx) =>
    child.type === "text"
      ? renderInlineMarks(child, idx)
      : renderBlock(child, idx)
  );

  switch (node.type) {
    case "doc":
      return <>{children}</>;
    case "paragraph":
      return <p key={key} className="my-4 min-h-[1.2em]">{children}</p>;
    case "heading": {
      const level = node.attrs?.level ?? 2;
      if (level === 1) {
        return (
          <h1 key={key} className="mb-4 mt-8 text-3xl font-bold leading-snug">
            {children}
          </h1>
        );
      }
      if (level === 2) {
        return (
          <h2 key={key} className="mb-3 mt-7 text-2xl font-semibold leading-snug">
            {children}
          </h2>
        );
      }
      return (
        <h3 key={key} className="mb-2 mt-6 text-xl font-semibold leading-snug">
          {children}
        </h3>
      );
    }
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "bulletList":
      return (
        <ul key={key} className="my-4 list-disc space-y-1.5 pl-6">
          {children}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} className="my-4 list-decimal space-y-1.5 pl-6">
          {children}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children}</li>;
    case "taskList":
      return (
        <ul key={key} className="my-4 space-y-2 pl-1">
          {children}
        </ul>
      );
    case "taskItem": {
      const checked = Boolean(node.attrs?.checked);
      return (
        <li key={key} className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className={`mt-1.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border border-ink-primary font-mono text-[10px] ${
              checked
                ? "bg-purple-smoked text-paper-card"
                : "bg-paper-card text-transparent"
            }`}
          >
            ✓
          </span>
          <div className={checked ? "line-through opacity-65" : ""}>
            {children}
          </div>
        </li>
      );
    }
    case "codeBlock":
      return (
        <pre key={key} className="my-5">
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return (
        <hr
          key={key}
          className="my-8 border-0 border-t-2 border-dashed border-silver-pewter"
        />
      );
    case "hardBreak":
      return <br key={key} />;
    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      if (!src) return null;
      return (
        <figure key={key} className="my-6">
          <CorrugatedMat className="mx-auto max-w-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              className="w-full object-contain"
              loading="lazy"
            />
          </CorrugatedMat>
          {alt && (
            <figcaption className="mt-2 text-center font-typewriter text-xs text-ink-muted">
              {alt}
            </figcaption>
          )}
        </figure>
      );
    }
    default:
      return null;
  }
}

export function ArticleBlockRenderer({ doc }: { doc: ArticleDoc }) {
  return <div className="sgtx-prose">{renderBlock(doc, "root")}</div>;
}

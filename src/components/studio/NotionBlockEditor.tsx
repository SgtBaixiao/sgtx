"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Code,
  Heading1,
  Heading2,
  GripVertical,
  ImagePlus,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Save,
  Send,
  Strikethrough,
  Trash2,
} from "lucide-react";
import type { Node as PMNode } from "@tiptap/pm/model";
import { EMPTY_ARTICLE_DOC, type ArticleDoc } from "@/modules/articles/blocks";
import type { ResourceVisibility } from "@/modules/access";
import { CollageFrame, StampBadge } from "@/components/collage/CollagePrimitives";

interface CircleOption {
  id: string;
  name: string;
}

interface MemberOption {
  id: string;
  displayName: string;
  username: string;
  role: "owner" | "member";
}

interface SlashCommandItem {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

export function NotionBlockEditor({
  initialArticle,
  circles,
  members,
  initialFeedback = null,
}: {
  initialArticle?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    doc: ArticleDoc;
    status: "draft" | "published";
    visibility: ResourceVisibility;
    allowedCircleIds: string[];
    allowedUserIds: string[];
  };
  circles: CircleOption[];
  members: MemberOption[];
  initialFeedback?: string | null;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const editorContainerRef = useRef<HTMLDivElement | null>(null);

  const [articleId, setArticleId] = useState<string | undefined>(
    initialArticle?.id
  );
  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [slug, setSlug] = useState(initialArticle?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? "");
  const [status, setStatus] = useState<"draft" | "published">(
    initialArticle?.status ?? "draft"
  );
  const [visibility, setVisibility] = useState<ResourceVisibility>(
    initialArticle?.visibility ?? "public"
  );
  const [allowedCircleIds, setAllowedCircleIds] = useState<string[]>(
    initialArticle?.allowedCircleIds ?? []
  );
  const [allowedUserIds, setAllowedUserIds] = useState<string[]>(
    initialArticle?.allowedUserIds ?? []
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(initialFeedback);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState("");
  const [slashIndex, setSlashIndex] = useState(0);
  const [slashPos, setSlashPos] = useState<{ top: number; left: number }>({
    top: 32,
    left: 8,
  });
  const [dragFromIndex, setDragFromIndex] = useState<number | null>(null);

  async function uploadImageFile(file: File): Promise<string | null> {
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("scopeType", "article");
      fd.append("scopeId", articleId ?? "pending");
      const res = await fetch("/api/studio/media/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error ?? "图片上传失败");
        return null;
      }
      return data.asset.displayUrl as string;
    } catch {
      setFeedback("图片上传失败");
      return null;
    } finally {
      setUploading(false);
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      TaskList,
      TaskItem.configure({ nested: false }),
      LinkExt.configure({ openOnClick: false }),
      ImageExt,
      Placeholder.configure({
        placeholder: "输入正文，或键入 / 唤起块菜单（标题、引用、清单、图片…）",
      }),
    ],
    content: initialArticle?.doc ?? EMPTY_ARTICLE_DOC,
    editorProps: {
      attributes: {
        class:
          "sgtx-prose min-h-[420px] focus:outline-none px-1 py-2",
      },
      handlePaste(_view, event) {
        const files = Array.from(event.clipboardData?.files ?? []);
        const imageFile = files.find((f) => f.type.startsWith("image/"));
        if (!imageFile) return false;
        event.preventDefault();
        uploadImageFile(imageFile).then((url) => {
          if (url && editor) {
            editor.chain().focus().setImage({ src: url }).run();
          }
        });
        return true;
      },
      handleDrop(_view, event) {
        const files = Array.from(event.dataTransfer?.files ?? []);
        const imageFile = files.find((f) => f.type.startsWith("image/"));
        if (!imageFile) return false;
        event.preventDefault();
        uploadImageFile(imageFile).then((url) => {
          if (url && editor) {
            editor.chain().focus().setImage({ src: url }).run();
          }
        });
        return true;
      },
    },
    onUpdate({ editor: ed }) {
      const { from } = ed.state.selection;
      const textBefore = ed.state.doc.textBetween(
        Math.max(0, from - 24),
        from,
        "\n"
      );
      const match = textBefore.match(/(?:^|\s|\n)\/([a-zA-Z0-9\u4e00-\u9fa5]*)$/);
      if (match) {
        try {
          const coords = ed.view.coordsAtPos(from);
          const containerRect = editorContainerRef.current?.getBoundingClientRect();
          if (containerRect) {
            const top = Math.max(8, coords.bottom - containerRect.top + 6);
            const left = Math.max(
              4,
              Math.min(
                coords.left - containerRect.left,
                Math.max(4, containerRect.width - 270)
              )
            );
            setSlashPos({ top, left });
          }
        } catch {
          // keep fallback coordinates
        }
        setSlashOpen(true);
        setSlashFilter(match[1] ?? "");
        setSlashIndex(0);
      } else {
        setSlashOpen(false);
      }
    },
  });

  function clearSlashTriggerAndRun(action: () => void) {
    if (!editor) return;
    const { from } = editor.state.selection;
    const textBefore = editor.state.doc.textBetween(
      Math.max(0, from - 24),
      from,
      "\n"
    );
    const match = textBefore.match(/\/([a-zA-Z0-9\u4e00-\u9fa5]*)$/);
    if (match) {
      editor
        .chain()
        .focus()
        .deleteRange({ from: from - match[0].length, to: from })
        .run();
    }
    action();
    setSlashOpen(false);
  }

  const slashCommands: SlashCommandItem[] = useMemo(() => {
    if (!editor) return [];
    return [
      {
        id: "h1",
        label: "大标题 H1",
        hint: "Heading 1",
        run: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      },
      {
        id: "h2",
        label: "小标题 H2",
        hint: "Heading 2",
        run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      },
      {
        id: "quote",
        label: "引用块",
        hint: "Blockquote",
        run: () => editor.chain().focus().toggleBlockquote().run(),
      },
      {
        id: "todo",
        label: "待办清单",
        hint: "Checklist",
        run: () => editor.chain().focus().toggleTaskList().run(),
      },
      {
        id: "bullet",
        label: "无序列表",
        hint: "Bullet list",
        run: () => editor.chain().focus().toggleBulletList().run(),
      },
      {
        id: "ordered",
        label: "有序列表",
        hint: "Numbered list",
        run: () => editor.chain().focus().toggleOrderedList().run(),
      },
      {
        id: "code",
        label: "代码块",
        hint: "Code block",
        run: () => editor.chain().focus().toggleCodeBlock().run(),
      },
      {
        id: "hr",
        label: "分割线",
        hint: "Divider",
        run: () => editor.chain().focus().setHorizontalRule().run(),
      },
      {
        id: "image",
        label: "插入图片",
        hint: "Upload image",
        run: () =>
          document.getElementById("sgtx-article-image-input")?.click(),
      },
    ];
  }, [editor]);

  const filteredCommands = useMemo(() => {
    const q = slashFilter.trim().toLowerCase();
    if (!q) return slashCommands;
    return slashCommands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.id.includes(q)
    );
  }, [slashCommands, slashFilter]);

  useEffect(() => {
    if (!slashOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSlashOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSlashIndex((i) =>
          filteredCommands.length ? (i + 1) % filteredCommands.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSlashIndex((i) =>
          filteredCommands.length
            ? (i - 1 + filteredCommands.length) % filteredCommands.length
            : 0
        );
      } else if (e.key === "Enter" && filteredCommands[slashIndex]) {
        e.preventDefault();
        clearSlashTriggerAndRun(filteredCommands[slashIndex].run);
      }
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slashOpen, filteredCommands, slashIndex]);

  function moveTopBlock(fromIndex: number, toIndex: number) {
    if (!editor) return;
    const doc = editor.state.doc;
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= doc.childCount ||
      toIndex >= doc.childCount ||
      fromIndex === toIndex
    ) {
      return;
    }
    const nodes: PMNode[] = [];
    doc.forEach((child) => nodes.push(child));
    const [moved] = nodes.splice(fromIndex, 1);
    if (!moved) return;
    nodes.splice(toIndex, 0, moved);
    const tr = editor.state.tr.replaceWith(0, doc.content.size, nodes);
    editor.view.dispatch(tr);
    editor.commands.focus();
  }

  function handleBlockDragStart(e: React.DragEvent<HTMLButtonElement>) {
    if (!editor) return;
    const index = editor.state.selection.$from.depth >= 1
      ? editor.state.selection.$from.index(0)
      : 0;
    setDragFromIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  }

  function handleBlockDrop(e: React.DragEvent<HTMLDivElement>) {
    if (!editor) return;
    e.preventDefault();
    e.stopPropagation();
    const rawIndex =
      dragFromIndex ?? Number(e.dataTransfer.getData("text/plain"));
    if (!Number.isInteger(rawIndex)) return;
    const coords = editor.view.posAtCoords({
      left: e.clientX,
      top: e.clientY,
    });
    if (!coords) return;
    const resolved = editor.state.doc.resolve(coords.pos);
    const targetIndex =
      resolved.depth >= 1
        ? resolved.index(0)
        : Math.min(editor.state.doc.childCount - 1, 0);
    moveTopBlock(rawIndex, targetIndex);
    setDragFromIndex(null);
  }

  function moveCurrentTopBlock(direction: -1 | 1) {
    if (!editor) return;
    const { state, view } = editor;
    const { $from } = state.selection;
    if ($from.depth < 1) return;
    const index = $from.index(0);
    const parent = state.doc;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= parent.childCount) return;

    const nodes: Array<(typeof parent.content.content)[number]> = [];
    parent.forEach((child) => nodes.push(child));
    const moved = nodes[index];
    const swapped = nodes[targetIndex];
    if (!moved || !swapped) return;
    nodes[index] = swapped;
    nodes[targetIndex] = moved;

    const tr = state.tr.replaceWith(0, parent.content.size, nodes);
    view.dispatch(tr);
    editor.commands.focus();
  }

  function deleteCurrentTopBlock() {
    if (!editor) return;
    const { state, view } = editor;
    const { $from } = state.selection;
    if ($from.depth < 1 || state.doc.childCount <= 1) return;
    const pos = $from.before(1);
    const node = state.doc.nodeAt(pos);
    if (!node) return;
    view.dispatch(state.tr.delete(pos, pos + node.nodeSize));
    editor.commands.focus();
  }

  async function handleSave(targetStatus: "draft" | "published") {
    if (!editor) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        title,
        slug: slug || undefined,
        excerpt,
        doc: editor.getJSON(),
        status: targetStatus,
        visibility,
        allowedCircleIds,
        allowedUserIds,
      };
      const endpoint = articleId
        ? `/api/studio/articles/${articleId}`
        : "/api/studio/articles";
      const method = articleId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error ?? "保存失败");
        return;
      }

      setArticleId(data.article.id);
      setSlug(data.article.slug);
      setStatus(data.article.status);
      setFeedback(
        targetStatus === "published" ? "已发布并同步权限" : "已存为草稿"
      );
      if (!articleId) {
        router.replace(`/studio/articles/${data.article.id}?saved=${targetStatus}`);
      } else {
        router.refresh();
      }
    } catch {
      setFeedback("保存失败，请检查网络");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!articleId) return;
    if (!window.confirm("确定删除这篇文章吗？此操作不可撤销。")) return;
    const res = await fetch(`/api/studio/articles/${articleId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/studio/articles");
      router.refresh();
    } else {
      setFeedback("删除失败，请稍后重试");
    }
  }

  const memberOptions = members.filter((m) => m.role === "member");

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Manuscript Block Editor */}
      <div className="lg:col-span-8">
        <CollageFrame className="p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink-primary/30 pb-3">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className={`border border-ink-primary/40 p-1.5 ${
                  editor?.isActive("bold") ? "bg-skymist" : "bg-paper-base"
                }`}
                title="加粗"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className={`border border-ink-primary/40 p-1.5 ${
                  editor?.isActive("italic") ? "bg-skymist" : "bg-paper-base"
                }`}
                title="斜体"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleStrike().run()}
                className={`border border-ink-primary/40 p-1.5 ${
                  editor?.isActive("strike") ? "bg-skymist" : "bg-paper-base"
                }`}
                title="删除线"
              >
                <Strikethrough className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                className={`border border-ink-primary/40 p-1.5 ${
                  editor?.isActive("heading", { level: 1 })
                    ? "bg-skymist"
                    : "bg-paper-base"
                }`}
                title="大标题"
              >
                <Heading1 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`border border-ink-primary/40 p-1.5 ${
                  editor?.isActive("heading", { level: 2 })
                    ? "bg-skymist"
                    : "bg-paper-base"
                }`}
                title="小标题"
              >
                <Heading2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                className={`border border-ink-primary/40 p-1.5 ${
                  editor?.isActive("blockquote")
                    ? "bg-skymist"
                    : "bg-paper-base"
                }`}
                title="引用"
              >
                <Quote className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                className="border border-ink-primary/40 bg-paper-base p-1.5"
                title="无序列表"
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                className="border border-ink-primary/40 bg-paper-base p-1.5"
                title="有序列表"
              >
                <ListOrdered className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleTaskList().run()}
                className="border border-ink-primary/40 bg-paper-base p-1.5"
                title="待办清单"
              >
                <ListChecks className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
                className="border border-ink-primary/40 bg-paper-base p-1.5"
                title="代码块"
              >
                <Code className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().setHorizontalRule().run()}
                className="border border-ink-primary/40 bg-paper-base p-1.5"
                title="分割线"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="border border-ink-primary/40 bg-paper-base p-1.5"
                title="上传图片"
              >
                <ImagePlus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Block Reorder Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                draggable
                data-testid="block-drag-handle"
                onDragStart={handleBlockDragStart}
                onDragEnd={() => setDragFromIndex(null)}
                className="cursor-grab border border-ink-primary/40 bg-paper-aged p-1.5 active:cursor-grabbing"
                title="抓住拖动可排序当前块"
                aria-label="拖拽排序当前块"
              >
                <GripVertical className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveCurrentTopBlock(-1)}
                className="border border-ink-primary/40 bg-paper-aged p-1.5 font-mono text-[11px]"
                title="当前块上移"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveCurrentTopBlock(1)}
                className="border border-ink-primary/40 bg-paper-aged p-1.5 font-mono text-[11px]"
                title="当前块下移"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={deleteCurrentTopBlock}
                className="border border-ink-primary/40 bg-paper-aged p-1.5 text-ember"
                title="删除当前块"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <input
            id="sgtx-article-image-input"
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const url = await uploadImageFile(file);
              if (url && editor) {
                editor.chain().focus().setImage({ src: url }).run();
              }
            }}
          />

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="在这里写下文章标题…"
            className="mb-4 w-full border-b-2 border-ink-primary/30 bg-transparent pb-2 font-display text-4xl text-deepsea placeholder:text-ink-muted/50 focus:border-cobalt focus:outline-none"
          />

          {uploading && (
            <p className="mb-2 font-mono text-xs text-cobalt">
              正在压缩并加密存储图片…
            </p>
          )}

          <div
            ref={editorContainerRef}
            className="relative"
            onDragOverCapture={(e) => {
              if (dragFromIndex !== null) {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = "move";
              }
            }}
            onDropCapture={handleBlockDrop}
          >
            <EditorContent editor={editor} />

            {slashOpen && filteredCommands.length > 0 && (
              <div
                data-testid="slash-command-menu"
                style={{ top: `${slashPos.top}px`, left: `${slashPos.left}px` }}
                className="absolute z-30 w-64 border-2 border-ink-primary bg-paper-card p-1.5 collage-shadow"
              >
                <p className="px-2 py-1 font-mono text-[10px] uppercase text-ink-muted">
                  插入内容块 · /
                </p>
                {filteredCommands.map((cmd, idx) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => clearSlashTriggerAndRun(cmd.run)}
                    className={`flex w-full items-center justify-between px-2.5 py-1.5 text-left font-editorial text-sm ${
                      idx === slashIndex
                        ? "bg-cobalt text-paper-card"
                        : "hover:bg-skymist"
                    }`}
                  >
                    <span>{cmd.label}</span>
                    <span className="font-mono text-[10px] opacity-70">
                      {cmd.hint}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </CollageFrame>
      </div>

      {/* Right: Archive Drawer (Metadata & Visibility Policy) */}
      <div className="space-y-4 lg:col-span-4">
        <CollageFrame className="p-5">
          <div className="flex items-center justify-between">
            <StampBadge tone={status === "published" ? "leaf" : "sunny"}>
              {status === "published" ? "已发布" : "草稿箱"}
            </StampBadge>
            {articleId && status === "published" && (
              <a
                href={`/articles/${encodeURIComponent(slug)}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-deepsea underline"
              >
                前台查看 →
              </a>
            )}
          </div>

          {feedback && (
            <p className="mt-3 border border-cobalt bg-skymist px-3 py-1.5 font-mono text-xs text-deepsea">
              {feedback}
            </p>
          )}

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block font-mono text-xs">
                Slug（留空自动生成）
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="crooked-rain-notes"
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs">
                摘要（留空自动提取）
              </label>
              <textarea
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-xs"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs">
                可见权限（Visibility Policy）
              </label>
              <div className="space-y-1.5">
                {(
                  [
                    ["public", "公开（所有人含未登录访客）"],
                    ["private", "仅站主本人可见"],
                    ["restricted", "指定圈层 / 指定成员可见"],
                  ] as const
                ).map(([val, label]) => (
                  <label
                    key={val}
                    className={`flex cursor-pointer items-center gap-2 border px-2.5 py-1.5 font-mono text-xs ${
                      visibility === val
                        ? "border-ink-primary bg-skymist text-deepsea"
                        : "border-ink-primary/30 bg-paper-base"
                    }`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility === val}
                      onChange={() => setVisibility(val)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {visibility === "restricted" && (
              <div className="space-y-3 border-t border-dashed border-ink-primary/30 pt-3">
                <div>
                  <span className="mb-1 block font-mono text-[11px] text-ink-muted">
                    允许查看的圈层：
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {circles.length === 0 ? (
                      <span className="font-mono text-xs text-ink-muted">
                        暂无圈层
                      </span>
                    ) : (
                      circles.map((c) => {
                        const checked = allowedCircleIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              setAllowedCircleIds((prev) =>
                                checked
                                  ? prev.filter((x) => x !== c.id)
                                  : [...prev, c.id]
                              )
                            }
                            className={`border px-2 py-0.5 font-mono text-[11px] ${
                              checked
                                ? "border-ink-primary bg-cobalt text-paper-card"
                                : "border-ink-primary/35 bg-paper-base"
                            }`}
                          >
                            {c.name}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <div>
                  <span className="mb-1 block font-mono text-[11px] text-ink-muted">
                    额外白名单成员：
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {memberOptions.length === 0 ? (
                      <span className="font-mono text-xs text-ink-muted">
                        暂无成员
                      </span>
                    ) : (
                      memberOptions.map((m) => {
                        const checked = allowedUserIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              setAllowedUserIds((prev) =>
                                checked
                                  ? prev.filter((x) => x !== m.id)
                                  : [...prev, m.id]
                              )
                            }
                            className={`border px-2 py-0.5 font-mono text-[11px] ${
                              checked
                                ? "border-ink-primary bg-deepsea text-paper-card"
                                : "border-ink-primary/35 bg-paper-base"
                            }`}
                          >
                            {m.displayName}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("published")}
                className="inline-flex items-center justify-center gap-1.5 border-2 border-ink-primary bg-cobalt py-2 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1B2A41] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{saving ? "保存中..." : "发布文章"}</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("draft")}
                className="inline-flex items-center justify-center gap-1.5 border-2 border-ink-primary bg-paper-aged py-2 font-mono text-xs text-ink-primary disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>保存草稿</span>
              </button>
              {articleId && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="mt-2 inline-flex items-center justify-center gap-1 border border-ember py-1.5 font-mono text-xs text-ember"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>删除文章</span>
                </button>
              )}
            </div>
          </div>
        </CollageFrame>
      </div>
    </div>
  );
}

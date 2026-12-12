"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownRight, MessageSquare } from "lucide-react";
import type { CommentDto } from "@/modules/comments";
import type { ClientViewer } from "@/components/auth/TopRightAuthBar";
import { PavementFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export function ArticleCommentsSection({
  slug,
  viewer,
  initialComments,
}: {
  slug: string;
  viewer: ClientViewer | null;
  initialComments: CommentDto[];
}) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(
    null
  );
  const [guestName, setGuestName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(
        `/api/articles/${encodeURIComponent(slug)}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            body,
            guestName: viewer ? undefined : guestName,
            parentId: replyTo?.id ?? null,
            website,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "发表失败");
        return;
      }

      setBody("");
      setReplyTo(null);
      if (data.requiresModeration) {
        setNotice("你的留言已收到，站主审核通过后会贴在这里。");
      } else {
        setNotice("已发布留言。");
        const listRes = await fetch(
          `/api/articles/${encodeURIComponent(slug)}/comments`
        );
        if (listRes.ok) {
          setComments((await listRes.json()).comments);
        }
        router.refresh();
      }
    } catch {
      setError("网络请求失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-10" aria-label="文章评论区">
      <PavementFrame className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink-primary/40 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-purple-smoked" />
            <h2 className="font-display text-2xl text-purple-plum">
              页边留言 ({comments.length})
            </h2>
          </div>
          <span className="font-typewriter text-xs text-ink-muted">
            {viewer
              ? `以「${viewer.displayName}」身份直接发表`
              : "访客留言经站主审核后展示"}
          </span>
        </div>

        {/* Comment Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          {/* Honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          {replyTo && (
            <div className="flex items-center justify-between border border-purple-smoked bg-purple-mist px-3 py-1.5 font-mono text-xs text-purple-plum">
              <span>正在回复：{replyTo.name}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="underline"
              >
                取消回复
              </button>
            </div>
          )}

          {!viewer && (
            <div>
              <label className="mb-1 block font-mono text-xs text-ink-primary">
                你的署名
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="怎么称呼你？"
                className="w-full max-w-xs border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm focus:border-purple-smoked focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block font-mono text-xs text-ink-primary">
              写点想法
            </label>
            <textarea
              required
              rows={3}
              maxLength={1000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="留下一句读后感…"
              className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm focus:border-purple-smoked focus:outline-none"
            />
          </div>

          {error && (
            <p className="border border-pavement-rust bg-pavement-rust/10 px-3 py-1.5 font-mono text-xs text-pavement-rust">
              {error}
            </p>
          )}
          {notice && (
            <p className="border border-purple-smoked bg-purple-mist px-3 py-1.5 font-mono text-xs text-purple-plum">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1C1A21] disabled:opacity-60"
          >
            {submitting ? "递送中..." : replyTo ? "贴上回复" : "贴上留言"}
          </button>
        </form>

        {/* Comments List */}
        <div className="mt-7 space-y-4">
          {comments.length === 0 ? (
            <p className="font-typewriter text-xs text-ink-muted">
              还没有人写下页边注脚。
            </p>
          ) : (
            comments.map((c) => (
              <div
                key={c.id}
                className="border-2 border-ink-primary/80 bg-paper-base p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg text-purple-plum">
                      {c.authorDisplayName}
                    </span>
                    {c.authorRole === "owner" && (
                      <StampBadge tone="purple">站主</StampBadge>
                    )}
                    {c.authorRole === "member" && (
                      <StampBadge tone="silver">成员</StampBadge>
                    )}
                    <span className="font-mono text-[11px] text-ink-muted">
                      {new Date(c.createdAt).toLocaleString("zh-CN")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setReplyTo({ id: c.id, name: c.authorDisplayName })
                    }
                    className="inline-flex items-center gap-1 font-mono text-xs text-purple-smoked hover:underline"
                  >
                    <CornerDownRight className="h-3 w-3" />
                    <span>回复</span>
                  </button>
                </div>

                <p className="mt-2 whitespace-pre-wrap font-editorial text-sm leading-relaxed text-ink-primary">
                  {c.body}
                </p>

                {c.replies.length > 0 && (
                  <div className="mt-3 space-y-2 border-l-2 border-purple-dusk pl-4">
                    {c.replies.map((r) => (
                      <div
                        key={r.id}
                        className="border border-ink-primary/40 bg-paper-card p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base text-purple-plum">
                            {r.authorDisplayName}
                          </span>
                          {r.authorRole === "owner" && (
                            <StampBadge tone="purple">站主</StampBadge>
                          )}
                          {r.authorRole === "member" && (
                            <StampBadge tone="silver">成员</StampBadge>
                          )}
                          <span className="font-mono text-[11px] text-ink-muted">
                            {new Date(r.createdAt).toLocaleString("zh-CN")}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap font-editorial text-sm leading-relaxed text-ink-primary">
                          {r.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </PavementFrame>
    </section>
  );
}

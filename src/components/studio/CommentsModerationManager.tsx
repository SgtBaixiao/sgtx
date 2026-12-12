"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { OwnerCommentDto } from "@/modules/comments";
import { PavementFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export function CommentsModerationManager({
  initialComments,
}: {
  initialComments: OwnerCommentDto[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialComments);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  async function refresh() {
    const res = await fetch("/api/studio/comments");
    if (res.ok) {
      setItems((await res.json()).comments);
    }
    router.refresh();
  }

  async function handleAction(
    id: string,
    action: "approve" | "reject" | "delete"
  ) {
    if (action === "delete") {
      await fetch(`/api/studio/comments/${id}`, { method: "DELETE" });
    } else {
      await fetch(`/api/studio/comments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
    }
    await refresh();
  }

  const filtered =
    filter === "all" ? items : items.filter((c) => c.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "全部"],
            ["pending", "待审核"],
            ["approved", "已通过"],
            ["rejected", "已拒绝"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`border-2 border-ink-primary px-3 py-1 font-mono text-xs ${
              filter === k
                ? "bg-purple-smoked text-paper-card"
                : "bg-paper-card text-ink-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <PavementFrame className="p-8 text-center">
          <p className="font-editorial text-sm text-ink-muted">
            当前筛选下暂无评论。
          </p>
        </PavementFrame>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="border-2 border-ink-primary bg-paper-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StampBadge
                    tone={
                      c.status === "approved"
                        ? "olive"
                        : c.status === "pending"
                          ? "purple"
                          : "rust"
                    }
                  >
                    {c.status === "approved"
                      ? "已通过"
                      : c.status === "pending"
                        ? "待审核"
                        : "已拒绝"}
                  </StampBadge>
                  <span className="font-display text-lg text-purple-plum">
                    {c.authorDisplayName}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">
                    评论于{" "}
                    <Link
                      href={`/articles/${encodeURIComponent(c.articleSlug)}`}
                      className="underline"
                    >
                      《{c.articleTitle}》
                    </Link>
                  </span>
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  {new Date(c.createdAt).toLocaleString("zh-CN")}
                </span>
              </div>

              <p className="mt-2 whitespace-pre-wrap font-editorial text-sm text-ink-primary">
                {c.body}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {c.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => handleAction(c.id, "approve")}
                    className="border-2 border-ink-primary bg-purple-smoked px-3 py-1 font-mono text-xs text-paper-card"
                  >
                    审核通过
                  </button>
                )}
                {c.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => handleAction(c.id, "reject")}
                    className="border-2 border-ink-primary bg-paper-aged px-3 py-1 font-mono text-xs"
                  >
                    拒绝
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleAction(c.id, "delete")}
                  className="border border-pavement-rust px-3 py-1 font-mono text-xs text-pavement-rust"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

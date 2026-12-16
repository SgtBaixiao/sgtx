"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { OwnerLetterDto } from "@/modules/letters";
import { CollageFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export function LettersModerationManager({
  initialLetters,
}: {
  initialLetters: OwnerLetterDto[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialLetters);
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved_public" | "approved_private" | "rejected"
  >("all");
  const [replies, setReplies] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const l of initialLetters) {
      map[l.id] = l.ownerReply ?? "";
    }
    return map;
  });
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/studio/letters");
    if (res.ok) {
      const next: OwnerLetterDto[] = (await res.json()).letters;
      setItems(next);
      setReplies((prev) => {
        const copy = { ...prev };
        for (const l of next) {
          if (copy[l.id] === undefined) copy[l.id] = l.ownerReply ?? "";
        }
        return copy;
      });
    }
    router.refresh();
  }

  async function handleReview(
    id: string,
    status: "approved_public" | "approved_private" | "rejected"
  ) {
    setError(null);
    const res = await fetch(`/api/studio/letters/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        ownerReply: replies[id] ?? "",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "审核失败");
      return;
    }
    await refresh();
  }

  async function handleDelete(id: string) {
    if (!window.confirm("确定永久删除这封来信吗？")) return;
    const res = await fetch(`/api/studio/letters/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "删除来信失败");
      return;
    }
    await refresh();
  }

  const filtered =
    filter === "all" ? items : items.filter((l) => l.status === filter);

  return (
    <div className="space-y-5">
      {error && (
        <p className="border-2 border-ember bg-ember/10 px-4 py-2 font-mono text-xs text-ember">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "全部"],
            ["pending", "待审核"],
            ["approved_public", "已公开上墙"],
            ["approved_private", "已私密归档"],
            ["rejected", "已拒绝"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`border-2 border-ink-primary px-3 py-1 font-mono text-xs ${
              filter === k
                ? "bg-cobalt text-paper-card"
                : "bg-paper-card text-ink-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <CollageFrame className="p-8 text-center">
          <p className="font-editorial text-sm text-ink-muted">
            该状态下来信为空。
          </p>
        </CollageFrame>
      ) : (
        <div className="space-y-4">
          {filtered.map((l) => (
            <CollageFrame key={l.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StampBadge
                    tone={
                      l.status === "approved_public"
                        ? "leaf"
                        : l.status === "pending"
                          ? "cobalt"
                          : l.status === "approved_private"
                            ? "sunny"
                            : "ember"
                    }
                  >
                    {l.status === "pending"
                      ? "待审"
                      : l.status === "approved_public"
                        ? "已公开上墙"
                        : l.status === "approved_private"
                          ? "私密归档"
                          : "已拒绝"}
                  </StampBadge>
                  <span className="font-display text-xl text-deepsea">
                    {l.senderName}
                  </span>
                  {l.contact && (
                    <span className="font-mono text-xs text-ink-muted">
                      联系方式：{l.contact}
                    </span>
                  )}
                  <StampBadge tone={l.allowPublic ? "ink" : "ember"}>
                    {l.allowPublic ? "允许公开" : "仅限私信（禁止上墙）"}
                  </StampBadge>
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  {new Date(l.createdAt).toLocaleString("zh-CN")}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-wrap border border-ink-primary/25 bg-paper-base p-3.5 font-editorial text-sm leading-relaxed">
                {l.body}
              </p>

              <div className="mt-3">
                <label className="mb-1 block font-mono text-xs text-ink-muted">
                  站主公开回信（随「公开上墙」一并展示）
                </label>
                <textarea
                  rows={2}
                  value={replies[l.id] ?? ""}
                  onChange={(e) =>
                    setReplies((prev) => ({ ...prev, [l.id]: e.target.value }))
                  }
                  placeholder="写一句回信…"
                  className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!l.allowPublic}
                  onClick={() => handleReview(l.id, "approved_public")}
                  className="border-2 border-ink-primary bg-cobalt px-3 py-1.5 font-mono text-xs text-paper-card disabled:cursor-not-allowed disabled:opacity-40"
                >
                  通过并公开上墙
                </button>
                <button
                  type="button"
                  onClick={() => handleReview(l.id, "approved_private")}
                  className="border-2 border-ink-primary sunny-sheen px-3 py-1.5 font-mono text-xs text-ink-primary"
                >
                  仅私密归档
                </button>
                <button
                  type="button"
                  onClick={() => handleReview(l.id, "rejected")}
                  className="border-2 border-ink-primary bg-paper-aged px-3 py-1.5 font-mono text-xs"
                >
                  拒绝
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(l.id)}
                  className="border border-ember px-3 py-1.5 font-mono text-xs text-ember"
                >
                  删除
                </button>
              </div>
            </CollageFrame>
          ))}
        </div>
      )}
    </div>
  );
}

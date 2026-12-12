"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { AlbumSummaryDto } from "@/modules/albums";
import { PavementFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export function FengyingStudioList({
  initialAlbums,
}: {
  initialAlbums: AlbumSummaryDto[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/studio/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          visibility: "public",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/studio/fengying/${data.album.id}`);
        router.refresh();
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <PavementFrame className="p-5">
        <h2 className="font-display text-2xl text-purple-plum">
          新建「缝影」相册
        </h2>
        <form
          onSubmit={handleCreate}
          className="mt-4 flex flex-wrap items-end gap-3"
        >
          <div>
            <label className="mb-1 block font-mono text-xs">相册名称</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：十月的胶片"
              className="border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
            />
          </div>
          <div className="min-w-[220px] flex-1">
            <label className="mb-1 block font-mono text-xs">简介（可选）</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="一句关于这卷相片的话"
              className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1 border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{creating ? "创建中..." : "创建并上传照片"}</span>
          </button>
        </form>
      </PavementFrame>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {initialAlbums.map((a) => (
          <div
            key={a.id}
            className="border-2 border-ink-primary bg-paper-card p-4 collage-shadow-soft"
          >
            <div className="aspect-[4/3] overflow-hidden border border-ink-primary/60 bg-paper-aged">
              {a.coverMediaAssetId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/media/${a.coverMediaAssetId}?v=thumb`}
                  alt={a.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-mono text-xs text-ink-muted">
                  暂无封面照片
                </div>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <StampBadge tone={a.visibility === "public" ? "ink" : "purple"}>
                {a.visibility === "public"
                  ? "公开"
                  : a.visibility === "private"
                    ? "仅站主"
                    : "圈层/白名单"}
              </StampBadge>
              <span className="font-mono text-xs text-ink-muted">
                {a.photoCount} 张
              </span>
            </div>
            <h3 className="mt-2 font-display text-2xl text-purple-plum">
              {a.title}
            </h3>
            <div className="mt-3 flex gap-2">
              <Link
                href={`/studio/fengying/${a.id}`}
                className="flex-1 border-2 border-ink-primary bg-purple-mist py-1.5 text-center font-mono text-xs text-purple-plum"
              >
                管理照片与权限
              </Link>
              <Link
                href={`/fengying/${encodeURIComponent(a.slug)}`}
                className="border border-ink-primary bg-paper-base px-3 py-1.5 font-mono text-xs"
              >
                预览
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

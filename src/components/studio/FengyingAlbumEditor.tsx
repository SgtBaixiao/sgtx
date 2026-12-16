"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Star, Trash2, Upload } from "lucide-react";
import type { OwnerAlbumDetailDto } from "@/modules/albums";
import type { ResourceVisibility } from "@/modules/access";
import { CollageFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export function FengyingAlbumEditor({
  initialAlbum,
  circles,
  members,
}: {
  initialAlbum: OwnerAlbumDetailDto;
  circles: Array<{ id: string; name: string }>;
  members: Array<{ id: string; displayName: string; role: "owner" | "member" }>;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [album, setAlbum] = useState(initialAlbum);
  const [title, setTitle] = useState(initialAlbum.title);
  const [slug, setSlug] = useState(initialAlbum.slug);
  const [description, setDescription] = useState(initialAlbum.description);
  const [visibility, setVisibility] = useState<ResourceVisibility>(
    initialAlbum.visibility
  );
  const [allowedCircleIds, setAllowedCircleIds] = useState<string[]>(
    initialAlbum.allowedCircleIds
  );
  const [allowedUserIds, setAllowedUserIds] = useState<string[]>(
    initialAlbum.allowedUserIds
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function reloadAlbum() {
    const res = await fetch(`/api/studio/albums/${album.id}`);
    if (res.ok) {
      const next: OwnerAlbumDetailDto = (await res.json()).album;
      setAlbum(next);
    }
    router.refresh();
  }

  async function handleSaveMeta(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/studio/albums/${album.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          description,
          visibility,
          allowedCircleIds,
          allowedUserIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error ?? "保存失败");
        return;
      }
      setAlbum(data.album);
      setSlug(data.album.slug);
      setFeedback("已保存相册设置与权限");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      for (const f of Array.from(files)) {
        fd.append("files", f);
      }
      const res = await fetch(`/api/studio/albums/${album.id}/photos`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error ?? "上传失败");
        return;
      }
      setFeedback(`已上传 ${data.photos.length} 张照片并自动剥离 EXIF`);
      await reloadAlbum();
    } finally {
      setUploading(false);
    }
  }

  async function handleMovePhoto(idx: number, delta: -1 | 1) {
    const target = idx + delta;
    if (target < 0 || target >= album.photos.length) return;
    const ordered = [...album.photos];
    const [item] = ordered.splice(idx, 1);
    if (!item) return;
    ordered.splice(target, 0, item);

    const res = await fetch(`/api/studio/albums/${album.id}/photos`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        orderedPhotoIds: ordered.map((p) => p.id),
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "调整照片顺序失败");
      return;
    }
    await reloadAlbum();
  }

  async function handlePhotoMeta(
    photoId: string,
    payload: { caption?: string; takenAt?: string | null; setAsCover?: boolean }
  ) {
    const res = await fetch(`/api/studio/albums/${album.id}/photos`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "meta", photoId, ...payload }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "更新照片信息失败");
      return;
    }
    await reloadAlbum();
  }

  async function handleDeletePhoto(photoId: string) {
    if (!window.confirm("确定删除这张照片吗？对应图片文件也会被清理。")) return;
    const res = await fetch(
      `/api/studio/albums/${album.id}/photos?photoId=${encodeURIComponent(photoId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "删除照片失败");
      return;
    }
    await reloadAlbum();
  }

  async function handleDeleteAlbum() {
    if (!window.confirm("确定删除整本相册及其全部照片吗？此操作不可撤销。")) return;
    const res = await fetch(`/api/studio/albums/${album.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/studio/fengying");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "删除相册失败");
    }
  }

  const memberOptions = members.filter((m) => m.role === "member");

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="border-2 border-cobalt bg-skymist px-4 py-2 font-mono text-xs text-deepsea">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Metadata & Independent Visibility Policy */}
        <CollageFrame className="p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-deepsea">
              相册信息与独立权限
            </h2>
            <a
              href={`/fengying/${encodeURIComponent(album.slug)}`}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-cobalt underline"
            >
              前台预览 →
            </a>
          </div>

          <form onSubmit={handleSaveMeta} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block font-mono text-xs">相册名称</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs">相册简介</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs">
                独立查看权限（同时保护本相册全部图片文件）
              </label>
              <div className="space-y-1.5">
                {(
                  [
                    ["public", "公开（所有人含未登录）"],
                    ["private", "仅站主本人"],
                    ["restricted", "指定圈层 / 白名单成员"],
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
                      name="album-visibility"
                      checked={visibility === val}
                      onChange={() => setVisibility(val)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {visibility === "restricted" && (
              <div className="space-y-2 border-t border-dashed border-ink-primary/30 pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {circles.map((c) => {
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
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {memberOptions.map((m) => {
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
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 border-2 border-ink-primary bg-cobalt py-2 font-mono text-xs text-paper-card"
              >
                {saving ? "保存中..." : "保存相册设置"}
              </button>
              <button
                type="button"
                onClick={handleDeleteAlbum}
                className="border border-ember px-3 py-2 font-mono text-xs text-ember"
              >
                删除整本相册
              </button>
            </div>
          </form>
        </CollageFrame>

        {/* Right: Multi-Photo Upload & Photo Cards */}
        <div className="space-y-4 lg:col-span-7">
          <CollageFrame className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-deepsea">
                  上传与整理相片 ({album.photos.length})
                </h2>
                <p className="font-typewriter text-xs text-ink-muted">
                  自动生成 WebP 缩略图与大图，并剥离 EXIF 隐私信息。
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => handleUploadFiles(e.target.files)}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 border-2 border-ink-primary sunny-sheen px-4 py-2 font-mono text-xs text-ink-primary shadow-[2px_2px_0_#1B2A41]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "转码处理中..." : "批量上传照片"}</span>
              </button>
            </div>
          </CollageFrame>

          <div className="space-y-3">
            {album.photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="flex flex-col gap-3 border-2 border-ink-primary bg-paper-card p-3 sm:flex-row"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.thumbUrl}
                  alt={photo.caption || "photo"}
                  className="h-28 w-28 shrink-0 border border-ink-primary object-cover"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-ink-muted">
                        #{idx + 1}
                      </span>
                      {album.coverPhotoId === photo.id && (
                        <StampBadge tone="cobalt">当前封面</StampBadge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(idx, -1)}
                        className="border border-ink-primary/40 bg-paper-base p-1"
                        title="上移"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(idx, 1)}
                        className="border border-ink-primary/40 bg-paper-base p-1"
                        title="下移"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handlePhotoMeta(photo.id, { setAsCover: true })
                        }
                        className="border border-ink-primary/40 bg-paper-base p-1 text-cobalt"
                        title="设为封面"
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="border border-ember/60 bg-paper-base p-1 text-ember"
                        title="删除照片"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      defaultValue={photo.caption}
                      placeholder="照片配文（失焦保存）"
                      onBlur={(e) => {
                        if (e.target.value !== photo.caption) {
                          handlePhotoMeta(photo.id, {
                            caption: e.target.value,
                          });
                        }
                      }}
                      className="border border-ink-primary/60 bg-paper-base px-2.5 py-1 font-editorial text-xs"
                    />
                    <input
                      type="text"
                      defaultValue={photo.takenAt ?? ""}
                      placeholder="拍摄日期（如 2025.10）"
                      onBlur={(e) => {
                        if (e.target.value !== (photo.takenAt ?? "")) {
                          handlePhotoMeta(photo.id, {
                            takenAt: e.target.value,
                          });
                        }
                      }}
                      className="border border-ink-primary/60 bg-paper-base px-2.5 py-1 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

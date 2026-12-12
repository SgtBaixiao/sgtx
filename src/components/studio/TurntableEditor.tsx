"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Disc3, Upload } from "lucide-react";
import type { TurntableSlotDto } from "@/modules/turntable";
import { CorrugatedMat, PavementFrame, StampBadge } from "@/components/collage/CollagePrimitives";

export function TurntableEditor({
  initialSlots,
}: {
  initialSlots: TurntableSlotDto[];
}) {
  const router = useRouter();
  const [slots, setSlots] = useState(initialSlots);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function updateField(
    slotKey: "daily" | "weekly",
    field: keyof TurntableSlotDto,
    value: string | null
  ) {
    setSlots((prev) =>
      prev.map((s) => (s.slotKey === slotKey ? { ...s, [field]: value } : s))
    );
  }

  async function handleUploadCover(slotKey: "daily" | "weekly", file: File) {
    setNotice(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("scopeType", "turntable");
    fd.append("scopeId", slotKey);
    const res = await fetch("/api/studio/media/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (res.ok) {
      updateField(slotKey, "coverMediaId", data.asset.id);
      setNotice("封面已上传，记得点击保存唱片卡");
    } else {
      setNotice(data.error ?? "封面上传失败");
    }
  }

  async function handleSave(slot: TurntableSlotDto) {
    setSavingKey(slot.slotKey);
    setNotice(null);
    try {
      const res = await fetch("/api/studio/turntable", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotKey: slot.slotKey,
          labelTop: slot.labelTop,
          title: slot.title,
          artist: slot.artist,
          note: slot.note,
          coverMediaId: slot.coverMediaId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "保存失败");
        return;
      }
      setNotice(`已更新「${slot.labelTop}」唱片展位`);
      router.refresh();
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div className="border-2 border-purple-smoked bg-purple-mist px-4 py-2 font-mono text-xs text-purple-plum">
          {notice}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {slots.map((slot) => (
          <PavementFrame key={slot.slotKey} className="p-5">
            <div className="flex items-center justify-between">
              <StampBadge tone="purple">
                <Disc3 className="h-3 w-3" />
                <span>
                  {slot.slotKey === "daily" ? "今日唱片位" : "本周唱片位"}
                </span>
              </StampBadge>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <CorrugatedMat className="h-24 w-24 shrink-0">
                {slot.coverMediaId ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/media/${slot.coverMediaId}?v=thumb`}
                    alt={slot.title}
                    className="h-20 w-20 object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center bg-paper-aged font-mono text-[10px] text-ink-muted">
                    几何默认封面
                  </div>
                )}
              </CorrugatedMat>

              <div className="space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-ink-primary silver-sheen px-3 py-1.5 font-mono text-xs text-ink-primary">
                  <Upload className="h-3.5 w-3.5" />
                  <span>上传唱片封面</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadCover(slot.slotKey, f);
                    }}
                  />
                </label>
                {slot.coverMediaId && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField(slot.slotKey, "coverMediaId", null)
                    }
                    className="block font-mono text-[11px] text-pavement-rust underline"
                  >
                    恢复默认几何唱片封面
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block font-mono text-xs">顶部角标</label>
                <input
                  type="text"
                  value={slot.labelTop}
                  onChange={(e) =>
                    updateField(slot.slotKey, "labelTop", e.target.value)
                  }
                  className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs">唱片 / 曲目标题</label>
                <input
                  type="text"
                  value={slot.title}
                  onChange={(e) =>
                    updateField(slot.slotKey, "title", e.target.value)
                  }
                  className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs">音乐人 / 副标题</label>
                <input
                  type="text"
                  value={slot.artist}
                  onChange={(e) =>
                    updateField(slot.slotKey, "artist", e.target.value)
                  }
                  className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs">站主短评</label>
                <textarea
                  rows={2}
                  value={slot.note}
                  onChange={(e) =>
                    updateField(slot.slotKey, "note", e.target.value)
                  }
                  className="w-full border-2 border-ink-primary bg-paper-base px-3 py-1.5 font-editorial text-xs"
                />
              </div>

              <button
                type="button"
                disabled={savingKey === slot.slotKey}
                onClick={() => handleSave(slot)}
                className="w-full border-2 border-ink-primary bg-purple-smoked py-2 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1C1A21]"
              >
                {savingKey === slot.slotKey ? "保存中..." : "保存此唱片展位"}
              </button>
            </div>
          </PavementFrame>
        ))}
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PhotoDto } from "@/modules/albums";
import { CorrugatedMat, FoilTape } from "@/components/collage/CollagePrimitives";

export function FengyingLightboxGallery({ photos }: { photos: PhotoDto[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((i) =>
          i === null ? null : (i + 1) % photos.length
        );
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((i) =>
          i === null ? null : (i - 1 + photos.length) % photos.length
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, photos.length]);

  if (photos.length === 0) {
    return (
      <div className="border-2 border-dashed border-ink-primary/40 bg-paper-card p-12 text-center">
        <p className="font-editorial text-sm text-ink-muted">
          这本「缝影」相册里暂时还没有放进照片。
        </p>
      </div>
    );
  }

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      {/* Pinterest-style vintage staggered Polaroid / torn-paper masonry */}
      <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            style={{
              transform:
                idx % 3 === 0
                  ? "rotate(-1deg)"
                  : idx % 3 === 1
                    ? "rotate(0.8deg)"
                    : "rotate(-0.4deg)",
            }}
            className="collage-card-hover group relative block w-full break-inside-avoid border-2 border-ink-primary bg-paper-card p-3 text-left collage-shadow"
          >
            <FoilTape
              rotate={idx % 2 === 0 ? -4 : 4}
              className="absolute -top-2.5 left-1/2 -translate-x-1/2"
            />
            <div className="overflow-hidden border border-ink-primary/70 bg-paper-aged">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.thumbUrl}
                alt={photo.caption || `缝影 #${idx + 1}`}
                loading="lazy"
                className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>

            {(photo.caption || photo.takenAt) && (
              <div className="mt-2.5 px-0.5">
                {photo.caption && (
                  <p className="font-editorial text-xs leading-relaxed text-ink-primary">
                    {photo.caption}
                  </p>
                )}
                {photo.takenAt && (
                  <p className="mt-1 font-mono text-[10px] text-ink-muted">
                    {photo.takenAt}
                  </p>
                )}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Pavement CorrugatedMat Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-purple-plum/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CorrugatedMat>
              <div className="relative p-3 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-ink-muted">
                    {activeIndex + 1} / {photos.length}
                    {activePhoto.takenAt ? ` · ${activePhoto.takenAt}` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    className="border border-ink-primary bg-paper-aged p-1.5 hover:bg-purple-mist"
                    aria-label="关闭大图"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative flex max-h-[70vh] items-center justify-center bg-ink-primary/95 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activePhoto.displayUrl}
                    alt={activePhoto.caption || "缝影大图"}
                    className="max-h-[66vh] w-auto max-w-full object-contain"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-4">
                  <p className="font-editorial text-sm text-ink-primary">
                    {activePhoto.caption || "无题剪影"}
                  </p>

                  {photos.length > 1 && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex(
                            (activeIndex - 1 + photos.length) % photos.length
                          )
                        }
                        className="border-2 border-ink-primary bg-paper-aged p-1.5 hover:bg-purple-mist"
                        aria-label="上一张"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex((activeIndex + 1) % photos.length)
                        }
                        className="border-2 border-ink-primary bg-paper-aged p-1.5 hover:bg-purple-mist"
                        aria-label="下一张"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </CorrugatedMat>
          </div>
        </div>
      )}
    </>
  );
}

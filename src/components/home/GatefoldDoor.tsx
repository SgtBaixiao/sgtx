"use client";

import React, { useEffect, useRef, useState } from "react";
import { FoilTape } from "@/components/collage/CollagePrimitives";

export function GatefoldDoor({
  open,
  onStartOpen,
  onOpen,
}: {
  open: boolean;
  onStartOpen?: () => void;
  onOpen: () => void;
}) {
  const [dragOffset, setDragOffset] = useState(0);
  const [animatingOut, setAnimatingOut] = useState(false);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);

  function triggerOpen() {
    if (animatingOut) return;
    onStartOpen?.();
    setAnimatingOut(true);
    setTimeout(() => {
      onOpen();
      setAnimatingOut(false);
      setDragOffset(0);
    }, 420);
  }

  useEffect(() => {
    if (open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Enter") {
        e.preventDefault();
        triggerOpen();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, animatingOut]);

  if (open) return null;

  function handlePointerDown(e: React.PointerEvent) {
    draggingRef.current = true;
    startXRef.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!draggingRef.current) return;
    const delta = Math.abs(e.clientX - startXRef.current);
    setDragOffset(Math.min(delta, 160));
    if (delta > 90) {
      draggingRef.current = false;
      triggerOpen();
    }
  }

  function handlePointerUp() {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (dragOffset < 12) {
      // Treated as click
      triggerOpen();
    } else {
      setDragOffset(0);
    }
  }

  const wingShift = animatingOut ? 105 : Math.round((dragOffset / 160) * 28);

  return (
    <div
      data-testid="gatefold-door"
      className="fixed inset-0 z-50 overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="SgtX 俱乐部拉门"
    >
      {/* Left Origami Wing */}
      <div
        style={{
          transform: `translateX(-${wingShift}%)`,
          transition: animatingOut
            ? "transform 380ms steps(6, end)"
            : "transform 80ms steps(2, end)",
        }}
        className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-ink-primary bg-purple-smoked"
      >
        <svg
          viewBox="0 0 400 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <polygon points="0,0 260,0 180,260 220,520 120,800 0,800" fill="#3D2B56" />
          <polygon points="260,0 340,0 280,280 310,560 240,800 120,800 220,520 180,260" fill="#A697C4" />
          <polygon points="340,0 400,0 400,800 240,800 310,560 280,280" fill="#C5C9D1" />
          <polyline
            points="260,0 180,260 220,520 120,800"
            fill="none"
            stroke="#1C1A21"
            strokeWidth="3"
          />
          <polyline
            points="340,0 280,280 310,560 240,800"
            fill="none"
            stroke="#FAF7F0"
            strokeWidth="2.5"
          />
          <polyline
            points="0,290 140,250 220,295"
            fill="none"
            stroke="#FAF7F0"
            strokeWidth="2"
          />
        </svg>

        {/* Corner Sticker: GOOD EVENING */}
        <div
          style={{ transform: "rotate(-6deg)" }}
          className="sticker-twitch absolute left-8 top-8 border-2 border-ink-primary bg-paper-card px-4 py-3 collage-shadow sm:left-16 sm:top-12"
        >
          <p className="font-mono text-lg font-bold leading-tight text-ink-primary sm:text-xl">
            GOOD
            <br />
            EVENING
          </p>
          <p className="mt-0.5 font-display text-sm italic text-ink-muted">
            any time.
          </p>
        </div>

        {/* Hand-drawn Eye Doodle */}
        <svg
          viewBox="0 0 120 60"
          className="sticker-twitch absolute bottom-24 left-12 h-14 w-28 sm:left-24"
        >
          <path
            d="M8,30 Q60,-6 112,30 Q60,66 8,30 Z"
            fill="#FAF7F0"
            stroke="#1C1A21"
            strokeWidth="3"
          />
          <ellipse
            cx="60"
            cy="30"
            rx="16"
            ry="18"
            fill="#6B5B95"
            stroke="#1C1A21"
            strokeWidth="2.5"
          />
          <ellipse cx="60" cy="30" rx="5" ry="10" fill="#1C1A21" />
        </svg>
      </div>

      {/* Right Origami Wing */}
      <div
        style={{
          transform: `translateX(${wingShift}%)`,
          transition: animatingOut
            ? "transform 380ms steps(6, end)"
            : "transform 80ms steps(2, end)",
        }}
        className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-ink-primary bg-pavement-rust"
      >
        <svg
          viewBox="0 0 400 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <polygon points="0,0 130,0 90,260 150,530 70,800 0,800" fill="#C5C9D1" />
          <polygon points="130,0 260,0 210,270 270,540 190,800 70,800 150,530 90,260" fill="#A697C4" />
          <polygon points="260,0 400,0 400,800 190,800 270,540 210,270" fill="#7A2E2E" />
          <polyline
            points="130,0 90,260 150,530 70,800"
            fill="none"
            stroke="#1C1A21"
            strokeWidth="3"
          />
          <polyline
            points="260,0 210,270 270,540 190,800"
            fill="none"
            stroke="#1C1A21"
            strokeWidth="2.5"
          />
        </svg>

        {/* Hand-drawn Flower Doodle */}
        <svg
          viewBox="0 0 110 140"
          className="sticker-twitch absolute right-10 top-10 h-28 w-24 sm:right-24"
        >
          <path
            d="M55,66 Q58,100 44,132"
            fill="none"
            stroke="#1C1A21"
            strokeWidth="3"
          />
          <path
            d="M52,96 Q32,88 22,98"
            fill="none"
            stroke="#1C1A21"
            strokeWidth="2.5"
          />
          <circle cx="55" cy="24" r="14" fill="#FAF7F0" stroke="#1C1A21" strokeWidth="2.5" />
          <circle cx="78" cy="40" r="14" fill="#FAF7F0" stroke="#1C1A21" strokeWidth="2.5" />
          <circle cx="70" cy="64" r="14" fill="#FAF7F0" stroke="#1C1A21" strokeWidth="2.5" />
          <circle cx="40" cy="64" r="14" fill="#FAF7F0" stroke="#1C1A21" strokeWidth="2.5" />
          <circle cx="32" cy="40" r="14" fill="#FAF7F0" stroke="#1C1A21" strokeWidth="2.5" />
          <circle cx="55" cy="46" r="10" fill="#6B5B95" stroke="#1C1A21" strokeWidth="2.5" />
        </svg>

        {/* Sticker: 此处可以走神 */}
        <div
          style={{ transform: "rotate(7deg)" }}
          className="sticker-twitch absolute bottom-24 right-8 border-2 border-ink-primary bg-paper-card px-4 py-3 collage-shadow sm:right-20"
        >
          <p className="font-display text-2xl leading-tight text-ink-primary">
            此处
            <br />
            可以
            <br />
            <span className="text-pavement-rust">走神。</span>
          </p>
        </div>
      </div>

      {/* Center Pull Card */}
      <div
        style={{
          opacity: animatingOut ? 0 : 1,
          transform: animatingOut ? "scale(0.95)" : "rotate(-1deg)",
          transition: "opacity 240ms steps(3, end), transform 240ms steps(3, end)",
        }}
        className="relative z-10 flex h-full items-center justify-center px-4 pointer-events-none"
      >
        <div className="pointer-events-auto relative w-full max-w-md border-2 border-ink-primary bg-paper-card px-6 py-8 text-center collage-shadow sm:px-10 sm:py-10">
          <FoilTape
            rotate={-3}
            className="absolute -top-2.5 left-1/2 -translate-x-1/2"
          />
          <div className="pointer-events-none absolute inset-[5px] border border-dashed border-pavement-rust/70" />

          <div className="relative z-10">
            <p className="font-mono text-xs tracking-widest text-ink-muted">
              手工制作 · 随时入场
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[1.08] text-ink-primary sm:text-6xl">
              把这里
              <br />
              <span className="text-purple-smoked">拉开。</span>
            </h1>
            <p className="mt-3 font-editorial text-sm text-ink-muted">
              门在中间，风从两边来。
            </p>

            <button
              type="button"
              data-testid="gatefold-open-btn"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onClick={triggerOpen}
              className="silver-sheen collage-card-hover mt-6 flex w-full cursor-grab items-center justify-between border-2 border-ink-primary px-5 py-3 font-editorial text-sm font-medium text-ink-primary shadow-[3px_3px_0_#1C1A21] active:cursor-grabbing"
            >
              <span>←</span>
              <span>拉一下 / 点一下</span>
              <span>→</span>
            </button>

            <p className="mt-3 font-mono text-[11px] text-ink-muted">
              也可以按 Enter 入场
            </p>
          </div>
        </div>
      </div>

      <p className="pointer-events-none fixed bottom-4 left-1/2 z-10 -translate-x-1/2 font-mono text-[10px] tracking-[0.25em] text-paper-card/85">
        NO TICKET · NO TIME · JUST YOU · SgtX
      </p>
    </div>
  );
}

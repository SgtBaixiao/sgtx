"use client";

import React, { useEffect, useRef, useState } from "react";

export function GatefoldDoor({
  open,
  onStartOpen,
  onOpen,
}: {
  open: boolean;
  onStartOpen?: () => void;
  onOpen: () => void;
}) {
  const [dragPx, setDragPx] = useState(0);
  const [animatingOut, setAnimatingOut] = useState(false);
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const maxDragRef = useRef(0);

  function triggerOpen() {
    if (animatingOut) return;
    onStartOpen?.();
    setAnimatingOut(true);
    setTimeout(() => {
      onOpen();
      setAnimatingOut(false);
      setDragPx(0);
    }, 480);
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
    if (animatingOut) return;
    draggingRef.current = true;
    setDragging(true);
    startXRef.current = e.clientX;
    maxDragRef.current = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!draggingRef.current || animatingOut) return;
    const absDelta = Math.abs(e.clientX - startXRef.current);
    maxDragRef.current = Math.max(maxDragRef.current, absDelta);
    const clamped = Math.min(absDelta, 220);
    setDragPx(clamped);

    if (clamped >= 115) {
      draggingRef.current = false;
      setDragging(false);
      triggerOpen();
    }
  }

  function handlePointerUp() {
    if (!draggingRef.current || animatingOut) return;
    draggingRef.current = false;
    setDragging(false);

    if (maxDragRef.current <= 10) {
      triggerOpen();
      return;
    }

    if (dragPx >= 85) {
      triggerOpen();
    } else {
      setDragPx(0);
    }
  }

  const ratio = animatingOut ? 1 : Math.min(0.45, dragPx / 220);
  const scaleX = animatingOut ? 0.08 : 1 - ratio * 0.72;
  const shiftPct = animatingOut ? 102 : ratio * 46;

  return (
    <div
      data-testid="gatefold-door"
      className="fixed inset-0 z-50 overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="SgtX 幕帘"
    >
      {/* Top sunny curtain rod */}
      <div className="sunny-sheen absolute inset-x-0 top-0 z-30 flex h-5 items-center justify-between border-b-2 border-ink-primary px-6 shadow-md">
        <span className="h-2.5 w-2.5 rounded-full border border-ink-primary bg-tangerine" />
        <span className="h-1 w-full mx-4 bg-ink-primary/25" />
        <span className="h-2.5 w-2.5 rounded-full border border-ink-primary bg-tangerine" />
      </div>

      {/* Left Pleated Curtain Half */}
      <div
        style={{
          transformOrigin: "left center",
          transform: `translateX(-${shiftPct * 0.35}%) scaleX(${scaleX})`,
          transition: animatingOut
            ? "transform 440ms steps(6, end)"
            : dragging
              ? "none"
              : "transform 220ms steps(3, end)",
        }}
        className="curtain-pleats-blue absolute inset-y-0 left-0 w-1/2 border-r-[3px] border-ink-primary pt-5"
      >
        {/* Sunny curtain rings */}
        <div className="flex justify-around px-3 pt-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className="h-4 w-4 rounded-full border-[3px] border-sunsoft bg-transparent shadow-sm"
            />
          ))}
        </div>

        {/* Tangerine & sun vertical trim */}
        <div className="absolute inset-y-5 right-0 w-4 border-l-2 border-ink-primary bg-tangerine" />
        <div className="sunny-sheen absolute inset-y-5 right-4 w-1.5 border-l border-ink-primary" />
      </div>

      {/* Right Pleated Curtain Half */}
      <div
        style={{
          transformOrigin: "right center",
          transform: `translateX(${shiftPct * 0.35}%) scaleX(${scaleX})`,
          transition: animatingOut
            ? "transform 440ms steps(6, end)"
            : dragging
              ? "none"
              : "transform 220ms steps(3, end)",
        }}
        className="curtain-pleats-tangerine absolute inset-y-0 right-0 w-1/2 border-l-[3px] border-ink-primary pt-5"
      >
        {/* Sunny curtain rings */}
        <div className="flex justify-around px-3 pt-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className="h-4 w-4 rounded-full border-[3px] border-sunsoft bg-transparent shadow-sm"
            />
          ))}
        </div>

        {/* Deep sea & sun vertical trim */}
        <div className="absolute inset-y-5 left-0 w-4 border-r-2 border-ink-primary bg-deepsea" />
        <div className="sunny-sheen absolute inset-y-5 left-4 w-1.5 border-r border-ink-primary" />
      </div>

      {/* Center Minimal Poster Pull Control */}
      <div
        style={{
          opacity: animatingOut ? 0 : 1,
          transition: "opacity 220ms steps(3, end)",
        }}
        className="pointer-events-none relative z-20 flex h-full flex-col items-center justify-center px-4"
      >
        {/* Poster SgtX Centerpiece */}
        <div className="pointer-events-auto relative flex flex-col items-center">
          <div
            aria-hidden="true"
            className="absolute -inset-x-8 -inset-y-6 -z-10 rotate-1 rounded-[2rem] border-2 border-dashed border-ink-primary/55 bg-paper-card/85 shadow-[6px_7px_0_rgba(27,42,65,0.28)] backdrop-blur-[1px]"
          />
          <div
            aria-hidden="true"
            className="absolute -left-10 -top-9 h-8 w-8 rounded-full border-2 border-ink-primary bg-leaf/80"
          />
          <div
            aria-hidden="true"
            className="absolute -right-9 top-6 h-5 w-5 rotate-45 border-2 border-ink-primary bg-tangerine/80"
          />
          <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-cobalt">
            A BRIGHT LITTLE PLACE · Sgt.X
          </p>
          <div className="mb-7 flex items-baseline gap-1 select-none">
            <span
              style={{ transform: "rotate(-6deg)" }}
              className="inline-block bg-paper-card px-3 py-1 font-display text-6xl font-extrabold text-deepsea shadow-[4px_4px_0_#C2410C] border-2 border-ink-primary sm:text-8xl"
            >
              S
            </span>
            <span
              style={{ transform: "translateY(10px) rotate(4deg)" }}
              className="sunny-sheen inline-block px-2.5 py-0.5 font-poster text-5xl font-bold italic text-ink-primary shadow-[3px_3px_0_#1B2A41] border-2 border-ink-primary sm:text-7xl"
            >
              g
            </span>
            <span
              style={{ transform: "translateY(-8px) rotate(-3deg)" }}
              className="inline-block bg-tangerine px-2.5 py-1 font-display text-6xl font-extrabold text-paper-card shadow-[4px_4px_0_#1B2A41] border-2 border-ink-primary sm:text-8xl"
            >
              t
            </span>
            <span
              style={{ transform: "rotate(5deg)" }}
              className="inline-block bg-deepsea px-3 py-1 font-display text-7xl font-extrabold text-sunsoft shadow-[5px_5px_0_#C2410C] border-2 border-ink-primary sm:text-9xl"
            >
              X
            </span>
          </div>

          <button
            type="button"
            data-testid="gatefold-open-btn"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="sunny-sheen collage-card-hover flex min-w-[240px] cursor-grab items-center justify-between gap-6 border-2 border-ink-primary px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-ink-primary shadow-[4px_4px_0_#1B2A41] active:cursor-grabbing"
          >
            <span className="text-tangerine">←</span>
            <span>{dragPx > 12 ? "拉开帘幕" : "拉开"}</span>
            <span className="text-deepsea">→</span>
          </button>
          <p className="mt-4 font-typewriter text-[11px] text-ink-muted">
            点击、拖动，或按 Enter 把帘幕拉开。
          </p>
        </div>
      </div>
    </div>
  );
}

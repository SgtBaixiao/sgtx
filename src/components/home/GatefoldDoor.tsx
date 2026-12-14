"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BoilFrame,
  FoilTape,
  SilverPaperclip,
  WaxSeal,
} from "@/components/collage/CollagePrimitives";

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
    }, 440);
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
    startXRef.current = e.clientX;
    maxDragRef.current = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!draggingRef.current || animatingOut) return;
    const rawDelta = e.clientX - startXRef.current;
    const absDelta = Math.abs(rawDelta);
    maxDragRef.current = Math.max(maxDragRef.current, absDelta);
    const clamped = Math.min(absDelta, 200);
    setDragPx(clamped);

    if (clamped >= 110) {
      draggingRef.current = false;
      triggerOpen();
    }
  }

  function handlePointerUp() {
    if (!draggingRef.current || animatingOut) return;
    draggingRef.current = false;

    if (maxDragRef.current <= 10) {
      // Crisp click
      triggerOpen();
      return;
    }

    if (dragPx >= 85) {
      triggerOpen();
    } else {
      // Snap back cleanly in stepped frames
      setDragPx(0);
    }
  }

  const wingShift = animatingOut
    ? 106
    : Math.min(48, Math.round((dragPx / 180) * 48));
  const pullProgress = Math.min(1, dragPx / 110);

  return (
    <div
      data-testid="gatefold-door"
      className="fixed inset-0 z-50 overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="SgtX 俱乐部拉门"
    >
      {/* Left Origami Collage Wing (Deep Plum + Smoked Purple + Foil Silver + Crimson) */}
      <div
        style={{
          transform: `translateX(-${wingShift}%)`,
          transition: animatingOut
            ? "transform 400ms steps(5, end)"
            : draggingRef.current
              ? "none"
              : "transform 220ms steps(3, end)",
        }}
        className="absolute inset-y-0 left-0 w-1/2 border-r-[3px] border-ink-primary bg-purple-plum"
      >
        <svg
          viewBox="0 0 400 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="foil-left" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F1F3F6" />
              <stop offset="35%" stopColor="#A5ACB9" />
              <stop offset="65%" stopColor="#E4E7EE" />
              <stop offset="100%" stopColor="#828996" />
            </linearGradient>
            <pattern id="dots-left" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="1.5" fill="#18141E" opacity="0.28" />
            </pattern>
          </defs>
          {/* Deep Plum base */}
          <polygon points="0,0 230,0 155,250 205,520 105,800 0,800" fill="#2E1B47" />
          {/* Crimson Indie torn wedge */}
          <polygon points="150,0 250,0 185,260 230,510 130,800 85,800 180,520 135,250" fill="#C82829" />
          {/* Smoked Purple fold */}
          <polygon points="245,0 335,0 275,280 315,560 235,800 130,800 230,510 185,260" fill="#6B4E9B" />
          {/* Metallic Foil Silver seam */}
          <polygon points="335,0 400,0 400,800 235,800 315,560 275,280" fill="url(#foil-left)" />
          <polygon points="335,0 400,0 400,800 235,800 315,560 275,280" fill="url(#dots-left)" />
          {/* Hand-drawn fold seams */}
          <polyline
            points="230,0 155,250 205,520 105,800"
            fill="none"
            stroke="#18141E"
            strokeWidth="3.2"
          />
          <polyline
            points="335,0 275,280 315,560 235,800"
            fill="none"
            stroke="#18141E"
            strokeWidth="3"
          />
          <polyline
            points="0,310 135,255 235,305"
            fill="none"
            stroke="#FAF5EA"
            strokeWidth="2.2"
          />
        </svg>

        {/* Pasted Ticket: GOOD EVENING */}
        <div
          style={{ transform: "rotate(-6deg)" }}
          className="collage-boil torn-drop-shadow absolute left-6 top-8 sm:left-14 sm:top-12"
        >
          <div className="torn-edge-a relative bg-paper-card px-5 py-3.5">
            <FoilTape
              variant="crimson"
              rotate={-4}
              className="absolute -top-2 right-3"
            />
            <p className="font-mono text-lg font-bold leading-tight text-ink-primary sm:text-xl">
              GOOD
              <br />
              EVENING
            </p>
            <p className="mt-0.5 font-display text-sm italic text-crimson-indie">
              any time.
            </p>
          </div>
        </div>

        {/* 6fps Boiling Eye Doodle */}
        <svg
          viewBox="0 0 130 68"
          className="sticker-twitch absolute bottom-24 left-10 h-16 w-32 sm:left-24"
        >
          <path
            d="M8,34 Q65,-6 122,34 Q65,74 8,34 Z"
            fill="#FAF5EA"
            stroke="#18141E"
            strokeWidth="3"
          />
          <ellipse
            cx="65"
            cy="34"
            rx="18"
            ry="19"
            fill="#6B4E9B"
            stroke="#18141E"
            strokeWidth="2.5"
          />
          <circle cx="65" cy="34" r="9" fill="#C82829" />
          <ellipse cx="65" cy="34" rx="4" ry="8" fill="#18141E" />
        </svg>
      </div>

      {/* Right Origami Collage Wing (Foil Silver + Dusk Lilac + Crimson + Plum) */}
      <div
        style={{
          transform: `translateX(${wingShift}%)`,
          transition: animatingOut
            ? "transform 400ms steps(5, end)"
            : draggingRef.current
              ? "none"
              : "transform 220ms steps(3, end)",
        }}
        className="absolute inset-y-0 right-0 w-1/2 border-l-[3px] border-ink-primary bg-crimson-indie"
      >
        <svg
          viewBox="0 0 400 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="foil-right" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ECEFF4" />
              <stop offset="40%" stopColor="#9FA6B3" />
              <stop offset="72%" stopColor="#F5F7FA" />
              <stop offset="100%" stopColor="#7A818E" />
            </linearGradient>
          </defs>
          <polygon points="0,0 130,0 85,260 145,530 65,800 0,800" fill="url(#foil-right)" />
          <polygon points="130,0 245,0 195,270 255,540 175,800 65,800 145,530 85,260" fill="#B9A8D6" />
          <polygon points="245,0 400,0 400,800 175,800 255,540 195,270" fill="#C82829" />
          <polygon points="315,0 400,0 400,800 265,800 325,520 280,250" fill="#2E1B47" opacity="0.88" />
          <polyline
            points="130,0 85,260 145,530 65,800"
            fill="none"
            stroke="#18141E"
            strokeWidth="3"
          />
          <polyline
            points="245,0 195,270 255,540 175,800"
            fill="none"
            stroke="#18141E"
            strokeWidth="3"
          />
          <polyline
            points="195,270 400,220"
            fill="none"
            stroke="#FAF5EA"
            strokeWidth="2.2"
            strokeDasharray="8 5"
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
            stroke="#FAF5EA"
            strokeWidth="3"
          />
          <circle cx="55" cy="24" r="14" fill="#FAF5EA" stroke="#18141E" strokeWidth="2.5" />
          <circle cx="78" cy="40" r="14" fill="#D4D8E0" stroke="#18141E" strokeWidth="2.5" />
          <circle cx="70" cy="64" r="14" fill="#FAF5EA" stroke="#18141E" strokeWidth="2.5" />
          <circle cx="40" cy="64" r="14" fill="#D4D8E0" stroke="#18141E" strokeWidth="2.5" />
          <circle cx="32" cy="40" r="14" fill="#FAF5EA" stroke="#18141E" strokeWidth="2.5" />
          <circle cx="55" cy="46" r="10" fill="#C82829" stroke="#18141E" strokeWidth="2.5" />
        </svg>

        {/* Torn Sticker: 此处可以走神 */}
        <div
          style={{ transform: "rotate(6deg)" }}
          className="collage-boil torn-drop-shadow absolute bottom-24 right-8 sm:right-20"
        >
          <SilverPaperclip
            rotate={18}
            className="absolute -top-6 right-3 z-20"
          />
          <div className="torn-edge-b bg-paper-card px-5 py-3.5">
            <p className="font-display text-2xl leading-tight text-ink-primary">
              此处
              <br />
              可以
              <br />
              <span className="text-crimson-indie">走神。</span>
            </p>
          </div>
        </div>
      </div>

      {/* Center Interactive Pull Card with 6fps Boiling Lines */}
      <div
        style={{
          opacity: animatingOut ? 0 : 1,
          transform: animatingOut
            ? "scale(0.92) rotate(-3deg)"
            : `rotate(${(-1.2 + pullProgress * 2.4).toFixed(2)}deg) scale(${
                1 - pullProgress * 0.03
              })`,
          transition: animatingOut
            ? "opacity 240ms steps(3, end), transform 240ms steps(3, end)"
            : "none",
        }}
        className="pointer-events-none relative z-10 flex h-full items-center justify-center px-4"
      >
        <div className="pointer-events-auto relative w-full max-w-md bg-paper-card px-6 py-8 text-center collage-shadow sm:px-10 sm:py-10">
          <BoilFrame stroke="#18141E" accentStroke="#C82829" />
          <FoilTape
            variant="silver"
            rotate={-3}
            className="absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
          />
          <WaxSeal label="X" className="absolute -bottom-4 -right-3 z-20" />

          <div className="relative z-10">
            <p className="font-mono text-xs tracking-widest text-purple-smoked">
              手工制作 · 随时入场
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[1.08] text-ink-primary sm:text-6xl">
              把这里
              <br />
              <span className="text-crimson-indie">拉</span>
              <span className="text-purple-smoked">开。</span>
            </h1>
            <p className="mt-3 font-editorial text-sm text-ink-muted">
              门在中间，风从两边来。
            </p>

            {/* Real Drag + Click Handle */}
            <button
              type="button"
              data-testid="gatefold-open-btn"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="silver-sheen collage-card-hover mt-6 flex w-full cursor-grab items-center justify-between border-2 border-ink-primary px-5 py-3 font-editorial text-sm font-semibold text-ink-primary shadow-[3px_3px_0_#18141E] active:cursor-grabbing"
            >
              <span className="text-crimson-indie">←</span>
              <span>
                {dragPx > 14 ? "继续拉开…" : "拉一下 / 点一下"}
              </span>
              <span className="text-purple-plum">→</span>
            </button>

            <p className="mt-3 font-mono text-[11px] text-ink-muted">
              向左或向右拖拽拉门 · 也可以按 Enter 入场
            </p>
          </div>
        </div>
      </div>

      <p className="pointer-events-none fixed bottom-4 left-1/2 z-10 -translate-x-1/2 bg-ink-primary/80 px-3 py-1 font-mono text-[10px] tracking-[0.22em] text-paper-card">
        NO TICKET · NO TIME · JUST YOU · SgtX
      </p>
    </div>
  );
}

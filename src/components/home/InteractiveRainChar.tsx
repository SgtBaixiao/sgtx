"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function getReducedMotionServerSnapshot() {
  return false;
}

const BLUE_SHADES = [
  "#1D4ED8", // royal rain blue
  "#2563EB", // cobalt blue
  "#0284C7", // sky indigo
  "#38BDF8", // pale glacier blue
  "#60A5FA", // soft rain blue
  "#1E3A8A", // deep storm blue
];

interface Raindrop {
  id: number;
  x: number;
  y: number;
  startY: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
}

interface SplashDot {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

function pickBlue(): string {
  return BLUE_SHADES[Math.floor(Math.random() * BLUE_SHADES.length)]!;
}

export function InteractiveRainChar({ active }: { active: boolean }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const [dragging, setDragging] = useState(false);
  const [dotColors, setDotColors] = useState<[string, string, string, string]>([
    "#1B2A41",
    "#1B2A41",
    "#1B2A41",
    "#1B2A41",
  ]);
  const [dotsDetached, setDotsDetached] = useState(false);
  const [drops, setDrops] = useState<Raindrop[]>([]);
  const [splashes, setSplashes] = useState<SplashDot[]>([]);

  const posRef = useRef({ x: 240, y: 180 });
  const velRef = useRef({ vx: 0.75, vy: 0.45 });
  const draggingRef = useRef(false);
  const longPressTimerRef = useRef<number | null>(null);
  const pointerDownTimeRef = useRef(0);
  const pointerStartRef = useRef({ x: 0, y: 0 });
  const dragOffsetRef = useRef({ dx: 0, dy: 0 });
  const dropsRef = useRef<Raindrop[]>([]);
  const splashesRef = useRef<SplashDot[]>([]);
  const nextIdRef = useRef(1);
  const dripIntervalRef = useRef<number | null>(null);

  // Initialize random start position once active
  useEffect(() => {
    if (!active) return;
    const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const initX = Math.max(40, Math.min(vw - 140, vw * (0.62 + Math.random() * 0.24)));
    const initY = Math.max(90, Math.min(vh - 220, vh * (0.42 + Math.random() * 0.22)));
    posRef.current = { x: initX, y: initY };
    velRef.current = {
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.65 + Math.random() * 0.45),
      vy: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.35),
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPos({ x: initX, y: initY });
  }, [active]);

  // Physics loop: random roaming + raindrop gravity + ticket edge collision shatter
  useEffect(() => {
    if (!active || reducedMotion) return;
    let rafId = 0;

    function getCollisionEdges(): Array<{ top: number; left: number; right: number }> {
      const edges: Array<{ top: number; left: number; right: number }> = [];
      const els = document.querySelectorAll('[data-rain-edge="1"]');
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          edges.push({ top: r.top, left: r.left, right: r.right });
        }
      });
      edges.push({
        top: window.innerHeight - 6,
        left: 0,
        right: window.innerWidth,
      });
      return edges;
    }

    function step() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // 1. Roam when not dragging
      if (!draggingRef.current) {
        let nx = posRef.current.x + velRef.current.vx;
        let ny = posRef.current.y + velRef.current.vy;

        if (nx <= 20 || nx >= vw - 116) {
          velRef.current.vx *= -1;
          nx = Math.max(20, Math.min(vw - 116, nx));
        }
        if (ny <= 72 || ny >= vh - 140) {
          velRef.current.vy *= -1;
          ny = Math.max(72, Math.min(vh - 140, ny));
        }

        // Occasional gentle random nudge
        if (Math.random() < 0.015) {
          velRef.current.vx += (Math.random() - 0.5) * 0.25;
          velRef.current.vy += (Math.random() - 0.5) * 0.2;
          velRef.current.vx = Math.max(-1.4, Math.min(1.4, velRef.current.vx));
          velRef.current.vy = Math.max(-0.9, Math.min(0.9, velRef.current.vy));
        }

        posRef.current = { x: nx, y: ny };
        setPos({ x: nx, y: ny });
      }

      // 2. Raindrops physics + edge shatter
      if (dropsRef.current.length > 0 || splashesRef.current.length > 0) {
        const edges = getCollisionEdges();
        const survivingDrops: Raindrop[] = [];
        const newSplashes: SplashDot[] = [];

        for (const d of dropsRef.current) {
          const nextVy = Math.min(11, d.vy + 0.32);
          const nextX = d.x + d.vx;
          const nextY = d.y + nextVy;

          let hitY: number | null = null;
          for (const edge of edges) {
            if (
              d.startY < edge.top - 6 &&
              d.y <= edge.top &&
              nextY >= edge.top &&
              nextX >= edge.left &&
              nextX <= edge.right
            ) {
              hitY = edge.top;
              break;
            }
          }

          if (hitY !== null || nextY >= vh - 4) {
            const impactY = hitY ?? vh - 4;
            // Shatter into 4 tiny blue droplets ("被打落")
            for (let k = 0; k < 4; k++) {
              newSplashes.push({
                id: nextIdRef.current++,
                x: nextX,
                y: impactY - 2,
                vx: (k - 1.5) * 1.6 + (Math.random() - 0.5) * 0.8,
                vy: -2.1 - Math.random() * 2.2,
                color: d.color,
                life: 1,
              });
            }
          } else {
            survivingDrops.push({
              ...d,
              x: nextX,
              y: nextY,
              vy: nextVy,
            });
          }
        }

        dropsRef.current = survivingDrops;

        const nextSplashes: SplashDot[] = [];
        for (const s of [...splashesRef.current, ...newSplashes]) {
          const nextLife = s.life - 0.055;
          if (nextLife > 0) {
            nextSplashes.push({
              ...s,
              x: s.x + s.vx,
              y: s.y + s.vy,
              vy: s.vy + 0.24,
              life: nextLife,
            });
          }
        }
        splashesRef.current = nextSplashes;

        setDrops([...survivingDrops]);
        setSplashes([...nextSplashes]);
      }

      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  function spawnFourDotDrops() {
    const blues: [string, string, string, string] = [
      pickBlue(),
      pickBlue(),
      pickBlue(),
      pickBlue(),
    ];
    setDotColors(blues);
    setDotsDetached(true);

    const { x, y } = posRef.current;
    // Exact offsets matching the 4 inner dots of the 96x96 「雨」SVG
    const offsets = [
      { ox: 34, oy: 49 },
      { ox: 34, oy: 66 },
      { ox: 62, oy: 49 },
      { ox: 62, oy: 66 },
    ];

    const spawned: Raindrop[] = offsets.map((o, idx) => ({
      id: nextIdRef.current++,
      x: x + o.ox,
      y: y + o.oy,
      startY: y + o.oy,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 1.8 + idx * 0.35,
      color: blues[idx]!,
      size: 6,
    }));

    dropsRef.current = [...dropsRef.current, ...spawned];
    setDrops(dropsRef.current);

    setTimeout(() => {
      setDotsDetached(false);
      setDotColors(["#1B2A41", "#1B2A41", "#1B2A41", "#1B2A41"]);
    }, 520);
  }

  function spawnSlowDrip() {
    const { x, y } = posRef.current;
    const dropX = x + 22 + Math.random() * 52;
    const dropY = y + 78;
    const drop: Raindrop = {
      id: nextIdRef.current++,
      x: dropX,
      y: dropY,
      startY: dropY,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 1.5,
      color: pickBlue(),
      size: 5,
    };
    dropsRef.current = [...dropsRef.current, drop];
    setDrops(dropsRef.current);
  }

  function clearTimers() {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (dripIntervalRef.current !== null) {
      window.clearInterval(dripIntervalRef.current);
      dripIntervalRef.current = null;
    }
  }

  function handlePointerDown(e: React.PointerEvent) {
    e.stopPropagation();
    pointerDownTimeRef.current = Date.now();
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    dragOffsetRef.current = {
      dx: e.clientX - posRef.current.x,
      dy: e.clientY - posRef.current.y,
    };

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    // Long press (>220ms) activates drag + slow rain
    longPressTimerRef.current = window.setTimeout(() => {
      draggingRef.current = true;
      setDragging(true);
      spawnSlowDrip();
      dripIntervalRef.current = window.setInterval(spawnSlowDrip, 190);
    }, 220);
  }

  function handlePointerMove(e: React.PointerEvent) {
    const moved = Math.hypot(
      e.clientX - pointerStartRef.current.x,
      e.clientY - pointerStartRef.current.y
    );
    if (!draggingRef.current && moved > 10 && longPressTimerRef.current !== null) {
      // If user immediately drags past threshold, enter drag mode cleanly
      clearTimers();
      draggingRef.current = true;
      setDragging(true);
      spawnSlowDrip();
      dripIntervalRef.current = window.setInterval(spawnSlowDrip, 190);
    }

    if (draggingRef.current) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const nx = Math.max(8, Math.min(vw - 104, e.clientX - dragOffsetRef.current.dx));
      const ny = Math.max(12, Math.min(vh - 104, e.clientY - dragOffsetRef.current.dy));
      posRef.current = { x: nx, y: ny };
      setPos({ x: nx, y: ny });
    }
  }

  function handlePointerUp(e: React.PointerEvent) {
    e.stopPropagation();
    const elapsed = Date.now() - pointerDownTimeRef.current;
    const moved = Math.hypot(
      e.clientX - pointerStartRef.current.x,
      e.clientY - pointerStartRef.current.y
    );

    const wasDragging = draggingRef.current;
    clearTimers();
    draggingRef.current = false;
    setDragging(false);

    if (!wasDragging && elapsed < 240 && moved <= 10) {
      spawnFourDotDrops();
    }
  }

  if (!active || !pos) return null;

  return (
    <>
      {/* Non-blocking physics layer for falling blue raindrops & edge splashes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      >
        {drops.map((d) => (
          <span
            key={d.id}
            style={{
              left: `${d.x}px`,
              top: `${d.y}px`,
              width: `${d.size}px`,
              height: `${d.size * 1.8}px`,
              backgroundColor: d.color,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink-primary/40 shadow-sm"
          />
        ))}

        {splashes.map((s) => (
          <span
            key={s.id}
            style={{
              left: `${s.x}px`,
              top: `${s.y}px`,
              opacity: s.life,
              backgroundColor: s.color,
            }}
            className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          />
        ))}
      </div>

      {/* Interactive Poster 「雨」 Character */}
      <button
        type="button"
        data-testid="interactive-rain-char"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          touchAction: "none",
        }}
        aria-label="雨"
        className={`fixed z-30 select-none focus:outline-none ${
          dragging
            ? "cursor-grabbing scale-110 border-2 border-dashed border-slateblue bg-skymist/40"
            : "cursor-pointer hover:scale-105"
        }`}
      >
        <svg viewBox="0 0 96 96" className="h-24 w-24 drop-shadow-[3px_3px_0_rgba(31,111,216,0.35)]">
          {/* Outer poster strokes of 「雨」 */}
          {/* Top horizontal bar */}
          <path d="M16,18 L80,15" stroke="#1B2A41" strokeWidth="6.5" strokeLinecap="square" />
          {/* Left vertical */}
          <path d="M18,34 L20,82" stroke="#1B2A41" strokeWidth="6" strokeLinecap="square" />
          {/* Top-down outer arch */}
          <path
            d="M18,35 L78,32 L76,78 Q75,84 67,80"
            fill="none"
            stroke="#1B2A41"
            strokeWidth="6"
            strokeLinejoin="miter"
          />
          {/* Center vertical spine */}
          <path d="M48,18 L48,83" stroke="#1B2A41" strokeWidth="6" strokeLinecap="square" />

          {/* Four independent inner rain dots */}
          <g
            style={{
              opacity: dotsDetached ? 0.15 : 1,
              transition: "opacity 180ms steps(2, end)",
            }}
          >
            <path d="M30,45 L38,53" stroke={dotColors[0]} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M30,62 L38,70" stroke={dotColors[1]} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M58,45 L66,53" stroke={dotColors[2]} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M58,62 L66,70" stroke={dotColors[3]} strokeWidth="5.5" strokeLinecap="round" />
          </g>
        </svg>
      </button>
    </>
  );
}

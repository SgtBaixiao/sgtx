"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DoorOpen, X } from "lucide-react";
import { TopRightAuthBar, type ClientViewer } from "@/components/auth/TopRightAuthBar";
import {
  CorrugatedMat,
  FoilTape,
  MarginScribble,
  PavementFrame,
  StampBadge,
} from "@/components/collage/CollagePrimitives";
import { GatefoldDoor } from "@/components/home/GatefoldDoor";
import type { TurntableSlotDto } from "@/modules/turntable";

const GATEFOLD_SESSION_KEY = "sgtx_gatefold_opened_v1";

export function HomeCollageCanvas({
  viewer,
  turntableSlots,
}: {
  viewer: ClientViewer | null;
  turntableSlots: TurntableSlotDto[];
}) {
  const router = useRouter();
  // Default open=true on SSR so crawlers/no-JS aren't blocked; mount checks sessionStorage
  const [doorOpen, setDoorOpen] = useState(true);
  const [writeHintOpen, setWriteHintOpen] = useState(false);
  const [paperNote, setPaperNote] = useState<string | null>(null);
  const [knocking, setKnocking] = useState(false);

  useEffect(() => {
    try {
      const opened = sessionStorage.getItem(GATEFOLD_SESSION_KEY);
      if (!opened) {
        setDoorOpen(false);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function markGatefoldSessionOpened() {
    try {
      sessionStorage.setItem(GATEFOLD_SESSION_KEY, "1");
    } catch {
      // ignore
    }
  }

  function handleDoorOpened() {
    setDoorOpen(true);
    markGatefoldSessionOpened();
  }

  function handleWriteClick() {
    if (viewer?.role === "owner") {
      router.push("/studio/articles/new");
      return;
    }
    setWriteHintOpen(true);
  }

  async function handlePaperBallClick() {
    if (knocking) return;
    setKnocking(true);
    try {
      const res = await fetch("/api/secret/knock", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.enter && typeof data.destination === "string") {
          router.push(data.destination);
          return;
        }
        if (typeof data.note === "string") {
          setPaperNote(data.note);
          return;
        }
      }
      setPaperNote("一张揉皱的草稿纸，上面只有被划掉的半句歌词。");
    } catch {
      setPaperNote("一张揉皱的草稿纸，上面只有被划掉的半句歌词。");
    } finally {
      setKnocking(false);
    }
  }

  return (
    <>
      <GatefoldDoor
        open={doorOpen}
        onStartOpen={markGatefoldSessionOpened}
        onOpen={handleDoorOpened}
      />

      <div className="relative mx-auto min-h-screen max-w-6xl px-4 pb-16 pt-5 sm:px-8">
        {/* Pavement outer ink/rust tribute margin frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-2 z-0 hidden border border-ink-primary/20 sm:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-3 z-0 hidden border border-dashed border-pavement-rust/25 sm:block"
        />

        {/* Top Bar: Re-watch Gatefold + Right-Top Auth Entry */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setDoorOpen(false)}
            className="inline-flex items-center gap-1.5 border border-ink-primary/60 bg-paper-card/85 px-2.5 py-1 font-mono text-[11px] text-ink-muted hover:border-ink-primary hover:text-purple-plum"
          >
            <DoorOpen className="h-3.5 w-3.5" />
            <span>重看拉门</span>
          </button>

          <TopRightAuthBar viewer={viewer} />
        </div>

        {/* Masthead: Fixed "SgtX" Cutout + "Sgt.X · 孤心俱乐部" */}
        <section className="relative mt-4 border-b-2 border-dotted border-ink-primary/60 pb-6">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              {/* Cutout Ransom-Note Masthead — STRICTLY preserves "SgtX" */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <span
                  style={{ transform: "rotate(-3deg)" }}
                  className="inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary bg-purple-smoked font-display text-5xl font-bold text-paper-card collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  S
                </span>
                <span
                  style={{ transform: "rotate(2deg)" }}
                  className="inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary bg-paper-card font-display text-5xl font-bold text-ink-primary collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  g
                </span>
                <span
                  style={{ transform: "rotate(-2.5deg)" }}
                  className="inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary bg-pavement-rust font-display text-5xl font-bold text-paper-card collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  t
                </span>
                <span
                  style={{ transform: "rotate(3deg)" }}
                  className="silver-sheen inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary font-display text-5xl font-bold text-purple-plum collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  X
                </span>

                {/* Watching Eye Doodle */}
                <svg
                  viewBox="0 0 110 56"
                  className="sticker-twitch ml-2 hidden h-12 w-24 sm:inline-block"
                  aria-hidden="true"
                >
                  <path
                    d="M6,28 Q55,-4 104,28 Q55,60 6,28 Z"
                    fill="#FAF7F0"
                    stroke="#1C1A21"
                    strokeWidth="2.5"
                  />
                  <ellipse
                    cx="55"
                    cy="28"
                    rx="14"
                    ry="16"
                    fill="#6B5B95"
                    stroke="#1C1A21"
                    strokeWidth="2"
                  />
                  <ellipse cx="55" cy="28" rx="4.5" ry="9" fill="#1C1A21" />
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <p className="font-display text-2xl tracking-wide text-ink-primary sm:text-3xl">
                  Sgt.X 孤心俱乐部
                </p>
                <MarginScribble>
                  a handmade place for stray thoughts
                </MarginScribble>
              </div>
            </div>

            {/* Right Margin Handwritten Note + Flower Doodle */}
            <div className="relative flex items-center gap-3 self-end">
              <div
                style={{ transform: "rotate(-2deg)" }}
                className="border border-ink-primary bg-paper-card px-3 py-2 shadow-[2px_2px_0_#1C1A21]"
              >
                <p className="font-editorial text-xs text-ink-primary">
                  一些字，一些歌，
                </p>
                <p className="font-editorial text-xs text-purple-plum">
                  和没用完的下午。
                </p>
              </div>
              <svg
                viewBox="0 0 80 100"
                className="sticker-twitch h-20 w-16"
                aria-hidden="true"
              >
                <path
                  d="M40,52 Q42,78 32,96"
                  fill="none"
                  stroke="#1C1A21"
                  strokeWidth="2.5"
                />
                <circle cx="40" cy="20" r="10" fill="#A697C4" stroke="#1C1A21" strokeWidth="2" />
                <circle cx="56" cy="31" r="10" fill="#FAF7F0" stroke="#1C1A21" strokeWidth="2" />
                <circle cx="50" cy="48" r="10" fill="#C5C9D1" stroke="#1C1A21" strokeWidth="2" />
                <circle cx="30" cy="48" r="10" fill="#FAF7F0" stroke="#1C1A21" strokeWidth="2" />
                <circle cx="24" cy="31" r="10" fill="#A697C4" stroke="#1C1A21" strokeWidth="2" />
                <circle cx="40" cy="35" r="7" fill="#7A2E2E" stroke="#1C1A21" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </section>

        {/* Scattered Collage Navigation Canvas (01 - 08 + Doodles + Secret Paper Ball) */}
        <section className="relative mt-8">
          <div className="mb-3 flex items-center justify-between">
            <MarginScribble>耳朵请往这边走 ↘</MarginScribble>
            <MarginScribble className="hidden sm:inline">
              luck on every frame · crooked rain collage
            </MarginScribble>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
            {/* 01 文章 */}
            <Link
              href="/articles"
              style={{ transform: "rotate(-1.8deg)" }}
              className="collage-card-hover group relative border-2 border-ink-primary bg-purple-smoked p-5 text-paper-card collage-shadow lg:col-span-4"
            >
              <FoilTape rotate={-5} className="absolute -top-2 right-6" />
              <span className="font-mono text-[11px] opacity-80">01 · READ</span>
              <h2 className="mt-2 font-display text-4xl tracking-wide">文章</h2>
              <p className="mt-3 font-editorial text-xs opacity-90">
                纸上的事，慢慢看
              </p>
            </Link>

            {/* 02 缝影 (Featured Album Collage Card with Pavement Corrugated Border) */}
            <Link
              href="/fengying"
              style={{ transform: "rotate(1.4deg)" }}
              className="collage-card-hover group relative lg:col-span-4"
            >
              <CorrugatedMat>
                <div className="silver-sheen relative p-5 text-ink-primary">
                  <FoilTape rotate={4} className="absolute -top-3 left-6" />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-purple-plum">
                      02 · PHOTOGRAPHY
                    </span>
                    <StampBadge tone="rust">NEW · 相册</StampBadge>
                  </div>
                  <h2 className="mt-2 font-display text-4xl text-purple-plum">
                    缝影
                  </h2>
                  <p className="mt-2.5 font-editorial text-xs text-ink-primary">
                    在纸缝与胶片之间，藏住光线和旧日角落
                  </p>
                </div>
              </CorrugatedMat>
            </Link>

            {/* 03 音乐室 */}
            <Link
              href="/music"
              style={{ transform: "rotate(-1.1deg)" }}
              className="collage-card-hover relative border-2 border-ink-primary bg-purple-dusk p-5 text-ink-primary collage-shadow lg:col-span-4"
            >
              <span className="font-mono text-[11px] text-purple-plum">
                03 · LISTEN TOGETHER
              </span>
              <h2 className="mt-2 font-display text-4xl">音乐室</h2>
              <p className="mt-3 font-editorial text-xs text-ink-primary/90">
                把同一首歌听完
              </p>
            </Link>

            {/* 05 来信 */}
            <Link
              href="/letters"
              style={{ transform: "rotate(1.2deg)" }}
              className="collage-card-hover relative border-2 border-ink-primary bg-purple-mist p-5 text-ink-primary collage-shadow lg:col-span-3"
            >
              <FoilTape rotate={-3} className="absolute -top-2 left-5" />
              <span className="font-mono text-[11px] text-ink-muted">
                05 · WRITE ME A LETTER
              </span>
              <h2 className="mt-2 font-display text-3xl text-purple-plum">
                来信
              </h2>
              <p className="mt-3 font-editorial text-xs text-ink-muted">
                这里有一个信箱
              </p>
            </Link>

            {/* 06 写点什么 */}
            <button
              type="button"
              onClick={handleWriteClick}
              style={{ transform: "rotate(-1.5deg)" }}
              className="collage-card-hover relative border-2 border-ink-primary bg-paper-card p-5 text-left text-ink-primary collage-shadow lg:col-span-3"
            >
              <span className="font-mono text-[11px] text-ink-muted">
                06 · MAKE YOUR OWN PAGE
              </span>
              <h2 className="mt-2 font-display text-3xl text-purple-plum">
                写点什么
              </h2>
              <p className="mt-3 font-editorial text-xs text-ink-muted">
                空白也算一个开头
              </p>
            </button>

            {/* Center Doodle: Chair ("给走神的人留的椅子") + Star */}
            <div className="flex flex-col items-center justify-center py-2 lg:col-span-2">
              <div className="flex items-center gap-3">
                <svg
                  viewBox="0 0 60 60"
                  className="sticker-twitch h-9 w-9"
                  aria-hidden="true"
                >
                  <polygon
                    points="30,4 37,21 55,22 41,34 46,52 30,42 14,52 19,34 5,22 23,21"
                    fill="#A697C4"
                    stroke="#1C1A21"
                    strokeWidth="2.5"
                  />
                </svg>
                <svg
                  viewBox="0 0 80 96"
                  className="h-20 w-16"
                  aria-hidden="true"
                >
                  <polygon
                    points="22,8 58,6 54,42 20,44"
                    fill="#6B5B95"
                    stroke="#1C1A21"
                    strokeWidth="2.5"
                  />
                  <line x1="33" y1="14" x2="32" y2="36" stroke="#FAF7F0" strokeWidth="2" />
                  <line x1="45" y1="13" x2="44" y2="35" stroke="#FAF7F0" strokeWidth="2" />
                  <polygon
                    points="20,44 54,42 64,56 12,58"
                    fill="#E6E0F0"
                    stroke="#1C1A21"
                    strokeWidth="2.5"
                  />
                  <line x1="14" y1="58" x2="14" y2="88" stroke="#1C1A21" strokeWidth="2.5" />
                  <line x1="28" y1="58" x2="28" y2="82" stroke="#1C1A21" strokeWidth="2.5" />
                  <line x1="48" y1="57" x2="48" y2="82" stroke="#1C1A21" strokeWidth="2.5" />
                  <line x1="62" y1="56" x2="62" y2="88" stroke="#1C1A21" strokeWidth="2.5" />
                </svg>
              </div>
              <span className="mt-1 font-typewriter text-[11px] text-ink-muted">
                给走神的人留的椅子
              </span>
            </div>

            {/* 04 放映室 & 07 听歌记录 & 08 艺术工具 */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4">
              <Link
                href="/cinema"
                style={{ transform: "rotate(1.6deg)" }}
                className="collage-card-hover border-2 border-ink-primary bg-purple-plum p-4 text-paper-card collage-shadow"
              >
                <span className="font-mono text-[10px] opacity-75">
                  04 · LIGHTS OUT
                </span>
                <h2 className="mt-1 font-display text-2xl">放映室</h2>
                <p className="mt-2 font-editorial text-xs opacity-85">
                  灯暗下来以后
                </p>
              </Link>

              <Link
                href="/listening"
                style={{ transform: "rotate(-1.2deg)" }}
                className="collage-card-hover border-2 border-ink-primary bg-paper-card p-4 text-ink-primary collage-shadow"
              >
                <span className="font-mono text-[10px] text-ink-muted">
                  07 · LOG
                </span>
                <h2 className="mt-1 font-display text-2xl">听歌记录</h2>
                <p className="mt-2 font-editorial text-xs text-ink-muted">
                  耳朵留下的脚印
                </p>
              </Link>

              <div className="relative flex items-center justify-between gap-3 sm:col-span-2">
                {/* Pavement-style Stamp */}
                <div
                  style={{ transform: "rotate(-5deg)" }}
                  className="border-2 border-pavement-rust px-2.5 py-1.5 font-display text-sm leading-tight text-pavement-rust"
                >
                  请勿
                  <br />
                  保持
                  <br />
                  整齐
                </div>

                <Link
                  href="/tools"
                  style={{ transform: "rotate(1deg)" }}
                  className="collage-card-hover flex-1 border-2 border-ink-primary bg-paper-aged p-4 text-ink-primary collage-shadow"
                >
                  <span className="font-mono text-[10px] text-purple-plum">
                    08 · TOOLS
                  </span>
                  <h2 className="mt-1 font-display text-2xl text-purple-plum">
                    艺术工具
                  </h2>
                  <p className="mt-1 font-editorial text-xs text-ink-muted">
                    把字和图留下来
                  </p>
                </Link>

                {/* Covert Secret Paper Ball (揉皱纸团) */}
                <button
                  type="button"
                  data-testid="secret-paper-ball"
                  onClick={handlePaperBallClick}
                  aria-label="地上的一团废纸"
                  title="一团揉皱的纸"
                  className="sticker-twitch group relative -mr-1 flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center focus:outline-none"
                >
                  <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-sm">
                    <polygon
                      points="18,12 36,6 52,18 57,37 44,54 24,57 9,44 8,24"
                      fill="#FAF7F0"
                      stroke="#1C1A21"
                      strokeWidth="2.2"
                    />
                    <polyline
                      points="18,12 31,29 52,18"
                      fill="none"
                      stroke="#5B5466"
                      strokeWidth="1.5"
                    />
                    <polyline
                      points="9,44 31,29 44,54"
                      fill="none"
                      stroke="#5B5466"
                      strokeWidth="1.5"
                    />
                    <polyline
                      points="24,57 35,38 57,37"
                      fill="none"
                      stroke="#7A2E2E"
                      strokeWidth="1.2"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Section: ON THE TURNTABLE */}
        <section className="mt-12 border-t-2 border-ink-primary pt-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
              ON THE TURNTABLE ↓
            </span>
            <MarginScribble>crooked rain · silver needles</MarginScribble>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {turntableSlots.map((slot, idx) => (
              <div
                key={slot.slotKey}
                style={{
                  transform: idx === 0 ? "rotate(-1deg)" : "rotate(0.8deg)",
                }}
                className="relative border-2 border-ink-primary bg-paper-card p-4 collage-shadow"
              >
                <FoilTape
                  rotate={idx === 0 ? -3 : 3}
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2"
                />
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Cover art or Pavement geometric record placeholder */}
                  <div className="corrugated-mat h-28 w-28 shrink-0 border-2 border-ink-primary p-1.5">
                    {slot.coverMediaId ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`/api/media/${slot.coverMediaId}?v=thumb`}
                        alt={slot.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <svg viewBox="0 0 100 100" className="h-full w-full bg-paper-card">
                        <rect
                          width="100"
                          height="100"
                          fill={idx === 0 ? "#6B5B95" : "#7A2E2E"}
                        />
                        <polygon
                          points="10,90 50,15 90,90"
                          fill={idx === 0 ? "#E6E0F0" : "#C5C9D1"}
                        />
                        <circle
                          cx="66"
                          cy="36"
                          r="13"
                          fill="#1C1A21"
                          stroke="#FAF7F0"
                          strokeWidth="3"
                        />
                        <circle cx="66" cy="36" r="4" fill="#FAF7F0" />
                        <line
                          x1="15"
                          y1="25"
                          x2="85"
                          y2="82"
                          stroke="#FAF7F0"
                          strokeWidth="3"
                        />
                      </svg>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] text-purple-smoked">
                      {slot.labelTop}
                    </p>
                    <h3 className="mt-1 font-display text-2xl text-ink-primary">
                      {slot.title}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-ink-muted">
                      {slot.artist}
                    </p>
                    <p className="mt-2 font-editorial text-xs leading-relaxed text-ink-muted">
                      {slot.note}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modal: Write Click for Non-Owner */}
      {writeHintOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-purple-plum/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <PavementFrame className="max-w-sm p-6">
            <div className="flex items-start justify-between">
              <StampBadge tone="purple">06 · 写点什么</StampBadge>
              <button
                type="button"
                onClick={() => setWriteHintOpen(false)}
                className="border border-ink-primary p-1"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-4 font-editorial text-sm leading-relaxed text-ink-primary">
              这张原稿纸留给站主 SgtX 书写文章；如果你想在这里留下一段话，欢迎去信箱寄一封来信。
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWriteHintOpen(false)}
                className="border border-ink-primary bg-paper-aged px-3 py-1.5 font-mono text-xs"
              >
                合上
              </button>
              <Link
                href="/letters"
                className="border-2 border-ink-primary bg-purple-smoked px-3 py-1.5 font-mono text-xs text-paper-card"
              >
                去写来信 →
              </Link>
            </div>
          </PavementFrame>
        </div>
      )}

      {/* Modal: Decoy Paper Scrap for Unauthorized Paper Ball Click */}
      {paperNote && (
        <div
          data-testid="paper-ball-decoy-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/35 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            style={{ transform: "rotate(-1.5deg)" }}
            className="relative max-w-sm border-2 border-ink-primary bg-paper-card p-6 collage-shadow"
          >
            <FoilTape
              rotate={4}
              className="absolute -top-2.5 left-1/2 -translate-x-1/2"
            />
            <p className="font-mono text-[11px] text-ink-muted">
              SCRAP PAPER · 捡起一张纸团
            </p>
            <p className="mt-3 font-editorial text-base leading-relaxed text-ink-primary">
              {paperNote}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPaperNote(null)}
                className="border-2 border-ink-primary bg-paper-aged px-3 py-1 font-mono text-xs"
              >
                揉回去
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

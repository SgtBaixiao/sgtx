"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DoorOpen, X } from "lucide-react";
import { TopRightAuthBar, type ClientViewer } from "@/components/auth/TopRightAuthBar";
import {
  BoilFrame,
  CorrugatedMat,
  FoilTape,
  MarginScribble,
  PavementFrame,
  SilverPaperclip,
  StampBadge,
  TornPaperCard,
  WaxSeal,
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
  const [doorOpen, setDoorOpen] = useState(false);
  const [writeHintOpen, setWriteHintOpen] = useState(false);
  const [paperNote, setPaperNote] = useState<string | null>(null);
  const [knocking, setKnocking] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(GATEFOLD_SESSION_KEY) === "1") {
        setDoorOpen(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function markGatefoldSessionOpened() {
    try {
      sessionStorage.setItem(GATEFOLD_SESSION_KEY, "1");
      document.documentElement.classList.add("sgtx-door-opened");
    } catch {
      // ignore
    }
  }

  function handleDoorOpened() {
    setDoorOpen(true);
    markGatefoldSessionOpened();
  }

  function handleReplayDoor() {
    try {
      document.documentElement.classList.remove("sgtx-door-opened");
    } catch {
      // ignore
    }
    setDoorOpen(false);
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

      <div className="relative mx-auto min-h-screen max-w-6xl overflow-x-clip px-4 pb-20 pt-5 sm:px-8">
        {/* Pavement Crooked Rain outer crimson + ink hand-ruled margins */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-2 z-0 hidden border-[1.5px] border-ink-primary/30 sm:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-3 z-0 hidden border border-dashed border-crimson-indie/35 sm:block"
        />

        {/* Top Bar: Re-watch Gatefold + Right-Top Auth Entry */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReplayDoor}
            className="collage-card-hover inline-flex items-center gap-1.5 border-2 border-ink-primary bg-paper-card px-2.5 py-1 font-mono text-[11px] text-ink-primary shadow-[2px_2px_0_#C82829] hover:text-crimson-indie"
          >
            <DoorOpen className="h-3.5 w-3.5 text-crimson-indie" />
            <span>重看拉门</span>
          </button>

          <TopRightAuthBar viewer={viewer} />
        </div>

        {/* Masthead: Layered Vellum + Cutout "SgtX" + Crimson Wax/Doodles */}
        <section className="relative mt-5 border-b-2 border-dotted border-ink-primary/65 pb-7">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="relative">
              {/* Translucent vellum backing scrap */}
              <div
                aria-hidden="true"
                style={{ transform: "rotate(-1.8deg)" }}
                className="vellum-scrap absolute -left-3 -top-2 h-24 w-72 sm:h-32 sm:w-96"
              />

              {/* Cutout Ransom-Note Masthead — STRICTLY preserves "SgtX" */}
              <div className="relative z-10 flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <span
                  style={{ transform: "rotate(-4deg)" }}
                  className="collage-boil torn-edge-a inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary bg-purple-plum font-display text-5xl font-bold text-paper-card collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  S
                </span>
                <span
                  style={{ transform: "rotate(2.5deg)" }}
                  className="collage-boil torn-edge-b inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary bg-paper-card font-display text-5xl font-bold text-ink-primary collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  g
                </span>
                <span
                  style={{ transform: "rotate(-3deg)" }}
                  className="collage-boil torn-edge-a inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary bg-crimson-indie font-display text-5xl font-bold text-paper-card collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  t
                </span>
                <span
                  style={{ transform: "rotate(3.5deg)" }}
                  className="collage-boil silver-sheen torn-edge-b inline-flex h-16 w-14 items-center justify-center border-2 border-ink-primary font-display text-5xl font-bold text-purple-plum collage-shadow sm:h-24 sm:w-20 sm:text-7xl"
                >
                  X
                </span>

                {/* 6fps Watching Eye Doodle */}
                <svg
                  viewBox="0 0 116 60"
                  className="sticker-twitch ml-2 hidden h-12 w-24 sm:inline-block"
                  aria-hidden="true"
                >
                  <path
                    d="M6,30 Q58,-4 110,30 Q58,64 6,30 Z"
                    fill="#FAF5EA"
                    stroke="#18141E"
                    strokeWidth="2.8"
                  />
                  <ellipse
                    cx="58"
                    cy="30"
                    rx="15"
                    ry="17"
                    fill="#6B4E9B"
                    stroke="#18141E"
                    strokeWidth="2"
                  />
                  <circle cx="58" cy="30" r="8" fill="#C82829" />
                  <ellipse cx="58" cy="30" rx="3.5" ry="7.5" fill="#18141E" />
                </svg>
              </div>

              <div className="relative z-10 mt-4 flex flex-wrap items-center gap-3">
                <p className="font-display text-2xl tracking-wide text-ink-primary sm:text-3xl">
                  Sgt.X 孤心俱乐部
                </p>
                <span className="border border-crimson-indie bg-crimson-indie/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-crimson-indie">
                  PURPLE · SILVER · CRIMSON
                </span>
                <MarginScribble>
                  a handmade place for stray thoughts
                </MarginScribble>
              </div>
            </div>

            {/* Right Margin Torn Scribble + Paperclip + Flower Doodle */}
            <div className="relative flex items-center gap-3 self-end">
              <div
                style={{ transform: "rotate(-2.4deg)" }}
                className="torn-drop-shadow relative"
              >
                <SilverPaperclip
                  rotate={15}
                  className="absolute -right-2 -top-5 z-20 h-10 w-5"
                />
                <div className="torn-edge-a bg-paper-card px-4 py-2.5">
                  <p className="font-editorial text-xs text-ink-primary">
                    一些字，一些歌，
                  </p>
                  <p className="font-editorial text-xs text-crimson-indie">
                    和没用完的下午。
                  </p>
                </div>
              </div>

              <svg
                viewBox="0 0 80 100"
                className="sticker-twitch h-20 w-16"
                aria-hidden="true"
              >
                <path
                  d="M40,52 Q42,78 32,96"
                  fill="none"
                  stroke="#18141E"
                  strokeWidth="2.6"
                />
                <circle cx="40" cy="20" r="10" fill="#B9A8D6" stroke="#18141E" strokeWidth="2" />
                <circle cx="56" cy="31" r="10" fill="#FAF5EA" stroke="#18141E" strokeWidth="2" />
                <circle cx="50" cy="48" r="10" fill="#D4D8E0" stroke="#18141E" strokeWidth="2" />
                <circle cx="30" cy="48" r="10" fill="#FAF5EA" stroke="#18141E" strokeWidth="2" />
                <circle cx="24" cy="31" r="10" fill="#B9A8D6" stroke="#18141E" strokeWidth="2" />
                <circle cx="40" cy="35" r="7.5" fill="#C82829" stroke="#18141E" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </section>

        {/* ============================================================
            Pinterest / Indie Asymmetric Overlapping Collage Desk
            ============================================================ */}
        <section className="relative mt-8">
          <div className="mb-4 flex items-center justify-between">
            <MarginScribble className="text-crimson-indie">
              耳朵请往这边走 ↘
            </MarginScribble>
            <MarginScribble className="hidden sm:inline">
              luck on every finger · crooked rain collage
            </MarginScribble>
          </div>

          {/* Desktop Asymmetric Collage Canvas / Mobile Clean Stack */}
          <div className="relative lg:h-[580px]">
            {/* Hand-drawn Crimson & Ink Connecting Curves (Desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1100 580"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            >
              {/* Arrow 01 -> 02 */}
              <path
                d="M325,75 Q372,18 415,58"
                fill="none"
                stroke="#C82829"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <polyline
                points="405,57 416,60 414,48"
                fill="none"
                stroke="#C82829"
                strokeWidth="2.8"
              />
              {/* Arrow 02 -> 03 */}
              <path
                d="M720,42 Q768,12 806,56"
                fill="none"
                stroke="#18141E"
                strokeWidth="2.4"
                strokeDasharray="6 5"
              />
              {/* Arrow 05 -> 06 */}
              <path
                d="M235,340 Q275,385 322,355"
                fill="none"
                stroke="#6B4E9B"
                strokeWidth="2.5"
              />
              {/* Arrow chair -> 08 */}
              <path
                d="M655,415 Q720,455 770,425"
                fill="none"
                stroke="#C82829"
                strokeWidth="2.5"
              />
            </svg>

            {/* Decorative Halftone Vellum Backing Strip */}
            <div
              aria-hidden="true"
              style={{ transform: "rotate(-3deg)" }}
              className="vellum-scrap halftone-dots-purple pointer-events-none absolute left-[24%] top-20 hidden h-44 w-72 lg:block"
            />
            <div
              aria-hidden="true"
              style={{ transform: "rotate(4deg)" }}
              className="pointer-events-none absolute right-[18%] top-44 hidden h-32 w-56 border border-ink-primary/40 bg-crimson-indie/15 lg:block"
            />

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:block">
              {/* 01 文章 — Smoked Purple Torn Paper + Boiling Frame */}
              <Link
                href="/articles"
                className="block lg:absolute lg:left-[1%] lg:top-[16px] lg:z-10 lg:w-[31%]"
              >
                <TornPaperCard
                  tilt={-2.2}
                  edge="a"
                  interactive
                  boiling
                  tapeVariant="crimson"
                  innerClassName="bg-purple-smoked text-paper-card p-6"
                >
                  <span className="font-mono text-[11px] tracking-widest opacity-85">
                    01 · READ THE SMALL PRINT
                  </span>
                  <h2 className="mt-2 font-display text-4xl tracking-wide">
                    文章
                  </h2>
                  <p className="mt-4 font-editorial text-xs opacity-90">
                    纸上的事，慢慢看
                  </p>
                </TornPaperCard>
              </Link>

              {/* 02 缝影 — Highlighted Silver Foil + Pavement Corrugated Mat */}
              <Link
                href="/fengying"
                style={{ transform: "rotate(1.6deg)" }}
                className="collage-card-hover relative block lg:absolute lg:left-[34%] lg:top-[4px] lg:z-20 lg:w-[34%]"
              >
                <CorrugatedMat>
                  <div className="silver-sheen relative p-6 text-ink-primary">
                    <BoilFrame stroke="#18141E" accentStroke="#C82829" />
                    <FoilTape
                      variant="purple"
                      rotate={-4}
                      className="absolute -top-4 left-8 z-20"
                    />
                    <SilverPaperclip
                      rotate={-14}
                      className="absolute -right-2 -top-6 z-20"
                    />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium text-purple-plum">
                          02 · PHOTOGRAPHY
                        </span>
                        <StampBadge tone="crimson">NEW · 缝影</StampBadge>
                      </div>
                      <h2 className="mt-2 font-display text-4xl text-purple-plum">
                        缝影
                      </h2>
                      <p className="mt-3 font-editorial text-xs leading-relaxed text-ink-primary">
                        在纸缝与胶片之间，藏住光线、银箔与旧日角落
                      </p>
                    </div>
                  </div>
                </CorrugatedMat>
              </Link>

              {/* 03 音乐室 — Crimson Red Indie Torn Strip */}
              <Link
                href="/music"
                className="block lg:absolute lg:right-[1%] lg:top-[30px] lg:z-10 lg:w-[29%]"
              >
                <TornPaperCard
                  tilt={-1.4}
                  edge="b"
                  interactive
                  tapeVariant="silver"
                  innerClassName="bg-crimson-indie text-paper-card p-6 border-2 border-ink-primary"
                >
                  <span className="font-mono text-[11px] opacity-85">
                    03 · LISTEN TOGETHER
                  </span>
                  <h2 className="mt-2 font-display text-4xl">音乐室</h2>
                  <p className="mt-3 font-editorial text-xs opacity-90">
                    把同一首歌听完
                  </p>
                </TornPaperCard>
              </Link>

              {/* 05 来信 — Mist Purple Stationery + Crimson Wax Seal */}
              <Link
                href="/letters"
                className="block lg:absolute lg:left-[2%] lg:top-[245px] lg:z-20 lg:w-[25%]"
              >
                <TornPaperCard
                  tilt={1.8}
                  edge="b"
                  interactive
                  boiling
                  tapeVariant="silver"
                  innerClassName="bg-purple-mist text-ink-primary p-5"
                >
                  <WaxSeal
                    label="✉"
                    className="absolute -bottom-3 -right-2 z-20 h-8 w-8 text-xs"
                  />
                  <span className="font-mono text-[11px] text-purple-plum">
                    05 · WRITE ME A LETTER
                  </span>
                  <h2 className="mt-2 font-display text-3xl text-purple-plum">
                    来信
                  </h2>
                  <p className="mt-3 font-editorial text-xs text-ink-muted">
                    这里有一个信箱
                  </p>
                </TornPaperCard>
              </Link>

              {/* 06 写点什么 — Newsprint Kraft Manuscript Card */}
              <button
                type="button"
                onClick={handleWriteClick}
                className="block w-full text-left lg:absolute lg:left-[29%] lg:top-[265px] lg:z-10 lg:w-[24%]"
              >
                <TornPaperCard
                  tilt={-2}
                  edge="a"
                  interactive
                  tapeVariant="crimson"
                  innerClassName="bg-paper-card text-ink-primary p-5 border-2 border-ink-primary"
                >
                  <span className="font-mono text-[11px] text-crimson-indie">
                    06 · MAKE YOUR OWN PAGE
                  </span>
                  <h2 className="mt-2 font-display text-3xl text-purple-plum">
                    写点什么
                  </h2>
                  <p className="mt-3 font-editorial text-xs text-ink-muted">
                    空白也算一个开头
                  </p>
                </TornPaperCard>
              </button>

              {/* Center Hand-drawn Chair ("给走神的人留的椅子") + Star + Secret Paper Ball */}
              <div className="flex flex-col items-center justify-center py-2 lg:absolute lg:left-[54%] lg:top-[260px] lg:z-20 lg:w-[14%]">
                <div className="flex items-center gap-2">
                  <svg
                    viewBox="0 0 60 60"
                    className="sticker-twitch h-9 w-9"
                    aria-hidden="true"
                  >
                    <polygon
                      points="30,4 37,21 55,22 41,34 46,52 30,42 14,52 19,34 5,22 23,21"
                      fill="#C82829"
                      stroke="#18141E"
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
                      fill="#6B4E9B"
                      stroke="#18141E"
                      strokeWidth="2.5"
                    />
                    <line x1="33" y1="14" x2="32" y2="36" stroke="#FAF5EA" strokeWidth="2" />
                    <line x1="45" y1="13" x2="44" y2="35" stroke="#FAF5EA" strokeWidth="2" />
                    <polygon
                      points="20,44 54,42 64,56 12,58"
                      fill="#D4D8E0"
                      stroke="#18141E"
                      strokeWidth="2.5"
                    />
                    <line x1="14" y1="58" x2="14" y2="88" stroke="#18141E" strokeWidth="2.5" />
                    <line x1="28" y1="58" x2="28" y2="82" stroke="#18141E" strokeWidth="2.5" />
                    <line x1="48" y1="57" x2="48" y2="82" stroke="#18141E" strokeWidth="2.5" />
                    <line x1="62" y1="56" x2="62" y2="88" stroke="#18141E" strokeWidth="2.5" />
                  </svg>
                </div>
                <span className="mt-1 font-typewriter text-[11px] text-ink-muted">
                  给走神的人留的椅子
                </span>

                {/* High-craft 3D Faceted Crumpled Secret Paper Ball (揉皱纸团) */}
                <button
                  type="button"
                  data-testid="secret-paper-ball"
                  onClick={handlePaperBallClick}
                  aria-label="地上的一团废纸"
                  title="一团揉皱的纸"
                  className="sticker-twitch group relative mt-4 flex h-16 w-16 cursor-pointer items-center justify-center transition-transform duration-100 hover:scale-110 focus:outline-none"
                >
                  <svg viewBox="0 0 80 80" className="h-16 w-16 drop-shadow-[2px_3px_0_rgba(24,20,30,0.65)]">
                    {/* Outer irregular silhouette */}
                    <polygon
                      points="22,12 44,6 64,17 72,38 62,62 39,71 17,64 9,41"
                      fill="#FAF5EA"
                      stroke="#18141E"
                      strokeWidth="2.4"
                    />
                    {/* Shaded facets (Purple tint, Foil Silver shadow, Crimson smudge) */}
                    <polygon points="22,12 44,6 39,34 19,28" fill="#EAE3F5" stroke="#18141E" strokeWidth="1.5" />
                    <polygon points="44,6 64,17 55,37 39,34" fill="#D4D8E0" stroke="#18141E" strokeWidth="1.5" />
                    <polygon points="64,17 72,38 55,37" fill="#B9A8D6" stroke="#18141E" strokeWidth="1.4" />
                    <polygon points="9,41 19,28 39,34 29,51 17,64" fill="#E3DAC8" stroke="#18141E" strokeWidth="1.5" />
                    <polygon points="39,34 55,37 62,62 39,71 29,51" fill="#C5CAD4" stroke="#18141E" strokeWidth="1.5" />
                    {/* Crimson ink doodle trace inside crease */}
                    <polyline
                      points="25,26 42,41 58,31"
                      fill="none"
                      stroke="#C82829"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="22,52 38,57 52,48"
                      fill="none"
                      stroke="#2E1B47"
                      strokeWidth="1.4"
                    />
                  </svg>
                </button>
              </div>

              {/* 04 放映室 — Deep Plum Card */}
              <Link
                href="/cinema"
                className="block lg:absolute lg:right-[18%] lg:top-[220px] lg:z-20 lg:w-[15%]"
              >
                <TornPaperCard
                  tilt={2.1}
                  edge="a"
                  interactive
                  withTape={false}
                  innerClassName="bg-purple-plum text-paper-card p-4 border-2 border-ink-primary"
                >
                  <span className="font-mono text-[10px] text-purple-dusk">
                    04 · LIGHTS OUT
                  </span>
                  <h2 className="mt-1 font-display text-2xl">放映室</h2>
                  <p className="mt-2 font-editorial text-xs opacity-85">
                    灯暗下来以后
                  </p>
                </TornPaperCard>
              </Link>

              {/* 07 听歌记录 — Silver Sheen + Crimson border */}
              <Link
                href="/listening"
                className="block lg:absolute lg:right-[1%] lg:top-[240px] lg:z-10 lg:w-[16%]"
              >
                <TornPaperCard
                  tilt={-1.9}
                  edge="b"
                  interactive
                  tapeVariant="crimson"
                  innerClassName="silver-sheen text-ink-primary p-4 border-2 border-ink-primary"
                >
                  <span className="font-mono text-[10px] text-crimson-indie">
                    07 · LOG
                  </span>
                  <h2 className="mt-1 font-display text-2xl text-purple-plum">
                    听歌记录
                  </h2>
                  <p className="mt-2 font-editorial text-xs text-ink-primary">
                    耳朵留下的脚印
                  </p>
                </TornPaperCard>
              </Link>

              {/* 08 艺术工具 + Pavement Stamp ("请勿保持整齐") */}
              <div className="flex items-center gap-3 lg:absolute lg:right-[2%] lg:top-[400px] lg:z-20 lg:w-[30%]">
                <div
                  style={{ transform: "rotate(-6deg)" }}
                  className="collage-boil shrink-0 border-2 border-crimson-indie bg-paper-card/90 px-3 py-2 font-display text-sm leading-tight text-crimson-indie shadow-[2px_2px_0_#18141E]"
                >
                  请勿
                  <br />
                  保持
                  <br />
                  整齐
                </div>

                <Link href="/tools" className="block flex-1">
                  <TornPaperCard
                    tilt={1.5}
                    edge="a"
                    interactive
                    boiling
                    tapeVariant="purple"
                    innerClassName="bg-paper-aged text-ink-primary p-4"
                  >
                    <span className="font-mono text-[10px] text-purple-plum">
                      08 · ART TOOLS
                    </span>
                    <h2 className="mt-1 font-display text-2xl text-purple-plum">
                      艺术工具
                    </h2>
                    <p className="mt-1 font-editorial text-xs text-ink-muted">
                      把字、银箔和拼贴留下来
                    </p>
                  </TornPaperCard>
                </Link>
              </div>
            </div>

            {/* Subtle Pavement Altamont Arch Halftone Tribute Cutout (Bottom Left) */}
            <div
              aria-hidden="true"
              style={{ transform: "rotate(-1deg)" }}
              className="pointer-events-none mt-4 hidden items-end gap-3 opacity-75 lg:absolute lg:bottom-2 lg:left-[2%] lg:flex"
            >
              <svg viewBox="0 0 140 62" className="h-12 w-28">
                <path d="M10,60 A60,52 0 0,1 130,60 Z" fill="#D4D8E0" stroke="#18141E" strokeWidth="2" />
                <path d="M24,60 A46,38 0 0,1 116,60 Z" fill="#EFE8DA" stroke="#18141E" strokeWidth="1.5" />
                <path d="M38,60 A32,25 0 0,1 102,60 Z" fill="#6B4E9B" opacity="0.45" />
                <line x1="6" y1="60" x2="134" y2="60" stroke="#C82829" strokeWidth="2.5" />
              </svg>
              <span className="font-typewriter text-[10px] text-ink-muted">
                after the glow · crooked rain tribute
              </span>
            </div>
          </div>
        </section>

        {/* Bottom Section: ON THE TURNTABLE with Stepped-Spinning Vinyl */}
        <section className="mt-12 border-t-2 border-ink-primary pt-6">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-crimson-indie">
              ON THE TURNTABLE ↓
            </span>
            <MarginScribble>crooked rain · silver needles</MarginScribble>
          </div>

          <div className="grid gap-7 md:grid-cols-2">
            {turntableSlots.map((slot, idx) => (
              <div
                key={slot.slotKey}
                style={{
                  transform: idx === 0 ? "rotate(-1.1deg)" : "rotate(0.9deg)",
                }}
                className="relative"
              >
                <PavementFrame boiling className="p-4 sm:p-5">
                  <FoilTape
                    variant={idx === 0 ? "silver" : "crimson"}
                    rotate={idx === 0 ? -3 : 3}
                    className="absolute -top-3 left-1/2 z-20 -translate-x-1/2"
                  />
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    {/* Vinyl Disc peeking out behind Corrugated Sleeve */}
                    <div className="relative flex shrink-0 items-center pr-8">
                      <svg
                        viewBox="0 0 100 100"
                        aria-hidden="true"
                        className="vinyl-step-spin absolute right-0 h-24 w-24"
                      >
                        <circle cx="50" cy="50" r="47" fill="#18141E" stroke="#D4D8E0" strokeWidth="1.5" />
                        <circle cx="50" cy="50" r="36" fill="none" stroke="#564D63" strokeWidth="0.8" />
                        <circle cx="50" cy="50" r="27" fill="none" stroke="#564D63" strokeWidth="0.8" />
                        <circle cx="50" cy="50" r="16" fill={idx === 0 ? "#6B4E9B" : "#C82829"} />
                        <circle cx="50" cy="50" r="4" fill="#FAF5EA" />
                      </svg>

                      <div className="corrugated-mat relative z-10 h-28 w-28 border-2 border-ink-primary p-1.5">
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
                              fill={idx === 0 ? "#2E1B47" : "#C82829"}
                            />
                            <polygon
                              points="10,90 50,14 90,90"
                              fill={idx === 0 ? "#D4D8E0" : "#EAE3F5"}
                            />
                            <circle
                              cx="66"
                              cy="36"
                              r="13"
                              fill="#C82829"
                              stroke="#FAF5EA"
                              strokeWidth="3"
                            />
                            <circle cx="66" cy="36" r="4" fill="#FAF5EA" />
                            <line
                              x1="12"
                              y1="24"
                              x2="86"
                              y2="84"
                              stroke="#FAF5EA"
                              strokeWidth="3"
                            />
                          </svg>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[11px] text-crimson-indie">
                        {slot.labelTop}
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-purple-plum">
                        {slot.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-ink-muted">
                        {slot.artist}
                      </p>
                      <p className="mt-2 font-editorial text-xs leading-relaxed text-ink-primary">
                        {slot.note}
                      </p>
                    </div>
                  </div>
                </PavementFrame>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modal: Write Click for Non-Owner */}
      {writeHintOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-purple-plum/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <PavementFrame boiling className="max-w-sm p-6">
            <div className="flex items-start justify-between">
              <StampBadge tone="crimson">06 · 写点什么</StampBadge>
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
                className="border-2 border-ink-primary bg-crimson-indie px-3 py-1.5 font-mono text-xs text-paper-card"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <TornPaperCard
            tilt={-1.8}
            edge="b"
            boiling
            tapeVariant="crimson"
            className="max-w-sm"
            innerClassName="bg-paper-card p-6"
          >
            <p className="font-mono text-[11px] text-crimson-indie">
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
          </TornPaperCard>
        </div>
      )}
    </>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DoorOpen, X } from "lucide-react";
import { TopRightAuthBar, type ClientViewer } from "@/components/auth/TopRightAuthBar";
import {
  FoilTape,
  PavementFrame,
  SilverPaperclip,
  TornPaperCard,
  VintageTicketStub,
  WaxSeal,
} from "@/components/collage/CollagePrimitives";
import { GatefoldDoor } from "@/components/home/GatefoldDoor";
import { InteractiveRainChar } from "@/components/home/InteractiveRainChar";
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
      setPaperNote("一张揉皱的草稿纸。");
    } catch {
      setPaperNote("一张揉皱的草稿纸。");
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

      {/* Interactive Rain Character 「雨」 appears once curtain opens */}
      <InteractiveRainChar active={doorOpen} />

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

        {/* Top Bar: Re-watch Curtain + Right-Top Auth Entry */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReplayDoor}
            className="collage-card-hover inline-flex items-center gap-1.5 border-2 border-ink-primary bg-paper-card px-2.5 py-1 font-mono text-[11px] text-ink-primary shadow-[2px_2px_0_#C82829] hover:text-crimson-indie"
          >
            <DoorOpen className="h-3.5 w-3.5 text-crimson-indie" />
            <span>重看帘幕</span>
          </button>

          <TopRightAuthBar viewer={viewer} />
        </div>

        {/* ============================================================
            Poster-Style Asymmetric Masthead: Fixed "SgtX" + "Sgt.X 孤心俱乐部"
            ============================================================ */}
        <section className="relative mt-6 border-b-2 border-ink-primary/80 pb-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="relative">
              {/* Halftone & Vellum poster backing layers */}
              <div
                aria-hidden="true"
                style={{ transform: "rotate(-2.5deg)" }}
                className="vellum-scrap halftone-dots-purple absolute -left-4 top-2 h-28 w-80 sm:h-36 sm:w-[440px]"
              />
              <div
                aria-hidden="true"
                style={{ transform: "rotate(2deg)" }}
                className="absolute left-24 top-0 h-16 w-48 bg-crimson-indie/20 sm:left-36 sm:h-24 sm:w-64"
              />

              {/* Monumental Asymmetric Poster Typography — STRICTLY "SgtX" */}
              <div className="relative z-10 flex items-baseline select-none">
                <span
                  style={{ transform: "rotate(-7deg)" }}
                  className="collage-boil inline-block border-2 border-ink-primary bg-purple-plum px-3.5 py-1 font-display text-6xl font-extrabold leading-none text-paper-card shadow-[5px_5px_0_#C82829] sm:px-5 sm:text-[7.2rem]"
                >
                  S
                </span>
                <span
                  style={{ transform: "translate(-10px, 14px) rotate(4deg)" }}
                  className="collage-boil silver-sheen inline-block border-2 border-ink-primary px-3 py-0.5 font-poster text-5xl font-bold italic leading-none text-ink-primary shadow-[4px_4px_0_#18141E] sm:px-4 sm:text-[5.5rem]"
                >
                  g
                </span>
                <span
                  style={{ transform: "translate(-14px, -12px) rotate(-3deg)" }}
                  className="collage-boil relative inline-block border-2 border-ink-primary bg-crimson-indie px-3 py-1 font-display text-6xl font-extrabold leading-none text-paper-card shadow-[5px_5px_0_#18141E] sm:px-4 sm:text-[6.8rem]"
                >
                  <SilverPaperclip
                    rotate={14}
                    className="absolute -right-3 -top-7 h-10 w-5"
                  />
                  t
                </span>
                <span
                  style={{ transform: "translate(-10px, 6px) rotate(6deg)" }}
                  className="collage-boil relative inline-block border-2 border-ink-primary bg-paper-card px-4 py-1 font-display text-7xl font-extrabold leading-none text-purple-plum shadow-[6px_6px_0_#C82829] sm:px-6 sm:text-[8.5rem]"
                >
                  X
                  {/* Registration crosshair */}
                  <span
                    aria-hidden="true"
                    className="absolute -right-3 -top-3 flex h-5 w-5 items-center justify-center rounded-full border border-crimson-indie bg-paper-card font-mono text-[10px] text-crimson-indie"
                  >
                    +
                  </span>
                </span>

                {/* 6fps Watching Eye Doodle */}
                <svg
                  viewBox="0 0 116 60"
                  className="sticker-twitch ml-3 hidden h-12 w-24 sm:inline-block"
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

              <div className="relative z-10 mt-6 flex items-center gap-3">
                <p className="font-display text-3xl tracking-wide text-ink-primary sm:text-4xl">
                  Sgt.X 孤心俱乐部
                </p>
                <WaxSeal label="X" className="h-7 w-7 text-xs" />
              </div>
            </div>

            {/* Minimal Right Flower Doodle */}
            <svg
              viewBox="0 0 80 100"
              className="sticker-twitch h-20 w-16 self-end"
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
        </section>

        {/* ============================================================
            Minimalist Vintage Ticket Stub Collage Desk (01 - 08)
            ============================================================ */}
        <section className="relative mt-9">
          <div className="relative lg:h-[520px]">
            {/* Hand-drawn Crimson & Ink Connecting Curves (Desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1100 520"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            >
              <path
                d="M340,68 Q376,20 402,52"
                fill="none"
                stroke="#C82829"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M725,44 Q766,14 795,50"
                fill="none"
                stroke="#18141E"
                strokeWidth="2.2"
                strokeDasharray="6 5"
              />
              <path
                d="M250,315 Q286,365 322,332"
                fill="none"
                stroke="#6B4E9B"
                strokeWidth="2.4"
              />
              <path
                d="M652,360 Q712,415 766,382"
                fill="none"
                stroke="#C82829"
                strokeWidth="2.4"
              />
            </svg>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:block">
              {/* 01 文章 */}
              <Link
                href="/articles"
                className="block lg:absolute lg:left-[1%] lg:top-[16px] lg:z-10 lg:w-[31%]"
              >
                <VintageTicketStub
                  serial="NO.01"
                  stubLabel="READ"
                  tone="purple"
                  tilt={-2.2}
                  interactive
                  boiling
                  rainEdge
                >
                  <FoilTape
                    variant="crimson"
                    rotate={-4}
                    className="absolute -top-6 left-4"
                  />
                  <span className="font-mono text-xs tracking-widest opacity-80">
                    01 / ESSAYS
                  </span>
                  <h2 className="mt-2 font-display text-4xl font-bold tracking-wide">
                    文章
                  </h2>
                </VintageTicketStub>
              </Link>

              {/* 02 缝影 (Featured Silver + Corrugated Frame + Ticket Stub) */}
              <Link
                href="/fengying"
                className="block lg:absolute lg:left-[34%] lg:top-[4px] lg:z-20 lg:w-[34%]"
              >
                <VintageTicketStub
                  serial="NO.02"
                  stubLabel="FILM"
                  tone="silver"
                  tilt={1.6}
                  interactive
                  boiling
                  rainEdge
                >
                  <SilverPaperclip
                    rotate={-14}
                    className="absolute -right-2 -top-7 z-20"
                  />
                  <span className="font-mono text-xs font-bold text-crimson-indie">
                    02 / PHOTOGRAPHY
                  </span>
                  <h2 className="mt-2 font-display text-4xl font-bold text-purple-plum">
                    缝影
                  </h2>
                </VintageTicketStub>
              </Link>

              {/* 03 音乐室 */}
              <Link
                href="/music"
                className="block lg:absolute lg:right-[1%] lg:top-[24px] lg:z-10 lg:w-[29%]"
              >
                <VintageTicketStub
                  serial="NO.03"
                  stubLabel="AUDIO"
                  tone="crimson"
                  tilt={-1.5}
                  interactive
                  rainEdge
                >
                  <span className="font-mono text-xs opacity-85">
                    03 / SOUND
                  </span>
                  <h2 className="mt-2 font-display text-4xl font-bold">
                    音乐室
                  </h2>
                </VintageTicketStub>
              </Link>

              {/* 05 来信 */}
              <Link
                href="/letters"
                className="block lg:absolute lg:left-[2%] lg:top-[215px] lg:z-20 lg:w-[25%]"
              >
                <VintageTicketStub
                  serial="NO.05"
                  stubLabel="POST"
                  tone="mist"
                  tilt={1.8}
                  compact
                  interactive
                  boiling
                  rainEdge
                >
                  <WaxSeal
                    label="✉"
                    className="absolute -bottom-3 -left-2 z-20 h-7 w-7 text-[11px]"
                  />
                  <span className="font-mono text-[11px] text-purple-plum">
                    05 / MAIL
                  </span>
                  <h2 className="mt-1.5 font-display text-3xl font-bold text-purple-plum">
                    来信
                  </h2>
                </VintageTicketStub>
              </Link>

              {/* 06 写点什么 */}
              <button
                type="button"
                onClick={handleWriteClick}
                className="block w-full text-left lg:absolute lg:left-[29%] lg:top-[230px] lg:z-10 lg:w-[24%]"
              >
                <VintageTicketStub
                  serial="NO.06"
                  stubLabel="INK"
                  tone="paper"
                  tilt={-1.9}
                  compact
                  interactive
                  rainEdge
                >
                  <span className="font-mono text-[11px] text-crimson-indie">
                    06 / WRITE
                  </span>
                  <h2 className="mt-1.5 font-display text-3xl font-bold text-purple-plum">
                    写点什么
                  </h2>
                </VintageTicketStub>
              </button>

              {/* Center Doodles: Chair + Star + Secret Paper Ball */}
              <div className="flex flex-col items-center justify-center py-2 lg:absolute lg:left-[54%] lg:top-[215px] lg:z-20 lg:w-[14%]">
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

                {/* 3D Faceted Crumpled Secret Paper Ball */}
                <button
                  type="button"
                  data-testid="secret-paper-ball"
                  onClick={handlePaperBallClick}
                  aria-label="揉皱纸团"
                  className="sticker-twitch group relative mt-5 flex h-16 w-16 cursor-pointer items-center justify-center transition-transform duration-100 hover:scale-110 focus:outline-none"
                >
                  <svg viewBox="0 0 80 80" className="h-16 w-16 drop-shadow-[2px_3px_0_rgba(24,20,30,0.65)]">
                    <polygon
                      points="22,12 44,6 64,17 72,38 62,62 39,71 17,64 9,41"
                      fill="#FAF5EA"
                      stroke="#18141E"
                      strokeWidth="2.4"
                    />
                    <polygon points="22,12 44,6 39,34 19,28" fill="#EAE3F5" stroke="#18141E" strokeWidth="1.5" />
                    <polygon points="44,6 64,17 55,37 39,34" fill="#D4D8E0" stroke="#18141E" strokeWidth="1.5" />
                    <polygon points="64,17 72,38 55,37" fill="#B9A8D6" stroke="#18141E" strokeWidth="1.4" />
                    <polygon points="9,41 19,28 39,34 29,51 17,64" fill="#E3DAC8" stroke="#18141E" strokeWidth="1.5" />
                    <polygon points="39,34 55,37 62,62 39,71 29,51" fill="#C5CAD4" stroke="#18141E" strokeWidth="1.5" />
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

              {/* 04 放映室 */}
              <Link
                href="/cinema"
                className="block lg:absolute lg:right-[19%] lg:top-[180px] lg:z-20 lg:w-[16%]"
              >
                <VintageTicketStub
                  serial="NO.04"
                  stubLabel="CINE"
                  tone="plum"
                  tilt={2.1}
                  compact
                  interactive
                  rainEdge
                >
                  <span className="font-mono text-[10px] text-purple-dusk">
                    04 / FILM
                  </span>
                  <h2 className="mt-1 whitespace-nowrap font-display text-xl font-bold">
                    放映室
                  </h2>
                </VintageTicketStub>
              </Link>

              {/* 07 听歌记录 */}
              <Link
                href="/listening"
                className="block lg:absolute lg:right-[0%] lg:top-[225px] lg:z-10 lg:w-[19%]"
              >
                <VintageTicketStub
                  serial="NO.07"
                  stubLabel="LOG"
                  tone="silver"
                  tilt={-1.9}
                  compact
                  interactive
                  rainEdge
                >
                  <span className="font-mono text-[10px] text-crimson-indie">
                    07 / LOG
                  </span>
                  <h2 className="mt-1 whitespace-nowrap font-display text-xl font-bold text-purple-plum">
                    听歌记录
                  </h2>
                </VintageTicketStub>
              </Link>

              {/* 08 艺术工具 + Stamp */}
              <div className="flex items-center gap-3 lg:absolute lg:right-[1%] lg:top-[355px] lg:z-20 lg:w-[30%]">
                <div
                  style={{ transform: "rotate(-6deg)" }}
                  className="collage-boil shrink-0 border-2 border-crimson-indie bg-paper-card/95 px-3 py-2 font-display text-sm font-bold leading-tight text-crimson-indie shadow-[2px_2px_0_#18141E]"
                >
                  请勿
                  <br />
                  保持
                  <br />
                  整齐
                </div>

                <Link href="/tools" className="block flex-1">
                  <VintageTicketStub
                    serial="NO.08"
                    stubLabel="LAB"
                    tone="paper"
                    tilt={1.4}
                    compact
                    interactive
                    boiling
                    rainEdge
                  >
                    <span className="font-mono text-[10px] text-purple-plum">
                      08 / TOOLS
                    </span>
                    <h2 className="mt-1 font-display text-2xl font-bold text-purple-plum">
                      艺术工具
                    </h2>
                  </VintageTicketStub>
                </Link>
              </div>
            </div>

            {/* Subtle Pavement Altamont Arch Cutout */}
            <div
              aria-hidden="true"
              style={{ transform: "rotate(-1deg)" }}
              className="pointer-events-none mt-4 hidden items-end opacity-80 lg:absolute lg:bottom-2 lg:left-[2%] lg:flex"
            >
              <svg viewBox="0 0 140 62" className="h-12 w-28">
                <path d="M10,60 A60,52 0 0,1 130,60 Z" fill="#D4D8E0" stroke="#18141E" strokeWidth="2" />
                <path d="M24,60 A46,38 0 0,1 116,60 Z" fill="#EFE8DA" stroke="#18141E" strokeWidth="1.5" />
                <path d="M38,60 A32,25 0 0,1 102,60 Z" fill="#6B4E9B" opacity="0.45" />
                <line x1="6" y1="60" x2="134" y2="60" stroke="#C82829" strokeWidth="2.5" />
              </svg>
            </div>
          </div>
        </section>

        {/* ============================================================
            Bottom Section: ON THE TURNTABLE Vintage Ticket Sleeves
            ============================================================ */}
        <section className="mt-12 border-t-2 border-ink-primary pt-6">
          <div className="mb-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-crimson-indie">
              ON THE TURNTABLE
            </span>
          </div>

          <div className="grid gap-7 md:grid-cols-2">
            {turntableSlots.map((slot, idx) => (
              <VintageTicketStub
                key={slot.slotKey}
                serial={idx === 0 ? "SIDE A" : "SIDE B"}
                stubLabel="SPIN"
                tone={idx === 0 ? "paper" : "mist"}
                tilt={idx === 0 ? -0.9 : 0.8}
                boiling
                rainEdge
              >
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

                    <div className="corrugated-mat relative z-10 h-24 w-24 border-2 border-ink-primary p-1.5">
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
                        </svg>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] font-bold text-crimson-indie">
                      {slot.labelTop}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-purple-plum">
                      {slot.title}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-ink-muted">
                      {slot.artist}
                    </p>
                  </div>
                </div>
              </VintageTicketStub>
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
              <span className="font-mono text-xs font-bold text-crimson-indie">
                06 · 写点什么
              </span>
              <button
                type="button"
                onClick={() => setWriteHintOpen(false)}
                className="border border-ink-primary p-1"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-4 font-editorial text-sm leading-relaxed text-ink-primary">
              此编辑器仅限站主使用，访客可前往「来信」投递。
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWriteHintOpen(false)}
                className="border border-ink-primary bg-paper-aged px-3 py-1.5 font-mono text-xs"
              >
                关闭
              </button>
              <Link
                href="/letters"
                className="border-2 border-ink-primary bg-crimson-indie px-3 py-1.5 font-mono text-xs text-paper-card"
              >
                来信 →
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
            <p className="font-editorial text-base leading-relaxed text-ink-primary">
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

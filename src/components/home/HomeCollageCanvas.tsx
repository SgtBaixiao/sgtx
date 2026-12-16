"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DoorOpen, X } from "lucide-react";
import { TopRightAuthBar, type ClientViewer } from "@/components/auth/TopRightAuthBar";
import {
  FoilTape,
  CollageFrame,
  Paperclip,
  TornPaperCard,
  VintageTicketStub,
  WaxSeal,
} from "@/components/collage/CollagePrimitives";
import { GatefoldDoor } from "@/components/home/GatefoldDoor";
import { InteractiveRainChar } from "@/components/home/InteractiveRainChar";
import { Modal } from "@/components/ui/Modal";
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
        // eslint-disable-next-line react-hooks/set-state-in-effect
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
        {/* Hand-ruled ink + tangerine margins */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-2 z-0 hidden border-[1.5px] border-ink-primary/30 sm:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-3 z-0 hidden border border-dashed border-tangerine/35 sm:block"
        />

        {/* Top Bar: Re-watch Curtain + Right-Top Auth Entry */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReplayDoor}
            className="collage-card-hover inline-flex items-center gap-1.5 border-2 border-ink-primary bg-paper-card px-2.5 py-1 font-mono text-[11px] text-ink-primary shadow-[2px_2px_0_#C2410C] hover:text-tangerine"
          >
            <DoorOpen className="h-3.5 w-3.5 text-tangerine" />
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
                className="vellum-scrap halftone-dots-blue absolute -left-4 top-2 h-28 w-80 sm:h-36 sm:w-[440px]"
              />
              <div
                aria-hidden="true"
                style={{ transform: "rotate(2deg)" }}
                className="absolute left-24 top-0 h-16 w-48 bg-tangerine/20 sm:left-36 sm:h-24 sm:w-64"
              />

              {/* Monumental Asymmetric Poster Typography — STRICTLY "SgtX" */}
              <div className="relative z-10 flex items-baseline select-none">
                <span
                  style={{ transform: "rotate(-7deg)" }}
                  className="collage-boil inline-block border-2 border-ink-primary bg-cobalt px-3.5 py-1 font-display text-6xl font-extrabold leading-none text-paper-card shadow-[5px_5px_0_#FFD34D] sm:px-5 sm:text-[7.2rem]"
                >
                  S
                </span>
                <span
                  style={{ transform: "translate(-10px, 14px) rotate(4deg)" }}
                  className="collage-boil sunny-sheen inline-block border-2 border-ink-primary px-3 py-0.5 font-poster text-5xl font-bold italic leading-none text-ink-primary shadow-[4px_4px_0_#1B2A41] sm:px-4 sm:text-[5.5rem]"
                >
                  g
                </span>
                <span
                  style={{ transform: "translate(-14px, -12px) rotate(-3deg)" }}
                  className="collage-boil relative inline-block border-2 border-ink-primary bg-tangerine px-3 py-1 font-display text-6xl font-extrabold leading-none text-paper-card shadow-[5px_5px_0_#1B2A41] sm:px-4 sm:text-[6.8rem]"
                >
                  <Paperclip
                    rotate={14}
                    className="absolute -right-3 -top-7 h-10 w-5"
                  />
                  t
                </span>
                <span
                  style={{ transform: "translate(-10px, 6px) rotate(6deg)" }}
                  className="collage-boil relative inline-block border-2 border-ink-primary bg-paper-card px-4 py-1 font-display text-7xl font-extrabold leading-none text-deepsea shadow-[6px_6px_0_#C2410C] sm:px-6 sm:text-[8.5rem]"
                >
                  X
                  {/* Registration crosshair */}
                  <span
                    aria-hidden="true"
                    className="absolute -right-3 -top-3 flex h-5 w-5 items-center justify-center rounded-full border border-tangerine bg-paper-card font-mono text-[10px] text-tangerine"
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
                    fill="#FFFDF6"
                    stroke="#1B2A41"
                    strokeWidth="2.8"
                  />
                  <ellipse
                    cx="58"
                    cy="30"
                    rx="15"
                    ry="17"
                    fill="#1F6FD8"
                    stroke="#1B2A41"
                    strokeWidth="2"
                  />
                  <circle cx="58" cy="30" r="8" fill="#C2410C" />
                  <ellipse cx="58" cy="30" rx="3.5" ry="7.5" fill="#1B2A41" />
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
                stroke="#1B2A41"
                strokeWidth="2.6"
              />
              <circle cx="40" cy="20" r="10" fill="#9AD6FF" stroke="#1B2A41" strokeWidth="2" />
              <circle cx="56" cy="31" r="10" fill="#FFFDF6" stroke="#1B2A41" strokeWidth="2" />
              <circle cx="50" cy="48" r="10" fill="#FFD34D" stroke="#1B2A41" strokeWidth="2" />
              <circle cx="30" cy="48" r="10" fill="#FFFDF6" stroke="#1B2A41" strokeWidth="2" />
              <circle cx="24" cy="31" r="10" fill="#9AD6FF" stroke="#1B2A41" strokeWidth="2" />
              <circle cx="40" cy="35" r="7.5" fill="#C2410C" stroke="#1B2A41" strokeWidth="2" />
            </svg>
          </div>
        </section>

        {/* ============================================================
            Bright Ticket Stub Entrances (01 - 04) — only working rooms
            ============================================================ */}
        <section className="relative mt-10" aria-label="俱乐部入口">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-8 h-24 w-24 rounded-full border-2 border-dashed border-cobalt/50 bg-skymist/70 sm:h-32 sm:w-32"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-5 top-40 h-16 w-16 rotate-12 border-2 border-ink-primary/60 bg-leaf/40"
          />

          <div className="relative grid gap-6 md:grid-cols-12 md:items-stretch">
            {/* 01 文章 */}
            <Link href="/articles" className="block md:col-span-7">
              <VintageTicketStub
                serial="NO.01"
                stubLabel="READ"
                tone="cobalt"
                tilt={-1.2}
                interactive
                boiling
                rainEdge
                className="h-full"
              >
                <FoilTape
                  variant="tangerine"
                  rotate={-4}
                  className="absolute -top-6 left-4"
                />
                <div className="flex h-full flex-col justify-between gap-8 py-2">
                  <div>
                    <span className="font-mono text-xs tracking-widest text-paper-card/85">
                      01 / ESSAYS
                    </span>
                    <h2 className="mt-2 font-display text-4xl font-bold tracking-wide sm:text-5xl">
                      文章
                    </h2>
                    <p className="mt-3 max-w-md font-editorial text-sm leading-relaxed text-paper-card/85">
                      长文、手记与块式原稿，按公开、圈层或私密权限安静地摆在这里。
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold tracking-wider text-sunsoft">
                    翻开读本 →
                  </span>
                </div>
              </VintageTicketStub>
            </Link>

            {/* 02 缝影 */}
            <Link href="/fengying" className="block md:col-span-5">
              <VintageTicketStub
                serial="NO.02"
                stubLabel="FILM"
                tone="sunny"
                tilt={1.3}
                interactive
                boiling
                rainEdge
                className="h-full"
              >
                <Paperclip
                  rotate={-14}
                  className="absolute -right-2 -top-7 z-20"
                />
                <div className="flex h-full flex-col justify-between gap-8 py-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-cobalt">
                      02 / PHOTOGRAPHY
                    </span>
                    <h2 className="mt-2 font-display text-4xl font-bold text-deepsea">
                      缝影
                    </h2>
                    <p className="mt-3 font-editorial text-sm leading-relaxed text-deepsea/80">
                      相册与胶片，点开是一面会呼吸的拼贴照片墙。
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-tangerine">
                    逛相册 →
                  </span>
                </div>
              </VintageTicketStub>
            </Link>

            {/* 03 来信 */}
            <Link href="/letters" className="block md:col-span-5">
              <VintageTicketStub
                serial="NO.03"
                stubLabel="POST"
                tone="skymist"
                tilt={1.2}
                interactive
                boiling
                rainEdge
                className="h-full"
              >
                <WaxSeal
                  label="✉"
                  className="absolute -bottom-3 -left-2 z-20 h-7 w-7 text-[11px]"
                />
                <div className="flex h-full flex-col justify-between gap-6 py-1">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-cobalt">
                      03 / MAIL
                    </span>
                    <h2 className="mt-1.5 font-display text-3xl font-bold text-deepsea">
                      来信
                    </h2>
                    <p className="mt-2 font-editorial text-sm leading-relaxed text-ink-muted">
                      写一张信纸投进邮箱，也可以读读已公开的回信墙。
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-tangerine">
                    去寄信 →
                  </span>
                </div>
              </VintageTicketStub>
            </Link>

            {/* 04 写点什么 */}
            <div className="md:col-span-4">
              <button
                type="button"
                onClick={handleWriteClick}
                className="block h-full w-full text-left"
              >
                <VintageTicketStub
                  serial="NO.04"
                  stubLabel="INK"
                  tone="paper"
                  tilt={-1.4}
                  interactive
                  rainEdge
                  className="h-full"
                >
                  <div className="flex h-full flex-col justify-between gap-6 py-1">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-tangerine">
                        04 / WRITE
                      </span>
                      <h2 className="mt-1.5 font-display text-3xl font-bold text-deepsea">
                        写点什么
                      </h2>
                      <p className="mt-2 font-editorial text-xs leading-relaxed text-ink-muted">
                        站主打开原稿编辑器；访客可以转去写一封信。
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-cobalt">
                      进入原稿桌 →
                    </span>
                  </div>
                </VintageTicketStub>
              </button>
            </div>

            {/* 角落纸团：保留秘密入口的无标签伪装 */}
            <div className="relative flex min-h-[150px] flex-col items-center justify-center gap-3 md:col-span-3">
              <div className="flex items-center gap-2" aria-hidden="true">
                <svg viewBox="0 0 60 60" className="sticker-twitch h-8 w-8">
                  <polygon
                    points="30,4 37,21 55,22 41,34 46,52 30,42 14,52 19,34 5,22 23,21"
                    fill="#FFD34D"
                    stroke="#1B2A41"
                    strokeWidth="2.5"
                  />
                </svg>
                <svg viewBox="0 0 80 96" className="h-16 w-14">
                  <polygon
                    points="22,8 58,6 54,42 20,44"
                    fill="#1F6FD8"
                    stroke="#1B2A41"
                    strokeWidth="2.5"
                  />
                  <line x1="33" y1="14" x2="32" y2="36" stroke="#FFFDF6" strokeWidth="2" />
                  <line x1="45" y1="13" x2="44" y2="35" stroke="#FFFDF6" strokeWidth="2" />
                  <polygon
                    points="20,44 54,42 64,56 12,58"
                    fill="#FFD34D"
                    stroke="#1B2A41"
                    strokeWidth="2.5"
                  />
                  <line x1="14" y1="58" x2="14" y2="88" stroke="#1B2A41" strokeWidth="2.5" />
                  <line x1="28" y1="58" x2="28" y2="82" stroke="#1B2A41" strokeWidth="2.5" />
                  <line x1="48" y1="57" x2="48" y2="82" stroke="#1B2A41" strokeWidth="2.5" />
                  <line x1="62" y1="56" x2="62" y2="88" stroke="#1B2A41" strokeWidth="2.5" />
                </svg>
              </div>
              <button
                type="button"
                data-testid="secret-paper-ball"
                onClick={handlePaperBallClick}
                aria-label="揉皱纸团"
                className="sticker-twitch group relative flex h-16 w-16 cursor-pointer items-center justify-center transition-transform duration-100 hover:scale-110 focus:outline-none"
              >
                <svg
                  viewBox="0 0 80 80"
                  className="h-16 w-16 drop-shadow-[2px_3px_0_rgba(27,42,65,0.55)]"
                >
                  <polygon
                    points="22,12 44,6 64,17 72,38 62,62 39,71 17,64 9,41"
                    fill="#FFFDF6"
                    stroke="#1B2A41"
                    strokeWidth="2.4"
                  />
                  <polygon points="22,12 44,6 39,34 19,28" fill="#E3F2FF" stroke="#1B2A41" strokeWidth="1.5" />
                  <polygon points="44,6 64,17 55,37 39,34" fill="#FFD34D" stroke="#1B2A41" strokeWidth="1.5" />
                  <polygon points="64,17 72,38 55,37" fill="#9AD6FF" stroke="#1B2A41" strokeWidth="1.4" />
                  <polygon points="9,41 19,28 39,34 29,51 17,64" fill="#FFE8A3" stroke="#1B2A41" strokeWidth="1.5" />
                  <polygon points="39,34 55,37 62,62 39,71 29,51" fill="#FFE08A" stroke="#1B2A41" strokeWidth="1.5" />
                  <polyline
                    points="25,26 42,41 58,31"
                    fill="none"
                    stroke="#C2410C"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <polyline
                    points="22,52 38,57 52,48"
                    fill="none"
                    stroke="#153A5B"
                    strokeWidth="1.4"
                  />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* ============================================================
            Bottom Section: ON THE TURNTABLE Vintage Ticket Sleeves
            ============================================================ */}
        <section className="mt-12 border-t-2 border-ink-primary pt-6">
          <div className="mb-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-tangerine">
              ON THE TURNTABLE
            </span>
          </div>

          <div className="grid gap-7 md:grid-cols-2">
            {turntableSlots.map((slot, idx) => (
              <VintageTicketStub
                key={slot.slotKey}
                serial={idx === 0 ? "SIDE A" : "SIDE B"}
                stubLabel="SPIN"
                tone={idx === 0 ? "paper" : "skymist"}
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
                      <circle cx="50" cy="50" r="47" fill="#1B2A41" stroke="#FFD34D" strokeWidth="1.5" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="#516274" strokeWidth="0.8" />
                      <circle cx="50" cy="50" r="27" fill="none" stroke="#516274" strokeWidth="0.8" />
                      <circle cx="50" cy="50" r="16" fill={idx === 0 ? "#1F6FD8" : "#C2410C"} />
                      <circle cx="50" cy="50" r="4" fill="#FFFDF6" />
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
                            fill={idx === 0 ? "#153A5B" : "#C2410C"}
                          />
                          <polygon
                            points="10,90 50,14 90,90"
                            fill={idx === 0 ? "#FFD34D" : "#E3F2FF"}
                          />
                          <circle
                            cx="66"
                            cy="36"
                            r="13"
                            fill="#C2410C"
                            stroke="#FFFDF6"
                            strokeWidth="3"
                          />
                          <circle cx="66" cy="36" r="4" fill="#FFFDF6" />
                        </svg>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] font-bold text-tangerine">
                      {slot.labelTop}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-deepsea">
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

      <Modal
        open={writeHintOpen}
        onClose={() => setWriteHintOpen(false)}
        labelledBy="write-hint-title"
        overlayClassName="bg-deepsea/45"
      >
        <CollageFrame boiling className="p-6">
          <div className="flex items-start justify-between">
            <span className="font-mono text-xs font-bold text-tangerine">
              04 · 写点什么
            </span>
            <button
              type="button"
              onClick={() => setWriteHintOpen(false)}
              aria-label="关闭提示"
              className="border border-ink-primary p-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <h2
            id="write-hint-title"
            className="mt-4 font-display text-2xl text-deepsea"
          >
            这张原稿桌留给站主
          </h2>
          <p className="mt-2 font-editorial text-sm leading-relaxed text-ink-primary">
            此编辑器仅限站主使用，访客可以前往「来信」投递。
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
              className="border-2 border-ink-primary bg-tangerine px-3 py-1.5 font-mono text-xs text-paper-card"
            >
              来信 →
            </Link>
          </div>
        </CollageFrame>
      </Modal>

      <Modal
        open={paperNote !== null}
        onClose={() => setPaperNote(null)}
        overlayClassName="bg-ink-primary/40"
      >
        <div data-testid="paper-ball-decoy-modal">
          <TornPaperCard
            tilt={-1.8}
            edge="b"
            boiling
            tapeVariant="tangerine"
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
      </Modal>
    </>
  );
}

"use client";

import React, { useState } from "react";
import { Mail, Send } from "lucide-react";
import type { PublicLetterDto } from "@/modules/letters";
import type { ClientViewer } from "@/components/auth/TopRightAuthBar";
import {
  FoilTape,
  MarginScribble,
  PavementFrame,
  StampBadge,
  TornPaperCard,
  WaxSeal,
} from "@/components/collage/CollagePrimitives";

export function LettersBoard({
  viewer,
  initialPublicLetters,
}: {
  viewer: ClientViewer | null;
  initialPublicLetters: PublicLetterDto[];
}) {
  const [senderName, setSenderName] = useState(viewer?.displayName ?? "");
  const [contact, setContact] = useState("");
  const [body, setBody] = useState("");
  const [allowPublic, setAllowPublic] = useState(true);
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          contact,
          body,
          allowPublic,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "投递失败");
        return;
      }
      setBody("");
      setContact("");
      setNotice(
        allowPublic
          ? "信已投入邮箱，站主拆阅审核后若精选上墙会展示在右侧。"
          : "信已悄悄投入私密邮箱，只有站主本人能拆阅。"
      );
    } catch {
      setError("网络请求失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Vintage Stationery Form */}
      <div className="lg:col-span-5">
        <PavementFrame boiling className="p-6 sm:p-7">
          <FoilTape
            variant="crimson"
            rotate={-3}
            className="absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
          />
          <WaxSeal label="✉" className="absolute -right-3 -top-3 z-20" />
          <div className="flex items-center justify-between">
            <StampBadge tone="purple">
              <Mail className="h-3 w-3" />
              <span>寄信信纸</span>
            </StampBadge>
            <MarginScribble className="mr-8">postbox · 05</MarginScribble>
          </div>

          <h2 className="mt-3 font-display text-3xl text-purple-plum">
            写一封信给 SgtX
          </h2>
          <p className="mt-1 font-typewriter text-xs text-ink-muted">
            歌单推荐、生活碎片、或者半夜走神想到的一句话都可以。
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label className="mb-1 block font-mono text-xs text-ink-primary">
                你的署名
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="怎么落款？"
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm focus:border-purple-smoked focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs text-ink-primary">
                回信联系方式（仅站主可见，永远不会公开）
              </label>
              <input
                type="text"
                maxLength={120}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="邮箱 / 微信号 / 可不填"
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm focus:border-purple-smoked focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs text-ink-primary">
                信件正文
              </label>
              <textarea
                required
                rows={6}
                maxLength={5000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="展信佳…"
                className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm leading-relaxed focus:border-purple-smoked focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2 border border-dashed border-ink-primary/40 bg-paper-aged/60 p-3 font-editorial text-xs text-ink-primary">
              <input
                type="checkbox"
                checked={allowPublic}
                onChange={(e) => setAllowPublic(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                允许站主审核后将这封信公开贴在「回信墙」（你的联系方式绝不会展示）
              </span>
            </label>

            {error && (
              <p className="border border-pavement-rust bg-pavement-rust/10 px-3 py-2 font-mono text-xs text-pavement-rust">
                {error}
              </p>
            )}
            {notice && (
              <p className="border border-purple-smoked bg-purple-mist px-3 py-2 font-mono text-xs text-purple-plum">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 border-2 border-ink-primary bg-purple-smoked py-2.5 font-mono text-xs text-paper-card shadow-[3px_3px_0_#1C1A21] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? "投递中..." : "封口投递"}</span>
            </button>
          </form>
        </PavementFrame>
      </div>

      {/* Right: Public Letter Wall */}
      <div className="space-y-5 lg:col-span-7">
        <div className="flex items-end justify-between border-b border-dashed border-ink-primary/40 pb-2">
          <div>
            <MarginScribble>LETTER WALL · 公开回信墙</MarginScribble>
            <h2 className="mt-1 font-display text-3xl text-purple-plum">
              被贴在墙上的来信
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            共 {initialPublicLetters.length} 封
          </span>
        </div>

        {initialPublicLetters.length === 0 ? (
          <div className="border-2 border-dashed border-ink-primary/40 bg-paper-card p-10 text-center">
            <p className="font-editorial text-sm text-ink-muted">
              信箱墙上还空着，等第一封被允许公开的信。
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {initialPublicLetters.map((letter, idx) => (
              <TornPaperCard
                key={letter.id}
                tilt={idx % 2 === 0 ? -0.5 : 0.5}
                edge={idx % 2 === 0 ? "a" : "b"}
                tapeVariant={idx % 2 === 0 ? "silver" : "crimson"}
                innerClassName="bg-paper-card p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl text-purple-plum">
                    From: {letter.senderName}
                  </span>
                  <span className="font-mono text-[11px] text-crimson-indie">
                    {new Date(letter.createdAt).toLocaleDateString("zh-CN")}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-wrap font-editorial text-sm leading-relaxed text-ink-primary">
                  {letter.body}
                </p>

                {letter.ownerReply && (
                  <div className="mt-4 border-l-4 border-crimson-indie bg-purple-mist/70 p-3.5">
                    <p className="font-mono text-[11px] text-crimson-indie">
                      SgtX 的回信：
                    </p>
                    <p className="mt-1 whitespace-pre-wrap font-editorial text-sm leading-relaxed text-purple-plum">
                      {letter.ownerReply}
                    </p>
                  </div>
                )}
              </TornPaperCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

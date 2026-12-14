"use client";

import React, { useState } from "react";
import { Mail, Send } from "lucide-react";
import type { PublicLetterDto } from "@/modules/letters";
import type { ClientViewer } from "@/components/auth/TopRightAuthBar";
import {
  StampBadge,
  VintageTicketStub,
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
  const [website, setWebsite] = useState("");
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
      {/* Left: Vintage Ticket Stationery Form */}
      <div className="lg:col-span-5">
        <VintageTicketStub
          serial="MAIL.05"
          stubLabel="POST"
          tone="paper"
          boiling
        >
          <WaxSeal label="✉" className="absolute -right-2 -top-2 z-20" />
          <div className="flex items-center gap-2">
            <StampBadge tone="purple">
              <Mail className="h-3 w-3" />
              <span>来信</span>
            </StampBadge>
          </div>

          <h2 className="mt-3 font-display text-3xl font-bold text-purple-plum">
            寄信给 SgtX
          </h2>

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
                回信联系方式（仅站主可见）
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
                允许站主审核后公开展示在右侧回信墙（联系方式绝不展示）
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
              className="inline-flex w-full items-center justify-center gap-2 border-2 border-ink-primary bg-purple-smoked py-2.5 font-mono text-xs font-bold text-paper-card shadow-[3px_3px_0_#18141E] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? "投递中..." : "封口投递"}</span>
            </button>
          </form>
        </VintageTicketStub>
      </div>

      {/* Right: Public Letter Wall Ticket Stubs */}
      <div className="space-y-5 lg:col-span-7">
        <div className="flex items-end justify-between border-b-2 border-ink-primary pb-2">
          <h2 className="font-display text-3xl font-extrabold text-purple-plum">
            回信墙
          </h2>
          <span className="font-mono text-xs font-bold text-crimson-indie">
            {initialPublicLetters.length} LETTERS
          </span>
        </div>

        {initialPublicLetters.length === 0 ? (
          <VintageTicketStub serial="EMPTY" stubLabel="WALL" tone="mist">
            <p className="py-4 text-center font-editorial text-sm text-ink-muted">
              暂无公开来信。
            </p>
          </VintageTicketStub>
        ) : (
          <div className="space-y-5">
            {initialPublicLetters.map((letter, idx) => (
              <VintageTicketStub
                key={letter.id}
                serial={`LTR.${String(idx + 1).padStart(2, "0")}`}
                stubLabel="WALL"
                tone={idx % 2 === 0 ? "paper" : "mist"}
                tilt={idx % 2 === 0 ? -0.4 : 0.4}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-bold text-purple-plum">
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
                  <div className="mt-4 border-l-4 border-crimson-indie bg-paper-aged/75 p-3.5">
                    <p className="font-mono text-[11px] font-bold text-crimson-indie">
                      SgtX：
                    </p>
                    <p className="mt-1 whitespace-pre-wrap font-editorial text-sm leading-relaxed text-purple-plum">
                      {letter.ownerReply}
                    </p>
                  </div>
                )}
              </VintageTicketStub>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

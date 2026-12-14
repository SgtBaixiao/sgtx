"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, KeyRound, Sparkles, X } from "lucide-react";
import { FoilTape, StampBadge } from "@/components/collage/CollagePrimitives";

export interface ClientViewer {
  userId: string;
  username: string;
  displayName: string;
  role: "owner" | "member";
}

export function TopRightAuthBar({
  viewer,
}: {
  viewer: ClientViewer | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "登录失败");
        return;
      }
      setOpen(false);
      setUsername("");
      setPassword("");
      router.refresh();
    } catch {
      setError("网络请求失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {viewer ? (
          <>
            <StampBadge tone={viewer.role === "owner" ? "purple" : "silver"}>
              <KeyRound className="h-3 w-3" />
              <span>{viewer.displayName}</span>
            </StampBadge>
            {viewer.role === "owner" && (
              <Link
                href="/studio"
                className="collage-card-hover inline-flex items-center gap-1.5 border-2 border-ink-primary bg-purple-smoked px-3 py-1 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1C1A21]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>工作台</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="collage-card-hover inline-flex items-center gap-1 border-2 border-ink-primary bg-paper-card px-2.5 py-1 font-mono text-xs text-ink-primary shadow-[2px_2px_0_#1C1A21]"
            >
              <LogOut className="h-3 w-3" />
              <span>退出</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            data-testid="top-right-login-btn"
            className="collage-card-hover inline-flex items-center gap-1.5 border-2 border-ink-primary bg-paper-card px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-ink-primary shadow-[3px_3px_0_#C82829]"
          >
            <LogIn className="h-3.5 w-3.5 text-crimson-indie" />
            <span>通行证 / 登录</span>
          </button>
        )}
      </div>

      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-purple-plum/45 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-modal-title"
          >
          <div className="relative w-full max-w-md border-2 border-ink-primary bg-paper-card p-6 collage-shadow">
            <FoilTape
              rotate={-3}
              className="absolute -top-2.5 left-1/2 -translate-x-1/2"
            />
            <div className="pointer-events-none absolute inset-[5px] border border-dashed border-pavement-rust/70" />

            <div className="relative z-10">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                    CLUB PASS · MEMBER ENTRY
                  </p>
                  <h2
                    id="login-modal-title"
                    className="mt-1 font-display text-2xl text-purple-plum"
                  >
                    Sgt.X 孤心俱乐部通行证
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="border border-ink-primary bg-paper-aged p-1 text-ink-primary hover:bg-purple-mist"
                  aria-label="关闭登录弹窗"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mb-4 font-typewriter text-xs text-ink-muted">
                凭站主发放的账号或邀请链接入场；未登录访客可自由阅读公开文章、浏览公开「缝影」与投递来信。
              </p>

              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-ink-primary">
                    账号名 / Username
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="输入账号名"
                    className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm text-ink-primary focus:border-purple-smoked focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-ink-primary">
                    通行口令 / Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm text-ink-primary focus:border-purple-smoked focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="border border-pavement-rust bg-pavement-rust/10 px-3 py-2 font-mono text-xs text-pavement-rust">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="border border-ink-primary bg-paper-aged px-3 py-2 font-mono text-xs text-ink-primary"
                  >
                    暂不登录
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="border-2 border-ink-primary bg-purple-smoked px-4 py-2 font-mono text-xs text-paper-card shadow-[2px_2px_0_#1C1A21] disabled:opacity-60"
                  >
                    {submitting ? "核验中..." : "核验通行证"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}

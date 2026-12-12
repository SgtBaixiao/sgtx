"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FoilTape } from "@/components/collage/CollagePrimitives";

export function InviteAcceptForm({
  token,
  suggestedName,
}: {
  token: string;
  suggestedName: string;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState(suggestedName);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/invites/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, displayName, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "激活失败");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("网络请求失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative mx-auto max-w-md border-2 border-ink-primary bg-paper-card p-6 collage-shadow">
      <FoilTape
        rotate={-2}
        className="absolute -top-2.5 left-1/2 -translate-x-1/2"
      />
      <div className="pointer-events-none absolute inset-[5px] border border-dashed border-pavement-rust/75" />
      <div className="relative z-10">
        <p className="font-mono text-[11px] uppercase tracking-widest text-purple-smoked">
          INVITATION CARD · SgtX CLUB
        </p>
        <h1 className="mt-1 font-display text-3xl text-purple-plum">
          领取你的俱乐部通行证
        </h1>
        <p className="mt-2 font-typewriter text-xs text-ink-muted">
          这是一张由站主签发的一次性入场券。设好你的账号与口令后即可入座。
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block font-mono text-xs text-ink-primary">
              登录账号名（英文/数字/下划线，至少2位）
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm focus:border-purple-smoked focus:outline-none"
              placeholder="例如: midnight_friend"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs text-ink-primary">
              俱乐部显示昵称
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm focus:border-purple-smoked focus:outline-none"
              placeholder="你在评论与签名处显示的名字"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs text-ink-primary">
              设置通行口令（至少6位）
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-ink-primary bg-paper-base px-3 py-2 font-editorial text-sm focus:border-purple-smoked focus:outline-none"
            />
          </div>

          {error && (
            <p className="border border-pavement-rust bg-pavement-rust/10 px-3 py-2 font-mono text-xs text-pavement-rust">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border-2 border-ink-primary bg-purple-smoked py-2.5 font-mono text-xs text-paper-card shadow-[3px_3px_0_#1C1A21] disabled:opacity-60"
          >
            {loading ? "签发中..." : "激活通行证并进入 SgtX"}
          </button>
        </form>
      </div>
    </div>
  );
}

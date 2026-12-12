import React from "react";
import Link from "next/link";
import { TopRightAuthBar, type ClientViewer } from "@/components/auth/TopRightAuthBar";

export function SiteHeader({
  viewer,
  sectionLabel,
}: {
  viewer: ClientViewer | null;
  sectionLabel?: string;
}) {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-b-2 border-dashed border-ink-primary/40 px-4 py-4 sm:px-8">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/"
          className="group inline-flex items-baseline gap-2.5"
        >
          <span className="inline-flex items-center gap-0.5 font-display text-2xl font-bold tracking-tight">
            <span className="inline-block -rotate-3 border border-ink-primary bg-purple-smoked px-1.5 py-0.5 text-paper-card">
              S
            </span>
            <span className="inline-block rotate-2 border border-ink-primary bg-paper-card px-1.5 py-0.5 text-ink-primary">
              g
            </span>
            <span className="inline-block -rotate-2 border border-ink-primary bg-pavement-rust px-1.5 py-0.5 text-paper-card">
              t
            </span>
            <span className="inline-block rotate-3 border border-ink-primary silver-sheen px-1.5 py-0.5 text-ink-primary">
              X
            </span>
          </span>
          <span className="font-typewriter text-xs text-ink-muted group-hover:text-purple-plum">
            Sgt.X · 孤心俱乐部
          </span>
        </Link>

        {sectionLabel && (
          <span className="border-l border-ink-primary/30 pl-3 font-mono text-xs uppercase tracking-wider text-purple-plum">
            / {sectionLabel}
          </span>
        )}
      </div>

      <nav className="flex flex-wrap items-center gap-3">
        <Link
          href="/articles"
          className="font-mono text-xs text-ink-muted hover:text-purple-plum hover:underline"
        >
          文章
        </Link>
        <Link
          href="/fengying"
          className="font-mono text-xs text-ink-muted hover:text-purple-plum hover:underline"
        >
          缝影
        </Link>
        <Link
          href="/letters"
          className="font-mono text-xs text-ink-muted hover:text-purple-plum hover:underline"
        >
          来信
        </Link>
        <div className="ml-1">
          <TopRightAuthBar viewer={viewer} />
        </div>
      </nav>
    </header>
  );
}

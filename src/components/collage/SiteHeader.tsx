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
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-b-2 border-ink-primary/60 px-4 py-4 sm:px-8">
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/" className="group inline-flex items-baseline gap-2.5">
          <span className="inline-flex items-baseline font-display text-2xl font-extrabold tracking-tight">
            <span className="inline-block -rotate-6 border border-ink-primary bg-purple-plum px-1.5 py-0.5 text-paper-card shadow-[2px_2px_0_#C82829]">
              S
            </span>
            <span className="inline-block translate-y-0.5 rotate-3 border border-ink-primary silver-sheen px-1.5 py-0 font-poster italic text-ink-primary">
              g
            </span>
            <span className="inline-block -translate-y-0.5 -rotate-3 border border-ink-primary bg-crimson-indie px-1.5 py-0.5 text-paper-card">
              t
            </span>
            <span className="inline-block rotate-3 border border-ink-primary bg-paper-card px-1.5 py-0.5 text-purple-plum shadow-[2px_2px_0_#C82829]">
              X
            </span>
          </span>
          <span className="font-display text-sm font-bold text-ink-primary group-hover:text-crimson-indie">
            Sgt.X 孤心俱乐部
          </span>
        </Link>

        {sectionLabel && (
          <span className="border-l-2 border-crimson-indie pl-3 font-mono text-xs font-bold uppercase tracking-wider text-purple-plum">
            {sectionLabel}
          </span>
        )}
      </div>

      <nav className="flex flex-wrap items-center gap-3">
        <Link
          href="/articles"
          className="font-mono text-xs font-bold text-ink-primary hover:text-crimson-indie hover:underline"
        >
          文章
        </Link>
        <Link
          href="/fengying"
          className="font-mono text-xs font-bold text-ink-primary hover:text-crimson-indie hover:underline"
        >
          缝影
        </Link>
        <Link
          href="/letters"
          className="font-mono text-xs font-bold text-ink-primary hover:text-crimson-indie hover:underline"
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

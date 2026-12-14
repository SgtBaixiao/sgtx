import React from "react";
import Link from "next/link";
import {
  FileText,
  Camera,
  Mail,
  MessageSquare,
  Users,
  Disc3,
  LayoutDashboard,
  ArrowLeft,
} from "lucide-react";
import { TopRightAuthBar, type ClientViewer } from "@/components/auth/TopRightAuthBar";
import { StampBadge } from "@/components/collage/CollagePrimitives";

const STUDIO_TABS = [
  { href: "/studio", label: "总览", icon: LayoutDashboard },
  { href: "/studio/articles", label: "文章写作", icon: FileText },
  { href: "/studio/fengying", label: "缝影相册", icon: Camera },
  { href: "/studio/letters", label: "来信审核", icon: Mail },
  { href: "/studio/comments", label: "评论审核", icon: MessageSquare },
  { href: "/studio/members", label: "成员与圈层", icon: Users },
  { href: "/studio/turntable", label: "唱片展位", icon: Disc3 },
];

export function StudioShell({
  viewer,
  activePath,
  title,
  subtitle,
  children,
}: {
  viewer: ClientViewer;
  activePath: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper-base">
      <header className="border-b-2 border-ink-primary bg-paper-aged/90 px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 border-2 border-ink-primary bg-paper-card px-2.5 py-1 font-mono text-xs text-ink-primary shadow-[2px_2px_0_#C82829] hover:bg-purple-mist"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-crimson-indie" />
              <span>回到 SgtX 首页</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-bold text-purple-plum">
                SgtX
              </span>
              <StampBadge tone="crimson">BACKSTAGE DESK · 站主工作台</StampBadge>
            </div>
          </div>

          <TopRightAuthBar viewer={viewer} />
        </div>

        <nav className="mx-auto mt-3 flex max-w-6xl flex-wrap gap-2">
          {STUDIO_TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/studio"
                ? activePath === "/studio"
                : activePath.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-1.5 border-2 border-ink-primary px-3 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? "bg-purple-smoked text-paper-card shadow-[2px_2px_0_#1C1A21]"
                    : "bg-paper-card text-ink-primary hover:bg-purple-mist"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <div className="mb-6 border-b border-dashed border-ink-primary/40 pb-4">
          <h1 className="font-display text-3xl text-purple-plum">{title}</h1>
          {subtitle && (
            <p className="mt-1 font-typewriter text-xs text-ink-muted">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </main>
    </div>
  );
}

import type { Metadata } from "next";

import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/special-elite/latin-400.css";
import "@fontsource/newsreader/latin-400.css";
import "@fontsource/newsreader/latin-400-italic.css";
import "@fontsource/newsreader/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/noto-serif-sc/chinese-simplified-600.css";
import "@fontsource/noto-serif-sc/chinese-simplified-700.css";
import "lxgw-wenkai-webfont/lxgwwenkai-regular.css";
import "lxgw-wenkai-webfont/lxgwwenkai-bold.css";

import "./globals.css";
import { PaperGrainOverlay } from "@/components/collage/CollagePrimitives";

export const metadata: Metadata = {
  title: "SgtX — Sgt.X 孤心俱乐部",
  description: "a handmade place for stray thoughts · 紫银红拼贴与缝影里的下午。",
};

const GATEFOLD_BOOT_SCRIPT = `
try {
  if (sessionStorage.getItem("sgtx_gatefold_opened_v1") === "1") {
    document.documentElement.classList.add("sgtx-door-opened");
  }
} catch {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: GATEFOLD_BOOT_SCRIPT }} />
      </head>
      <body className="paper-canvas-bg min-h-screen text-ink-primary antialiased">
        <PaperGrainOverlay />
        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}

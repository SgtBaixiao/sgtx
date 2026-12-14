import type { Metadata } from "next";

import "@fontsource/syne/latin-700.css";
import "@fontsource/syne/latin-800.css";
import "@fontsource/fraunces/latin-700.css";
import "@fontsource/fraunces/latin-700-italic.css";
import "@fontsource/bricolage-grotesque/latin-400.css";
import "@fontsource/bricolage-grotesque/latin-600.css";
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
import "@fontsource/noto-sans-sc/chinese-simplified-400.css";
import "@fontsource/noto-sans-sc/chinese-simplified-500.css";
import "@fontsource/noto-sans-sc/chinese-simplified-700.css";
import "@fontsource/noto-serif-sc/chinese-simplified-700.css";
import "@fontsource/noto-serif-sc/chinese-simplified-900.css";

import "./globals.css";
import { PaperGrainOverlay } from "@/components/collage/CollagePrimitives";

export const metadata: Metadata = {
  title: "SgtX — Sgt.X 孤心俱乐部",
  description: "Sgt.X 孤心俱乐部",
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

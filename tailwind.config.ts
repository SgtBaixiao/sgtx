import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          base: "var(--paper-base)",
          aged: "var(--paper-aged)",
          card: "var(--paper-card)",
          kraft: "var(--paper-kraft)",
        },
        ink: {
          primary: "var(--ink-primary)",
          muted: "var(--ink-muted)",
        },
        cobalt: "var(--cobalt)",
        skysoft: "var(--skysoft)",
        deepsea: "var(--deepsea)",
        skymist: "var(--skymist)",
        sunsoft: "var(--sunsoft)",
        slateblue: "var(--slateblue)",
        tangerine: "var(--tangerine)",
        ember: "var(--ember)",
        leaf: "var(--leaf)",
      },
      fontFamily: {
        display: [
          "Syne",
          "Noto Serif SC",
          "Noto Sans SC",
          "serif",
        ],
        poster: [
          "Fraunces",
          "Noto Serif SC",
          "serif",
        ],
        editorial: [
          "Bricolage Grotesque",
          "Noto Sans SC",
          "system-ui",
          "sans-serif",
        ],
        typewriter: [
          "Space Mono",
          "Noto Sans SC",
          "monospace",
        ],
        mono: [
          "Space Mono",
          "Noto Sans SC",
          "ui-monospace",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};

export default config;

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
        purple: {
          smoked: "var(--purple-smoked)",
          dusk: "var(--purple-dusk)",
          plum: "var(--purple-plum)",
          mist: "var(--purple-mist)",
        },
        silver: {
          foil: "var(--silver-foil)",
          pewter: "var(--silver-pewter)",
        },
        crimson: {
          indie: "var(--crimson-indie)",
        },
        pavement: {
          rust: "var(--pavement-rust)",
        },
        tape: {
          olive: "var(--tape-olive)",
        },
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

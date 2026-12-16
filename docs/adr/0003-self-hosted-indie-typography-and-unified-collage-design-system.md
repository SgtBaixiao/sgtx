# Self-Hosted Indie/Pinterest Typography and Unified Collage Design System

Status: accepted (palette and homepage composition superseded by ADR-0004)

All CJK and Latin display, serif, handwritten, and monospace fonts will be self-hosted as subsetted `.woff2` files inside the application rather than loaded from third-party CDNs (such as Google Fonts). Furthermore, every surface of the website — homepage canvas, Gatefold Door, Article reader, Notion-like Block Editor, Fengying gallery, Letter Wall, Login modal, Secret Space, and Owner Studio — must consume the same Smoked-Purple × Foil-Silver × Aged-Paper × Pavement-Ink collage token system.

## Considered Options

- **Self-hosted subsetted `.woff2` fonts + unified design tokens across public and Owner Studio (chosen)**: Guarantees reliable, fast typography rendering for visitors in mainland China (Tencent Cloud deployment) where Google Fonts is blocked or slow, and prevents jarring visual dissonance between a poetic indie front-end and a generic flat admin panel.
- **Google Fonts CDN + standard Tailwind/shadcn default dashboard for Owner Studio**: Faster initial setup, but breaks font rendering in mainland China (falling back to generic system sans-serif) and destroys the handmade collage atmosphere whenever the Owner writes or curates.

## Consequences

- Font files must be audited for open-source commercial/personal redistribution licenses (e.g., OFL fonts: LXGW WenKai, Noto Serif SC / Huiwen-Mincho, Instrument Serif / Playfair Display, Special Elite, IBM Plex Mono) and subsetted to keep payload lean.
- Low-fps retro film grain and sticker micro-jitter animations (`steps()`) apply strictly to background grain, borders, doodles, and hover/transition moments — never to body copy or active editor input surfaces — and honor `prefers-reduced-motion`.

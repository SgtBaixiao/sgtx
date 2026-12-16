import React from "react";

/**
 * Global paper texture + visible 7fps discrete film grain & subtle scratch flicker.
 * Strictly non-interactive and excluded from body text layers.
 */
export function PaperGrainOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {/* Static paper fiber layer */}
      <svg
        className="h-full w-full opacity-[0.11] mix-blend-multiply"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="sgtx-paper-fibers">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="4"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#sgtx-paper-fibers)" />
      </svg>

      {/* Animated 7fps stop-motion film grain */}
      <svg
        className="film-grain-animate absolute -left-[8%] -top-[8%] h-[116%] w-[116%] mix-blend-multiply"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="sgtx-film-grain">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.92"
            numOctaves="2"
            seed="7"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="discrete" tableValues="0 0 0.25 0.65" />
          </feComponentTransfer>
        </filter>
        <rect width="100%" height="100%" filter="url(#sgtx-film-grain)" />
      </svg>

      {/* Subtle vintage reel scratches & dust speckles */}
      <svg
        className="film-scratch-animate absolute inset-0 h-full w-full"
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
      >
        <line x1="185" y1="0" x2="188" y2="800" stroke="#153A5B" strokeWidth="0.7" opacity="0.22" />
        <line x1="890" y1="0" x2="887" y2="800" stroke="#C2410C" strokeWidth="0.6" opacity="0.18" />
        <circle cx="320" cy="190" r="1.4" fill="#1B2A41" opacity="0.28" />
        <circle cx="740" cy="520" r="1.2" fill="#1F6FD8" opacity="0.32" />
        <circle cx="1010" cy="140" r="1.6" fill="#C2410C" opacity="0.24" />
      </svg>
    </div>
  );
}

/**
 * 6fps Boiling Lines SVG hand-drawn border (3 slightly offset frames cycled via steps(1)).
 * Gives authentic indie stop-motion animation life to frames and cards.
 */
export function BoilFrame({
  stroke = "#1B2A41",
  accentStroke = "#C2410C",
  className = "",
}: {
  stroke?: string;
  accentStroke?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 300"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${className}`}
    >
      {/* Frame 1 */}
      <g className="boil-f1">
        <path
          d="M2,3 Q198,0 398,4 Q400,152 397,298 Q202,300 3,296 Q0,148 2,3 Z"
          fill="none"
          stroke={stroke}
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M7,8 L392,7 L393,292 L8,293 Z"
          fill="none"
          stroke={accentStroke}
          strokeWidth="1.2"
          strokeDasharray="10 6"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      {/* Frame 2 */}
      <g className="boil-f2">
        <path
          d="M4,1 Q204,4 396,2 Q398,149 399,296 Q196,298 1,298 Q3,153 4,1 Z"
          fill="none"
          stroke={stroke}
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M6,9 L394,6 L391,294 L7,291 Z"
          fill="none"
          stroke={accentStroke}
          strokeWidth="1.2"
          strokeDasharray="11 5"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      {/* Frame 3 */}
      <g className="boil-f3">
        <path
          d="M1,4 Q200,1 399,3 Q397,154 398,299 Q198,296 2,297 Q1,146 1,4 Z"
          fill="none"
          stroke={stroke}
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M8,6 L391,9 L394,291 L6,294 Z"
          fill="none"
          stroke={accentStroke}
          strokeWidth="1.2"
          strokeDasharray="9 7"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}

/**
 * Metallic foil-silver washi tape strip with torn ends.
 */
export function FoilTape({
  className = "",
  rotate = -3,
  variant = "sunny",
}: {
  className?: string;
  rotate?: number;
  variant?: "sunny" | "tangerine" | "sky";
}) {
  const variantCls =
    variant === "tangerine"
      ? "bg-tangerine/85 text-paper-card"
      : variant === "sky"
        ? "bg-skysoft/85"
        : "sunny-sheen";
  return (
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`torn-edge-a pointer-events-none inline-block h-4 w-16 border border-ink-primary/45 opacity-95 shadow-sm ${variantCls} ${className}`}
    />
  );
}

/**
 * Metallic silver paperclip accessory pinned onto collage cards.
 */
export function Paperclip({
  className = "",
  rotate = -12,
}: {
  className?: string;
  rotate?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 80"
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`pointer-events-none h-12 w-6 drop-shadow-[1px_2px_0_rgba(27,42,65,0.45)] ${className}`}
    >
      <path
        d="M12,18 L12,58 C12,68 26,68 26,58 L26,14 C26,4 8,4 8,14 L8,54"
        fill="none"
        stroke="#1B2A41"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M12,18 L12,58 C12,68 26,68 26,58 L26,14 C26,4 8,4 8,14 L8,54"
        fill="none"
        stroke="#FFE9A8"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Crimson indie wax seal stamp for letters, secret entries, and club highlights.
 */
export function WaxSeal({
  label = "X",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink-primary bg-tangerine font-display text-sm font-bold text-paper-card shadow-[2px_2px_0_#1B2A41] ${className}`}
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-paper-card/60">
        {label}
      </span>
    </span>
  );
}

/**
 * Hand-drawn double ink + tangerine border frame.
 */
export function CollageFrame({
  children,
  className = "",
  rustAccent = true,
  boiling = false,
}: {
  children: React.ReactNode;
  className?: string;
  rustAccent?: boolean;
  boiling?: boolean;
}) {
  return (
    <div
      className={`relative border-2 border-ink-primary bg-paper-card collage-shadow-soft ${className}`}
    >
      {boiling ? (
        <BoilFrame />
      ) : (
        rustAccent && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[4px] border border-dashed border-tangerine/75"
          />
        )
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * Striped corrugated cardboard / halftone mat tribute frame.
 */
export function CorrugatedMat({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`corrugated-mat relative border-2 border-ink-primary p-2.5 collage-shadow ${className}`}
    >
      <div className="relative border border-ink-primary bg-paper-card">
        {children}
      </div>
    </div>
  );
}

/**
 * Real torn-edge collage card with irregular SVG clip-path and drop-shadow wrapper.
 */
export function TornPaperCard({
  children,
  className = "",
  innerClassName = "bg-paper-card",
  tilt = 0,
  edge = "a",
  withTape = true,
  tapeVariant = "sunny",
  interactive = false,
  boiling = false,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  tilt?: number;
  edge?: "a" | "b";
  withTape?: boolean;
  tapeVariant?: "sunny" | "tangerine" | "sky";
  interactive?: boolean;
  boiling?: boolean;
}) {
  return (
    <div
      style={tilt !== 0 ? { transform: `rotate(${tilt}deg)` } : undefined}
      className={`relative torn-drop-shadow ${
        interactive ? "collage-card-hover" : ""
      } ${className}`}
    >
      <div
        className={`relative ${
          edge === "a" ? "torn-edge-a" : "torn-edge-b"
        } ${innerClassName}`}
      >
        {boiling && <BoilFrame />}
        <div className="relative z-10">{children}</div>
      </div>
      {withTape && (
        <FoilTape
          variant={tapeVariant}
          rotate={tilt >= 0 ? -4 : 3}
          className="absolute -top-2 left-1/2 z-20 -translate-x-1/2"
        />
      )}
    </div>
  );
}

/**
 * Rubber-stamp pill / rectangular seal.
 */
export function StampBadge({
  children,
  tone = "cobalt",
  className = "",
}: {
  children: React.ReactNode;
  tone?:
    | "cobalt"
    | "deepsea"
    | "sunny"
    | "skymist"
    | "ember"
    | "tangerine"
    | "leaf"
    | "ink"
    | "paper";
  className?: string;
}) {
  const toneStyles: Record<string, string> = {
    cobalt: "border-cobalt text-deepsea bg-skymist/75",
    deepsea: "border-deepsea text-paper-card bg-deepsea",
    sunny: "border-ink-primary text-ink-primary sunny-sheen",
    skymist: "border-cobalt/60 text-deepsea bg-skymist/75",
    ember: "border-ember text-ember bg-paper-card/90",
    tangerine: "border-ink-primary text-paper-card bg-tangerine",
    leaf: "border-leaf text-ink-primary bg-leaf/20",
    ink: "border-ink-primary text-ink-primary bg-paper-aged",
    paper: "border-ink-primary text-ink-primary bg-paper-card",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 border-[1.5px] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${
        toneStyles[tone] ?? toneStyles.cobalt
      } ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Hand-written typewriter margin note.
 */
export function MarginScribble({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`font-typewriter text-xs tracking-wide text-ink-muted ${className}`}
    >
      {children}
    </span>
  );
}

export type TicketTone =
  | "paper"
  | "cobalt"
  | "deepsea"
  | "sunny"
  | "tangerine"
  | "skymist"
  | "ember";

/**
 * Authentic Vintage Ticket Stub container:
 * - Semi-circular die-cut notches at the perforation seam
 * - Perforated tear-off dashed line
 * - Right stub strip with rotated serial code, punch hole, and mini barcode
 */
export function VintageTicketStub({
  children,
  serial,
  stubLabel = "SGTX",
  tone = "paper",
  tilt = 0,
  compact = false,
  interactive = false,
  boiling = false,
  rainEdge = false,
  className = "",
}: {
  children: React.ReactNode;
  serial: string;
  stubLabel?: string;
  tone?: TicketTone;
  tilt?: number;
  compact?: boolean;
  interactive?: boolean;
  boiling?: boolean;
  rainEdge?: boolean;
  className?: string;
}) {
  const toneClasses: Record<
    TicketTone,
    { bg: string; text: string; stubBg: string; border: string; accent: string }
  > = {
    paper: {
      bg: "bg-paper-card",
      text: "text-ink-primary",
      stubBg: "bg-paper-aged/90",
      border: "border-ink-primary",
      accent: "#C2410C",
    },
    cobalt: {
      bg: "bg-cobalt",
      text: "text-paper-card",
      stubBg: "bg-deepsea",
      border: "border-ink-primary",
      accent: "#FFD34D",
    },
    deepsea: {
      bg: "bg-deepsea",
      text: "text-paper-card",
      stubBg: "bg-ink-primary",
      border: "border-ink-primary",
      accent: "#FFD34D",
    },
    sunny: {
      bg: "sunny-sheen",
      text: "text-ink-primary",
      stubBg: "bg-paper-aged",
      border: "border-ink-primary",
      accent: "#1F6FD8",
    },
    tangerine: {
      bg: "bg-tangerine",
      text: "text-paper-card",
      stubBg: "bg-ember",
      border: "border-ink-primary",
      accent: "#FFFDF6",
    },
    skymist: {
      bg: "bg-skymist",
      text: "text-ink-primary",
      stubBg: "bg-skysoft/60",
      border: "border-ink-primary",
      accent: "#C2410C",
    },
    ember: {
      bg: "bg-ember",
      text: "text-paper-card",
      stubBg: "bg-ink-primary",
      border: "border-ink-primary",
      accent: "#FFD34D",
    },
  };

  const t = toneClasses[tone];

  return (
    <div
      data-rain-edge={rainEdge ? "1" : undefined}
      style={tilt !== 0 ? { transform: `rotate(${tilt}deg)` } : undefined}
      className={`relative torn-drop-shadow ${
        interactive ? "collage-card-hover" : ""
      } ${className}`}
    >
      <div
        className={`relative flex items-stretch border-2 ${t.border} ${t.bg} ${t.text} ${
          compact ? "ticket-notches-sm" : "ticket-notches"
        }`}
      >
        {boiling && <BoilFrame stroke="#1B2A41" accentStroke={t.accent} />}

        {/* Inner registration rule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] border border-current opacity-20"
        />

        {/* Main Ticket Face */}
        <div
          className={`relative z-10 min-w-0 flex-1 ${
            compact ? "px-4 py-3.5" : "px-5 py-4 sm:px-6 sm:py-5"
          }`}
        >
          {children}
        </div>

        {/* Perforated Tear-Off Stub */}
        <div
          className={`relative z-10 flex shrink-0 flex-col items-center justify-between border-l-2 border-dashed border-current/45 ${
            t.stubBg
          } ${compact ? "w-[58px] px-1.5 py-2.5" : "w-[76px] px-2 py-3"}`}
        >
          {/* Die-cut punch hole */}
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full border border-current/70 bg-paper-base/80"
          />

          {/* Vertical serial */}
          <span
            style={{ writingMode: "vertical-rl" }}
            className="font-mono text-[10px] font-bold tracking-[0.18em] opacity-90"
          >
            {serial}
          </span>

          {/* Mini barcode + label */}
          <div className="flex flex-col items-center gap-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 36 10"
              className="h-2.5 w-8 opacity-75"
            >
              <rect x="0" y="0" width="2" height="10" fill="currentColor" />
              <rect x="4" y="0" width="1" height="10" fill="currentColor" />
              <rect x="7" y="0" width="3" height="10" fill="currentColor" />
              <rect x="12" y="0" width="1" height="10" fill="currentColor" />
              <rect x="15" y="0" width="2" height="10" fill="currentColor" />
              <rect x="19" y="0" width="1" height="10" fill="currentColor" />
              <rect x="22" y="0" width="3" height="10" fill="currentColor" />
              <rect x="27" y="0" width="1" height="10" fill="currentColor" />
              <rect x="30" y="0" width="2" height="10" fill="currentColor" />
              <rect x="34" y="0" width="2" height="10" fill="currentColor" />
            </svg>
            <span className="font-mono text-[8px] tracking-widest opacity-70">
              {stubLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

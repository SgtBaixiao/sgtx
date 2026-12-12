import React from "react";

/**
 * Global paper texture + subtle stepped film grain overlay.
 * Strictly non-interactive and excluded from body text layers.
 */
export function PaperGrainOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden opacity-[0.065] mix-blend-multiply"
    >
      <svg
        className="film-grain-animate h-[108%] w-[108%] -ml-[4%] -mt-[4%]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="sgtx-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#sgtx-paper-grain)" />
      </svg>
    </div>
  );
}

/**
 * Metallic foil-silver washi tape strip.
 */
export function FoilTape({
  className = "",
  rotate = -3,
}: {
  className?: string;
  rotate?: number;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`silver-sheen pointer-events-none inline-block h-4 w-16 border border-ink-primary/40 opacity-90 shadow-sm ${className}`}
    />
  );
}

/**
 * Pavement "Crooked Rain, Crooked Rain" tribute double ink + rust border frame.
 */
export function PavementFrame({
  children,
  className = "",
  rustAccent = true,
}: {
  children: React.ReactNode;
  className?: string;
  rustAccent?: boolean;
}) {
  return (
    <div
      className={`relative border-2 border-ink-primary bg-paper-card collage-shadow-soft ${className}`}
    >
      {rustAccent && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] border border-dashed border-pavement-rust/75"
        />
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
      className={`corrugated-mat relative p-2.5 border-2 border-ink-primary collage-shadow ${className}`}
    >
      <div className="relative border border-ink-primary bg-paper-card">
        {children}
      </div>
    </div>
  );
}

/**
 * Hand-cut / torn paper collage card with optional top foil tape and slight tilt.
 */
export function TornPaperCard({
  children,
  className = "",
  tilt = 0,
  withTape = true,
  interactive = false,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: number;
  withTape?: boolean;
  interactive?: boolean;
}) {
  return (
    <div
      style={tilt !== 0 ? { transform: `rotate(${tilt}deg)` } : undefined}
      className={`relative border-2 border-ink-primary bg-paper-card collage-shadow ${
        interactive ? "collage-card-hover" : ""
      } ${className}`}
    >
      {withTape && (
        <FoilTape
          rotate={tilt >= 0 ? -4 : 3}
          className="absolute -top-2 left-1/2 -translate-x-1/2"
        />
      )}
      {children}
    </div>
  );
}

/**
 * Rubber-stamp pill / rectangular seal (e.g. "请勿保持整齐", circle visibility tags).
 */
export function StampBadge({
  children,
  tone = "purple",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "purple" | "silver" | "rust" | "olive" | "ink";
  className?: string;
}) {
  const toneStyles: Record<string, string> = {
    purple: "border-purple-plum text-purple-plum bg-purple-mist/60",
    silver: "border-ink-primary text-ink-primary silver-sheen",
    rust: "border-pavement-rust text-pavement-rust bg-paper-card/85",
    olive: "border-tape-olive text-ink-primary bg-tape-olive/20",
    ink: "border-ink-primary text-ink-primary bg-paper-aged",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 border-[1.5px] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${
        toneStyles[tone] ?? toneStyles.purple
      } ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Hand-written typewriter margin note (e.g. Pavement margin scribbles).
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

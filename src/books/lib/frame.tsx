import React, { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { mixHex } from "../../lib/kid/theme";

// The page itself: warm paper, a soft ground band, and the numbers every
// layout on it shares. See docs/books/BOOKS.md "Page art".

export const PAGE_W = 1600;
export const PAGE_H = 1200;
/** Nothing that matters (bubbles, words) may come closer to the edge. */
export const SAFE = 60;
export const DEFAULT_PAPER = "#fbf6ea";
/** The night page: deep blue paper (bubbles stay pale with dark text). */
export const NIGHT_PAPER = "#1d2a4a";
/** Light ink for words and lines drawn straight on the night paper. */
export const NIGHT_INK = "#e9eefb";
/** The y where feet meet the ground on every page. */
export const GROUND_Y = 1000;
/** Top edge of the ground band — a little above the feet so they sit in it. */
export const BAND_TOP = 978;

/**
 * The books' own text face: Fredoka (SIL OFL 1.1, from @fontsource/fredoka
 * 5.3.0), committed as woff2 under public/fonts/fredoka/ so a checkout renders
 * identically offline. Books only — the videos keep `kidTheme.fontFamily`.
 * Registered under its own family name so nothing on the system can stand in
 * for it; the fallbacks only matter if loading fails (the render then errors).
 */
export const BOOK_FONT_FAMILY = "LBW Book Fredoka";
export const BOOK_FONT = `"${BOOK_FONT_FAMILY}", "Baloo 2", sans-serif`;
/** Bubble and small text (SemiBold). */
export const BOOK_WEIGHT = 600;
/** Title and sound-word lettering (Bold, Fredoka's heaviest). */
export const BOOK_WEIGHT_BOLD = 700;

const FONT_FILES = [
  { weight: "600", file: "fonts/fredoka/fredoka-latin-600-normal.woff2" },
  { weight: "700", file: "fonts/fredoka/fredoka-latin-700-normal.woff2" },
];

let fontsLoaded: Promise<void> | null = null;
function loadBookFonts(): Promise<void> {
  if (!fontsLoaded) {
    fontsLoaded = Promise.all(
      FONT_FILES.map(async ({ weight, file }) => {
        const face = new FontFace(BOOK_FONT_FAMILY, `url(${staticFile(file)}) format("woff2")`, { weight });
        await face.load();
        document.fonts.add(face);
      }),
    ).then(() => undefined);
  }
  return fontsLoaded;
}

/**
 * Renders its children only once the book face is loaded, holding the frame
 * with delayRender until then — so every still is drawn, and every bubble is
 * measured, with Fredoka actually applied.
 */
export const BookFontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("book font"));
  useEffect(() => {
    let live = true;
    loadBookFonts()
      .then(() => {
        if (live) setReady(true);
      })
      // Fail loudly rather than render a page in a fallback face.
      .catch((err) => cancelRender(err));
    return () => {
      live = false;
    };
  }, []);
  // Release the frame only after the children have committed with the font.
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  return ready ? <>{children}</> : null;
};
/** Body bubble text never goes below this at 1600 wide (BOOKS.md). */
export const MIN_TEXT = 64;

export type Rect = { x0: number; y0: number; x1: number; y1: number };

export const PageFrame: React.FC<{
  /** Paper colour; defaults to DEFAULT_PAPER, or NIGHT_PAPER at night. */
  paper?: string;
  /** Hide the ground band (a page floating in sky). Default shown. */
  ground?: boolean;
  /** The night page: deep blue paper, a lighter ground band. */
  night?: boolean;
  /** 0..1: the sky at the left edge getting lighter (dawn coming). */
  dawn?: number;
  children: React.ReactNode;
}> = ({ paper: paperIn, ground = true, night = false, dawn = 0, children }) => {
  const paper = paperIn ?? (night ? NIGHT_PAPER : DEFAULT_PAPER);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: PAGE_W,
        height: PAGE_H,
        overflow: "hidden",
        background: paper,
        fontFamily: BOOK_FONT,
      }}
    >
      {dawn > 0 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(to right, rgba(150, 178, 222, ${(0.55 * dawn).toFixed(3)}) 0%, rgba(150, 178, 222, ${(0.2 * dawn).toFixed(3)}) 22%, rgba(150, 178, 222, 0) 48%)`,
          }}
        />
      ) : null}
      {ground ? <GroundBand paper={paper} {...groundTones(paper, night)} /> : null}
      {children}
    </div>
  );
};

/** Band and line colours: book 1's for the default paper, derived otherwise. */
function groundTones(paper: string, night: boolean): { band: string; line: string } {
  if (night) return { band: mixHex(paper, "#ffffff", 0.08), line: mixHex(paper, "#ffffff", 0.24) };
  if (paper.toLowerCase() === DEFAULT_PAPER) return { band: "#efe3c8", line: "#d9c7a1" };
  return { band: mixHex(paper, "#8a6a3a", 0.1), line: mixHex(paper, "#8a6a3a", 0.28) };
}

/** A soft band of slightly darker paper with one thin line along its top. */
const GroundBand: React.FC<{ paper: string; band: string; line: string }> = ({ paper, band, line }) => {
  // SVG ids are global to the document; the id carries the colours so two
  // pages in one document (a sheet) never share the wrong gradient.
  const gid = paper.toLowerCase() === DEFAULT_PAPER && band === "#efe3c8" ? "book-ground" : `book-ground-${band.slice(1)}-${paper.slice(1)}`;
  return (
  <svg
    width={PAGE_W}
    height={PAGE_H}
    style={{ position: "absolute", left: 0, top: 0 }}
    viewBox={`0 0 ${PAGE_W} ${PAGE_H}`}
  >
    <defs>
      <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={band} />
        <stop offset="100%" stopColor={paper} />
      </linearGradient>
    </defs>
    <rect x={0} y={BAND_TOP} width={PAGE_W} height={PAGE_H - BAND_TOP} fill={`url(#${gid})`} />
    <path
      d={`M 0 ${BAND_TOP} L ${PAGE_W} ${BAND_TOP}`}
      stroke={line}
      strokeWidth={4}
      strokeLinecap="round"
    />
  </svg>
  );
};

/** Full-page SVG layer for props, drawn in page pixels. */
export const PageSvg: React.FC<{ z?: number; children: React.ReactNode }> = ({ z, children }) => (
  <svg
    width={PAGE_W}
    height={PAGE_H}
    viewBox={`0 0 ${PAGE_W} ${PAGE_H}`}
    style={{ position: "absolute", left: 0, top: 0, zIndex: z, overflow: "visible" }}
  >
    {children}
  </svg>
);

export function rectsOverlap(a: Rect, b: Rect, pad = 0): boolean {
  return a.x0 - pad < b.x1 && b.x0 - pad < a.x1 && a.y0 - pad < b.y1 && b.y0 - pad < a.y1;
}

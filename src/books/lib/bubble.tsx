import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { BOOK_FONT, BOOK_WEIGHT, type Rect } from "./frame";

// The book speech bubble. Not the video SpeechBubble: no word limit, no pop,
// explicit line breaks, a fill tinted by speaker, and a tail that is part of
// the outline (one path) aimed at a point on the page.
//
// The bubble is laid out in JS rather than by the browser so the page knows
// its exact rectangle — the page uses that to keep rain, rays and characters
// out of it and to warn when something overlaps.

/** Book 1's four speakers. Any cast adapter can speak; its tint comes with it. */
export type Speaker = "Drip" | "Rock" | "Sunny" | "Cloudia";

/** Pale tint of each speaker's colour: who is talking, by colour alone. */
export const BUBBLE_TINT: Record<Speaker, string> = {
  Drip: "#d9f2fd",
  Rock: "#ebe6df",
  Sunny: "#fff0b8",
  Cloudia: "#ece2fb",
};

const OUTLINE = 9;
const LINE = 1.14;

let ctx: CanvasRenderingContext2D | null = null;
/** Width of `text` in the book face (SemiBold unless `weight` says otherwise). */
export function measure(text: string, size: number, weight: number = BOOK_WEIGHT): number {
  if (typeof document === "undefined") return text.length * size * 0.62;
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * size * 0.62;
  ctx.font = `${weight} ${size}px ${BOOK_FONT}`;
  return ctx.measureText(text).width;
}

export type BubbleLayout = {
  rect: Rect;
  lines: string[];
  size: number;
  radius: number;
};

/** Size a bubble around its text, centred on (x, y). */
export function layoutBubble(text: string, x: number, y: number, size: number): BubbleLayout {
  const lines = text.split("\n");
  const textW = Math.max(...lines.map((l) => measure(l, size)));
  const padX = size * 0.62;
  const padY = size * 0.46;
  const w = textW + padX * 2;
  const h = lines.length * size * LINE + padY * 2;
  const radius = Math.min(h / 2, size * 0.9);
  return {
    rect: { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 },
    lines,
    size,
    radius,
  };
}

type P = { x: number; y: number };

/** Width of a tail where it leaves the bubble: short and fat. */
export function tailBase(b: BubbleLayout): number {
  return Math.max(76, Math.min(124, b.size * 1.05));
}

/** Longest a tail may be before the page warns: 4.5x its base width. */
export const TAIL_MAX_RATIO = 4.5;

/** Distance from the bubble outline to the tip (the tail's length). */
export function tailLength(b: BubbleLayout, tip: P): number {
  const { x0, y0, x1, y1 } = b.rect;
  const dx = Math.max(x0 - tip.x, 0, tip.x - x1);
  const dy = Math.max(y0 - tip.y, 0, tip.y - y1);
  return Math.hypot(dx, dy);
}

type Sample = { x: number; y: number; nx: number; ny: number };

/**
 * The bubble outline as dense points (about every 2px) with outward normals,
 * clockwise from the top-left end of the top edge. Corners are quarter
 * circles of radius `b.radius`.
 */
function outline(b: BubbleLayout): Sample[] {
  const { x0, y0, x1, y1 } = b.rect;
  const r = b.radius;
  const pts: Sample[] = [];
  const line = (ax: number, ay: number, bx: number, by: number, nx: number, ny: number) => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 2));
    for (let i = 0; i < n; i++) pts.push({ x: ax + ((bx - ax) * i) / n, y: ay + ((by - ay) * i) / n, nx, ny });
  };
  const arc = (cx: number, cy: number, a0: number) => {
    const n = Math.max(2, Math.round((r * Math.PI) / 2 / 2));
    for (let i = 0; i < n; i++) {
      const a = a0 + ((Math.PI / 2) * i) / n;
      pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) });
    }
  };
  line(x0 + r, y0, x1 - r, y0, 0, -1);
  arc(x1 - r, y0 + r, -Math.PI / 2);
  line(x1, y0 + r, x1, y1 - r, 1, 0);
  arc(x1 - r, y1 - r, 0);
  line(x1 - r, y1, x0 + r, y1, 0, 1);
  arc(x0 + r, y1 - r, Math.PI / 2);
  line(x0, y1 - r, x0, y0 + r, -1, 0);
  arc(x0 + r, y0 + r, Math.PI);
  return pts;
}

export type TailPick = { index: number; anchor: P; normal: P; cos: number };

/**
 * Where on the outline the tail leaves: the point whose outward normal best
 * faces the tip (so a tail leaves square to the outline, never skimming
 * along an edge), with a small pull towards short tails and towards the
 * bottom edge. Corners count: a tail may leave a corner diagonally.
 * `cos` is the cosine between the tail and the outline's normal there.
 */
export function chooseSide(b: BubbleLayout, tip: P): TailPick {
  const pts = outline(b);
  const base = tailBase(b);
  let best: TailPick | null = null;
  let bestScore = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const q = pts[i];
    const dx = tip.x - q.x;
    const dy = tip.y - q.y;
    const len = Math.hypot(dx, dy) || 1;
    const cos = (dx * q.nx + dy * q.ny) / len;
    const score = cos - 0.12 * (len / (base * 4)) + (q.ny > 0.9 ? 0.04 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = { index: i, anchor: { x: q.x, y: q.y }, normal: { x: q.nx, y: q.ny }, cos };
    }
  }
  return best!;
}

/**
 * One closed path: the rounded rectangle with the tail spliced in where
 * `chooseSide` says. `tip` is where the tail ends.
 */
function bubblePath(b: BubbleLayout, tip: P | null): string {
  const { x0, y0, x1, y1 } = b.rect;
  const r = b.radius;
  if (!tip) {
    return (
      `M ${x0 + r} ${y0} L ${x1 - r} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y0 + r}` +
      ` L ${x1} ${y1 - r} A ${r} ${r} 0 0 1 ${x1 - r} ${y1}` +
      ` L ${x0 + r} ${y1} A ${r} ${r} 0 0 1 ${x0} ${y1 - r}` +
      ` L ${x0} ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`
    );
  }
  const pts = outline(b);
  const n = pts.length;
  const pick = chooseSide(b, tip);
  // Half the base, in samples (~2px each).
  const half = Math.round(tailBase(b) / 2 / 2);
  const ia = (pick.index - half + n) % n;
  const iz = (pick.index + half) % n;
  const pa = pts[ia];
  const pz = pts[iz];
  // Slight curve on both edges, bowed the same way: a comic tail, not a spike.
  const bend = (p: P, q: P, k: number): P => ({
    x: (p.x + q.x) / 2 + (q.y - p.y) * k,
    y: (p.y + q.y) / 2 - (q.x - p.x) * k,
  });
  const c1 = bend(pa, tip, 0.08);
  const c2 = bend(tip, pz, 0.08);
  const f = (v: number) => v.toFixed(1);
  let d = `M ${f(pz.x)} ${f(pz.y)}`;
  for (let k = 1; k < n - 2 * half; k++) {
    const q = pts[(iz + k) % n];
    d += ` L ${f(q.x)} ${f(q.y)}`;
  }
  d += ` L ${f(pa.x)} ${f(pa.y)} Q ${f(c1.x)} ${f(c1.y)} ${f(tip.x)} ${f(tip.y)} Q ${f(c2.x)} ${f(c2.y)} ${f(pz.x)} ${f(pz.y)} Z`;
  return d;
}

/**
 * Where the tail ends: on the line from the bubble towards the speaker's
 * mouth, stopping `gap` px short of it (so it ends at the body, not in the
 * face).
 */
export function tailTip(
  b: BubbleLayout,
  mouth: P,
  gap: number,
  hull?: { cx: number; cy: number; rx: number; ry: number },
  pad = 16,
): P {
  if (hull) {
    // Start from the point of the bubble nearest the mouth and walk towards
    // the mouth until we reach the body outline (expanded by `pad`).
    const sx = Math.max(b.rect.x0, Math.min(b.rect.x1, mouth.x));
    const sy = Math.max(b.rect.y0, Math.min(b.rect.y1, mouth.y));
    const inside = (x: number, y: number) =>
      ((x - hull.cx) / (hull.rx + pad)) ** 2 + ((y - hull.cy) / (hull.ry + pad)) ** 2 <= 1;
    if (!inside(sx, sy)) {
      const steps = 400;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const x = sx + (mouth.x - sx) * t;
        const y = sy + (mouth.y - sy) * t;
        if (inside(x, y)) {
          // A tail always ends at the body outline, however short; the
          // page layout keeps bubbles far enough away for it to read.
          return { x, y };
        }
      }
    }
  }
  const cx = Math.max(b.rect.x0, Math.min(b.rect.x1, mouth.x));
  const cy = Math.max(b.rect.y0, Math.min(b.rect.y1, mouth.y));
  const dx = mouth.x - cx;
  const dy = mouth.y - cy;
  const dist = Math.hypot(dx, dy);
  const keep = Math.max(40, dist - gap);
  if (dist < 1) return mouth;
  return { x: cx + (dx / dist) * keep, y: cy + (dy / dist) * keep };
}

export const BookBubble: React.FC<{
  layout: BubbleLayout;
  /** Fill. Defaults to book 1's tint for `who`. */
  tint?: string;
  who?: Speaker;
  tip: P | null;
  /** A dotted outline (a hidden speaker's whisper). */
  dashed?: boolean;
}> = ({ layout, tint, who, tip, dashed }) => {
  const d = bubblePath(layout, tip);
  const { x0, y0, x1 } = layout.rect;
  const cx = (x0 + x1) / 2;
  const lh = layout.size * LINE;
  const top = y0 + layout.size * 0.46;
  return (
    <g>
      <path
        d={d}
        fill={tint ?? (who ? BUBBLE_TINT[who] : "#ffffff")}
        stroke={kidTheme.ink}
        strokeWidth={OUTLINE}
        strokeLinejoin="round"
        strokeLinecap={dashed ? "round" : undefined}
        strokeDasharray={dashed ? "0.1 22" : undefined}
      />
      {layout.lines.map((line, i) => (
        <text
          key={i}
          x={cx}
          y={top + lh * (i + 0.5)}
          textAnchor="middle"
          dominantBaseline="central"
          fill={kidTheme.ink}
          style={{
            fontFamily: BOOK_FONT,
            fontWeight: BOOK_WEIGHT,
            fontSize: layout.size,
            letterSpacing: -0.5,
          }}
        >
          {line}
        </text>
      ))}
    </g>
  );
};

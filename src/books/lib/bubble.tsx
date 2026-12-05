import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { BOOK_FONT, BOOK_WEIGHT, type Rect } from "./frame";
import type { FaceSpot } from "./cast/core";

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

/**
 * Width of a tail where it leaves the bubble: short and FAT. At least
 * 90–140 px (1.2 × text size); a longer tail widens with its length
 * (0.55 px per px) so it stays a fat pointer, never a spear — up to 200 px
 * or 0.85 of the bubble's shorter side, so the base does not wrap round a
 * corner.
 */
export function tailBase(b: BubbleLayout, len = 0): number {
  const lo = Math.max(90, Math.min(140, b.size * 1.2));
  const w = b.rect.x1 - b.rect.x0;
  const h = b.rect.y1 - b.rect.y0;
  const cap = Math.max(lo, Math.min(TAIL_BASE_MAX, 0.85 * Math.min(w, h)));
  return Math.min(Math.max(lo, len * TAIL_FAT), cap);
}

/** Base width per px of tail length (0.55: a tail is under ~2× as long as it is wide, up to the cap). */
export const TAIL_FAT = 0.55;
/** Widest a tail base gets. */
export const TAIL_BASE_MAX = 200;
/** Radius of the tail's rounded end: a blunt pointer, never a needle. */
export function tailTipRadius(base: number): number {
  return Math.max(10, base * 0.12);
}

/** Longest a tail may be before the page warns, in px at 1600 wide. */
export const TAIL_WARN_PX = 170;
/** @deprecated The page now warns on `TAIL_WARN_PX`; kept for old imports. */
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

/** The tail as drawn: its two base corners on the outline, the tip, and its widths. */
export type TailShape = { a: P; z: P; anchor: P; tip: P; base: number; tipR: number };

/** The tail's geometry (shared by the drawing and the page checks). */
export function tailShape(b: BubbleLayout, tip: P): TailShape & { ia: number; iz: number; n: number; half: number } {
  const pts = outline(b);
  const n = pts.length;
  const pick = chooseSide(b, tip);
  const len = Math.hypot(tip.x - pick.anchor.x, tip.y - pick.anchor.y);
  const base = tailBase(b, len);
  // Half the base, in samples (~2px each); never more than a quarter of the outline.
  const half = Math.min(Math.round(base / 2 / 2), Math.floor(n / 4));
  const ia = (pick.index - half + n) % n;
  const iz = (pick.index + half) % n;
  return {
    a: { x: pts[ia].x, y: pts[ia].y },
    z: { x: pts[iz].x, y: pts[iz].y },
    anchor: pick.anchor,
    tip,
    base,
    tipR: Math.min(tailTipRadius(base), len * 0.3),
    ia,
    iz,
    n,
    half,
  };
}

/**
 * One closed path: the rounded rectangle with the tail spliced in where
 * `chooseSide` says. `tip` is where the tail ends. The tail is a fat wedge:
 * near-straight sides bowed very slightly outwards (it stays wide until
 * close to the end) and a rounded end, so even a longer tail reads as a
 * pointer, not a spear or a hook.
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
  const t = tailShape(b, tip);
  const { a: pa, z: pz, n, half, iz, tipR } = t;
  // Axis from the middle of the base to the tip; `side` = pa's side of it.
  const mid = { x: (pa.x + pz.x) / 2, y: (pa.y + pz.y) / 2 };
  let ux = tip.x - mid.x;
  let uy = tip.y - mid.y;
  const ul = Math.hypot(ux, uy) || 1;
  ux /= ul;
  uy /= ul;
  let nx = -uy;
  let ny = ux;
  if ((pa.x - mid.x) * nx + (pa.y - mid.y) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  const tc = { x: tip.x - ux * tipR, y: tip.y - uy * tipR };
  const L = { x: tc.x + nx * tipR, y: tc.y + ny * tipR };
  const R = { x: tc.x - nx * tipR, y: tc.y - ny * tipR };
  const C = { x: tc.x + ux * 2 * tipR, y: tc.y + uy * 2 * tipR };
  const bow = t.base * 0.08;
  const cA = { x: (pa.x + L.x) / 2 + nx * bow, y: (pa.y + L.y) / 2 + ny * bow };
  const cZ = { x: (R.x + pz.x) / 2 - nx * bow, y: (R.y + pz.y) / 2 - ny * bow };
  const f = (v: number) => v.toFixed(1);
  let d = `M ${f(pz.x)} ${f(pz.y)}`;
  for (let k = 1; k < n - 2 * half; k++) {
    const q = pts[(iz + k) % n];
    d += ` L ${f(q.x)} ${f(q.y)}`;
  }
  d +=
    ` L ${f(pa.x)} ${f(pa.y)} Q ${f(cA.x)} ${f(cA.y)} ${f(L.x)} ${f(L.y)}` +
    ` Q ${f(C.x)} ${f(C.y)} ${f(R.x)} ${f(R.y)}` +
    ` Q ${f(cZ.x)} ${f(cZ.y)} ${f(pz.x)} ${f(pz.y)} Z`;
  return d;
}

// --- where the tail ends ----------------------------------------------------

type Hull = { cx: number; cy: number; rx: number; ry: number };

/** A face guessed from the mouth and hull, for callers that pass no `face`. */
function guessFace(mouth: P, hull: Hull): FaceSpot {
  const s = Math.min(hull.rx, hull.ry) / 85;
  return { c: { x: mouth.x, y: mouth.y - 30 * s }, s };
}

/** The eyes of a face (page px): centres and a radius that covers lids and lashes. */
export function faceEyes(face: FaceSpot): { eyes: [P, P]; r: number; lineY: number } {
  const { c, s } = face;
  const dx = 23 * (face.spread ?? 1) * s;
  const y = c.y - 8 * s;
  return { eyes: [{ x: c.x - dx, y }, { x: c.x + dx, y }], r: 21 * s, lineY: y };
}

/**
 * The zone a tail must never cross: eyes and brows (an ellipse round both
 * eyes, from the brows down to just under the eyes).
 */
export function eyeZone(face: FaceSpot): Hull {
  const { c, s } = face;
  return { cx: c.x, cy: c.y - 13 * s, rx: (23 * (face.spread ?? 1) + 23) * s, ry: 27 * s };
}

const inEllipse = (e: Hull, x: number, y: number, grow = 0, k = 1) =>
  ((x - e.cx) / (e.rx * k + grow)) ** 2 + ((y - e.cy) / (e.ry * k + grow)) ** 2 <= 1;

/** Distance from q to the segment a–b. */
function segDist(q: P, a: P, b: P): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const l2 = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((q.x - a.x) * vx + (q.y - a.y) * vy) / l2));
  return Math.hypot(q.x - a.x - vx * t, q.y - a.y - vy * t);
}

function inTriangle(q: P, a: P, b: P, c: P): boolean {
  const d = (p1: P, p2: P, p3: P) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = d(q, a, b);
  const d2 = d(q, b, c);
  const d3 = d(q, c, a);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

/**
 * Does the tail as drawn (its base corners and tip) run over the eyes or
 * brows of `face`?
 */
export function tailHitsEyes(b: BubbleLayout, tip: P, face: FaceSpot): boolean {
  const t = tailShape(b, tip);
  const fe = faceEyes(face);
  for (const e of fe.eyes) {
    if (inTriangle(e, t.a, t.z, tip)) return true;
    if (segDist(e, t.a, tip) < fe.r + 6 * face.s || segDist(e, t.z, tip) < fe.r + 6 * face.s) return true;
  }
  const zone = eyeZone(face);
  for (let k = 0; k <= 20; k++) {
    const u = k / 20;
    for (const q of [t.a, t.z]) if (inEllipse(zone, q.x + (tip.x - q.x) * u, q.y + (tip.y - q.y) * u, 4 * face.s)) return true;
  }
  return false;
}

/**
 * How much of the tail's middle line lies over the speaker's own hull (px),
 * not counting the last `skip` px before the tip.
 */
function overBody(t: TailShape, hull: Hull, skip: number): number {
  const mid = { x: (t.a.x + t.z.x) / 2, y: (t.a.y + t.z.y) / 2 };
  const len = Math.hypot(t.tip.x - mid.x, t.tip.y - mid.y);
  if (len < 1) return 0;
  let n = 0;
  const N = 24;
  for (let k = 0; k < N; k++) {
    const u = (k + 0.5) / N;
    if (len * (1 - u) < skip) continue;
    if (inEllipse(hull, mid.x + (t.tip.x - mid.x) * u, mid.y + (t.tip.y - mid.y) * u, 0, 0.97)) n++;
  }
  return (n / N) * len;
}

/**
 * Where a tail ends for a speaker with a face: a short gap beside the MOUTH,
 * on the cheek side nearest the bubble, never on the crown or tip of the
 * head and never across the eyes or brows.
 *
 * Candidate tips, both sides of the face, always at least the outer edge of
 * an eye (+8 face units) out from the face's centre line, so a tip never sits
 * over the face:
 *  - cheek band (from just under the eye centres, c − 6, down past the
 *    mouth to the chin, c + 48 face units): on the hull outline (padded by `pad`); where the
 *    outline is further out than 95 face units from the centre line (Rock,
 *    Cloudia) the tip comes in to that width and lies over the body; where
 *    there is no outline at that height (the Volcano's mouth-only hull) it
 *    sits just past the eyes;
 *  - above the band, on the outline just beside the face (a shoulder, up to
 *    40 face units further out): for a bubble high above a head, where
 *    coming round to the cheek would cost a much longer tail. The page warns
 *    these as "above the eyes": that bubble wants re-laying by hand;
 *  - under the chin, on the lower outline below the mouth (a bubble under a
 *    floating speaker).
 * Each costs its tail length + CHEEK_PULL px per px from the cheek on its side (the
 * blush spot, c + (±45, 20)) + 2 px per px of tail lying over the speaker's
 * body (short of the tip's last 30%) + 40 px for the side away from the
 * bubble + 4 px per px under TAIL_MIN_PX (36) of length.
 * A tail that would cross the eyes or brows is used only when nothing else
 * is left.
 */
/** Shortest tail the aim prefers (a shorter one all but vanishes under the outline). */
export const TAIL_MIN_PX = 36;
/** How hard a tail is pulled round to the cheek, per px, against its own length. */
export const CHEEK_PULL = 0.7;

export function aimBesideMouth(b: BubbleLayout, face: FaceSpot, hull: Hull, pad = 16): P {
  const { c, s } = face;
  const E = { cx: hull.cx, cy: hull.cy, rx: hull.rx + pad, ry: hull.ry + pad };
  const eyeOuter = (23 * (face.spread ?? 1) + 19) * s;
  const minOut = eyeOuter + 8 * s;
  const reach = Math.max(95 * s, minOut);
  const bx = (b.rect.x0 + b.rect.x1) / 2;
  const pref = b.rect.x1 < c.x ? -1 : b.rect.x0 > c.x ? 1 : bx >= c.x ? 1 : -1;
  const y0 = c.y + 12 * s;
  const cands: P[] = [];
  for (const side of [1, -1]) {
    for (let k = -6; k <= 12; k++) {
      const y = y0 + k * 3 * s;
      const dy = (y - E.cy) / E.ry;
      const hx = Math.abs(dy) < 1 ? E.rx * Math.sqrt(1 - dy * dy) + (E.cx - c.x) * side : -Infinity;
      cands.push({ x: c.x + side * Math.max(minOut, Math.min(reach, hx)), y });
    }
    // Shoulders: the upper outline beside the face, above the cheek band.
    for (let k = 0; k <= 10; k++) {
      const off = minOut + 4 * s * k;
      const dx = (c.x + side * off - E.cx) / E.rx;
      if (Math.abs(dx) >= 1) continue;
      const y = E.cy - E.ry * Math.sqrt(1 - dx * dx);
      if (y < y0 - 18 * s) cands.push({ x: c.x + side * off, y });
    }
  }
  // Under the chin: the lower outline below the mouth (a bubble under a
  // floating speaker — Sunny, Cloudia, Puff — or low beside a big face).
  for (let k = 0; k <= 24; k++) {
    const a = Math.PI * (0.1 + (0.8 * k) / 24); // lower half, either side of straight down
    const tip = { x: E.cx + E.rx * Math.cos(a), y: E.cy + E.ry * Math.sin(a) };
    if (tip.y > c.y + 40 * s) cands.push(tip);
  }
  let best: P = cands[0];
  let bestCost = Infinity;
  for (const tip of cands) {
    const side = tip.x >= c.x ? 1 : -1;
    const len = tailLength(b, tip);
    // The cheek on this side (the rig's blush spot).
    const kx = c.x + side * 45 * s;
    const ky = c.y + 20 * s;
    let cost = len + CHEEK_PULL * Math.hypot(tip.x - kx, tip.y - ky) + (side === pref ? 0 : 40);
    // A tail must show: one shorter than TAIL_MIN_PX all but vanishes.
    if (len < TAIL_MIN_PX) cost += 4 * (TAIL_MIN_PX - len);
    if (cost >= bestCost) continue;
    const t = tailShape(b, tip);
    cost += 2 * overBody(t, hull, 0.3 * len);
    if (cost >= bestCost) continue;
    if (tailHitsEyes(b, tip, face)) cost += 5000;
    if (cost < bestCost) {
      bestCost = cost;
      best = tip;
    }
  }
  return best;
}

/**
 * Where the tail ends.
 *
 * With a hull and a face (every speaker with a face; a face is guessed from
 * the mouth and hull when the caller passes none): beside the mouth, see
 * `aimBesideMouth`. With `face: null` (a speaker with no face: a drop,
 * Flash): where the line towards `mouth` first meets the hull. With no hull
 * (`tailTo`, an off-page speaker): towards `mouth`, `gap` px short of it.
 */
export function tailTip(
  b: BubbleLayout,
  mouth: P,
  gap: number,
  hull?: Hull,
  opts: number | { pad?: number; face?: FaceSpot | null } = 16,
): P {
  const pad = typeof opts === "number" ? opts : (opts.pad ?? 16);
  const faceOpt = typeof opts === "number" ? undefined : opts.face;
  if (hull && faceOpt !== null) return aimBesideMouth(b, faceOpt ?? guessFace(mouth, hull), hull, pad);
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
        if (inside(x, y)) return { x, y };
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

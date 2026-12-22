import React from "react";
import { interpolate, interpolateColors, useCurrentFrame } from "remotion";
import type { Light } from "./cast";
import { BOOK_FONT } from "../../books/lib/frame";

// The stage: a layered 2D set under one camera, and bubbles in screen space.

export const W = 1920, H = 1080;
/** Camera: what stage point is at the centre of the frame, and how close. */
export type Cam = { x: number; y: number; z: number };
export const WIDE: Cam = { x: 960, y: 540, z: 1 };

const ease = (t: number) => t * t * (3 - 2 * t);
/** Keyed camera (or any numbers): [frame, value] pairs, eased, held at the ends. */
export function track<T extends Record<string, number>>(f: number, keys: [number, T][]): T {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, A] = keys[i - 1], [b, B] = keys[i];
    if (f <= b) {
      const t = ease((f - a) / Math.max(1, b - a));
      return Object.fromEntries(Object.keys(A).map((k) => [k, A[k] + (B[k] - A[k]) * t])) as T;
    }
  }
  return keys[keys.length - 1][1];
}
export const ramp = (f: number, a: number, b: number, from = 0, to = 1) => from + (to - from) * ease(Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));
/** A pop with a little overshoot, 0 -> 1. */
export const pop = (f: number, at: number, len = 14) => {
  const t = Math.min(1, Math.max(0, (f - at) / len));
  return t === 0 ? 0 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 7.5);
};
export const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Blink: shut for 4 frames every few seconds, each character on its own clock. */
export const blink = (f: number, phase: number) => { const p = 97 + (phase % 5) * 13; return (f + phase * 37) % p < 4; };

/** Things far away (depth < 1) move and grow less than the camera asks. */
export const layerTransform = (cam: Cam, depth: number) => {
  const z = 1 + (cam.z - 1) * depth;
  return `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-(W / 2 + (cam.x - W / 2) * depth)} ${-(H / 2 + (cam.y - H / 2) * depth)})`;
};
export const Layer: React.FC<React.PropsWithChildren<{ cam: Cam; depth?: number }>> = ({ cam, depth = 1, children }) => <g transform={layerTransform(cam, depth)}>{children}</g>;
export const toScreen = (cam: Cam, x: number, y: number, depth = 1): [number, number] => {
  const z = 1 + (cam.z - 1) * depth;
  return [W / 2 + (x - (W / 2 + (cam.x - W / 2) * depth)) * z, H / 2 + (y - (H / 2 + (cam.y - H / 2) * depth)) * z];
};

// --- time of day -----------------------------------------------------------

export type Sky = { top: string; mid: string; low: string; seaA: string; seaB: string; hillA: string; hillB: string; edge: string; grass: string; stars: number; shade: string; rim: string; lx: number; ly: number; win: number };
export const SKIES = {
  night: { top: "#26235f", mid: "#5a4a9c", low: "#e59ab0", seaA: "#8a7cc4", seaB: "#33488f", hillA: "#3f7f78", hillB: "#58a585", edge: "#d9efb0", grass: "#2f6a68", stars: 1, shade: "#2a2466", rim: "#fff3cf", lx: 0.8, ly: -0.75, win: 1 },
  late: { top: "#17163f", mid: "#332f77", low: "#6a5aa6", seaA: "#4f4f9c", seaB: "#22306c", hillA: "#2c5c68", hillB: "#3f7f78", edge: "#a9cfae", grass: "#224e58", stars: 1, shade: "#1c1a50", rim: "#dfe0ff", lx: 0.6, ly: -0.85, win: 0.5 },
  dawn: { top: "#4d5aa8", mid: "#b18fc6", low: "#ffd0a6", seaA: "#d5a9c4", seaB: "#6f7fbc", hillA: "#4c8c80", hillB: "#7dbb8b", edge: "#ffeeb8", grass: "#37766c", stars: 0.35, shade: "#4a3f86", rim: "#ffe6bd", lx: -0.9, ly: -0.3, win: 0.3 },
  day: { top: "#5fb6e8", mid: "#9ad8f0", low: "#e4f6ee", seaA: "#7fd3dc", seaB: "#3f9fc4", hillA: "#63b878", hillB: "#93d481", edge: "#eaf7b0", grass: "#4a9a66", stars: 0, shade: "#6a62b0", rim: "#fffbe6", lx: -0.75, ly: -0.8, win: 0 },
  sunset: { top: "#4b4a9e", mid: "#d9809f", low: "#ffc27a", seaA: "#f0a08c", seaB: "#6a5aa6", hillA: "#4e7d70", hillB: "#8fae72", edge: "#ffdf9a", grass: "#3a6660", stars: 0.15, shade: "#4a2f72", rim: "#ffd9a0", lx: 0.95, ly: -0.2, win: 0.5 },
  gold: { top: "#6f9fd8", mid: "#f6c79a", low: "#ffe2a0", seaA: "#f2b98f", seaB: "#5f8fb8", hillA: "#5a9a72", hillB: "#a9c76c", edge: "#fff0a8", grass: "#47856a", stars: 0, shade: "#5a3f80", rim: "#ffe3a8", lx: 0.95, ly: -0.35, win: 0.2 },
} satisfies Record<string, Sky>;
export function mixSky(a: Sky, b: Sky, t: number): Sky {
  const out = {} as Record<string, string | number>;
  for (const k of Object.keys(a) as (keyof Sky)[]) {
    const u = a[k], v = b[k];
    out[k] = typeof u === "number" ? u + ((v as number) - u) * t : interpolateColors(t, [0, 1], [u, v as string]);
  }
  return out as Sky;
}
export const lightOf = (s: Sky, k = 0.95): Light => ({ x: s.lx, y: s.ly, shade: s.shade, rim: s.rim, k });

// --- bubbles ---------------------------------------------------------------

export const FONT = BOOK_FONT; // Fredoka, shared with the picture books; mount BookFontGate
const wrapRaw = (t: string, max: number): string[] => { const out: string[] = []; let line = ""; for (const w of t.split(" ")) { if (line && (line + " " + w).length > max) { out.push(line); line = w; } else line = line ? line + " " + w : w; } if (line) out.push(line); return out; };
export function wrapText(t: string, max: number): string[] {
  const out: string[] = []; let line = "";
  for (const w of t.split(" ")) { if (line && (line + " " + w).length > max) { out.push(line); line = w; } else line = line ? line + " " + w : w; }
  if (line) out.push(line);
  // never leave one short word alone on the last line
  // same number of lines, as even as they can be
  if (out.length > 1 && max > 8) { const tighter = wrapRaw(t, max - 1); if (tighter.length === out.length && Math.max(...tighter.map((l) => l.length)) <= max) return wrapText(t, max - 1); }
  if (out.length > 1 && out[out.length - 1].length < 5) { const p = out[out.length - 2].split(" "); if (p.length > 1) { const m = p.pop()!; out[out.length - 2] = p.join(" "); out[out.length - 1] = m + " " + out[out.length - 1]; } }
  return out;
}
/** Speech bubble in screen pixels: (x, y) is its centre, (tx, ty) the speaker's mouth. */
export const Bubble: React.FC<{ text: string; x: number; y: number; tx: number; ty: number; from: number; to: number; fill?: string; ink?: string; size?: number; max?: number }> = ({ text, x, y, tx, ty, from, to, fill = "#fffaf0", ink = "#2b2440", size = 50, max = 20 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const s = pop(f, from, 12) * interpolate(f, [to - 5, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines = wrapText(text, max);
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.56 + size * 1.5, h = lines.length * size * 1.18 + size * 0.95;
  const cx = Math.min(W - 40 - w / 2, Math.max(40 + w / 2, x)), cy = Math.min(H - 40 - h / 2, Math.max(40 + h / 2, y));
  // tail: a soft wedge from the bubble's nearest edge toward the mouth, stopping short of it
  const dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1;
  const k = Math.min(w / 2 / Math.max(1, Math.abs(dx)), h / 2 / Math.max(1, Math.abs(dy)));
  const ex = cx + dx * k * 0.82, ey = cy + dy * k * 0.82;
  const reach = Math.min(d - 46, d * k + 74);
  const px = cx + (dx / d) * Math.max(reach, d * k + 14), py = cy + (dy / d) * Math.max(reach, d * k + 14);
  const nx = -dy / d, ny = dx / d, b = size * 0.42;
  return (
    <g transform={`translate(${px} ${py}) scale(${Math.max(0, s)}) translate(${-px} ${-py})`} fontFamily={FONT}>
      <g fill="#1f1a4a" opacity={0.18} transform="translate(0 9)"><rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={Math.min(h / 2, size)} /></g>
      <path d={`M ${ex + nx * b} ${ey + ny * b} Q ${(ex + px) / 2 + nx * b * 0.3} ${(ey + py) / 2 + ny * b * 0.3} ${px} ${py} Q ${(ex + px) / 2 - nx * b * 0.9} ${(ey + py) / 2 - ny * b * 0.9} ${ex - nx * b} ${ey - ny * b} Z`} fill={fill} />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={Math.min(h / 2, size)} fill={fill} />
      {lines.map((l, i) => <text key={i} x={cx} y={cy + (i - (lines.length - 1) / 2) * size * 1.18 + size * 0.34} textAnchor="middle" fontSize={size} fontWeight={600} fill={ink}>{l}</text>)}
    </g>
  );
};

import React from "react";
import { CuteFace, Soft, type Light, type Mood } from "../../lib/cute/cast";
import { FONT, pop, ramp, rnd } from "../../lib/cute/stage";
import { Crackle, MINUS, PLUS, type Bend, type Pt } from "./cast";
import type { S } from "./engine";
import type { Limb } from "./flash";
import { MOUTHS } from "./mouths";

// What scenes 1 to 6 need and nobody else has: the bird on the pole, the icy guests,
// crackle with faces, LEADER in blocks, and the way Flash feels about with her tip.

// --- acting ----------------------------------------------------------------

/** Where somebody looks: [frame, x, y]. Eyes hold, then dart in 5 frames. */
export const eyes = (f: number, keys: [number, number, number][]): Pt => {
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1][0]) i++;
  const [at, x, y] = keys[i], [, px, py] = keys[Math.max(0, i - 1)], k = ramp(f, at, at + 5);
  return [px + (x - px) * k, py + (y - py) * k];
};
/** Up, held and down again: 0..1. */
export const during = (f: number, a: number, b: number, soft = 6) => ramp(f, a, a + soft) * (1 - ramp(f, b - soft, b));
/** One quick bounce, 0..1..0. */
export const bump = (f: number, at: number, len = 14) => { const t = (f - at) / len; return t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0; };
/** After a sudden stop: a wobble that dies away. */
export const wobble = (f: number, at: number, len = 22) => { const t = (f - at) / len; return t > 0 && t < 1 ? Math.sin(t * 19) * (1 - t) * (1 - t) : 0; };
/** Boom's loudness with a tail: a voice falls away more slowly than a mouth shuts (BoomMotion.tsx). */
export const ringing = (s: S, who: string): number => {
  const loud = (g: number) => { const l = s.lines.find((x) => x.speaker === who && g >= x.from && g < x.from + x.dur); return l ? Number(MOUTHS[l.key]?.[g - l.from + l.lead] ?? 0) / 9 : 0; };
  return Math.max(...[0, 2, 4, 6, 8, 10].map((b) => loud(s.f - b) * (1 - b / 12)));
};

/** Our own eyelids, over the whole picture: `k` 1 is shut. */
export const Lids: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0.01) return null;
  const c = Math.min(1, k * 1.7), up = 610 * c, mid = -260 + 870 * k, lo = 1080 - 470 * c, lmid = 1340 - 730 * k;
  return <g fill="#1d1a48"><path d={`M -40 -40 H 1960 V ${up} Q 960 ${2 * mid - up} -40 ${up} Z`} /><path d={`M -40 1120 H 1960 V ${lo} Q 960 ${2 * lmid - lo} -40 ${lo} Z`} /></g>;
};

// --- the garden ------------------------------------------------------------

/** A small round bird sitting at 0,0, about 90 tall. `shock` 0..1: every feather up. */
export const Bird: React.FC<{ id: string; light: Light; look?: Pt; shock?: number; shut?: boolean }> = ({ id, light, look = [0, 0], shock = 0, shut }) => (
  <g transform={`scale(${1 - shock * 0.08} ${1 + shock * 0.16})`}>
    <path d="M -12 -4 v 10 M 12 -4 v 10" stroke="#e8894a" strokeWidth={6} strokeLinecap="round" />
    <path d={`M -30 -40 Q ${-58 - shock * 18} ${-30 - shock * 40} ${-52 - shock * 16} ${-8 - shock * 46} Q -34 -8 -26 -20 Z M 30 -40 Q ${58 + shock * 18} ${-30 - shock * 40} ${52 + shock * 16} ${-8 - shock * 46} Q 34 -8 26 -20 Z`} fill="#4f7fc4" />
    {[-14, 0, 14].map((a) => <path key={a} transform={`translate(${a * 0.5} -78) rotate(${a * (1 + shock * 1.6)})`} d={`M -5 4 Q -3 ${-14 - shock * 14} 2 ${-20 - shock * 16} Q 7 -8 5 4 Z`} fill="#4f7fc4" />)}
    <Soft id={id} size={44} light={light} fill="#74a8e6" d="M 0 -84 C 30 -84 44 -62 43 -38 C 42 -12 26 0 0 0 C -26 0 -42 -12 -43 -38 C -44 -62 -30 -84 0 -84 Z"><ellipse cy={-16} rx={30} ry={24} fill="#ffb083" /></Soft>
    <g transform={`translate(${look[0] * 5} ${-50 + look[1] * 5})`}>
      <g transform={`scale(${1 + shock * 0.3})`}><CuteFace gap={18} r={9.5} blush="#ff9fae" mood={{ look, shut, smile: 0 }} mouth={0.01} /></g>
      <path d={`M -8 6 Q 0 0 8 6 L 0 ${14 + shock * 2} Z`} fill="#ffb03e" stroke="#d9822a" strokeWidth={2.5} strokeLinejoin="round" />{shock > 0.4 ? <path d="M -5 17 L 5 17 L 0 25 Z" fill="#d9822a" /> : null}
    </g>
  </g>
);
/** A leaf on the wind, 60 long. */
export const Leaf: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><path d="M -30 4 Q -6 -26 32 -4 Q 4 22 -30 4 Z" fill="#e9a24a" stroke="#b8702f" strokeWidth={3.5} strokeLinejoin="round" /><path d="M -40 9 Q -6 2 24 -3" stroke="#b8702f" strokeWidth={3.5} fill="none" strokeLinecap="round" /></g>
);

// --- inside the cloud ------------------------------------------------------

const ICE = ["M -60 -30 Q -52 -58 -18 -66 L 30 -60 Q 58 -50 66 -14 L 56 34 Q 40 60 0 62 L -38 54 Q -64 36 -66 2 Z", "M -52 -46 Q -20 -70 16 -64 L 50 -44 Q 68 -20 62 14 L 40 50 Q 12 66 -22 60 L -56 36 Q -70 -8 -52 -46 Z", "M -64 -18 Q -44 -62 -4 -64 L 42 -52 Q 66 -26 62 10 L 46 46 Q 14 64 -30 58 L -58 32 Q -68 8 -64 -18 Z"];
/** An icy guest of the cloud, radius about 64. Some have luggage. */
export const IcyGuest: React.FC<{ id: string; i: number; light: Light; mood?: Mood; bag?: number }> = ({ id, i, light, mood, bag = 0 }) => (
  <g>
    {bag ? <g transform={`translate(${bag * 66} 34)`}><path d="M -11 -16 q 0 -14 11 -14 q 11 0 11 14" stroke="#7a4a55" strokeWidth={6} fill="none" /><rect x={-26} y={-18} width={52} height={40} rx={8} fill={i % 2 ? "#e88a6c" : "#d9668a"} stroke="#7a3a50" strokeWidth={4} /><path d="M -12 -18 v 40 M 12 -18 v 40" stroke="#ffe0b0" strokeWidth={5} /></g> : null}
    <Soft id={id} size={66} light={light} fill="#cdeafb" d={ICE[i % 3]}><path d="M -70 -20 L -20 -34 L 20 -70 M -20 -34 L -34 60 M 70 6 L 30 26 L 10 70" stroke="#f3fbff" strokeWidth={6} fill="none" opacity={0.75} /><ellipse cx={-36} cy={-38} rx={9} ry={16} transform="rotate(46 -36 -38)" fill="#fff" /></Soft>
    <path d={ICE[i % 3]} fill="none" stroke="#7fb3dc" strokeWidth={4} opacity={0.7} strokeLinejoin="round" />
    <CuteFace y={2} gap={26} r={12} blush="#ffa9c4" ink="#2c3f78" mood={mood} />
  </g>
);
/** One dot of crackle, close enough to have a face: the sign is its mouth. `arms` 0 at its sides, 1 round somebody at `side`. */
export const Chum: React.FC<{ kind: "plus" | "minus"; look?: Pt; shut?: boolean; brow?: number; arms?: number; side?: 1 | -1 }> = ({ kind, look = [0, 0], shut, brow = 0, arms = 0, side = 1 }) => {
  const c = kind === "plus" ? PLUS : MINUS, ink = kind === "plus" ? "#7d1f4c" : "#33246e", edge = kind === "plus" ? "#f0709a" : "#9079e8";
  return (
    <g>
      <circle r={132} fill={c} opacity={0.2} />
      <path d={`M ${-side * 70} 22 q ${-side * 26} 10 ${-side * 30} ${34 - arms * 50}`} stroke={edge} strokeWidth={22} strokeLinecap="round" fill="none" />
      <circle r={82} fill={c} /><path d="M -78 18 A 80 80 0 0 0 78 18 A 84 60 0 0 1 -78 18 Z" fill={edge} opacity={0.5} /><ellipse cx={-38} cy={-48} rx={11} ry={20} transform="rotate(46 -38 -48)" fill="#fff" opacity={0.8} />
      <path d={`M ${side * 70} 22 q ${side * (26 + arms * 50)} ${10 - arms * 6} ${side * (30 + arms * 80)} ${34 - arms * 40}`} stroke={edge} strokeWidth={22} strokeLinecap="round" fill="none" />
      <g transform={`translate(${look[0] * 9} ${look[1] * 7})`}>
        {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 31} -18)`}>
          <ellipse cx={k * 16} cy={21} rx={12} ry={7} fill="#ff6f9c" opacity={0.5} />
          {shut ? <path d="M -12 4 Q 0 -12 12 4" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" /> : <><ellipse rx={12} ry={15} fill={ink} /><circle cx={-3 + look[0] * 3} cy={-5 + look[1] * 3} r={4.6} fill="#fff" /></>}
          {brow ? <path d={`M ${-11} ${-25 + k * brow * 6} L 11 ${-25 - k * brow * 6}`} stroke={ink} strokeWidth={5.5} strokeLinecap="round" /> : null}
        </g>)}
        <path d={`M -19 24 H 19${kind === "plus" ? " M 0 5 V 43" : ""}`} stroke={ink} strokeWidth={13} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** Three short arcs of push, off to `side`. */
export const Push: React.FC<{ x: number; y: number; k: number; color?: string }> = ({ x, y, k, color = "#efe8ff" }) => (k <= 0 || k >= 1 ? null : <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth={9 * (1 - k)} fill="none" strokeLinecap="round" opacity={1 - k}>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} transform={`rotate(${i * 45 + 22})`} d={`M ${40 + k * 90} 0 h ${46}`} />)}</g>);

/** The garden seen from the cloud: tiny, far below, its ground full of plus. 0,0 is the hill top; `k` 0..1 how many pluses have come. */
export const FarGarden: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g>
    <path d="M -1100 260 C -760 90 -380 0 0 0 C 400 0 760 110 1100 260 V 420 H -1100 Z" fill="#2f6a70" /><path d="M -1100 260 C -760 90 -380 0 0 0 C 400 0 760 110 1100 260" stroke="#bfe6c0" strokeWidth={7} fill="none" opacity={0.7} />
    <g transform="translate(-210 16)"><path d="M -44 0 V -44 H 44 V 0 Z" fill="#c99a88" /><path d="M -58 -40 L 0 -92 L 58 -40 Z" fill="#a04c68" /><rect x={-28} y={-32} width={18} height={18} rx={3} fill="#ffdf8a" /><rect x={10} y={-32} width={18} height={18} rx={3} fill="#ffdf8a" /></g>
    <g transform="translate(170 12)"><path d="M -34 0 V -38 H 34 V 0 Z" fill="#7c9ea8" /><path d="M -46 -34 L -26 -64 H 26 L 46 -34 Z" fill="#a04c68" /></g>
    <path d="M 118 14 V -196" stroke="#b9c3e4" strokeWidth={8} strokeLinecap="round" /><circle cx={118} cy={-184} r={19} fill="#c3cce6" /><path d="M 106 -160 l 24 12 v -12 l -24 12 Z" fill="#e8475f" />
    <path d="M -62 16 q -4 -44 34 -44 q 40 0 36 44 Z" fill="#9d90ab" />
    {Array.from({ length: 26 }, (_, i) => { const u = (i + 0.5) / 26, x = -760 + u * 1520, top = Math.pow(Math.abs(x) / 1100, 1.8) * 260, q = ramp(k, rnd(i, 61) * 0.6, rnd(i, 61) * 0.6 + 0.4); return q <= 0 ? null : <Crackle key={i} kind="plus" x={x + (rnd(i, 62) - 0.5) * 30} y={top + 130 - q * (96 + rnd(i, 63) * 26) - Math.abs(Math.sin(f / 9 + i * 2)) * 12} r={14} o={q} />; })}
  </g>
);

// --- the slow sky ----------------------------------------------------------

/**
 * A limb felt out to bend `k`, like grow() in flash.tsx but with a blunt head (`fat` makes it
 * wider than its arm), so there is room for a face right behind the tip. Only the tip may move about (`wag`): what is behind
 * the last bend has been felt and stays. `at(back)` is a point up the limb from the tip.
 */
export const feel = (l: Limb, k: number, wag: Pt = [0, 0], head = 165, fat = 1): { limb: Limb | null; tip: Pt; at: (back: number) => Pt } => {
  const n = l.p.length - 1, t = Math.min(n, Math.max(0, k));
  let i = Math.min(n - 1, Math.floor(t)), u = t - i;
  if (u < 0.05 && i > 0) { i -= 1; u = 1; }
  const a = l.p[i], b = l.p[i + 1], taper = (j: number) => Math.min(1, 0.92 + (t - j) * 0.08);
  const tip: Pt = [a[0] + (b[0] - a[0]) * u + wag[0], a[1] + (b[1] - a[1]) * u + wag[1]], len = Math.hypot(tip[0] - a[0], tip[1] - a[1]);
  const p = l.p.slice(0, i + 1).map(([x, y, w], j): Bend => [x, y, w * taper(j)]);
  if (len > head * 0.6) { const v = Math.max(0.12, 1 - head / len); p.push([a[0] + (tip[0] - a[0]) * v, a[1] + (tip[1] - a[1]) * v, (a[2] + ((b[2] || a[2] * 0.8) - a[2]) * u * v) * 0.98 * fat]); }
  p.push([tip[0], tip[1], 0]);
  const at = (back: number): Pt => { let left = back; for (let j = p.length - 1; j > 0; j--) { const d = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); if (d >= left) return [p[j][0] + ((p[j - 1][0] - p[j][0]) * left) / d, p[j][1] + ((p[j - 1][1] - p[j][1]) * left) / d]; left -= d; } return [p[0][0], p[0][1]]; };
  return { limb: t <= 0.03 ? null : { ...l, p }, tip, at };
};
/** The dart itself: seven frames and a dead stop. */
export const dart = (f: number, at: number, len = 7) => { const t = Math.min(1, Math.max(0, (f - at) / len)); return 1 - Math.pow(1 - t, 2.2); };
/** A stretch of a line of points, from `a` to `b` in 0..1 of its length. */
export const stretch = (p: Pt[], a: number, b: number): Pt[] => {
  const d = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), total = d.reduce((x, y) => x + y, 0);
  const on = (u: number): [Pt, number] => { let left = u * total; for (let i = 0; i < d.length; i++) { if (left <= d[i]) { const k = left / d[i]; return [[p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k], i]; } left -= d[i]; } return [p[p.length - 1], d.length - 1]; };
  const [A, i] = on(Math.max(0, a)), [B, j] = on(Math.min(1, b));
  return [A, ...p.slice(i + 1, j + 1), B];
};
export const lineOf = (p: Pt[]) => p.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** One of her family, crossing inside the cloud and staying there: soft, lying down, two eyes. */
export const IndoorBolt: React.FC<{ x: number; y: number; k: number; flip?: boolean; look?: Pt }> = ({ x, y, k, flip, look = [0, 0] }) => (k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} opacity={k} strokeLinejoin="round" strokeLinecap="round" fill="none">
    <path d="M -210 -16 L -92 12 L -104 -14 L 16 14 L 4 -12 L 120 10" stroke="#ffe6b0" strokeWidth={62} opacity={0.2} /><path d="M -210 -16 L -92 12 L -104 -14 L 16 14 L 4 -12 L 120 10" stroke="#ffe9bc" strokeWidth={34} opacity={0.35} /><path d="M -210 -16 L -92 12 L -104 -14 L 16 14 L 4 -12 L 120 10" stroke="#fdf6ff" strokeWidth={13} opacity={0.75} />
    {[52, 84].map((e) => <circle key={e} cx={e + look[0] * 3} cy={-1 + look[1] * 3} r={6.5} fill="#2a2160" />)}
  </g>
));

/** A word in blocks that come down a stair, one step each: block i lands at at + i * every. */
export const StairBlocks: React.FC<{ f: number; at: number; text: string; x: number; y: number; dx: number; dy: number; size?: number; every?: number; off?: number }> = ({ f, at, text, x, y, dx, dy, size = 122, every = 7, off = 1e9 }) => (
  <g fontFamily={FONT} fontWeight={700} textAnchor="middle">
    {[...text].map((c, i) => {
      const land = at + i * every, t = (f - land + 8) / 8, gone = ramp(f, off + i * 3, off + i * 3 + 16);
      if (t <= 0 || gone >= 1) return null;
      const u = Math.min(1, t), up = (1 - u * u) * dy * 1.25, sq = wobble(f, land - 1, 18) * 0.16, tilt = (rnd(i, 3) - 0.5) * 7;
      return (
        <g key={i} transform={`translate(${x + i * dx - (1 - u) * dx * 0.35} ${y + i * dy - up + gone * gone * 700}) rotate(${tilt * u + gone * 40}) scale(${1 + sq} ${1 - sq})`} opacity={1 - gone}>
          <rect x={-size / 2} y={-size / 2 + 10} width={size} height={size} rx={26} fill="#2b2558" /><rect x={-size / 2} y={-size / 2} width={size} height={size} rx={26} fill="#ffd45e" /><path d={`M ${-size / 2 + 20} ${-size / 2 + 15} H ${size / 2 - 20}`} stroke="#fff2b8" strokeWidth={9} strokeLinecap="round" />
          <text y={size * 0.29} fontSize={size * 0.8} fill="#5a3a86">{c}</text>
        </g>
      );
    })}
  </g>
);
/** 0..1 and a little past it: for things that arrive. */
export const arrive = (f: number, at: number, len = 22) => pop(f, at, len);

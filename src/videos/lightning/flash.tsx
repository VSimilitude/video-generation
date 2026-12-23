import React from "react";
import { CuteFace, type Mood } from "../../lib/cute/cast";
import { ramp, rnd } from "../../lib/cute/stage";
import { BlazeBolt, boltPath, WarmBolt, type Bend, type Pt } from "./cast";

// Flash's body, once, for the whole film. Slow time draws the thick bolt; real
// speed draws a thin one along the same bends (Strike), so the replay is the same.

/** One limb: bends from the thick end to the tip. `axis` is the way its thickness runs. */
export type Limb = { p: Bend[]; axis?: "x" | "y"; r?: number };

/**
 * A limb felt out as far as bend `k` (0 = nothing, p.length - 1 = all of it; may be
 * fractional while she darts). The new tip is always a point.
 */
export const grow = (l: Limb, k: number): Limb | null => {
  const n = l.p.length - 1, t = Math.min(n, k);
  if (t <= 0.02) return null;
  if (t >= n) return l;
  const i = Math.floor(t), u = t - i, a = l.p[i], b = l.p[i + 1];
  const taper = (j: number) => Math.min(1, 0.62 + (t - j) * 0.4);
  const p = l.p.slice(0, i + 1).map(([x, y, w], j): Bend => [x, y, w * taper(j)]);
  if (u < 0.02) { p[i] = [p[i][0], p[i][1], 0]; return i ? { ...l, p } : null; }
  // she keeps her thickness almost to the tip, so there is room for a face
  const tip: Pt = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], len = Math.hypot(tip[0] - a[0], tip[1] - a[1]), v = Math.max(0, 1 - 190 / Math.max(1, len));
  if (v > 0.15) p.push([a[0] + (tip[0] - a[0]) * v, a[1] + (tip[1] - a[1]) * v, (a[2] * (1 - v) + b[2] * v) * 0.66]);
  return { ...l, p: [...p, [tip[0], tip[1], 0]] };
};
/** The point `back` units up the limb from its tip at bend `k`: where her face rides while she is still growing. */
export const behindTip = (l: Limb, k: number, back = 250): Pt => {
  const p = (grow(l, k) ?? l).p; let left = back;
  for (let i = p.length - 1; i > 0; i--) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d >= left) return [p[i][0] + ((p[i - 1][0] - p[i][0]) * left) / d, p[i][1] + ((p[i - 1][1] - p[i][1]) * left) / d]; left -= d; }
  return [p[0][0], p[0][1]];
};
/** Where a limb's tip is at bend `k`: hang the ruler, the camera or a bubble on it. */
export const tipOf = (l: Limb, k: number): Pt => { const g = grow(l, k); const q = (g ?? l).p[g ? g.p.length - 1 : 0]; return [q[0], q[1]]; };

export const outline = (l: Limb) => boltPath(l.p, l.axis ?? "x", l.r ?? 20);
export const boxOf = (ls: Limb[], pad = 150): [number, number, number, number] => {
  const xs = ls.flatMap((l) => l.p.flatMap(([x, , w]) => [x - w, x + w])), ys = ls.flatMap((l) => l.p.flatMap(([, y, w]) => (l.axis === "y" ? [y - w, y + w] : [y])));
  const x = Math.min(...xs) - pad, y = Math.min(...ys) - pad;
  return [x, y, Math.max(...xs) + pad - x, Math.max(...ys) + pad - y];
};
/** The minuses she is full of, scattered inside her, away from the face. */
export const fullOf = (ls: Limb[], face?: Pt) => ls.flatMap((l, a) => l.p.slice(1).flatMap((b, i): [number, number, number][] => {
  const q = l.p[i], len = Math.hypot(b[0] - q[0], b[1] - q[1]), n = Math.min(4, Math.round(len / 105));
  return Array.from({ length: n }, (_, j): [number, number, number] => {
    const u = (j + 0.5) / n, w = q[2] + (b[2] - q[2]) * u, off = (rnd(a * 31 + i * 7 + j, 3) - 0.5) * w * 0.95;
    const c: Pt = [q[0] + (b[0] - q[0]) * u, q[1] + (b[1] - q[1]) * u];
    return [c[0] + (l.axis === "y" ? 0 : off), c[1] + (l.axis === "y" ? off : 0), Math.min(10, 3 + w * 0.09)];
  }).filter(([x, y, r]) => r > 4.6 && !(face && Math.hypot(x - face[0], (y - face[1]) * 1.25) < 108));
}));
export const FlashFace: React.FC<{ at: Pt; s?: number; mood?: Mood }> = ({ at, s = 1, mood }) => <g transform={`translate(${at[0]} ${at[1]}) scale(${s})`}><CuteFace gap={42} r={21} blush="#ff9fd0" ink="#2a2160" mood={mood} /></g>;

/** Flash before the touch: one body however many limbs. The first limb is the one the light runs down widest. */
export const Flash: React.FC<{ id: string; limbs: (Limb | null)[]; face?: { at: Pt; s?: number; mood?: Mood }; minus?: boolean; children?: React.ReactNode }> = ({ id, limbs, face, minus = true, children }) => {
  const ls = limbs.filter((l): l is Limb => !!l);
  if (!ls.length) return null;
  // drawn thin limbs first, so the trunk lies over where they join
  const order = [...ls.slice(1), ls[0]];
  return (
    <WarmBolt id={id} parts={order.map(outline)} box={boxOf(ls)} spines={order.map((l) => l.p.map(([x, y]): Pt => [x, y]))} cores={order.map((l) => Math.max(...l.p.map((b) => b[2])) * 0.62)} minus={minus ? fullOf(ls, face?.at) : []}>
      {face ? <FlashFace {...face} /> : null}{children}
    </WarmBolt>
  );
};
/** The touch and after: `limbs` (only the way that got there) lit from `at`, `reach` units up the path. */
export const Blaze: React.FC<{ id: string; limbs: Limb[]; at: Pt; reach: number; face?: { at: Pt; s?: number; mood?: Mood } }> = ({ id, limbs, at, reach, face }) => (
  <BlazeBolt id={id} parts={limbs.map(outline)} at={at} reach={reach} box={boxOf(limbs, 200)}>{face ? <FlashFace {...face} /> : null}</BlazeBolt>
);

// --- the one lightning of the film, in pole-top units (sets.tsx, PoleTop) ---

/** Tip of Rodney's pole in pole-top units. His face is 150 below it. */
export const TIP: Pt = [610, 476];
export const TRUNK: Limb = { p: [[2010, -840, 130], [1730, -390, 120], [1900, -366, 110], [1650, 10, 104], [1800, 34, 98], [1604, 392, 96], [1776, 416, 92], [1650, 668, 60], [1734, 680, 48], [1662, 850, 0]] };
/** Lefty: her long left arm, joined to the trunk, his hand already over Rodney. */
export const LEFTY: Limb = { axis: "y", r: 13, p: [[1770, -90, 54], [1396, 62, 46], [1412, 4, 41], [1076, 168, 36], [1092, 118, 31], [852, 264, 25], [866, 224, 21], [738, 344, 0]] };
/** Two ways that go nowhere: the feel to the right (scene 7) and an old arm higher up. */
export const RIGHT: Limb = { r: 12, p: [[1800, 250, 46], [2010, 400, 33], [1950, 410, 27], [2076, 580, 0]] };
export const HIGH: Limb = { r: 12, p: [[1850, -480, 50], [2130, -300, 36], [2066, -290, 30], [2250, -90, 0]] };
export const FACE: Pt = [1712, 532];
/** What lights up: cloud to where the arm joins, the arm, and Rodney's spark. */
export const WAY: Limb[] = [
  { p: [[2010, -840, 130], [1730, -390, 120], [1900, -366, 110], [1700, -60, 76]] },
  { axis: "y", r: 13, p: [[1770, -90, 54], [1396, 62, 46], [1412, 4, 41], [1076, 168, 36], [1092, 118, 31], [852, 264, 28], [866, 224, 26], [728, 352, 20]] },
  { axis: "y", r: 6, p: [[800, 296, 20], [700, 380, 20], [716, 356, 18], [608, 474, 8]] },
];
/** The way from Rodney up to the cloud as points, for anything that runs along it. */
export const WAY_UP: Pt[] = [[610, 474], [716, 356], [852, 264], [1092, 118], [1076, 168], [1412, 4], [1396, 62], [1750, -90], [1900, -366], [1730, -390], [2010, -840]];
const DEAD_ENDS: Pt[][] = [[[1750, -90], [1800, 34], [1604, 392], [1776, 416], [1650, 668], [1734, 680], [1662, 850]], [[1790, 240], [2010, 400], [1950, 410], [2076, 580]], [[1850, -480], [2130, -300], [2066, -290], [2250, -90]]];

// --- real speed ------------------------------------------------------------

/** Six frames, and then she is gone. */
export const STRIKE_FRAMES = 6;
/** The sky's one soft brightening, 0..1: up in two frames, down over half a second. Feed it to `lit()` in sets.tsx. */
export const strikeGlow = (f: number, at: number) => (f < at ? 0 : ramp(f, at - 1, at + 2) * (1 - ramp(f, at + 3, at + 16)));
const poly = (p: Pt[]) => p.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
/** Flash as eyes see her: six frames, thin, no face. `way` is the path that lit; `ends` the dead ends. */
export const Strike: React.FC<{ id: string; f: number; at: number; way: Pt[]; ends?: Pt[][]; w?: number }> = ({ id, f, at, way, ends = [], w = 9 }) => {
  const i = Math.floor(f - at);
  if (i < 0 || i >= STRIKE_FRAMES) return null;
  const xs = way.map((p) => p[0]), ys = way.map((p) => p[1]), pad = w * 16;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={[0.8, 1, 1, 0.86, 0.6, 0.3][i]}>
      <defs><filter id={id} filterUnits="userSpaceOnUse" x={Math.min(...xs) - pad} y={Math.min(...ys) - pad} width={Math.max(...xs) - Math.min(...xs) + pad * 2} height={Math.max(...ys) - Math.min(...ys) + pad * 2}><feGaussianBlur stdDeviation={w * 2.6} /></filter></defs>
      <path d={poly(way)} stroke="#9fc4ff" strokeWidth={w * 6} opacity={0.75} filter={`url(#${id})`} />
      {ends.map((e, j) => <path key={j} d={poly(e)} stroke="#b9ccff" strokeWidth={w * 0.55} opacity={0.65} />)}
      <path d={poly(way)} stroke="#8fc0ff" strokeWidth={w * 2.1} /><path d={poly(way)} stroke="#ffffff" strokeWidth={w} />
    </g>
  );
};
/** The film's lightning at real speed, on Rodney's tip at `tip`; the same bends as slow time, smaller. */
export const strikeOn = (tip: Pt, kx = 0.5, ky = 0.42): { way: Pt[]; ends: Pt[][] } => {
  const m = ([x, y]: Pt): Pt => [tip[0] + (x - TIP[0]) * kx, tip[1] + (y - TIP[1]) * ky];
  return { way: WAY_UP.map(m), ends: DEAD_ENDS.map((e) => e.map(m)) };
};
/** A clear zigzag from (x, y) down, `h` tall: left, right, left again. For far flashes. */
export const zigzag = (x: number, y: number, h: number, lean = -0.12): Pt[] => ([[0, 0], [-0.17, 0.26], [0.05, 0.33], [-0.16, 0.62], [0.03, 0.69], [-0.12, 1]] as Pt[]).map(([a, b]) => [x + (a + lean * b) * h, y + b * h]);

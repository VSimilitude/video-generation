import React from "react";
import { DripArt, KidArt, RockArt, type Light, type Mood } from "../../lib/cute/cast";
import { groundY, Stand } from "../../lib/cute/lawn";
import { FONT, H, Layer, pop, ramp, rnd, W, type Cam, type Sky } from "../../lib/cute/stage";
import { Crackle, RodneyArt, type Pt } from "./cast";
import { BoomArt } from "./castMore";
import type { S } from "./engine";
import { Flash, HIGH, LEFTY, outline, RIGHT, Strike, strikeGlow, strikeOn, TRUNK, zigzag, type Limb } from "./flash";
import { MOUTHS } from "./mouths";
import { Bucket, Duck, mix, SPOT } from "./sets";
import { redraw } from "./sleep";

// What only the last act needs: Boom's voice as waves, a face that falls, Drip in her
// pail, the postcard, the glass Flash leaves in the sand, a museum, black glass, the kid in socks, one more storm,
// and the dark house.

// --- people ----------------------------------------------------------------

/** Boom's loudness now, as in BoomMotion: `v` is his mouth, `ring` dies away slower than it shuts. */
export const boomVoice = (s: S): { v: number; ring: number; open: number } => {
  const now = (f: number) => s.lines.find((q) => q.speaker === "boom" && f >= q.from && f < q.from + q.dur);
  const loud = (f: number) => { const l = now(f); return l ? Number(MOUTHS[l.key]?.[f - l.from + l.lead] ?? 0) / 9 : 0; };
  const v = loud(s.f);
  // "She heard me." is said with a very small mouth, and makes no waves at all
  if (now(s.f)?.key === "a3_44_boom") return { v: v * 0.2, ring: 0, open: v < 0.2 ? 0 : 0.1 + v * 0.2 };
  const ring = Math.max(v, ...[2, 4, 6, 8, 10].map((b) => loud(s.f - b) * (1 - b / 12)));
  return { v, ring, open: v < 0.12 ? 0 : 0.15 + v * 0.75 };
};
/** Rodney, who can look sorry: `sad` 0..1 lifts the inner ends of his brows and lets him sag. */
export const RodneyFelt: React.FC<{ id?: string; light: Light; mood: Mood; tie?: number; sad?: number }> = ({ id = "ro", light, mood, tie = -4, sad = 0 }) => {
  const [lx, ly] = mood.look ?? [0, 0], r = 19;
  return (
    <g transform={`translate(0 ${sad * 9}) rotate(${sad * 5} 0 116)`}>
      <RodneyArt id={id} light={light} tie={tie + sad * 16} mood={mood} />
      {sad > 0.02 ? <g transform={`translate(${lx * r * 0.45} ${14 + ly * r * 0.4})`} stroke="#2b2a4e" strokeWidth={5} strokeLinecap="round" fill="none" opacity={Math.min(1, sad * 2)}>{[-1, 1].map((k) => <path key={k} d={`M ${k * 58} ${-28 + sad * 4} Q ${k * 46} ${-33 - sad * 4} ${k * 31} ${-33 - sad * 10}`} />)}</g> : null}
    </g>
  );
};
/** Rock where he always is, with a mouth of his own to be slow with. */
export const RockIs: React.FC<{ light: Light; mood: Mood; sq?: number; x: number }> = ({ light, mood, sq = 0, x }) => (
  <Stand x={x} foot={98} s={1.05} dy={80} w={140} sq={sq}><RockArt id="r" light={light} mood={mood} /></Stand>
);
/** Drip in a pail of water at x; `up` 0..1 lifts her out of it. The pail's front is drawn over her. */
export const DripPail: React.FC<{ x: number; y?: number; s?: number; light: Light; mood: Mood; f: number; wave?: number; up?: number }> = ({ x, y = groundY(x) + 76, s = 1, light, mood, f, wave = 0, up = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx={56} ry={10} fill={light.shade} opacity={0.4} filter="url(#Lb5)" /><Bucket light={light} water />
    <g transform={`translate(0 ${-128 - up * 34 + Math.sin(f / 9) * 3}) scale(.5)`}><DripArt id="d" light={light} wave={wave} mood={mood} /></g>
    <clipPath id="pail4"><path d="M -80 -79 C -60 -62 60 -62 80 -79 V 20 H -80 Z" /></clipPath><g clipPath="url(#pail4)"><Bucket light={light} water /></g>
  </g>
);

type Arm = { x: number; y: number; bend?: number };
/**
 * The kid from behind, as KidArt, with arms and feet of their own: `left` and `right` are where the hands are,
 * `slide` moves the feet along the floor (never off it), `lift` picks one up, `socks` puts striped ones on, `hair`
 * 0..1 makes it stand on end.
 */
export const KidMoves: React.FC<{ id: string; light: Light; left: Arm; right: Arm; slide?: number; lift?: number; socks?: boolean; hair?: number; fingers?: boolean; point?: boolean; f: number }> = ({ id, light, left, right, slide = 0, lift = 0, socks, hair = 0, fingers, point, f }) => {
  let foot = -1;
  const arm = (k: 1 | -1, { x, y, bend = 0 }: Arm) => `M ${k * 50} 12 Q ${(k * 50 + x) / 2} ${(12 + y) / 2 + 16 + bend} ${x} ${y}`;
  const hand = (k: 1 | -1, { x, y }: Arm) => {
    const a = Math.atan2(y - 12, x - k * 50) * (180 / Math.PI);
    return <g key={k} transform={`translate(${x} ${y}) rotate(${a})`}><circle r={18} fill="#f3b58e" />{point && k > 0 ? <path d="M 6 2 H 40" stroke="#f3b58e" strokeWidth={13} strokeLinecap="round" /> : fingers ? [-34, 0, 34].map((q) => <path key={q} transform={`rotate(${q + Math.sin(f / 3 + q) * 7})`} d="M 10 0 H 30" stroke="#f3b58e" strokeWidth={10} strokeLinecap="round" />) : null}</g>;
  };
  return (
    <g>
      {/* on end: every hair away from every other */}
      {hair > 0.02 ? <g stroke="#7a4a35" strokeLinecap="round" fill="none">{Array.from({ length: 19 }, (_, i) => { const a = (-172 + i * 9.1) * (Math.PI / 180), n = 74 + hair * (52 + rnd(i, 121) * 46), w = Math.sin(f / 2.3 + i * 1.7) * 5 * hair, c = Math.cos(a), q = Math.sin(a); return <path key={i} d={`M ${c * 70} ${-92 + q * 70} Q ${c * (n - 22) - q * w * 2} ${-92 + q * (n - 22) + c * w * 2} ${c * n - q * w} ${-92 + q * n + c * w}`} strokeWidth={8.5 - (i % 3) * 1.5} />; })}</g> : null}
      {redraw(<KidArt id={id} light={light} up={0} />, (el) => {
        const q = el.props as { stroke?: string; cy?: number; r?: number };
        if (el.type === "g" && q.stroke === "#ef7468") return <g><g stroke="#ef7468" strokeWidth={34} strokeLinecap="round" fill="none"><path d={arm(-1, left)} /><path d={arm(1, right)} /></g>{hand(-1, left)}{hand(1, right)}</g>;
        if (el.type === "circle" && q.cy === 82) return <g />;
        if (el.type === "ellipse" && q.cy === 158) {
          const k = foot; foot = 1;
          const x = k * 32 + k * slide * 20, y = 158 - Math.max(0, k * lift) * 26;
          return socks ? <g transform={`translate(${x} ${y})`}><path d="M -19 -20 H 19 V 8 Q 34 6 42 14 Q 46 26 32 29 H -12 Q -24 28 -22 12 Z" fill="#ff9f8f" stroke="#c96a68" strokeWidth={4} strokeLinejoin="round" /><path d="M -19 -2 H 19 M -20 10 H 20" stroke="#fff6e6" strokeWidth={7} /></g> : <ellipse cx={x} cy={y} rx={30} ry={15} fill="#f3b58e" />;
        }
        return undefined;
      })}
    </g>
  );
};

// --- the postcard ----------------------------------------------------------

/** Twenty tallies in four gates of five: the start and the stroke of each. */
const TALLY = Array.from({ length: 20 }, (_, i) => { const g = Math.floor(i / 5), j = i % 5, x = 356 + (g % 2) * 134, y = -226 + Math.floor(g / 2) * 150; return j < 4 ? [x + j * 25, y, 3, 96] : [x - 16, y + 78, 112, -58]; });
/** A postcard from New York, middle at 0,0, 1280 x 840. `n` tallies are done; the pencil is on the next. */
export const Postcard: React.FC<{ n: number; pencil?: number }> = ({ n, pencil = 0 }) => {
  const i = Math.min(19, Math.floor(n)), u = Math.min(1, n - i), [tx, ty, dx, dy] = TALLY[i];
  return (
    <g>
      <rect x={-640} y={-420} width={1280} height={840} rx={18} fill="#1f1a4a" opacity={0.3} transform="translate(10 18)" /><rect x={-640} y={-420} width={1280} height={840} rx={18} fill="#fff6e2" />
      <defs><linearGradient id="PCs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f8fd8" /><stop offset="1" stopColor="#ffd9b4" /></linearGradient><linearGradient id="PCb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff1dc" /><stop offset=".55" stopColor="#e3d3d8" /><stop offset="1" stopColor="#a99cc4" /></linearGradient><clipPath id="PCc"><rect x={-600} y={-380} width={890} height={760} rx={10} /></clipPath></defs>
      <g clipPath="url(#PCc)">
        <rect x={-600} y={-380} width={890} height={760} fill="url(#PCs)" />
        <g fill="#fff" opacity={0.75}><path d="M -560 -230 q 30 -40 74 -16 q 34 -40 78 -4 q 40 -16 52 20 Z M 60 -120 q 26 -34 62 -14 q 30 -34 68 -4 q 34 -14 44 18 Z" /></g>
        {[0, 1].map((row) => Array.from({ length: 12 }, (_, k) => { const h = (row ? 120 : 210) + rnd(k, 8 + row) * (row ? 150 : 200), x = -616 + k * 80 + row * 34; return <g key={`${row}${k}`}><rect x={x} y={390 - h} width={76} height={h} fill={row ? ["#e58f8a", "#7d8fc8", "#f0b87c"][k % 3] : ["#9aa3d6", "#b59ccb"][k % 2]} />{Array.from({ length: 12 }, (_, j) => <rect key={j} x={x + 11 + (j % 3) * 21} y={406 - h + Math.floor(j / 3) * 30} width={11} height={16} rx={2} fill="#fff0c0" opacity={row ? 0.8 : 0.45} />)}</g>; }))}
        {/* the building. He is a building. */}
        <g fill="url(#PCb)" stroke="#8d83ae" strokeWidth={4}><rect x={-262} y={40} width={234} height={360} /><rect x={-240} y={-120} width={190} height={420} /><rect x={-216} y={-214} width={142} height={140} /><rect x={-192} y={-252} width={94} height={44} /><path d="M -172 -252 L -160 -300 H -130 L -118 -252 Z" /></g><path d="M -145 -298 V -364" stroke="#d9cfe0" strokeWidth={9} strokeLinecap="round" />
        {Array.from({ length: 60 }, (_, k) => <rect key={k} x={-225 + (k % 6) * 29} y={-100 + Math.floor(k / 6) * 46} width={13} height={26} rx={2} fill="#8d83ae" />)}{Array.from({ length: 8 }, (_, k) => <rect key={k} x={-200 + (k % 4) * 30} y={-196 + Math.floor(k / 4) * 44} width={12} height={24} rx={2} fill="#8d83ae" />)}
        <rect x={-600} y={300} width={890} height={90} fill="#ef7468" /><text x={-155} y={362} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={62} fill="#fff6e2">New York</text>
      </g>
      <text x={466} y={-290} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={54} fill="#6a5aa6" transform="rotate(-2 466 -290)">This year</text>
      <g stroke="#5a5570" strokeWidth={10} strokeLinecap="round">{TALLY.map(([x, y, a, b], k) => { const q = k < i ? 1 : k === i ? u : 0; return q <= 0.02 ? null : <path key={k} d={`M ${x} ${y} l ${a * q} ${b * q}`} />; })}</g>
      {n >= 20 ? <text x={466} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={170} fill="#ef7468" transform="rotate(-4 466 300)">20</text> : null}
      {pencil > 0.01 ? <g transform={`translate(${tx + dx * u + (1 - pencil) * 700} ${ty + dy * u + (1 - pencil) * 900}) rotate(${34 + Math.sin(n * 6.28) * 5})`}><path d="M 0 0 L -15 -42 H 15 Z" fill="#f3d9b0" /><path d="M 0 0 L -5 -14 H 5 Z" fill="#4a4560" /><rect x={-15} y={-250} width={30} height={209} fill="#ffc44d" /><rect x={-5} y={-250} width={10} height={209} fill="#ffdf8a" /><rect x={-16} y={-274} width={32} height={26} fill="#c9cfe6" /><rect x={-15} y={-306} width={30} height={34} rx={9} fill="#ff9fae" /></g> : null}
    </g>
  );
};

// --- the glass she leaves behind ---------------------------------------------

/** How far `x` is from `a` to `b`, 0..1, for shares of a whole (ramp is for frames). */
const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The broken end, where it is thickest, in her own units (flash.tsx). It goes down from here. */
const MOUTH: Pt = [2010, -840];
/** From the mouth to the last fingertip. */
const FAR = 1960;
/** A thin end of glass: from (x, y), `a` degrees round, with one kink in it like everything she does. */
const twig = (x: number, y: number, a: number, len: number, w: number, bend = 0.16): string => {
  const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), P = (u: number, v: number) => `${(x + c * u - s * v).toFixed(1)} ${(y + s * u + c * v).toFixed(1)}`, k = bend * len;
  return `M ${P(-w, -w)} L ${P(len * 0.5, k - w * 0.8)} L ${P(len * 0.56, k * 0.35 - w * 0.6)} L ${P(len, -w * 0.32)} L ${P(len, w * 0.32)} L ${P(len * 0.58, k * 0.35 + w * 0.7)} L ${P(len * 0.48, k + w * 0.8)} L ${P(-w, w)} Z`;
};
/** Little ends like fingers. Lefty's hand has five; the other ways end in a fork. */
const FINGERS: [number, number, number, number, number, number?][] = [
  [752, 326, 70, 104, 17, -0.14], [742, 334, 104, 132, 17], [732, 336, 134, 146, 17, -0.14], [726, 328, 164, 138, 17], [736, 314, 198, 104, 16, -0.14],
  [2062, 552, 34, 112, 15, -0.14], [2060, 560, 84, 104, 15],
  [2234, -112, 22, 108, 15], [2232, -106, 74, 116, 15, -0.14],
  [1470, -524, 150, 92, 13], [1520, -556, 96, 76, 12, -0.14], [1254, 392, 126, 88, 13, -0.14], [1430, 696, 74, 88, 13], [1650, 700, 150, 104, 18, -0.14],
];
/** Her, a little stouter, and with a few more of the ways she tried: `m` is how much stouter. */
const stout = (l: Limb, m: number, end = 0): Limb => ({ ...l, r: 24, p: l.p.map(([x, y, w], i): Limb["p"][number] => (i === l.p.length - 1 ? [x, y, end] : [x, y, w * m])) });
const GLASS: Limb[] = [
  { axis: "y", p: [[1850, -640, 44], [1630, -556, 34], [1644, -596, 30], [1462, -520, 0]] }, { axis: "x", p: [[1340, 60, 42], [1268, 250, 30], [1318, 258, 26], [1246, 410, 0]] }, { axis: "x", p: [[1640, 330, 46], [1482, 540, 34], [1536, 548, 28], [1428, 716, 0]] },
  stout(HIGH, 1.15), stout(RIGHT, 1.3), stout(LEFTY, 1.25, 20), stout(TRUNK, 1),
];
const GLASS_D = [...FINGERS.map((q) => twig(...q)), ...GLASS.map((l) => outline({ r: 18, ...l }))];
const SPINES = GLASS.map((l) => ({ d: l.p.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" "), w: Math.max(...l.p.map((b) => b[2])) }));
/** Along one long side of every slab: `o` -1..1 across it, `a` to `b` along it. */
const along = (o: number, a: number, b: number) => GLASS.flatMap((l) => l.p.slice(1).flatMap((q, j) => {
  const p = l.p[j]; const len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 120 || len < 0.95 * (p[2] + q[2])) return [];
  const at = (u: number): Pt => { const w = (p[2] + (q[2] - p[2]) * u) * o; return [p[0] + (q[0] - p[0]) * u + (l.axis === "y" ? 0 : w), p[1] + (q[1] - p[1]) * u + (l.axis === "y" ? w : 0)]; }, [A, B] = [at(a), at(b)];
  return [{ d: `M ${A[0].toFixed(1)} ${A[1].toFixed(1)} L ${B[0].toFixed(1)} ${B[1].toFixed(1)}`, w: (p[2] + q[2]) / 2 }];
}));
const SHINE = along(-0.5, 0.16, 0.66), SHINE2 = along(-0.5, 0.75, 0.82), BACKLIT = along(0.62, 0.3, 0.88);
/** Places all over it, for grains and glints; most of them on the side away from the light. */
const ON_GLASS: [number, number][] = Array.from({ length: 1000 }, (_, i): [number, number] => {
  const l = GLASS[rnd(i, 201) < 0.52 ? 6 : rnd(i, 201) < 0.74 ? 5 : Math.floor(rnd(i, 202) * 5)], ds = l.p.slice(1).map((b, j) => Math.hypot(b[0] - l.p[j][0], b[1] - l.p[j][1])), all = ds.reduce((a, b) => a + b, 0);
  let u = rnd(i, 203) * all, j = 0; while (j < ds.length - 1 && u > ds[j]) u -= ds[j++];
  const a = l.p[j], b = l.p[j + 1], k = u / ds[j], w = a[2] + (b[2] - a[2]) * k, off = (1 - 2 * Math.pow(rnd(i, 204), 1.7)) * w * 0.96;
  return [a[0] + (b[0] - a[0]) * k + (l.axis === "y" ? 0 : off), a[1] + (b[1] - a[1]) * k + (l.axis === "y" ? off : 0)];
});
const SAND = ["#fff3cf", "#c99a63", "#f0d19a", "#a87750", "#ffe6b2", "#dcb079"];
const Star: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => (k <= 0.02 ? null : <path transform={`translate(${x} ${y}) scale(${s * k}) rotate(${(1 - k) * 40})`} d="M 0 -10 Q 1 -1 10 0 Q 1 1 0 10 Q -1 1 -10 0 Q -1 -1 0 -10 Z" fill="#fff" />);
/**
 * A fulgurite, and it is her: the thick bolt and its arms on her own bends. Sandy and rough where it is thick, clearer
 * and clearer glass towards the ends, and smooth in the hole at the broken end. No face. `run` 0..1 sends one light
 * through it, from the hole to the fingertips.
 */
export const Fulgurite: React.FC<{ id: string; f: number; run?: number; /** 0..1, how much sun is on it. */ sun?: number }> = ({ id, f, run = 0, sun = 1 }) => {
  // the light comes in, and for a moment she is full of it; then it goes out at the ends
  const R = 60 + run * (FAR * 2 + 700), on = run > 0 && run < 1 ? Math.min(1, run / 0.08, (1 - run) / 0.1) : 0, tips = part(run, 0.4, 0.5) * (1 - part(run, 0.72, 0.95));
  const each = (p: React.SVGProps<SVGPathElement>) => GLASS_D.map((d, i) => <path key={i} d={d} strokeLinejoin="round" {...p} />);
  const field = { x: 300, y: -1200, width: 2400, height: 2500 }, stop = (d: number) => Math.min(0.995, Math.max(0, 1 - d / R));
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>{each({})}</clipPath>
        <filter id={`${id}r`} filterUnits="userSpaceOnUse" x={480} y={-960} width={2000} height={2020} colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="7" /><feDisplacementMap in="SourceGraphic" scale="17" xChannelSelector="R" yChannelSelector="G" /></filter>
        <filter id={`${id}b`} filterUnits="userSpaceOnUse" {...field}><feGaussianBlur stdDeviation="17" /></filter>
        <filter id={`${id}g`} filterUnits="userSpaceOnUse" {...field}><feGaussianBlur stdDeviation="50" /></filter>
        {/* sand up here, glass down there */}
        {([["f", ["#dba869", "#e3bf85", "#b9e2d6", "#c9fbf6"]], ["e", ["#8f5f45", "#a27551", "#3f8f9a", "#2f8fa6"]], ["d", ["#8a5550", "#9a6a58", "#3a8fa0", "#4aa6bd"]]] as const).map(([k, c]) => <radialGradient key={k} id={`${id}${k}`} gradientUnits="userSpaceOnUse" cx={MOUTH[0]} cy={MOUTH[1]} r={FAR}><stop offset="0" stopColor={c[0]} /><stop offset=".34" stopColor={c[1]} /><stop offset=".66" stopColor={c[2]} /><stop offset="1" stopColor={c[3]} /></radialGradient>)}
        <linearGradient id={`${id}h`} x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#173050" /><stop offset=".6" stopColor="#3f8f9c" /><stop offset="1" stopColor="#bdf5ec" /></linearGradient>
        <radialGradient id={`${id}l`} gradientUnits="userSpaceOnUse" cx={MOUTH[0]} cy={MOUTH[1]} r={R}><stop offset={stop(FAR + 700)} stopColor="#ffdf8a" stopOpacity="0" /><stop offset={stop(FAR + 100)} stopColor="#fff0c0" stopOpacity=".95" /><stop offset={stop(1100)} stopColor="#ffffff" /><stop offset={stop(140)} stopColor="#ffffff" /><stop offset="1" stopColor="#bcd4ff" stopOpacity="0" /></radialGradient>
      </defs>
      <g filter={`url(#${id}g)`} opacity={0.5 * sun}>{each({ fill: "#fff3cf", stroke: "#fff3cf", strokeWidth: 40 })}</g>
      {on > 0 ? <g filter={`url(#${id}g)`} opacity={on}>{each({ fill: `url(#${id}l)`, stroke: `url(#${id}l)`, strokeWidth: 110 })}</g> : null}
      <g filter={`url(#${id}r)`}>
        {each({ fill: "none", stroke: `url(#${id}e)`, strokeWidth: 15 })}
        {each({ fill: `url(#${id}f)` })}
        <g clipPath={`url(#${id}c)`}>
          {/* round, like a tube: dark away from the light, pale towards it */}
          <g fill="none" strokeLinejoin="round" filter={`url(#${id}b)`}>
            {each({ stroke: `url(#${id}d)`, strokeWidth: 46, opacity: 0.6 })}
            <g transform="translate(-14 -14)">{SPINES.map((s, i) => <path key={i} d={s.d} stroke="#fff6d8" strokeWidth={s.w * 0.95} opacity={0.85} />)}</g>
          </g>
          {ON_GLASS.map(([x, y], i) => { const far = ramp(Math.hypot(x - MOUTH[0], y - MOUTH[1]), 700, 1500); return <circle key={i} cx={x} cy={y} r={(3 + rnd(i, 205) ** 2 * 9) * (1 - 0.4 * far)} fill={SAND[i % 6]} opacity={0.95 - 0.6 * far} />; })}
        </g>
      </g>
      {/* where it is glass, it shines */}
      <g strokeLinecap="round" fill="none">{FINGERS.map(([x, y, a, l, w], i) => <path key={`f${i}`} transform={`translate(${x} ${y}) rotate(${a})`} d={`M ${l * 0.12} -4 Q ${l * 0.5} ${i % 2 ? 4 : -8} ${l * 0.86} -1`} stroke="#e6fffa" strokeWidth={w * 0.5} opacity={0.62} />)}{BACKLIT.map((q, i) => <path key={`b${i}`} d={q.d} stroke="#d8fff8" strokeWidth={q.w * 0.12} opacity={0.6} />)}{SHINE.map((q, i) => <path key={i} d={q.d} stroke="#fff" strokeWidth={q.w * 0.2} opacity={0.93} />)}{SHINE2.map((q, i) => <path key={`s${i}`} d={q.d} stroke="#fff" strokeWidth={q.w * 0.2} opacity={0.93} />)}</g>
      {on > 0 ? <g opacity={on}>{each({ fill: `url(#${id}l)`, stroke: `url(#${id}l)`, strokeWidth: 12 })}</g> : null}
      {/* the broken end: a rim, and smooth shining glass going down inside */}
      <g transform={`translate(${MOUTH[0]} ${MOUTH[1] + 2})`}>
        <path d={`M ${Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2, k = 1 + (rnd(i, 206) - 0.5) * 0.1; return `${(Math.cos(a) * 146 * k).toFixed(1)} ${(Math.sin(a) * 62 * k).toFixed(1)}`; }).join(" L ")} Z`} fill="#f6dcab" stroke="#8f5f45" strokeWidth={9} strokeLinejoin="round" />
        <ellipse rx={120} ry={46} fill="#eafffb" /><ellipse rx={99} ry={35} cy={2} fill={`url(#${id}h)`} /><path d="M -84 6 Q -58 32 6 34" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" /><path d="M 40 -22 Q 70 -16 80 -2" stroke="#dffcf6" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8} />
        {on > 0 ? <ellipse rx={118} ry={45} fill="#fff" opacity={on * (1 - part(run, 0.5, 0.75))} /> : null}
      </g>
      {/* it catches the sun, a glint here, a glint there */}
      {Array.from({ length: 18 }, (_, i) => { const [x, y] = ON_GLASS[i * 53 + 5], t = ((f + rnd(i, 207) * 64) % 64) / 18; return <Star key={i} x={x} y={y} s={6 + rnd(i, 208) * 4} k={t < 1 ? Math.sin(t * Math.PI) * sun : 0} />; })}
      {FINGERS.map(([x, y, a, l], i) => <Star key={`t${i}`} x={x + Math.cos((a * Math.PI) / 180) * l} y={y + Math.sin((a * Math.PI) / 180) * l} s={10} k={tips} />)}
      {sun < 1 ? <g opacity={0.6 * (1 - sun)}>{each({ fill: "#2f2a63", stroke: "#2f2a63", strokeWidth: 16 })}</g> : null}
    </g>
  );
};
/** The same shape while it is being made, in the sand. `reach` 0..1 how far down the light is, `heat` 1 white, 0.5 orange, 0 gone dark. */
const Melting: React.FC<{ id: string; f: number; reach: number; heat: number }> = ({ id, f, reach, heat }) => {
  if (reach <= 0.001) return null;
  const c = heat > 0.5 ? mix("#ff9a3c", "#ffffff", (heat - 0.5) * 2) : mix("#7a3f4c", "#ff9a3c", heat * 2), edge = heat > 0.5 ? mix("#ff7a35", "#a9cdff", (heat - 0.5) * 2) : mix("#5d3b48", "#ff7a35", heat * 2), k = Math.min(1, heat * 2.2), R = Math.max(1, reach * (FAR + 260));
  const each = (p: React.SVGProps<SVGPathElement>) => GLASS_D.map((d, i) => <path key={i} d={d} strokeLinejoin="round" {...p} />);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}q`} gradientUnits="userSpaceOnUse" cx={MOUTH[0]} cy={MOUTH[1]} r={R}><stop offset={Math.max(0, 1 - 240 / R)} stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id={`${id}k`} maskUnits="userSpaceOnUse" x={200} y={-1300} width={2700} height={2800}><rect x={200} y={-1300} width={2700} height={2800} fill={`url(#${id}q)`} /></mask>
        <filter id={`${id}a`} filterUnits="userSpaceOnUse" x={200} y={-1300} width={2700} height={2800}><feGaussianBlur stdDeviation="80" /></filter><filter id={`${id}e`} filterUnits="userSpaceOnUse" x={200} y={-1300} width={2700} height={2800}><feGaussianBlur stdDeviation="13" /></filter>
        <filter id={`${id}r`} filterUnits="userSpaceOnUse" x={200} y={-1300} width={2700} height={2800}><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="7" /><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G" /></filter>
      </defs>
      <g mask={`url(#${id}k)`}>
        <g filter={`url(#${id}a)`} opacity={0.85 * k}>{each({ fill: edge, stroke: edge, strokeWidth: 150 })}</g>
        {/* the grains round it go soft and shiny, and run together */}
        <g filter={`url(#${id}r)`}>{each({ fill: "none", stroke: mix("#c79a66", "#ffd9a0", k), strokeWidth: 54, opacity: 0.35 + 0.45 * k })}{each({ fill: edge, stroke: edge, strokeWidth: 20 })}{each({ fill: c })}</g>
        <g filter={`url(#${id}e)`} opacity={Math.max(0, heat * 1.4 - 0.2)}>{SPINES.map((s, i) => <path key={i} d={s.d} fill="none" stroke="#fffdf0" strokeWidth={s.w * 0.9} strokeLinejoin="round" strokeLinecap="round" />)}</g>
        {ON_GLASS.slice(0, 150).map(([x, y], i) => { const a = rnd(i, 211) * 6.283, d = 26 + rnd(i, 212) * 70, r = 8 + rnd(i, 213) * 10, o = 0.3 + 0.7 * k; return <g key={i} transform={`translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d + Math.sin(f / 9 + i) * 2 * k})`} opacity={o}><circle r={r} fill={mix("#d9ad74", "#ffc978", k)} /><circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.34} fill="#fff" opacity={0.95} /></g>; })}
      </g>
    </g>
  );
};

// --- a beach, and what is under it ----------------------------------------------

/** Where she goes in, on a stage where the sea is at 560 and the sand is cut along y 1000. */
export const GOES_IN: Pt = [2000, 1000];
/** From her units to the beach's, with the hole where she went in. */
const IN_SAND = `translate(${GOES_IN[0] - MOUTH[0] * 0.5} ${GOES_IN[1] - MOUTH[1] * 0.5}) scale(.5)`;
const wavy = (y: number, a: number, k: number) => Array.from({ length: 121 }, (_, i) => `L ${-1000 + i * 50} ${(y + Math.sin(i * 0.3 + k) * a + Math.sin(i * 0.77 + k * 2) * a * 0.5).toFixed(1)}`).join(" ");
const CRUMBS = Array.from({ length: 1300 }, (_, i) => ({ x: 900 + rnd(i, 221) * 1900, y: 1014 + rnd(i, 222) * 960, r: 2.5 + rnd(i, 223) ** 2 * 7, c: i % 5 }));
const SandFace: React.FC = React.memo(() => (
  <g>
    <rect x={-1000} y={996} width={6000} height={1400} fill="#e8bf83" />
    {([[1086, 12, 1, "#d8a56a"], [1300, 26, 2, "#c58e5c"], [1330, 26, 2, "#b67d56"], [1590, 30, 4, "#97644f"], [1800, 24, 6, "#7c5049"]] as const).map(([y, a, k, c]) => <path key={y} d={`M -1000 2400 ${wavy(y, a, k)} L 5000 2400 Z`} fill={c} />)}
    {CRUMBS.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={["#fff0cb", "#8d5f4c", "#f3d199", "#b07b55", "#ffe2ac"][c.c]} opacity={0.62} />)}
    {/* shells, and stones */}
    {([[1290, 1210, -20, "#ffd9d0"], [2330, 1420, 30, "#fff0dc"], [1470, 1720, 12, "#f3c4c8"], [2420, 1140, -8, "#fff0dc"]] as const).map(([x, y, a, c]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M 0 30 C -52 14 -50 -36 0 -40 C 50 -36 52 14 0 30 Z" fill={c} stroke="#a86f62" strokeWidth={5} /><path d="M 0 28 V -36 M -4 28 L -28 -24 M 4 28 L 28 -24" stroke="#c98f80" strokeWidth={4} fill="none" /></g>)}
    {([[1180, 1500, 46], [2520, 1640, 62], [2240, 1770, 38], [1230, 1850, 54]] as const).map(([x, y, r]) => <g key={y}><ellipse cx={x} cy={y} rx={r * 1.3} ry={r} fill="#8a7690" /><ellipse cx={x - r * 0.3} cy={y - r * 0.4} rx={r * 0.6} ry={r * 0.25} fill="#b7a3b8" /></g>)}
  </g>
));
const TOPSAND = Array.from({ length: 420 }, (_, i) => ({ x: -200 + rnd(i, 231) * 4400, y: 800 + rnd(i, 232) ** 0.8 * 1100, r: 3 + rnd(i, 233) * 5, c: i % 2 }));
/** `open` 0..1 lets the front of the beach slide away, like a slice of cake, and we look at the side of what is left. */
export const Beach: React.FC<{ f: number; cam: Cam; sky: Sky; open: number; at: number; reach: number; heat: number; /** 0..1, how dark it has got. */ night: number }> = ({ f, cam, sky, open, at, reach, heat, night }) => {
  const sand = mix("#efcf9b", sky.shade, 0.2), low = mix("#d9ae78", sky.shade, 0.24), d = open * 1150, strike = strikeOn(GOES_IN, 0.62, 0.98), dead = strike.ends.filter((e) => e.every(([, y]) => y < 700)), hot = Math.min(1, heat * 2) * part(reach, 0, 0.2);
  const bank = (y: number, c: string, k: number) => <g fill={c}><rect x={-1400} y={-1600} width={6800} height={1600 + y} />{Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={-1300 + i * 260 + Math.sin(f / 80 + i) * 9} cy={y + rnd(i, k) * 46} rx={190 + rnd(i, k + 1) * 90} ry={80 + rnd(i, k + 2) * 40} />)}</g>;
  return (
    <Layer cam={cam}>
      <defs>
        <linearGradient id="BEs" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="560"><stop offset="0" stopColor={sky.top} /><stop offset=".55" stopColor={sky.mid} /><stop offset="1" stopColor={sky.low} /></linearGradient>
        <linearGradient id="BEw" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="800"><stop offset="0" stopColor={sky.seaA} /><stop offset="1" stopColor={sky.seaB} /></linearGradient>
        <filter id="BEb" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="30" /></filter><linearGradient id="BEd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#e3bd85", sky.shade, 0.3)} /><stop offset="1" stopColor={sand} stopOpacity="0" /></linearGradient>
        <linearGradient id="BEg" gradientUnits="userSpaceOnUse" x1="0" y1="780" x2="0" y2="1700"><stop offset="0" stopColor={sand} /><stop offset="1" stopColor={low} /></linearGradient>
      </defs>
      <rect x={-1400} y={-1600} width={6800} height={2200} fill="url(#BEs)" />
      {bank(-210, mix(sky.top, sky.mid, 0.7), 241)}{bank(-300, mix(sky.top, sky.mid, 0.4), 245)}
      <path d="M -1400 562 V 520 Q -900 440 -420 500 Q -60 520 260 562 Z" fill={mix(sky.hillA, sky.mid, 0.45)} />
      <rect x={-1400} y={560} width={6800} height={300} fill="url(#BEw)" />
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M ${-300 + rnd(i, 251) * 4500 + Math.sin(f / 26 + i) * 16} ${584 + rnd(i, 252) * 160} q 26 -12 52 0 q 26 12 52 0`} stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.26} />)}
      {/* small waves coming in and going out */}
      <path d={`M -1000 2400 ${wavy(782 + Math.sin(f / 34) * 12, 15, 0)} L 5000 2400 Z`} fill="#fff4ea" opacity={0.85} /><path d={`M -1000 2400 ${wavy(800 + Math.sin(f / 34) * 12, 15, 0.2)} L 5000 2400 Z`} fill={mix(sand, sky.shade, 0.16)} /><path d={`M -1000 2400 ${wavy(826, 13, 0.4)} L 5000 2400 Z`} fill="url(#BEg)" />
      {open > 0.002 ? <g><g clipPath="url(#BEc)"><clipPath id="BEc"><rect x={-1000} y={994} width={6000} height={1500} /></clipPath>
        <SandFace /><rect x={-1000} y={996} width={6000} height={1400} fill="#241c4c" opacity={0.28 + 0.2 * hot + 0.3 * night} />
        <g transform={IN_SAND}><Melting id="ml" f={f} reach={reach} heat={heat} /></g></g>
        <path d={`M -1000 1000 ${wavy(998, 3, 3)}`} stroke={mix("#fff0c8", sky.shade, 0.15)} strokeWidth={13} fill="none" />
        <ellipse cx={GOES_IN[0]} cy={GOES_IN[1] - 4} rx={76} ry={17} fill={mix("#7a4a4a", "#fff3cf", hot)} /></g> : null}
      {/* the slice that goes */}
      <g transform={`translate(0 ${d})`}><path d={`M -1000 2600 ${wavy(998, open > 0.002 ? 3 : 0, 3)} L 5000 2600 Z`} fill="url(#BEg)" />{open > 0.002 ? <path d={`M -1000 1000 ${wavy(998, 3, 3)}`} stroke="#fff0c8" strokeWidth={9} fill="none" opacity={0.6} /> : null}</g>
      {TOPSAND.map((t, i) => { const y = t.y > 1000 ? t.y + d : t.y; return y > 1000 && y < 1000 + d ? null : <circle key={i} cx={t.x} cy={y} r={t.r} fill={t.c ? mix("#fff3d0", sky.shade, 0.12) : low} opacity={0.6} />; })}
      {([[1350, 900, 0.9], [2760, 940, 1.1], [700, 1240, 1.5]] as const).map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y > 1000 ? y + d : y}) scale(${s})`}><path d="M 0 22 C -40 10 -38 -28 0 -31 C 38 -28 40 10 0 22 Z" fill={mix("#ffe2d6", sky.shade, 0.15)} stroke={low} strokeWidth={4} /><path d="M 0 20 V -28 M -3 20 L -21 -18 M 3 20 L 21 -18" stroke={low} strokeWidth={3.5} /></g>)}
      <Strike id="kb" f={f} at={at} way={strike.way} ends={dead} w={11} />
      {f >= at && f < at + 20 ? <ellipse cx={GOES_IN[0]} cy={GOES_IN[1]} rx={330} ry={60} fill="#e6ecff" opacity={0.7 * strikeGlow(f, at)} filter="url(#BEb)" /> : null}
      {/* grass on the dunes at either side */}
      {([[120, 940, 1], [3560, 980, 1.2]] as const).map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M -560 170 Q -200 -90 80 -20 Q 320 40 520 170 Z" fill="url(#BEd)" />{Array.from({ length: 24 }, (_, i) => <path key={i} transform={`translate(${-330 + i * 27} ${20 - Math.sin(i / 7.6) * 60}) rotate(${-14 + rnd(i, 261) * 34 + Math.sin(f / 24 + i * 0.4) * 5})`} d="M 0 20 Q 4 -50 16 -96" stroke={mix("#7fa07a", sky.shade, 0.3)} strokeWidth={7} strokeLinecap="round" fill="none" />)}</g>)}
      {night > 0.01 ? <rect x={-1400} y={-1600} width={6800} height={4400} fill="#15163f" opacity={0.6 * night} /> : null}
    </Layer>
  );
};

// --- digging it up ---------------------------------------------------------------

const DIGSAND = Array.from({ length: 520 }, (_, i) => ({ x: rnd(i, 271) * 1960 - 20, y: rnd(i, 272) * 1100, r: 2.5 + rnd(i, 273) ** 2 * 7, c: i % 4 }));
const DigSand: React.FC = React.memo(() => <g>{DIGSAND.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={["#fff4d2", "#c98f60", "#ffe6b4", "#dba970"][s.c]} opacity={0.7} />)}</g>);
/** Frames one stroke of the brush takes, there or back. */
export const STROKE = 19;
/** Morning, close to the sand: a brush clears it away, stroke by stroke. Something is under there. Nothing is shown but the lie of it. */
export const Dig: React.FC<{ f: number; from: number; to: number }> = ({ f, from, to }) => {
  const n = (f - from) / STROKE, all = (to - from) / STROKE, i = Math.max(0, Math.min(all, n)), done = i / all, seg = Math.floor(i), u = i - seg, e = u * u * (3 - 2 * u), k = seg % 2 ? 1 - e : e, going = n > 0 && n < all, dir = going ? (seg % 2 ? -1 : 1) : 0, quick = going ? Math.sin(u * Math.PI) : 0;
  const row = Math.min(all - 1, seg) + (going ? e * 0.6 : 0), bx = 470 + k * 860, by = 360 + (row / all) * 330 - Math.sin(k * Math.PI) * 60, away = ramp(f, to + 4, to + 26);
  const ridge = "M 380 420 L 760 560 L 730 500 L 1130 640 L 1090 575 L 1500 720";
  return (
    <g>
      <defs>
        <radialGradient id="DGs" cx=".36" cy=".2" r="1"><stop offset="0" stopColor="#ffeec2" /><stop offset=".5" stopColor="#f0cb90" /><stop offset="1" stopColor="#c08a62" /></radialGradient>
        <filter id="DGb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16" /></filter><filter id="DGc" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="34" /></filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#DGs)" />
      {Array.from({ length: 9 }, (_, j) => <path key={j} d={`M -40 ${70 + j * 128} q 250 -46 500 0 q 250 46 500 0 q 250 -46 500 0 q 250 46 500 0`} stroke="#d39f6c" strokeWidth={9} fill="none" opacity={0.3} />)}
      <DigSand />
      {/* the hollow they are making: deeper and darker, with what came out of it heaped along the edge */}
      <g opacity={part(done, 0, 0.35)}><ellipse cx={945} cy={560} rx={700} ry={300 + 40 * done} fill="#fff0c4" opacity={0.75} filter="url(#DGc)" /><ellipse cx={945} cy={568} rx={620} ry={235 + 40 * done} fill="#a9744f" opacity={0.3 + 0.45 * done} filter="url(#DGc)" /></g>
      <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={part(done, 0.3, 1) * 0.5} filter="url(#DGb)"><path d={ridge} stroke="#7d5046" strokeWidth={104} transform="translate(16 30)" opacity={0.75} /><path d={ridge} stroke="#edc68c" strokeWidth={90} /><path d={ridge} stroke="#fff0c6" strokeWidth={28} transform="translate(-6 -22)" opacity={0.85} /></g>
      {/* what the brush throws up */}
      {Array.from({ length: 90 }, (_, j) => { const b = Math.floor(j / 15), t = f - from - (b + 0.35 + rnd(j, 281) * 0.5) * STROKE; if (b >= all || t < 0 || t > 20) return null; const s = b % 2 ? -1 : 1, q = t / 20, x0 = 470 + (b % 2 ? 1 - 0.5 : 0.5) * 860 + (rnd(j, 282) - 0.5) * 620; return <circle key={j} cx={x0 + s * q * (120 + rnd(j, 283) * 200)} cy={360 + ((b + 0.4) / all) * 330 + 60 - Math.sin(q * Math.PI) * (40 + rnd(j, 284) * 90)} r={4 + rnd(j, 285) * 8} fill={j % 3 ? "#ffe9ba" : "#c98f60"} opacity={1 - q * q} />; })}
      {/* the bucket is coming too, and somebody in it */}
      <g transform="translate(1660 330) rotate(6) scale(1.75)"><ellipse rx={66} ry={12} fill="#8a5a50" opacity={0.4} /><g transform="translate(0 -96) scale(1.05)"><Duck look={-0.8} /></g><clipPath id="dgp"><path d="M -80 -79 C -60 -62 60 -62 80 -79 V 20 H -80 Z" /></clipPath><g clipPath="url(#dgp)"><Bucket light={{ x: -0.7, y: -0.7, shade: "#5a4a86", rim: "#fff3cf", k: 0.8 }} /></g></g>
      <g transform="translate(210 330) rotate(-14)"><ellipse cx={6} cy={6} rx={80} ry={18} fill="#8a5a50" opacity={0.35} /><path d="M 0 -210 V -70" stroke="#c98d5a" strokeWidth={24} strokeLinecap="round" /><path d="M -34 -222 H 34" stroke="#c98d5a" strokeWidth={26} strokeLinecap="round" /><path d="M -58 -84 H 58 V 0 Q 0 16 -58 0 Z" fill="#e8475f" stroke="#a82a48" strokeWidth={7} strokeLinejoin="round" /><path d="M -34 -66 V -10" stroke="#ff9aa8" strokeWidth={10} strokeLinecap="round" /></g>
      <Star x={1118} y={602} s={13} k={f > to - 6 && f < to + 16 ? Math.sin(((f - to + 6) / 22) * Math.PI) : 0} />
      {/* the kid's hand, and a soft brush */}
      <g transform={`translate(${bx + away * 700} ${by + away * 700})`}>
        <ellipse cx={26} cy={86} rx={92} ry={20} fill="#8a5a50" opacity={0.3} />
        <path d="M 178 -34 Q 420 130 860 760 L 1160 1260" stroke="#ef7468" strokeWidth={150} strokeLinecap="round" fill="none" /><path d="M 178 -34 Q 250 12 300 66" stroke="#d95f58" strokeWidth={26} strokeLinecap="round" fill="none" opacity={0.6} transform="translate(-40 62)" />
        <g transform={`rotate(${24 + dir * quick * 9})`}><rect x={-26} y={-230} width={52} height={190} rx={24} fill="#c98d5a" stroke="#9a6440" strokeWidth={6} /><rect x={-48} y={-62} width={96} height={42} rx={8} fill="#c9cfe6" stroke="#8b93b8" strokeWidth={5} />{Array.from({ length: 9 }, (_, j) => <path key={j} d={`M ${-40 + j * 10} -20 Q ${-44 + j * 11} 30 ${-50 + j * 12.5 - dir * quick * 44} ${82 - Math.abs(j - 4) * 3}`} stroke={j % 2 ? "#fff0d0" : "#e8cda0"} strokeWidth={14} strokeLinecap="round" fill="none" />)}</g>
        <g transform={`translate(66 -122) rotate(${24 + dir * quick * 9})`}><ellipse cx={34} cy={10} rx={76} ry={66} fill="#f3b58e" />{[-38, -4, 30].map((y, j) => <path key={y} d={`M 20 ${y} H ${-52 + j * 5}`} stroke="#f3b58e" strokeWidth={36} strokeLinecap="round" />)}{[-21, 13].map((y) => <path key={y} d={`M -38 ${y} H 6`} stroke="#d98f6e" strokeWidth={5} strokeLinecap="round" />)}</g>
      </g>
    </g>
  );
};

// --- and there she is --------------------------------------------------------------

/** 1920 x 1080 of early morning, and the glass held up into it. `up` 0..1 lifts it, `run` 0..1 sends the light through. */
export const Reveal: React.FC<{ f: number; up: number; run: number }> = ({ f, up, run }) => {
  const y = (1 - up) * 900, L: Light = { x: -0.7, y: -0.7, shade: "#4c3a78", rim: "#fff0c0", k: 0.9 }, glow = run > 0 && run < 1 ? Math.sin(run * Math.PI) : 0;
  // the kid holds her by both arms
  const hands: [Pt, Pt][] = [[[742, 600], [850, 1110]], [[1212, 728], [1140, 1110]]];
  return (
    <g>
      <defs>
        <linearGradient id="RVs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c3a7c" /><stop offset=".45" stopColor="#3f78b0" /><stop offset=".78" stopColor="#eeb09c" /><stop offset="1" stopColor="#ffd9a0" /></linearGradient>
        <radialGradient id="RVg" gradientUnits="userSpaceOnUse" cx={1000} cy={430} r={820}><stop offset="0" stopColor="#d8f6ee" stopOpacity=".7" /><stop offset=".5" stopColor="#8fd0d8" stopOpacity=".25" /><stop offset="1" stopColor="#8fd0d8" stopOpacity="0" /></radialGradient>
        <linearGradient id="RVr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c9" stopOpacity=".5" /><stop offset="1" stopColor="#fff3c9" stopOpacity="0" /></linearGradient>
        <radialGradient id="RVv" gradientUnits="userSpaceOnUse" cx={980} cy={500} r={1180}><stop offset=".5" stopColor="#152a58" stopOpacity="0" /><stop offset="1" stopColor="#152a58" stopOpacity=".6" /></radialGradient>
        <filter id="RVb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#RVs)" />
      <g filter="url(#RVb)"><rect x={-60} y={900} width={2040} height={90} fill="#5f9fb4" /><path d="M -60 968 Q 500 930 1000 962 T 1980 950 V 1140 H -60 Z" fill="#f2cc92" /></g>
      {/* light from the upper left; whose it is, is not in the picture */}
      <g filter="url(#RVb)">{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-260 + i * 230} -40 L ${-120 + i * 230} -40 L ${1180 + i * 330} 1120 L ${760 + i * 330} 1120 Z`} fill="url(#RVr)" opacity={0.34 + 0.12 * Math.sin(f / 23 + i * 2)} />)}</g>
      <rect width={1920} height={1080} fill="url(#RVv)" /><rect width={1920} height={1080} fill="url(#RVg)" opacity={up * (0.8 + 0.5 * glow)} />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(rnd(i, 291) * 1990 + f * (0.3 + rnd(i, 292) * 0.5)) % 1960} cy={rnd(i, 293) * 1000 + Math.sin(f / 30 + i) * 14} r={3 + rnd(i, 294) * 6} fill="#fff6d8" opacity={0.2 + 0.3 * Math.sin(f / 17 + i * 1.9) ** 2} />)}
      <g transform={`translate(0 ${y + Math.sin(f / 26) * 4})`}>
        <g transform={`rotate(${(1 - up) * -9 + Math.sin(f / 37) * 0.7} 1000 1100)`}>
          {hands.map(([[hx, hy], [sx, sy]], i) => <path key={i} d={`M ${sx} ${sy} Q ${hx + (i ? 46 : -46)} ${(hy + sy) / 2 + 60} ${hx} ${hy + 14}`} stroke="#ef7468" strokeWidth={82} strokeLinecap="round" fill="none" />)}
          {hands.map(([[hx, hy], [sx, sy]], i) => <path key={`h${i}`} d={`M ${sx - 26} ${sy} Q ${hx + (i ? 20 : -72)} ${(hy + sy) / 2 + 60} ${hx - 24} ${hy + 60}`} stroke="#ffb3a4" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.7} />)}
          {hands.map(([[hx, hy]], i) => <circle key={i} cx={hx} cy={hy} r={46} fill="#f3b58e" />)}
          <g transform="translate(213 480) scale(.5)"><Fulgurite id="fg" f={f} run={run} sun={part(up, 0.45, 0.95)} /></g>
          {/* fingers, round her arms */}
          {hands.map(([[hx, hy]], i) => <g key={i} transform={`translate(${hx} ${hy}) rotate(${i ? 20 : -22})`} stroke="#f3b58e" strokeWidth={25} strokeLinecap="round">{[-28, 0, 28].map((x) => <path key={x} d={`M ${x} 8 V -34`} />)}{[-14, 14].map((x) => <path key={x} d={`M ${x} -28 V -4`} stroke="#d98f6e" strokeWidth={4} />)}</g>)}
          <g transform="translate(1000 1392) scale(2.3)"><KidArt id="rk" light={L} up={0} /></g>
        </g>
      </g>
      {glow > 0 ? <rect width={1920} height={1080} fill="#fff3cf" opacity={0.1 * glow} /> : null}
    </g>
  );
};
/** That picture, on a card: `k` 0 fills the screen with it, 1 has it small and a little crooked, beside Rodney. */
export const RevealCard: React.FC<React.PropsWithChildren<{ k: number; x: number; y: number; s: number; rot: number }>> = ({ k, x, y, s, rot, children }) => {
  const b = 46 * k, z = 1 + (s - 1) * k;
  return (
    <g transform={`translate(${960 + (x - 960) * k} ${540 + (y - 540) * k}) rotate(${rot * k}) scale(${z}) translate(-960 -540)`}>
      {k > 0.001 ? <><rect x={-b} y={-b} width={1920 + b * 2} height={1080 + b * 2} rx={30} fill="#1f1a4a" opacity={0.3} transform="translate(16 28)" /><rect x={-b} y={-b} width={1920 + b * 2} height={1080 + b * 2} rx={30} fill="#fff6e2" /></> : null}
      <clipPath id="RCc"><rect width={1920} height={1080} rx={16 * k} /></clipPath><g clipPath="url(#RCc)">{children}</g>
    </g>
  );
};

// --- a museum ------------------------------------------------------------------------

/** Where the glass stands in its case. */
export const CASE: Pt = [1130, 560];
/** A quiet room. `flash` is the frame she goes by outside, and nobody turns round. */
export const Museum: React.FC<{ f: number; cam: Cam; flash: number; name: number }> = ({ f, cam, flash, name }) => {
  const g = strikeGlow(f, flash), L: Light = { x: 0.5, y: -0.8, shade: "#2a2360", rim: "#ffe9c0", k: 0.9 }, toes = 0.5 + 0.5 * Math.sin(f / 13), W1: [number, number, number, number] = [250, 120, 360, 470];
  const post = (x: number) => <g key={x} transform={`translate(${x} 1000)`}><ellipse rx={54} ry={13} fill="#1c1a48" opacity={0.5} /><ellipse rx={44} ry={11} cy={-4} fill="#b98235" /><path d="M 0 -6 V -116" stroke="#d9a24a" strokeWidth={17} strokeLinecap="round" /><path d="M -4 -12 V -110" stroke="#ffe6a6" strokeWidth={5} strokeLinecap="round" /><circle cy={-130} r={20} fill="#ffcf6b" /><circle cx={-6} cy={-136} r={6} fill="#fff3cf" /></g>;
  return (
    <Layer cam={cam}>
      <defs>
        <linearGradient id="MUw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2a63" /><stop offset="1" stopColor="#4f4588" /></linearGradient>
        <linearGradient id="MUo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#232152", "#7f8bd0", g)} /><stop offset=".72" stopColor={mix("#6d5596", "#aeb8ee", g)} /><stop offset="1" stopColor={mix("#b57f9c", "#cfd6f8", g)} /></linearGradient>
        <radialGradient id="MUs" gradientUnits="userSpaceOnUse" cx={CASE[0]} cy={CASE[1] - 40} r={560}><stop offset="0" stopColor="#ffeec2" stopOpacity=".62" /><stop offset=".5" stopColor="#ffdf9a" stopOpacity=".2" /><stop offset="1" stopColor="#ffdf9a" stopOpacity="0" /></radialGradient>
        <linearGradient id="MUb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3cf" stopOpacity=".5" /><stop offset="1" stopColor="#fff3cf" stopOpacity=".05" /></linearGradient>
        <clipPath id="MUc"><path d={`M ${W1[0]} ${W1[1] + W1[3]} V ${W1[1] + 170} A 180 170 0 0 1 ${W1[0] + W1[2]} ${W1[1] + 170} V ${W1[1] + W1[3]} Z`} /></clipPath>
      </defs>
      <rect x={-600} y={-700} width={3200} height={1560} fill="url(#MUw)" /><rect x={-600} y={850} width={3200} height={900} fill="#6b4a62" /><rect x={-600} y={820} width={3200} height={34} fill="#3a3270" />
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M ${960 + (i - 7) * 190} 854 L ${960 + (i - 7) * 420} 1500`} stroke="#573a56" strokeWidth={5} />)}
      {/* the window */}
      <g clipPath="url(#MUc)"><rect x={W1[0]} y={W1[1]} width={W1[2]} height={W1[3]} fill="url(#MUo)" /><path d={`M ${W1[0]} 520 Q 380 470 470 510 T 620 500 V 600 H ${W1[0]} Z`} fill={mix("#2b4a63", "#7d9cc0", g)} /><Strike id="mk" f={f} at={flash} way={zigzag(478, 262, 236)} w={4.5} /></g>
      <path d={`M ${W1[0]} ${W1[1] + W1[3]} V ${W1[1] + 170} A 180 170 0 0 1 ${W1[0] + W1[2]} ${W1[1] + 170} V ${W1[1] + W1[3]} Z M ${W1[0] + W1[2] / 2} ${W1[1]} V ${W1[1] + W1[3]} M ${W1[0]} 380 H ${W1[0] + W1[2]}`} fill="none" stroke="#8a78b8" strokeWidth={17} strokeLinejoin="round" /><rect x={W1[0] - 34} y={W1[1] + W1[3]} width={W1[2] + 68} height={26} rx={10} fill="#9d8bc8" />
      {/* on the wall, in a gold frame, with a lamp of its own: a bucket */}
      <g transform="translate(1660 420)"><rect x={-130} y={-150} width={260} height={300} rx={10} fill="#d9a24a" /><rect x={-104} y={-124} width={208} height={248} fill="#6f86a8" /><rect x={-104} y={44} width={208} height={80} fill="#a9806a" /><g transform="translate(0 82) scale(1.05)"><Bucket light={L} /></g><rect x={-130} y={-150} width={260} height={300} rx={10} fill="none" stroke="#ffdf95" strokeWidth={6} /></g>
      {/* the case, its lamp, the cushion, and her */}
      <path d={`M ${CASE[0] - 90} ${-280} L ${CASE[0] - 330} 760 H ${CASE[0] + 330} L ${CASE[0] + 90} -280 Z`} fill="url(#MUb)" opacity={0.5} /><rect x={CASE[0] - 700} y={-300} width={1400} height={1300} fill="url(#MUs)" />
      <ellipse cx={CASE[0]} cy={1000} rx={330} ry={34} fill="#1c1a48" opacity={0.45} />
      <path d={`M ${CASE[0] - 232} 760 H ${CASE[0] + 232} L ${CASE[0] + 250} 1000 H ${CASE[0] - 250} Z`} fill="#8d6a96" /><path d={`M ${CASE[0] - 262} 742 H ${CASE[0] + 262} V 778 H ${CASE[0] - 262} Z`} fill="#b48fb4" />
      <g transform={`translate(${CASE[0]} 742)`}><path d="M -176 -4 C -196 -50 -170 -66 -120 -60 Q 0 -40 120 -60 C 170 -66 196 -50 176 -4 Q 0 12 -176 -4 Z" fill="#d8435f" /><path d="M -150 -46 Q 0 -22 150 -46" stroke="#ff8fa0" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.8} />{[-182, 182].map((x) => <circle key={x} cx={x} cy={-12} r={13} fill="#ffcf6b" />)}</g>
      <g transform={`translate(${CASE[0] + 32} 704) rotate(-3) scale(.25) translate(-1662 -850)`}><Fulgurite id="fm" f={f} /></g>
      <rect x={CASE[0] - 240} y={150} width={480} height={592} rx={16} fill="#dff3ff" opacity={0.1} /><rect x={CASE[0] - 240} y={150} width={480} height={592} rx={16} fill="none" stroke="#e8f4ff" strokeWidth={8} opacity={0.75} /><path d={`M ${CASE[0] - 200} 420 L ${CASE[0] - 120} 190 M ${CASE[0] - 196} 520 L ${CASE[0] - 80} 190`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.3} />
      {g > 0 ? <rect x={CASE[0] - 240} y={150} width={480} height={592} rx={16} fill="#dfe6ff" opacity={0.12 * g} /> : null}
      <g opacity={ramp(f, name, name + 14)}><rect x={CASE[0] - 172} y={800} width={344} height={74} rx={10} fill="#ffcf6b" stroke="#b98235" strokeWidth={6} /><text x={CASE[0]} y={854} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} letterSpacing={3} fill="#5a3a86">FULGURITE</text></g>
      {/* the kid, on tiptoe, in front of the rope; the duck may look too */}
      <g transform={`translate(700 ${1010 - 16 * toes}) scale(1.5) translate(0 -170)`}><ellipse cy={172 + 10 * toes} rx={82} ry={13} fill="#1c1a48" opacity={0.5} /><KidMoves id="mu" f={0} light={L} left={{ x: -92, y: 70 }} right={{ x: 92, y: 46, bend: 14 }} /><g transform="translate(112 30) scale(.95)"><Duck look={0.8} /></g><circle cx={96} cy={52} r={17} fill="#f3b58e" /></g>
      <path d="M 862 880 Q 1130 1010 1398 880" stroke="#c23552" strokeWidth={20} fill="none" strokeLinecap="round" /><path d="M 870 876 Q 1130 1002 1390 876" stroke="#ff8fa0" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />{[862, 1398].map(post)}
    </Layer>
  );
};

// --- Ember makes glass, too -------------------------------------------------------------

/** Black glass, about 210 across, 0,0 in its middle, with whoever is in front of it in it. `hot` 0..1: how much of it is still orange. `gleam` 0..1 runs a light over it. */
export const Obsidian: React.FC<{ gleam: number; hot?: number; children?: React.ReactNode }> = ({ gleam, hot = 0, children }) => {
  const d = "M -96 34 L -74 -62 L -18 -104 L 48 -88 L 102 -26 L 88 48 L 30 98 L -46 90 Z";
  return (
    <g>
      <defs><linearGradient id="OBf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a4478" /><stop offset=".3" stopColor="#1b1734" /><stop offset="1" stopColor="#0a0818" /></linearGradient><clipPath id="OBc"><path d={d} /></clipPath><linearGradient id="OBg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <path d={d} fill="url(#OBf)" stroke="#0a0818" strokeWidth={9} strokeLinejoin="round" />
      <g clipPath="url(#OBc)">
        {children}
        {/* it breaks in smooth curved shells */}
        <path d="M -96 34 L -74 -62 L -18 -104 L -40 -40 Q -60 0 -58 40 Z" fill="#8f8ac8" opacity={0.34} /><path d="M 48 -88 L 102 -26 L 88 48 Q 74 0 34 -34 Z" fill="#6f6ab0" opacity={0.3} />
        <g fill="none" stroke="#c9c8ff" strokeLinecap="round" opacity={0.6}><path d="M -46 90 Q -10 58 40 72" strokeWidth={4} /><path d="M -28 97 Q 0 78 34 88" strokeWidth={3} /><path d="M 70 -10 Q 88 6 84 34" strokeWidth={4} /></g>
        <path d="M -64 -54 L -20 -90 L -6 -86 L -56 -36 Z" fill="#fff" opacity={0.92} /><path d="M -70 -22 L -64 -38 L -56 -30 L -62 -8 Z" fill="#fff" opacity={0.7} />
        {gleam > 0 && gleam < 1 ? <rect x={-190 + gleam * 330} y={-150} width={74} height={300} transform="skewX(-18)" fill="url(#OBg)" /> : null}
      </g>
      {hot > 0.01 ? <path d={d} fill="none" stroke="#ff9a3c" strokeWidth={15} strokeLinejoin="round" opacity={hot} /> : null}
      <Star x={-40} y={-74} s={9} k={gleam > 0.25 && gleam < 1 ? Math.sin(((gleam - 0.25) / 0.75) * Math.PI) : 0} />
    </g>
  );
};

// --- socks, a doorknob, and somebody very small ------------------------------

/** The round window at the end: the kid in socks along the carpet, hair standing up; then the doorknob from close by, the snap, with a Flash the size of a pea in it, and a Boom to match, taking a bow. */
export const Doorknob: React.FC<{ f: number; from: number; reach: number; snap: number; bow: number }> = ({ f, from, reach, snap, bow }) => {
  const k = pop(f, from, 22), near = ramp(f, reach + 14, snap - 2), on = f >= snap && f < snap + 8;
  const rub = f < reach + 4 ? Math.sin((f - from) / 4.2) : 0, close = ramp(f, reach + 2, reach + 16), walk = Math.min(1, Math.max(0, (f - from) / (reach - from))), point = ramp(f, reach - 14, reach + 4), kx = -225 + 175 * walk, zoom = 1 + 1.7 * ramp(f, snap - 22, snap - 1) + 0.7 * ramp(f, snap + 5, snap + 30), hand = near * 118;
  const born = pop(f, snap + 5, 18), b = ramp(f, bow, bow + 12) * (1 - ramp(f, bow + 26, bow + 38)), after = f > bow + 34;
  // the gap between finger and brass, in window units
  const gx = 34, gy = -26;
  return (
    <g transform={`translate(960 520) scale(${k})`}>
      <clipPath id="dk"><circle r={430} /></clipPath><circle r={450} fill="#1f1a4a" opacity={0.25} transform="translate(0 14)" /><circle r={448} fill="#fff6e2" />
      <g clipPath="url(#dk)">
        {/* the whole kid, from behind, shuffling along the carpet to the door */}
        {close < 1 ? <g transform={`translate(206 34) scale(${1 + 2.6 * close}) translate(-206 -34)`}>
          <rect x={-460} y={-460} width={920} height={700} fill="#d9a7a0" /><rect x={-460} y={196} width={920} height={44} fill="#b98078" />{[[-330, -250], [-130, -300]].map(([x, y], i) => <g key={x}><rect x={x} y={y} width={130} height={i ? 100 : 150} rx={10} fill="#fff6e2" stroke="#b98078" strokeWidth={9} /><path d={i ? `M ${x + 26} ${y + 72} l 26 -34 l 22 24 l 14 -14 l 18 24 Z` : `M ${x + 40} ${y + 60} a 26 26 0 1 0 52 0 a 26 26 0 1 0 -52 0 M ${x + 65} ${y + 88} v 34`} fill={i ? "#7dbb8b" : "#ffc95e"} stroke={i ? "none" : "#e8a93a"} strokeWidth={7} /></g>)}
          <rect x={148} y={-250} width={262} height={490} rx={14} fill="#6f4468" stroke="#4a2f50" strokeWidth={14} /><rect x={226} y={-206} width={140} height={150} rx={14} fill="none" stroke="#8a5a80" strokeWidth={9} /><rect x={226} y={70} width={140} height={132} rx={14} fill="none" stroke="#8a5a80" strokeWidth={9} /><circle cx={206} cy={38} r={24} fill="#a9713a" /><circle cx={205} cy={35} r={21} fill="#ffc95e" /><ellipse cx={198} cy={27} rx={7} ry={5} fill="#fff3c4" />
          <rect x={-460} y={240} width={920} height={240} fill="#8a5a50" /><path d="M -460 262 H 300 L 352 430 H -460 Z" fill="#5a7ab8" /><path d="M -460 282 H 304 M -460 408 H 340" stroke="#ffd98a" strokeWidth={10} strokeDasharray="34 20" />
          {/* where they have been, the pile lies the other way */}
          {Array.from({ length: 26 }, (_, i) => { const x = -440 + i * 28; return x > kx + 20 ? null : <path key={i} d={`M ${x} ${330 + (i % 2) * 30} q 14 -9 26 -2`} stroke="#86a2dc" strokeWidth={7} strokeLinecap="round" fill="none" />; })}
          {Array.from({ length: 12 }, (_, i) => { const t = (f - from - 12 - i * 6) / 26; if (t < 0 || t > 1.6) return null; const x = -225 + 175 * Math.min(1, (12 + i * 6) / (reach - from)) + (i % 2 ? 40 : -40); return <Crackle key={i} kind={i % 2 ? "minus" : "plus"} x={x + (rnd(i, 98) - 0.5) * 70 * t} y={322 - pop(t, 0, 1) * (30 + rnd(i, 99) * 60)} r={13} o={1 - ramp(t * 10, 11, 16)} />; })}
          <ellipse cx={kx} cy={336} rx={92} ry={13} fill="#2a3a70" opacity={0.4} />
          <g transform={`translate(${kx} 100) rotate(${rub * 3.2 + 2} 0 210) scale(1.3)`}><KidMoves id="sk" light={{ x: 0.7, y: -0.6, shade: "#4c3a78", rim: "#ffe3a8", k: 0.7 }} f={f} socks slide={rub} hair={ramp(f, from + 18, reach)} point={point > 0.3} left={{ x: -96 - rub * 8, y: 66 + rub * 8 }} right={{ x: 96 + 50 * point - rub * 8 * (1 - point), y: 66 - rub * 8 * (1 - point) - 108 * point }} /></g>
        </g> : null}
        <g opacity={close} transform={`scale(${zoom * (0.7 + 0.3 * close)}) translate(${-(gx - 10) * Math.min(1, (zoom - 1) / 2.4)} ${-(gy - 8) * Math.min(1, (zoom - 1) / 2.4)})`}>
          {/* the wall, the door */}
          <rect x={-660} y={-660} width={1320} height={1320} fill="#d9a7a0" /><rect x={-40} y={-660} width={720} height={1320} fill="#6f4468" /><path d="M -40 -660 V 660" stroke="#4a2f50" strokeWidth={16} /><rect x={210} y={-420} width={300} height={400} rx={26} fill="none" stroke="#8a5a80" strokeWidth={14} /><rect x={210} y={180} width={300} height={500} rx={26} fill="none" stroke="#8a5a80" strokeWidth={14} />
          <circle cx={156} cy={10} r={104} fill="#a9713a" /><circle cx={150} cy={-4} r={92} fill="#ffc95e" /><path d="M 82 44 A 92 92 0 0 0 226 48" stroke="#d9942e" strokeWidth={16} fill="none" strokeLinecap="round" /><ellipse cx={118} cy={-44} rx={28} ry={17} fill="#fff3c4" transform="rotate(-36 118 -44)" />
          {/* finger */}
          <g transform={`translate(${-108 + hand} 0)`}>
            <path d="M -460 176 L -250 96" stroke="#ef7468" strokeWidth={150} strokeLinecap="round" /><path d="M -236 88 q 30 -54 96 -46 q 40 12 36 58 q -14 52 -76 58 q -60 0 -56 -70 Z" fill="#f3b58e" /><path d="M -150 62 L 6 14" stroke="#f3b58e" strokeWidth={60} strokeLinecap="round" /><path d="M -6 -4 q 24 -6 30 14" stroke="#fbdcc8" strokeWidth={13} fill="none" strokeLinecap="round" /><path d="M -166 108 q 30 20 60 -4 M -178 134 q 26 16 50 0" stroke="#d98f6e" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
          {/* six frames, like the big one; and from this close, who it is */}
          {on ? <g transform={`translate(${gx - 2} ${gy - 8})`} opacity={[0.85, 1, 1, 1, 0.8, 0.5, 0.2, 0][f - snap]}><circle r={78} fill="#dfe6ff" opacity={0.16} /><circle r={60} fill="#dfe6ff" opacity={0.2} /><g transform="scale(.2)"><Flash id="pf" minus={false} limbs={[{ p: [[120, -290, 96], [-46, -60, 92], [66, -44, 90], [-70, 160, 70], [20, 176, 56], [-70, 330, 0]], r: 26 }]} face={{ at: [4, -52], s: 1.9, mood: { open: 0.6, smile: 1, brow: 0.6 } }} /></g></g> : null}
          {f > snap + 4 ? <g transform={`translate(${gx - 15} ${gy - 22}) rotate(${b * 34} 0 24) scale(${0.25 * born} ${0.25 * born * (1 - b * 0.12)})`}><BoomArt id="pea" light={{ x: 0.7, y: -0.6, shade: "#4c3a78", rim: "#ffe3a8", k: 0.8 }} t={f / 30} voice={0.5 * (1 - ramp(f, snap + 10, snap + 40))} mood={{ look: b > 0.2 ? [0.2, 1] : [0, 0], shut: b > 0.5, smile: 1, open: !after && b < 0.1 && f < bow ? 0.5 : 0, brow: 0.15 }} /></g> : null}
        </g>
      </g>
    </g>
  );
};

// --- one more big one -------------------------------------------------------

/** The washing, as Garden hangs it, and then a storm that lays it flat: `blow` 0..1. Garden's own is taken off the line. */
const Washing: React.FC<{ light: Light; f: number; blow: number }> = ({ light, f, blow }) => {
  const [a, b] = SPOT.line, top = 716, wash: [number, string, string][] = [[0.14, "sock", "#ff9f8f"], [0.29, "sock", "#ff9f8f"], [0.52, "shirt", "#ffe08f"], [0.76, "towel", "#8fd0e8"]];
  return (
    <g>
      {[a, b].map((x) => <g key={x}><path d={`M ${x} ${top - 16} V ${groundY(x) + 34}`} stroke="#8a5a48" strokeWidth={15} strokeLinecap="round" /><circle cx={x} cy={top - 20} r={12} fill="#a9714a" /></g>)}
      <path d={`M ${a} ${top} Q ${(a + b) / 2 - blow * 40} ${top + 60 - blow * 40} ${b} ${top}`} stroke="#fff3d8" strokeWidth={4} fill="none" />
      {wash.map(([t, kind, c], i) => (
        <g key={i} transform={`translate(${a + (b - a) * t - blow * 14} ${top + Math.sin(t * Math.PI) * (30 - 20 * blow)}) rotate(${Math.sin(f / 9 + i * 1.3) * 4 * (1 - blow) + blow * (76 + Math.sin(f * 1.1 + i * 2) * 9)}) skewX(${blow * Math.sin(f * 0.9 + i) * 9})`}>
          <path d={kind === "sock" ? "M -14 0 H 14 V 46 Q 34 50 34 62 Q 32 74 8 72 Q -14 72 -14 54 Z" : kind === "shirt" ? "M -34 0 H 34 L 62 26 L 46 44 L 36 36 V 92 H -36 V 36 L -46 44 L -62 26 Z" : "M -38 0 H 38 V 104 Q 0 114 -38 104 Z"} fill={c} stroke={mix(c, light.shade, 0.35)} strokeWidth={4} strokeLinejoin="round" />
          {kind === "sock" ? <path d="M -14 14 H 14 M -14 26 H 14" stroke="#fff6e6" strokeWidth={6} /> : kind === "towel" ? <path d="M -36 22 H 36 M -36 84 H 36" stroke="#fff6e6" strokeWidth={8} /> : <path d="M -14 0 Q 0 16 14 0" stroke="#e0b04a" strokeWidth={5} fill="none" />}
          <rect x={-18} y={-10} width={8} height={20} rx={3} fill="#ef7468" /><rect x={10} y={-10} width={8} height={20} rx={3} fill="#ef7468" />
        </g>))}
    </g>
  );
};
/** A Garden with its washing out in the wind. */
export const blowing = (garden: React.ReactElement, light: Light, f: number, blow: number): React.ReactElement =>
  redraw(garden, (el) => { const q = el.props as { effort?: unknown; wind?: unknown; f?: unknown }; return typeof el.type === "function" && typeof q.effort === "number" && q.wind !== undefined ? <Washing light={light} f={f} blow={blow} /> : undefined; });
const BLADES = Array.from({ length: 74 }, (_, i) => { const x = -140 + rnd(i, 131) * 2500; return { x, y: groundY(x) + 60 + rnd(i, 132) * 250, s: 1 + rnd(i, 133) * 0.8, k: i % 3 }; });
/** Long grass all over the lawn, standing or laid flat (`blow` 0..1), and what the wind carries. */
export const Gale: React.FC<{ f: number; sky: Sky; blow: number }> = ({ f, sky, blow }) => (
  <g>
    {BLADES.map((b, i) => <path key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s}) rotate(${Math.sin(f / 26 + b.x / 160) * 5 * (1 - blow) - blow * (62 + Math.sin(f / 2.4 + b.x / 90) * 11)})`} d="M -6 0 q -4 -24 -12 -38 M 0 0 q 0 -30 2 -50 M 6 0 q 6 -24 14 -36" stroke={b.k ? sky.grass : sky.edge} strokeWidth={5} strokeLinecap="round" fill="none" opacity={b.k ? 0.85 : 0.6} />)}
    {blow > 0.05 ? Array.from({ length: 9 }, (_, i) => { const u = (((f * (0.017 + rnd(i, 134) * 0.008) + rnd(i, 135)) % 1) + 1) % 1, x = 2700 - u * 3000, y = 560 + rnd(i, 136) * 430 + Math.sin(u * 9 + i) * 34; return <g key={i} opacity={blow * 0.8}><path d={`M ${x} ${y} q 90 -26 190 0 q 60 16 110 -4`} stroke="#dfe3ff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.4} />{i % 2 ? <path transform={`translate(${x - 40} ${y + 26}) rotate(${f * 13 + i * 60})`} d="M -17 0 Q 0 -15 17 0 Q 0 15 -17 0 Z" fill="#7fae6a" /> : null}</g>; }) : null}
  </g>
);
const PILE: [number, number, number][] = Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 10), c = i % 10; return [(c - 4.5) * 118 + (rnd(i, 141) - 0.5) * 60, -330 + row * 140 + Math.abs(c - 4.5) ** 2 * 11 + rnd(i, 142) * 40, 104 + rnd(i, 143) * 46]; });
/** The storm piling up behind the hill: its foot at 0,0. `up` 0..1 raises it, `glow` 0..1 is lightning somewhere inside it. */
export const StormPile: React.FC<{ f: number; sky: Sky; up: number; glow: number }> = ({ f, sky, up, glow }) => {
  if (up <= 0.01) return null;
  const a = mix(mix(sky.top, sky.mid, 0.35), "#cfd8ff", glow * 0.5), b = mix(mix(sky.top, sky.mid, 0.75), "#eef2ff", glow * 0.55);
  return (
    <g><g transform={`translate(${(1 - up) * 2300} 0)`} fill={a}><rect x={-1700} y={-1700} width={3400} height={1180} />{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={-1700 + (rnd(i, 148) - 0.5) * 120} cy={-560 - i * 105} rx={210 + rnd(i, 149) * 110} ry={100} />)}{Array.from({ length: 15 }, (_, i) => <ellipse key={i} cx={-1720 + i * 235 + Math.sin(f / 30 + i) * 10} cy={-520 + rnd(i, 145) * 46} rx={200 + rnd(i, 146) * 70} ry={84 + rnd(i, 147) * 34} />)}</g>
    <g transform={`translate(0 ${(1 - up) * 560}) scale(1.12)`}>
      <defs><linearGradient id="SPg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={b} /><stop offset="1" stopColor={a} /></linearGradient><radialGradient id="SPl"><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".35" stopColor="#dfe6ff" stopOpacity=".6" /><stop offset="1" stopColor="#a9b8ff" stopOpacity="0" /></radialGradient></defs>
      <rect x={-560} y={-240} width={1120} height={900} rx={200} fill={a} />
      {PILE.map(([x, y, r], i) => <g key={i} transform={`translate(${x + Math.sin(f / 22 + i * 1.7) * 8} ${y + (1 - up) * rnd(i, 144) * 160 + Math.cos(f / 26 + i) * 6})`}><circle r={r} fill="url(#SPg)" />{i % 3 ? null : <path d={`M ${-r * 0.8} ${-r * 0.3} Q ${-r * 0.55} ${-r * 0.84} ${r * 0.05} ${-r * 0.88}`} stroke={mix(b, "#ffffff", 0.4)} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.45} />}</g>)}
      {glow > 0.01 ? <circle cx={0} cy={-20} r={620} fill="url(#SPl)" opacity={glow} /> : null}
    </g></g>
  );
};

// --- place 5: the dark house ------------------------------------------------

/** A spot on its floor: `u` left to right, `v` 0 near us to 1 at the wall with the door in it. Also how big things are there. */
export const onFloor = (u: number, v: number): { x: number; y: number; s: number } => { const s = 1 / (1 + 1.2 * v); return { x: 960 + u * 1040 * s, y: -50 + 1065 * s, s }; };
/** The kid's way to the door: right, left, right, left, as even as her steps in the sky, only upwards. */
export const STEPS: Pt[] = [[-0.4, 0.03], [0.4, 0.14], [-0.42, 0.28], [0.42, 0.44], [-0.44, 0.63], [0.36, 0.84], [0.08, 1.04]];
/** The house in the dark, from behind the kid. `door` 0..1 opens it on the night; `out` is what is out there. `things` stand on the floor, far ones first. */
export const DarkRoom: React.FC<{ door: number; flash: number; out?: React.ReactNode; floor?: React.ReactNode; things: [number, React.ReactNode][] }> = ({ door, flash, out, floor, things }) => {
  const wall = onFloor(0, 1.12).y, D = onFloor(STEPS[6][0], 1.12), dw = 196, dh = 312, dx = D.x - dw / 2, dy = wall - dh, light = mix("#b9c6f6", "#ffffff", flash);
  const at = (u: number, v: number, art: React.ReactNode): [number, React.ReactNode] => { const p = onFloor(u, v); return [v, <g key={`${u}${v}`} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}><ellipse rx={150} ry={26} fill="#0c0d2c" opacity={0.45} />{art}</g>]; };
  const set = [
    at(0.86, 0.12, <><path d="M -150 -40 V -250 Q -150 -330 -60 -330 H 90 Q 170 -330 170 -250 V -40 Z" fill="#4a4f94" /><path d="M -190 0 V -150 Q -190 -186 -150 -186 Q -112 -186 -112 -150 V -100 H 130 V -150 Q 130 -186 168 -186 Q 206 -186 206 -150 V 0 Z" fill="#5d64b0" /><path d="M -112 -100 H 130" stroke="#8188d2" strokeWidth={10} strokeLinecap="round" /></>),
    at(-0.86, 0.3, <><path d="M -170 -170 V 0 M 150 -170 V 0" stroke="#4d4688" strokeWidth={24} strokeLinecap="round" /><rect x={-210} y={-200} width={400} height={38} rx={16} fill="#6a62ac" /><path d="M 60 -200 v -44 h 54 v 44 Z M 114 -232 q 26 2 18 22 l -18 6" fill="#8d95dc" stroke="#8d95dc" strokeWidth={6} /><path d="M -110 -204 q 40 -50 90 0 Z" fill="#7a5a88" /></>),
    at(-0.86, 0.68, <>{[-52, -26, 0, 26, 52].map((a) => <path key={a} transform={`translate(0 -110) rotate(${a})`} d="M 0 0 Q 46 -110 0 -230 Q -46 -110 0 0 Z" fill="#3f7280" stroke="#5a96a0" strokeWidth={6} />)}<path d="M -66 -120 H 66 L 48 0 H -48 Z" fill="#7a5a88" /></>),
    at(0.8, 0.98, <><rect x={-170} y={-270} width={340} height={270} rx={16} fill="#4d4688" />{[0, 1, 2].map((i) => <g key={i}><rect x={-148} y={-252 + i * 84} width={296} height={70} rx={10} fill="#5d5598" /><circle cy={-217 + i * 84} r={9} fill="#a9b0e8" /></g>)}<path d="M -60 -270 q 6 -84 40 -84 q 34 0 40 84 Z" fill="#6a62ac" /></>),
    ...things,
  ].sort((a, b) => b[0] - a[0]);
  return (
    <g>
      <defs>
        <linearGradient id="DRo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2f74" /><stop offset=".72" stopColor="#8d99dc" /><stop offset=".73" stopColor="#35657a" /><stop offset="1" stopColor="#23505c" /></linearGradient>
        <linearGradient id="DRb" gradientUnits="userSpaceOnUse" x1="0" y1={wall} x2="0" y2="1080"><stop offset="0" stopColor={light} stopOpacity=".8" /><stop offset="1" stopColor={light} stopOpacity=".08" /></linearGradient>
        <radialGradient id="DRv" gradientUnits="userSpaceOnUse" cx="960" cy="600" r="1150"><stop offset=".35" stopColor="#0b0c2a" stopOpacity=".12" /><stop offset="1" stopColor="#0b0c2a" stopOpacity=".82" /></radialGradient>
        <clipPath id="DRd"><path d={`M ${dx} ${wall} V ${dy + 70} Q ${dx} ${dy} ${dx + dw / 2} ${dy} Q ${dx + dw} ${dy} ${dx + dw} ${dy + 70} V ${wall} Z`} /></clipPath>
      </defs>
      <rect width={1920} height={1080} fill="#2a2e68" /><rect y={wall - 92} width={1920} height={92} fill="#33387a" /><path d={`M 0 ${wall - 92} H 1920`} stroke="#4d53a0" strokeWidth={7} />
      {/* on the wall: a clock, and drawings */}
      <g transform="translate(600 170)"><circle r={62} fill="#4a4f94" stroke="#6a70ba" strokeWidth={10} /><path d="M 0 0 V -36 M 0 0 L 26 14" stroke="#b9c0f0" strokeWidth={8} strokeLinecap="round" /></g>{[[290, 150, -4], [1330, 130, 3], [1520, 165, -3]].map(([x, y, r], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-62} y={-46} width={124} height={96} rx={6} fill="#6a70ba" /><path d={["M -36 26 L -6 -20 L 18 26 Z", "M -30 0 a 24 24 0 1 0 48 0 a 24 24 0 1 0 -48 0", "M -8 -30 L -24 4 H 0 L -10 34 L 26 -6 H 4 L 14 -30 Z"][i]} fill="#a9b0e8" /></g>)}
      <rect y={wall} width={1920} height={1080 - wall} fill="#30356e" />
      {Array.from({ length: 33 }, (_, i) => { const u = -2.4 + i * 0.15, a = onFloor(u, 1.12), b = onFloor(u, -0.12); return <path key={i} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#262a5c" strokeWidth={5} />; })}<path d={`M 0 ${wall} H 1920`} stroke="#1f2350" strokeWidth={9} />
      <g transform={`translate(${onFloor(0, 0.36).x} ${onFloor(0, 0.36).y})`}><ellipse rx={470} ry={112} fill="#4c4488" /><ellipse rx={410} ry={92} fill="none" stroke="#7d6cb8" strokeWidth={11} strokeDasharray="38 24" /></g>
      {/* the door, and the night outside it */}
      <g clipPath="url(#DRd)"><rect x={dx} y={dy} width={dw} height={dh} fill="url(#DRo)" />{flash > 0 ? <rect x={dx} y={dy} width={dw} height={dh} fill="#dfe6ff" opacity={0.4 * flash} /> : null}{out}</g>
      {door > 0.01 ? <path d={`M ${dx} ${wall} H ${dx + dw} L ${dx + dw + 330} 1080 H ${dx - 420} Z`} fill="url(#DRb)" opacity={door * 0.75} /> : null}
      <g transform={`translate(${dx + dw} ${wall}) scale(${1 - door * 0.82} 1) skewY(${door * 7})`}><path d={`M 0 0 V ${70 - dh} Q 0 ${-dh} ${-dw / 2} ${-dh} Q ${-dw} ${-dh} ${-dw} ${70 - dh} V 0 Z`} fill="#5b4478" /><path d={`M -30 -30 V -200 Q -34 -268 ${-dw / 2} -270 Q ${30 - dw} -268 ${30 - dw} -200 V -30 Z`} fill="none" stroke="#7d62a0" strokeWidth={8} /><circle cx={24 - dw} cy={-132} r={11} fill="#ffdf8a" /></g>
      <path d={`M ${dx - 8} ${wall} V ${dy + 70} Q ${dx - 8} ${dy - 10} ${dx + dw / 2} ${dy - 10} Q ${dx + dw + 8} ${dy - 10} ${dx + dw + 8} ${dy + 70} V ${wall}`} stroke="#7a80c8" strokeWidth={15} fill="none" />
      {floor}
      {set.map(([, art], i) => <React.Fragment key={i}>{art}</React.Fragment>)}
      <rect width={1920} height={1080} fill="url(#DRv)" opacity={1 - 0.4 * door} />
    </g>
  );
};
/** Footprints from step to step as far as leg `i`, `k` 0..1 of the way along it, lying on the floor. `glow` lights them. */
export const Footprints: React.FC<{ i: number; k: number; glow: number }> = ({ i, k, glow }) => (
  <g fill={mix("#b9c2f2", "#ffffff", glow)}>{STEPS.slice(0, Math.min(STEPS.length - 1, i + 1)).flatMap(([pu, pv], j) => {
    const [qu, qv] = STEPS[j + 1], A = onFloor(pu, pv), B = onFloor(qu, qv), n = Math.round(Math.hypot(B.x - A.x, B.y - A.y) / (74 * A.s)), a = (Math.atan2((B.y - A.y) * 2.2, B.x - A.x) * 180) / Math.PI;
    return Array.from({ length: n + 1 }, (_, d) => { const u = d / n; if (j === i && u > k - 0.06) return null; const p = onFloor(pu + (qu - pu) * u, pv + (qv - pv) * u); return <g key={`${j}-${d}`} transform={`translate(${p.x} ${p.y}) scale(${1.6 * p.s} ${0.92 * p.s}) rotate(${a}) translate(0 ${d % 2 ? 15 : -15})`} opacity={0.75 + 0.25 * glow}><ellipse rx={15} ry={8.5} />{[-6, 0, 6].map((t) => <circle key={t} cx={20} cy={t} r={3.2} />)}</g>; });
  })}</g>
);
/** The duck, trodden on at `at`: flat, then a little too tall, with the squeak drawn round it. */
export const SqueakyDuck: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  const flat = ramp(f, at - 2, at + 1) * (1 - ramp(f, at + 7, at + 12)), tall = ramp(f, at + 8, at + 13) * (1 - ramp(f, at + 14, at + 22)), sq = 1 - 0.5 * flat + 0.2 * tall;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={26} rx={46} ry={12} fill="#0c0d2c" opacity={0.4} /><g transform={`translate(0 24) scale(${1.35 * (2 - sq)} ${1.35 * sq}) translate(0 -20)`}><Duck look={f > at + 14 ? -1 : 0} /></g>
      {f >= at && f < at + 18 ? <g stroke="#ffe08f" strokeWidth={8} strokeLinecap="round" opacity={1 - ramp(f, at + 10, at + 18)}>{[-150, -118, -90, -62, -30].map((a) => { const r = (a * Math.PI) / 180, d = 62 + (f - at) * 2.4; return <path key={a} d={`M ${Math.cos(r) * d} ${Math.sin(r) * d} L ${Math.cos(r) * (d + 26)} ${Math.sin(r) * (d + 26)}`} />; })}</g> : null}
    </g>
  );
};

// --- places in the picture --------------------------------------------------

/** The stage point that lands at screen (sx, sy) in a layer of this depth. */
export const fromScreen = (cam: Cam, sx: number, sy: number, depth: number): Pt => { const z = 1 + (cam.z - 1) * depth; return [W / 2 + (cam.x - W / 2) * depth + (sx - W / 2) / z, H / 2 + (cam.y - H / 2) * depth + (sy - H / 2) / z]; };
/** The crest of the hill the storm leaves over (as drawn in Garden). */
export const crestY = (x: number) => 596 + 90 * Math.cos((x - 2350) / 560) * -1 + Math.max(0, (1750 - x) * 0.42);

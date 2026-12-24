import React from "react";
import { type Mood } from "../../lib/cute/cast";
import { HORIZON, SKY_DEPTH } from "../../lib/cute/lawn";
import { blink, lightOf, pop, rnd, type Cam, type Sky } from "../../lib/cute/stage";
import { NipperArt, SandBall, TINTS } from "./cast";
import { dripAt, Flag, sandTop, Shadow, Spade, TideDrip, World, WORLD_R } from "./sets";

// What scenes 7 to 10 need and nobody else has.

const INK = "#2b2440";
/** The feet of whoever stands just in front of the line. */
export const FEET = 993;

/** How far v is from a to b, eased, 0..1. (`ramp` counts frames and never takes less than one.) */
export const part = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// --- the sky, in screen pixels ----------------------------------------------
/** Screen height of the horizon under this camera. */
export const hz = (cam: Cam) => 540 + (HORIZON - cam.y) * cam.z;
/** Give this to `Shore inSky`: its children are placed in screen pixels, however the camera moves. The sea still covers what is below the horizon, also in shots wider than the set was made for. */
export const InSky: React.FC<React.PropsWithChildren<{ id?: string; cam: Cam }>> = ({ id = "S", cam, children }) => {
  const z = 1 + (cam.z - 1) * SKY_DEPTH, cx = 960 + (cam.x - 960) * 0.1 * SKY_DEPTH, cy = 540 + (cam.y - 540) * SKY_DEPTH;
  return <g transform={`translate(${cx} ${cy}) scale(${1 / z}) translate(-960 -540)`}>{children}{cam.z < 0.62 ? <g transform={`translate(960 540) scale(${cam.z}) translate(-960 ${-cam.y})`}><rect x={-6000} y={HORIZON} width={14000} height={2600} fill={`url(#${id}sea)`} /></g> : null}</g>;
};
/** Sunny's light lying on the sea and on wet sand, under where he stands on the screen. Goes in `behind`. */
export const Shine: React.FC<{ cam: Cam; f: number; sx: number; k?: number; color?: string }> = ({ cam, f, sx, k = 1, color = "#ffe6a8" }) => {
  const x = (sx - 960) / cam.z + cam.x;
  return <g opacity={k}>{Array.from({ length: 30 }, (_, i) => { const w = (46 + i * 15) * (0.7 + 0.6 * rnd(i, 4)); return <rect key={i} x={x - w / 2 + (rnd(i, 5) - 0.5) * (60 + i * 13) + Math.sin(f / 14 + i) * 9} y={HORIZON + 10 + i * 11} width={w} height={6} rx={3} fill={color} opacity={0.62 - i * 0.017} />; })}</g>;
};
/** The soft dotted line of somebody pulling. */
export const Pull: React.FC<{ f: number; x0: number; y0: number; x1: number; y1: number; color?: string; k?: number; w?: number }> = ({ f, x0, y0, x1, y1, color = "#fff6d8", k = 1, w = 12 }) => (k <= 0.01 ? null : <path d={`M ${x1} ${y1} L ${x0} ${y0}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="1 34" strokeDashoffset={-f * 1.4} opacity={k * 0.9} fill="none" />);

// --- Nipper ------------------------------------------------------------------
export type NipProps = {
  id?: string; f: number; sky: Sky; x: number; fy?: number; s?: number; mood?: Mood; /** One eye shut, the other open. */ wink?: boolean;
  ball?: boolean; black?: boolean; /** The hundredth, balanced on his eyes while he needs his claws. */ onHead?: boolean;
  /** The ball on its way from his claws (0) to the top of his head (1). */ toss?: number; /** The black ball held out in his left claw, so that his face is free. */ side?: boolean;
  /** A big open smile, 0..1; and happy shut eyes. */ grin?: number; joy?: boolean;
  walk?: number; arms?: number; snap?: number; cross?: number; droop?: number; lift?: number; rot?: number; sq?: number; shadow?: number; children?: React.ReactNode;
};
/** Nipper on his feet at (x, fy); `sq` squashes him to the ground, `lift` takes him off it. */
export const Nip: React.FC<NipProps> = ({ id = "n", f, sky, x, fy = FEET, s = 0.62, mood = {}, wink, ball, black, onHead, toss, side, grin = 0, joy, walk = 0, arms, snap, cross, droop = 0, lift = 0, rot = 0, sq = 0, shadow = 1, children }) => {
  const L = lightOf(sky), br = Math.sin(f / 13) * 0.012;
  return (
    <g>
      {shadow > 0 ? <Shadow x={x} y={fy + 3} w={128 * s * (1 - Math.min(0.5, lift / 300))} k={shadow * (1 - Math.min(0.6, lift / 200))} /> : null}
      <g transform={`translate(${x} ${fy - lift}) rotate(${rot}) scale(${s * (1 + sq * 0.6 - br)} ${s * (1 - sq + br)}) translate(0 -92)`}>
        <NipperArt id={id} light={L} look="nipper" ball={ball} black={black} walk={walk} t={f / 30} arms={arms} snap={snap} cross={cross} droop={droop} mood={{ smile: 0.7, ...mood, shut: mood.shut ?? (!wink && blink(f, 5) && !mood.open) }} />
        {wink ? <g transform={`translate(${42 + droop * 10} ${-86 + droop * 14})`}><circle r={30.4} fill={TINTS.coral.claw} /><path d="M -21 0 Q 0 22 21 0" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g> : null}
        {onHead ? <g transform={`translate(${Math.sin(f / 11) * 3} ${-130 + droop * 14}) rotate(${Math.sin(f / 11) * 7}) scale(.86)`}><SandBall id={`${id}hb`} light={L} /></g> : null}
        {toss !== undefined ? <g transform={`translate(${Math.sin(toss * Math.PI) * 92} ${62 - 192 * toss}) scale(${1.15 - 0.29 * toss})`}><SandBall id={`${id}tb`} light={L} /></g> : null}
        {side ? <g transform={`translate(-186 ${-48 + Math.sin(f / 12) * 3}) scale(1.05)`}><SandBall id={`${id}sb`} light={L} black /></g> : null}
        {joy ? [-1, 1].map((e) => <g key={e} transform={`translate(${e * (42 + droop * 10)} ${-86 + droop * 14})`}><circle r={30.4} fill={TINTS.coral.claw} /><path d="M -20 9 Q 0 -22 20 9" fill="none" stroke={INK} strokeWidth={8.5} strokeLinecap="round" /></g>) : null}
        {grin > 0.01 ? <g transform={`translate(${(mood.look?.[0] ?? 0) * 8} 0)`}><path d={`M -34 -4 Q 0 8 34 -4 Q 32 ${14 + 30 * grin} 0 ${16 + 30 * grin} Q -32 ${14 + 30 * grin} -34 -4 Z`} fill="#7a2f45" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /><ellipse cy={11 + 22 * grin} rx={17} ry={3 + 6 * grin} fill="#ff8f96" /></g> : null}
        {children}
      </g>
    </g>
  );
};
/** A loose ball anywhere. */
export const Loose: React.FC<{ id: string; sky: Sky; x: number; y: number; s?: number; black?: boolean; rot?: number; sq?: number }> = ({ id, sky, x, y, s = 0.66, black, rot = 0, sq = 0 }) => (s <= 0.01 ? null : <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + sq)} ${s * (1 - sq)})`}><SandBall id={id} light={lightOf(sky)} black={black} /></g>);

/** The kid's spade, a step further from us than the line, so that no ball stands on it. In the water only its handle shows. */
export const Spade3: React.FC<{ id?: string; f: number; x: number; y?: number; wet?: boolean; sky: Sky; s?: number }> = ({ id = "sp", f, x, y = -78, wet, sky, s = 1 }) => (
  <g transform={`translate(${x} ${930 + y}) scale(${s}) translate(${-x} -930)`}>
    <defs><clipPath id={`${id}c`}><rect x={x - 200} y={560} width={400} height={252} /></clipPath></defs>
    <g clipPath={wet ? `url(#${id}c)` : undefined} transform={wet ? "translate(0 40)" : undefined}><Spade x={x} light={lightOf(sky)} /></g>
    {wet ? <g transform={`translate(${x + 8} 852)`} fill="none" stroke="#fffaf0" strokeLinecap="round"><ellipse rx={34 + Math.sin(f / 12) * 5} ry={8} strokeWidth={6} opacity={0.9} /><ellipse rx={62 + Math.sin(f / 12 + 1) * 8} ry={14} strokeWidth={4} opacity={0.4} /></g> : null}
  </g>
);

// --- on the sand and over it -----------------------------------------------------
/** Footprints in wet sand: one pair per step, on the way they came. */
export const Prints: React.FC<{ x0: number; x: number; y: number; gap: number; s: number; slope?: number }> = ({ x0, x, y, gap, s, slope = 0 }) => <g fill="#8a5f52" opacity={0.42}>{Array.from({ length: Math.max(0, Math.floor((x - x0) / gap)) }, (_, i) => <ellipse key={i} cx={x0 + i * gap} cy={y + (i % 2 ? 9 : -9) * s + slope * i * gap} rx={19 * s} ry={8 * s} />)}</g>;

/** Drops flying up from (x, y). */
export const Drops: React.FC<{ f: number; at: number; x: number; y: number; n?: number; size?: number; len?: number }> = ({ f, at, x, y, n = 16, size = 1, len = 28 }) => {
  const t = f - at; if (t < 0 || t > len) return null;
  return <g>{Array.from({ length: n }, (_, i) => { const a = -Math.PI * (0.12 + 0.76 * rnd(i, 41)), v = (10 + rnd(i, 42) * 13) * size; return <circle key={i} cx={x + Math.cos(a) * v * t} cy={y + Math.sin(a) * v * t + 0.75 * size * t * t} r={(5 + rnd(i, 43) * 10) * size * (1 - t / len)} fill={i % 3 ? "#d8f4ff" : "#ffffff"} opacity={0.95} />; })}</g>;
};

/** A pinch of black sand, in a heap. */
export const Pinch: React.FC<{ s?: number }> = ({ s = 1 }) => (s <= 0.01 ? null : (
  <g transform={`scale(${s})`}><path d="M -46 10 C -34 -4 -18 -34 0 -36 C 18 -34 34 -4 46 10 Q 0 24 -46 10 Z" fill="#40384f" /><path d="M -22 -8 Q -8 -28 4 -28" stroke="#8e84a8" strokeWidth={6} strokeLinecap="round" fill="none" />{[[-14, 4], [6, -6], [20, 6], [-28, 8], [2, 8]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={i % 2 ? "#a79dc2" : "#1f1a2c"} />)}</g>
));
/**
 * Drip as the tide with something held in front of her in both hands. `out` 0..1 stretches them towards Nipper, `heap` is how much is left in them.
 * The kit's Drip lets her arms hang, so those are masked away and two others drawn.
 */
export const CarryDrip: React.FC<{ id?: string; f: number; edge: number; sky: Sky; mood?: Mood; out?: number; heap?: number; s?: number }> = ({ id = "d", f, edge, sky, mood, out = 0, heap = 1, s = 1.15 }) => {
  const [x, y] = dripAt(edge), b = Math.sin(f / 17) * 6, hx = -out * 150, hy = 98 - out * 46, put = `translate(${x} ${y + b}) scale(${s})`;
  return (
    <g>
      <mask id={`${id}arms`} maskUnits="userSpaceOnUse" x={x - 900} y={y - 900} width={1800} height={1800}><rect x={x - 900} y={y - 900} width={1800} height={1800} fill="#fff" /><g transform={put}><path d="M -86 34 q -30 14 -36 40 M 86 34 q 30 14 36 40" stroke="#000" strokeWidth={32} strokeLinecap="round" fill="none" /><path d="M 22 -142 C 26 -96 112 -52 112 22 C 112 84 62 120 0 120 C -62 120 -112 84 -112 22 C -112 -40 -26 -78 22 -142 Z" fill="#fff" /></g></mask>
      <g mask={`url(#${id}arms)`}><TideDrip id={id} f={f} edge={edge} sky={sky} mood={mood} s={s} /></g>
      <g transform={put}>
        <path d={`M -92 42 Q ${-96 + hx * 0.4} ${84 - out * 20} ${hx - 34} ${hy + 6} M 92 42 Q ${92 + hx * 0.3} ${98} ${hx + 34} ${hy + 8}`} stroke="#2f98cb" strokeWidth={23} strokeLinecap="round" fill="none" />
        <g transform={`translate(${hx} ${hy - 8})`}><Pinch s={heap * 0.92} /></g>
        <path d={`M ${hx - 40} ${hy + 4} q 16 16 34 8 M ${hx + 40} ${hy + 4} q -16 16 -34 8`} stroke="#35a5d8" strokeWidth={22} strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
};

/** A shell to sit on: its top is 46 above the ground at (0, 0). */
export const ShellSeat: React.FC = () => (
  <g><path d="M -78 0 C -80 -34 -44 -52 0 -52 C 44 -52 80 -34 78 0 Q 0 14 -78 0 Z" fill="#f7d3c6" stroke="#e0a596" strokeWidth={5} strokeLinejoin="round" />{[-44, -22, 0, 22, 44].map((x) => <path key={x} d={`M ${x * 0.35} -48 Q ${x * 1.1} -28 ${x * 1.25} 3`} stroke="#e0a596" strokeWidth={5} strokeLinecap="round" fill="none" />)}</g>
);

// --- the two rings ---------------------------------------------------------------
// 1/r² = 1 - pull · cos 2θ is an ellipse, and pulls written like that simply add up: so the sum of hers and his is an ellipse
// too. `keep` holds the area: the sea changes shape and never changes amount.
const PULL = { moon: 0.35, sunny: 0.2 };
const at2 = (deg: number, dir: number) => Math.cos(((deg - dir) * Math.PI) / 90);
/** Height of the sea at `deg`: her pull towards `dm`, and `k` (0..1) of his towards `ds`, added up. */
export const seaR = (deg: number, dm: number, ds: number, k: number, m = PULL.moon) => { const q = PULL.sunny * k, keep = 1 - (m * m + q * q + 2 * m * q * at2(dm, ds)); return (208 * Math.pow(keep, 0.25)) / Math.sqrt(1 - m * at2(deg, dm) - q * at2(deg, ds)); };
const loop = (r: (deg: number) => number, f: number) => { let d = ""; for (let i = 0; i < 120; i++) { const q = (i * 3 * Math.PI) / 180, R = r(i * 3) + Math.sin(i * 0.63 + f / 9) * 0.7; d += `${i ? "L" : "M"} ${(Math.cos(q) * R).toFixed(1)} ${(Math.sin(q) * R).toFixed(1)} `; } return `${d}Z`; };
/**
 * The world, her ring of sea and his. `own` 0..1 shows his ring by itself, in gold, laid across hers; `k` adds his piles to
 * hers for real; `gold` 0..1 keeps the part he added gold. Same two numbers in both, so nothing is drawn by eye.
 */
export const TwoRings: React.FC<{ f: number; dm: number; ds: number; own: number; k: number; gold: number; turn: number }> = ({ f, dm, ds, own, k, gold, turn }) => {
  const sum = (d: number) => seaR(d, dm, ds, k), hers = (d: number) => seaR(d, dm, ds, 0), his = (d: number) => seaR(d, dm, ds, 1.3, 0);
  return (
    <g>
      <path d={loop(sum, f)} fill="#4fb4e6" opacity={0.95} />
      {gold > 0.01 && k > 0.01 ? <path d={`${loop(sum, f)} ${loop((d) => Math.min(hers(d), sum(d)), f)}`} fillRule="evenodd" fill="#ffc94a" opacity={gold} /> : null}
      <path d={loop(sum, f)} fill="none" stroke="#d9f6ff" strokeWidth={7} opacity={0.95} />
      {own > 0.01 ? <g opacity={own}><path d={loop(his, f + 40)} fill="#ffc94a" opacity={0.22} /><path d={loop(his, f + 40)} fill="none" stroke="#ffc94a" strokeWidth={11} strokeDasharray="26 15" strokeLinecap="round" /></g> : null}
      <g transform={`rotate(${turn})`}><g transform="rotate(90)"><World id="w" f={0} r={WORLD_R} lit={ds - turn - 90} night={0.35} /></g></g>
      <g transform={`rotate(${turn}) translate(${WORLD_R - 6} 0) rotate(90)`}><Flag f={f} /></g>
    </g>
  );
};
/** A fat little arrow at the origin, pointing right, that arrives with a pop. */
export const Arrow: React.FC<{ f: number; at: number; out: number; x: number; y: number; rot: number; color?: string }> = ({ f, at, out, x, y, rot, color = "#ffd45e" }) => { const k = pop(f, at, 14) * (f < out ? 1 : Math.max(0, 1 - (f - out) / 8)); return k <= 0.01 ? null : <g transform={`translate(${x} ${y}) rotate(${rot}) translate(${Math.sin(f / 4) * 8} 0) scale(${k})`}><path d="M -46 -15 H 4 V -36 L 48 0 L 4 36 V 15 H -46 Z" fill={color} stroke="#2b2558" strokeWidth={6} strokeLinejoin="round" /></g>; };

/** A small wind wave that runs in over the top of whoever is at (x, y), and falls flat on the sand behind. `k` 0..1. */
export const Breaker: React.FC<{ k: number; x: number; y: number; s?: number; fill?: string }> = ({ k, x, y, s = 1, fill = "#a9b4ea" }) => { if (k <= 0 || k >= 1) return null; const fall = Math.min(1, Math.max(0, (k - 0.6) / 0.32)), up = Math.sin(Math.min(1, k * 1.7) * Math.PI * 0.5); return (
  <g transform={`translate(${x + (330 - k * 660) * s} ${y + 60 * fall}) scale(${s * (1 + fall * 0.5)} ${s * up * (1 - fall * 0.9)}) translate(0 -120)`} opacity={Math.min(1, k * 6) * (1 - Math.max(0, (k - 0.86) / 0.14))}>
    <path d="M 210 124 C 170 -20 80 -130 -50 -120 C -120 -112 -150 -70 -130 -40 C -104 -66 -66 -62 -56 -30 C -44 10 -90 70 -170 124 Q 20 146 210 124 Z" fill={fill} /><path d="M 60 -96 C -10 -140 -110 -120 -132 -46 M -20 -40 q 30 40 10 90 M -168 122 Q 20 144 206 122" stroke="#fffaf0" strokeWidth={14} strokeLinecap="round" fill="none" />
  </g>); };
/** The line of a hundred seen from so far off that the set's own balls are dots: a little bigger, with an edge. */
export const FarLine: React.FC<{ n: number; xOf: (n: number) => number; y: number; k: number; black?: boolean }> = ({ n, xOf, y, k, black }) => (k <= 0.01 ? null : <g opacity={k}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={xOf(i + 1)} cy={y} r={22} fill="#ffedc0" stroke="#9c7550" strokeWidth={5} />)}{black ? <circle cx={xOf(n + 1) + 8} cy={y} r={32} fill="#241d33" stroke="#fff6d8" strokeWidth={6} /> : null}</g>);
/** Somebody is at home on the island: a glow, and a spark or two. At the island's place on the screen. */
export const Hearth: React.FC<{ f: number; cam: Cam; k: number }> = ({ f, cam, k }) => { if (k <= 0.01) return null; const x = 1085 + (cam.x - (960 + (cam.x - 960) * 0.1)); return <g opacity={k} transform={`translate(${x} ${HORIZON - 38})`}><circle r={70} fill="url(#Lglow)" />{[0, 1, 2, 3].map((i) => { const t = (f / 40 + i / 4) % 1; return <circle key={i} cx={(i - 1.5) * 16 + Math.sin(t * 6 + i) * 6} cy={-10 - t * 70} r={7 * (1 - t * 0.6)} fill="#ffb24a" opacity={1 - t} />; })}</g>; };

/**
 * When the sea has gone a long way out, its line at the back goes with it: up to just under the horizon, thin and soft. The set
 * keeps that line where it always is, two steps behind whoever stands there, so this covers it with wet sand. Goes in `behind`,
 * first. Near `edge` it hands over to the set's own line, so it may be there while the sea moves.
 */
export const FarShore: React.FC<{ id?: string; f: number; cam: Cam; edge: number }> = ({ id = "S", f, cam, edge }) => {
  const half = 960 / cam.z + 80, x0 = Math.floor((cam.x - half) / 40) * 40, x1 = Math.min(cam.x + half, edge - 500); if (x1 <= x0) return null;
  let top = "", back = ""; for (let x = x0; x <= x1 + 40; x += 40) { const b = 1 - part(x, edge - 1500, edge - 500), y = sandTop(x, edge); top += `${top ? "L" : "M"} ${x} ${(y - 47 * b + Math.sin(x / 90 + f / 40) * 1.5).toFixed(1)} `; back = `L ${x} ${(y + 24 * b).toFixed(1)} ${back}`; }
  return <g><path d={`${top} ${back} Z`} fill={`url(#${id}wet)`} /><path d={top} stroke="#fffaf0" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} /></g>;
};

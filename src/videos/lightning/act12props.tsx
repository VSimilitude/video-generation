import React from "react";
import { CuteFace, DripArt, Soft, type Light, type Mood } from "../../lib/cute/cast";
import { FONT, pop, ramp, rnd, type Cam } from "../../lib/cute/stage";
import { MINUS, PLUS, RodneyArt, WarmBolt, type Bend, type Pt } from "./cast";
import type { S } from "./engine";
import { boxOf, FlashFace, fullOf, outline, type Limb } from "./flash";
import { MOUTHS } from "./mouths";
import { redraw } from "./sleep";

// What scenes 1 to 6 need and nobody else has: the bird on the pole, the icy guests,
// crackle with faces, a word in blocks, and the way Flash feels about with her tip.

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
export const Bird: React.FC<{ id: string; light: Light; look?: Pt; shock?: number; shut?: boolean; /** Beak fallen open, 0..1. */ ajar?: number }> = ({ id, light, look = [0, 0], shock = 0, shut, ajar = 0 }) => (
  <g transform={`scale(${1 - shock * 0.08} ${1 + shock * 0.16})`}>
    <path d="M -12 -4 v 10 M 12 -4 v 10" stroke="#e8894a" strokeWidth={6} strokeLinecap="round" />
    <path d={`M -30 -40 Q ${-58 - shock * 18} ${-30 - shock * 40} ${-52 - shock * 16} ${-8 - shock * 46} Q -34 -8 -26 -20 Z M 30 -40 Q ${58 + shock * 18} ${-30 - shock * 40} ${52 + shock * 16} ${-8 - shock * 46} Q 34 -8 26 -20 Z`} fill="#4f7fc4" />
    {[-14, 0, 14].map((a) => <path key={a} transform={`translate(${a * 0.5} -78) rotate(${a * (1 + shock * 1.6)})`} d={`M -5 4 Q -3 ${-14 - shock * 14} 2 ${-20 - shock * 16} Q 7 -8 5 4 Z`} fill="#4f7fc4" />)}
    <Soft id={id} size={44} light={light} fill="#74a8e6" d="M 0 -84 C 30 -84 44 -62 43 -38 C 42 -12 26 0 0 0 C -26 0 -42 -12 -43 -38 C -44 -62 -30 -84 0 -84 Z"><ellipse cy={-16} rx={30} ry={24} fill="#ffb083" /></Soft>
    <g transform={`translate(${look[0] * 5} ${-50 + look[1] * 5})`}>
      <g transform={`scale(${1 + shock * 0.3})`}><CuteFace gap={18} r={9.5} blush="#ff9fae" mood={{ look, shut, smile: 0 }} mouth={0.01} /></g>
      <path d={`M -8 6 Q 0 0 8 6 L 0 ${14 + shock * 2} Z`} fill="#ffb03e" stroke="#d9822a" strokeWidth={2.5} strokeLinejoin="round" />{shock > 0.4 || ajar > 0.1 ? <path d={`M -5 17 L 5 17 L 0 ${25 + ajar * 4} Z`} fill="#d9822a" /> : null}
    </g>
  </g>
);
/**
 * Where Drip hangs when time stops: right over the bucket, in scenes 4, 7 and (falling through it) 9.
 * `lower` is how far down slow time has let her sink by scene 7: a finger.
 */
export const DRIP_HANGS = { x: 1616, y: 664, s: 0.74, lower: 30, cam: { x: 1536, y: 762, z: 2.05 } as Cam };
/**
 * Drip on her way down. `up` 0..1 throws both arms up, `wave` waves the right one, `pat` 0..1 is the left
 * hand feeling underneath her, `run` is the phase of her legs and `legs` how much they still go.
 */
export const FallingDrip: React.FC<{ id: string; light: Light; mood?: Mood; up?: number; wave?: number; waves?: number; pat?: number; pats?: number; run?: number; legs?: number }> = ({ id, light, mood, up = 0, wave = 0, waves = 0, pat = 0, pats = 0, run = 0, legs = 0 }) => {
  const arm = (s: 1 | -1) => {
    const lift = s > 0 ? Math.max(up, waves) : up, flap = Math.sin(run * 0.9 + s) * 9 * up + (s > 0 ? Math.sin(wave) * 16 * waves : 0), p = s < 0 ? pat : 0;
    const hx = 122 + (134 - 122) * lift + flap, hy = 74 - 152 * lift, ex = hx + (58 - hx) * p, ey = hy + (150 + Math.sin(pats) * 15 - hy) * p;
    return `M ${s * 84} 30 Q ${s * (124 + 8 * p)} ${42 - 24 * lift + 62 * p} ${s * ex} ${ey}`;
  };
  let foot = -1;
  return redraw(<DripArt id={id} light={light} mood={mood} />, (el) => {
    const q = el.props as { stroke?: string; cy?: number; fill?: string };
    if (el.type === "g" && q.stroke === "#35a5d8") return <g stroke="#35a5d8" strokeWidth={24} strokeLinecap="round" fill="none"><path d={arm(-1)} /><path d={arm(1)} /></g>;
    if (el.type === "ellipse" && q.cy === 118) { const s = foot; foot = 1; const a = run + (s > 0 ? Math.PI : 0); return <ellipse transform={`translate(${s * 36 + Math.cos(a) * 20 * legs} ${120 + Math.sin(a) * 15 * legs}) rotate(${Math.cos(a) * 24 * legs})`} rx={30} ry={17} fill="#2f98cb" />; }
    return undefined;
  });
};
/**
 * RodneyArt caught by her: `blown` 0..1 blows both ends of his bow tie straight up, `ooh` 0..1 is his
 * mouth in the shape of "do".
 */
export const RodneySays: React.FC<{ id: string; light: Light; mood?: Mood; tie?: number; blown?: number; ooh?: number; f: number }> = ({ id, light, mood = {}, tie = 0, blown = 0, ooh = 0, f }) =>
  redraw(<RodneyArt id={id} light={light} tie={tie} mood={mood} />, (el) => {
    const q = el.props as { transform?: string } & React.ComponentProps<typeof CuteFace>;
    if (blown > 0.01 && el.type === "g" && q.transform?.startsWith("translate(0 116)")) return (
      <g transform={`translate(0 116) rotate(${tie * (1 - blown)})`}>
        {[-1, 1].map((k) => <path key={k} transform={`translate(${k * 13 * blown} 0) rotate(${-k * blown * (58 + Math.sin(f * 1.7 + k) * 5)}) scale(${1 + 0.42 * blown} ${1 - 0.3 * blown})`} d={`M 0 0 C ${k * 22} -30 ${k * 64} -34 ${k * 60} 0 C ${k * 64} 34 ${k * 22} 30 0 0 Z`} fill="#e8475f" stroke="#a82a48" strokeWidth={5} strokeLinejoin="round" />)}
        <circle r={13} fill="#c23552" />
      </g>
    );
    if (ooh > 0.02 && el.type === CuteFace) { const [lx, ly] = mood.look ?? [0, 0], r = q.r; return (
      <g><CuteFace {...q} mood={{ ...mood, open: 0 }} mouth={0.01} /><ellipse cx={lx * r * 0.45} cy={(q.y ?? 0) + ly * r * 0.4 + r * 1.32} rx={r * (0.2 + 0.24 * ooh)} ry={r * (0.12 + 0.42 * ooh)} fill="#7a2f45" stroke={q.ink} strokeWidth={r * 0.16} /></g>
    ); }
    return undefined;
  });
/** A leaf on the wind, 60 long. */
export const Leaf: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><path d="M -30 4 Q -6 -26 32 -4 Q 4 22 -30 4 Z" fill="#e9a24a" stroke="#b8702f" strokeWidth={3.5} strokeLinejoin="round" /><path d="M -40 9 Q -6 2 24 -3" stroke="#b8702f" strokeWidth={3.5} fill="none" strokeLinecap="round" /></g>
);

/** The top of the lawn, and of the hill at frame right: what stands on the far shore is behind these. */
const SHORE = "M -900 -3000 V 996 C -500 876 -300 876 -60 846 C 260 726 560 738 900 796 C 1060 823 1200 832 1326 830 C 1500 790 1700 720 1900 640 V -3000 Z";
/**
 * Somebody walking along the far shore, in front of the sea, the volcano and the cloud and behind the
 * lawn. Goes among the garden's children; inside it the units are the sea's (depth 0.5).
 */
export const FarShore: React.FC<React.PropsWithChildren<{ cam: Cam }>> = ({ cam, children }) => (
  <g clipPath="url(#FSc)"><defs><clipPath id="FSc" clipPathUnits="userSpaceOnUse"><path d={SHORE} /></clipPath></defs>
    <g transform={`translate(${cam.x} ${cam.y}) scale(${(1 + (cam.z - 1) * SHORE_DEPTH) / cam.z}) translate(${-(960 + (cam.x - 960) * SHORE_DEPTH)} ${-(540 + (cam.y - 540) * SHORE_DEPTH)})`}>{children}</g>
  </g>
);
export const SHORE_DEPTH = 0.5;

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

/** The garden seen from the cloud: tiny, far below. 0,0 is the hill top; `k` 0..1 how many of the pluses in its grass show. They only sit there: nothing goes up. */
export const FarGarden: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g>
    <path d="M -1100 260 C -760 90 -380 0 0 0 C 400 0 760 110 1100 260 V 420 H -1100 Z" fill="#2f6a70" /><path d="M -1100 260 C -760 90 -380 0 0 0 C 400 0 760 110 1100 260" stroke="#bfe6c0" strokeWidth={7} fill="none" opacity={0.7} />
    <g transform="translate(-210 16)"><path d="M -44 0 V -44 H 44 V 0 Z" fill="#c99a88" /><path d="M -58 -40 L 0 -92 L 58 -40 Z" fill="#a04c68" /><rect x={-28} y={-32} width={18} height={18} rx={3} fill="#ffdf8a" /><rect x={10} y={-32} width={18} height={18} rx={3} fill="#ffdf8a" /></g>
    <g transform="translate(170 12)"><path d="M -34 0 V -38 H 34 V 0 Z" fill="#7c9ea8" /><path d="M -46 -34 L -26 -64 H 26 L 46 -34 Z" fill="#a04c68" /></g>
    <path d="M 118 14 V -196" stroke="#b9c3e4" strokeWidth={8} strokeLinecap="round" /><circle cx={118} cy={-184} r={19} fill="#c3cce6" /><path d="M 106 -160 l 24 12 v -12 l -24 12 Z" fill="#e8475f" />
    <path d="M -62 16 q -4 -44 34 -44 q 40 0 36 44 Z" fill="#9d90ab" />
    {[-500, -345, -118, 38, 282, 418, 560].map((x, i) => { const q = pop(k, i * 0.1, 0.4), top = Math.pow(Math.abs(x) / 1100, 1.8) * 260; return q <= 0.01 ? null : <g key={x} transform={`translate(${x} ${top + 12 + (i % 2) * 16}) scale(${0.36 * q}) rotate(${Math.sin(f / 15 + i * 2) * 5})`}><Chum kind="plus" look={[-x / 500, -1.1]} side={i % 2 ? 1 : -1} /><path d="M -96 92 q 10 -44 -8 -76 M -52 100 q 4 -36 -6 -58 M 0 104 q -4 -38 6 -60 M 54 100 q 2 -36 10 -56 M 96 92 q -8 -44 10 -78" stroke="#4c9484" strokeWidth={17} strokeLinecap="round" fill="none" /></g>; })}
  </g>
);

// --- the slow sky ----------------------------------------------------------

/**
 * The way one arm of her goes, a slab at a time, in the shape of TRUNK (flash.tsx): every step is a
 * long slab and a sharp jog back. `ends` are where the slabs end, `jog` goes from there to the start
 * of the next. Under the last slab always hangs the small pointed one (`tail`: its jog, then its run).
 * `head` is the half width of the slab she is in now, `w` of those behind her. `face` is measured
 * from the end of the slab it rides in.
 */
export type Way = { from: Pt; ends: Pt[]; jog: Pt; tail: [Pt, Pt]; tw: number; w: number; head?: number; face: Pt; axis?: "x" | "y"; r?: number };
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k], mid = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** Where the slab that ends at `ends[i]` starts. */
export const startOf = (y: Way, i: number): Pt => (i ? add(y.ends[i - 1], y.jog) : y.from);
/**
 * Her, `k` slabs down the way; between two whole numbers she is darting. Below 1 she sprouts out of
 * `from`. `back` draws the last slab in before a dart. `wag` moves her tip, and the slab above it by
 * `loose` of that; what is behind stays where it was felt.
 */
export const climb = (y: Way, k: number, { wag = [0, 0], loose = 0.3, back = 0 }: { wag?: Pt; loose?: number; back?: number } = {}): { limb: Limb | null; tip: Pt; face: Pt; s: number; /** Where the slab she is in now ends. */ end: Pt } => {
  const N = y.ends.length, n = Math.min(N, Math.max(1, Math.floor(k + 1e-6))), u = n === N ? 0 : Math.max(0, k - n), head = y.head ?? y.w, h = head + (y.w - head) * u;
  const run = add(y.ends[n - 1], startOf(y, n - 1), -1), pull = (p: Pt, l: number): Pt => add(add(p, run, -back), wag, l * (1 - u));
  const p: Bend[] = [[...y.from, n === 1 ? h : y.w]];
  for (let i = 0; i < n - 1; i++) p.push([...y.ends[i], y.w], [...startOf(y, i + 1), i === n - 2 ? h : y.w]);
  const e = pull(y.ends[n - 1], loose), t0 = add(y.ends[n - 1], y.tail[0]), t1 = add(t0, y.tail[1]);
  p.push([...e, h]);
  let tip: Pt, face = add(e, y.face);
  if (u > 0) {
    const e2 = y.ends[n], a = add(e2, y.tail[0]), v = Math.min(1, u * 1.25);
    tip = add(mid(t1, add(a, y.tail[1]), u), wag, u);
    p.push([...mid(t0, startOf(y, n), v), y.tw + (head - y.tw) * v], [...mid(t1, e2, u), head * u], [...mid(t1, a, u), y.tw * u], [...tip, 0]);
    // round the corner with the slab, not straight down across its edge
    face = add(mid(face, add(add(e2, y.face), wag, loose), u), y.jog, 0.36 * Math.sin(u * Math.PI));
  } else { tip = pull(t1, 1); p.push([...pull(t0, (1 + loose) / 2), y.tw], [...tip, 0]); }
  const s = Math.min(1, Math.max(0, k));
  if (s <= 0.03) return { limb: null, tip: y.from, face: y.from, s: 0, end: y.from };
  const g = (q: Pt): Pt => mid(y.from, q, s);
  return { limb: { axis: y.axis, r: y.r, p: s < 1 ? p.map(([a, b, w]): Bend => [...g([a, b]), w * (0.35 + 0.65 * s)]) : p }, tip: g(tip), face: g(face), s, end: g(e) };
};
/**
 * Flash with as many arms and faces as she has: the same skin as `Flash` (flash.tsx), for a body that is
 * still growing. The first limb lies on top. Small arms carry few minuses and no face ever sits on one.
 */
export const Growing: React.FC<{ id: string; limbs: (Limb | null)[]; faces: { at: Pt; s: number; mood?: Mood }[]; children?: React.ReactNode }> = ({ id, limbs, faces, children }) => {
  const ls = limbs.filter((l): l is Limb => !!l);
  if (!ls.length) return null;
  const order = [...ls.slice(1), ls[0]], minus = [...fullOf([ls[0]]), ...fullOf(ls.slice(1)).filter((_, i) => i % 2 === 0)].filter(([x, y]) => !faces.some((q) => Math.hypot(x - q.at[0], (y - q.at[1]) * 1.2) < 112 * q.s + 8));
  return (
    <WarmBolt id={id} parts={order.map(outline)} box={boxOf(ls)} spines={order.map((l) => l.p.map(([x, y]): Pt => [x, y]))} cores={order.map((l) => Math.max(...l.p.map((b) => b[2])) * 0.62)} minus={minus}>
      {children}{faces.map((q, i) => <FlashFace key={i} {...q} />)}
    </WarmBolt>
  );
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

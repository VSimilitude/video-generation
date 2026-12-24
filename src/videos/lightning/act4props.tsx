import React from "react";
import { DripArt, KidArt, RockArt, type Light, type Mood } from "../../lib/cute/cast";
import { groundY, Stand } from "../../lib/cute/lawn";
import { FONT, H, Layer, pop, ramp, rnd, W, type Cam, type Sky } from "../../lib/cute/stage";
import { Letters } from "../moon/props";
import { Crackle, RodneyArt, type Pt } from "./cast";
import { BoomArt } from "./castMore";
import type { S } from "./engine";
import { MOUTHS } from "./mouths";
import { Bucket, Duck, mix, SPOT } from "./sets";
import { redraw } from "./sleep";

// What only the last act needs: Boom's voice as waves, a face that falls, Drip in her
// pail, the postcard, the cloud over Tonga, the kid in socks, one more storm, and the dark house.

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
/** Ember's brows when she has waited long enough: inner ends down, over an EmberArt face looking the same way. */
export const Frown: React.FC<{ look: [number, number] }> = ({ look: [lx, ly] }) => <g transform={`translate(${lx * 9} ${10 + ly * 8})`} stroke="#4a1c2a" strokeWidth={7} strokeLinecap="round" fill="none">{[-1, 1].map((k) => <path key={k} d={`M ${k * 57} -37 Q ${k * 42} -34 ${k * 27} -22`} />)}</g>;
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

// --- place 4: Tonga ---------------------------------------------------------

/** The sea, in Tonga units. The cloud's head is y 80 to 800, and what holds it up runs from there down to here. */
const TSEA = 1500;
type Lobe = [number, number, number, number];
const HEAD: Lobe[] = [[330, 480, 330, 170], [1600, 480, 330, 170], [660, 380, 390, 210], [1270, 390, 390, 210], [960, 440, 420, 240], [560, 610, 320, 140], [1370, 610, 320, 140], [960, 680, 420, 140]];
const TOPS: Lobe[] = [[520, 250, 380, 170], [960, 190, 460, 180], [1420, 250, 390, 170]];
/** Round billows, row by row from the back of the top to the front of the bottom: x, y, r. */
type Puff = [number, number, number];
const P_HEAD: Puff[] = Array.from({ length: 10 }, (_, r) => r).flatMap((r) => { const y = 150 + r * 66, w = 800 * Math.sqrt(Math.max(0.12, 1 - ((y - 450) / 390) ** 2)), n = Math.max(5, Math.round((w * 2) / 172)); return Array.from({ length: n + 1 }, (_, c): Puff => [960 - w + (c * w * 2) / n + (rnd(r * 31 + c, 33) - 0.5) * 70, y + (rnd(r * 31 + c, 34) - 0.5) * 46, 104 + rnd(r * 31 + c, 35) * 52]); });
const P_STEM: Puff[] = Array.from({ length: 13 }, (_, r) => r).flatMap((r) => { const y = 760 + r * 60, w = 178 - 74 * Math.sin((r / 12) * Math.PI) + (r > 10 ? 50 : 0); return [-1, 1, 0].map((c): Puff => [960 + c * w * 0.72 + (rnd(r * 3 + c, 37) - 0.5) * 34, y + (rnd(r * 3 + c, 38) - 0.5) * 30, w * (c ? 0.5 : 0.62) + rnd(r * 3 + c, 39) * 16]); });
const LIGHTS = Array.from({ length: 2600 }, (_, i) => {
  // lights gather in towns: each picks a lobe, then a place near one of its five middles
  const all = [...HEAD, ...TOPS], [x, y, rx, ry] = all[Math.floor(rnd(i, 71) * all.length)], c = Math.floor(rnd(i, 72) * 5), a = rnd(i, 73) * 6.283, q = Math.sqrt(rnd(i, 74)), town = i > 30 && rnd(i, 75) < 0.6;
  const u = town ? 0.55 * Math.cos(c * 1.26 + x) + Math.cos(a) * q * 0.36 : Math.cos(a) * q * 0.92, v = town ? 0.55 * Math.sin(c * 1.26 + x) + Math.sin(a) * q * 0.36 : Math.sin(a) * q * 0.88;
  return { x: x + u * rx, y: y + v * ry, r: i < 14 ? 11 : 3.2 + rnd(i, 76) ** 3 * 7, c: ["#ffffff", "#e6ebff", "#fff0c8"][i % 3], big: i < 110 };
});
/** How many are on, `t` frames after the first: 1, 2, 3, then a rush. `all` frames to the last. */
export const lightsOn = (t: number, all: number) => (t < 0 ? 0 : t >= all ? 2600 : Math.min(2600, ((Math.exp((7 * t) / all) - 1) / (Math.exp(7) - 1)) * 2600 + 1));
const Billow: React.FC<{ p: Puff[]; fill: string; edge: string; f: number; k: number }> = ({ p, fill, edge, f, k }) => (
  <g>{p.map(([x, y, r], i) => <g key={i} transform={`translate(${(x + Math.sin(f / 70 + i * 1.7 + k) * 6).toFixed(1)} ${(y + Math.cos(f / 84 + i * 2.1 + k) * 4).toFixed(1)})`}><circle r={r} fill={fill} />{i % 3 ? null : <path d={`M ${-r * 0.84} ${-r * 0.3} Q ${-r * 0.6} ${-r * 0.82} ${r * 0.02} ${-r * 0.88}`} stroke={edge} strokeWidth={r * 0.07} strokeLinecap="round" fill="none" opacity={0.4} />}</g>)}</g>
);
/** What goes up in the middle of it: ash, water, hail. `named` 0..3 makes each jump as it is named; `rub` 0..1 lets the crackle off. */
const Mixture: React.FC<{ f: number; named: [number, number, number]; rub: number }> = ({ f, named, rub }) => (
  <g>
    {Array.from({ length: 84 }, (_, i) => {
      const kind = i % 3, v = 2.6 + rnd(i, 81) * 2.4, y = 1500 - ((rnd(i, 82) * 760 + f * v) % 760), x = 960 + (rnd(i, 83) - 0.5) * 300 + Math.sin(f / 13 + i * 2) * 26, r = (11 + rnd(i, 84) * 8) * (1 + 0.5 * named[kind]), o = Math.min(1, (y - 740) / 90, (1500 - y) / 60);
      return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${kind === 1 ? 0 : f * 3 + i * 40})`} opacity={o}>
        {kind === 0 ? <path d={`M ${-r} ${-r * 0.3} L ${-r * 0.2} ${-r} L ${r} ${-r * 0.4} L ${r * 0.7} ${r * 0.8} L ${-r * 0.6} ${r * 0.7} Z`} fill="#2c2742" stroke="#b3a8cc" strokeWidth={3} strokeLinejoin="round" /> : kind === 1 ? <path d={`M 0 ${-r * 1.7} C ${r * 0.4} ${-r} ${r} ${-r * 0.4} ${r} ${r * 0.2} A ${r} ${r} 0 1 1 ${-r} ${r * 0.2} C ${-r} ${-r * 0.4} ${-r * 0.4} ${-r} 0 ${-r * 1.7} Z`} fill="#7fd6f5" stroke="#d5f4ff" strokeWidth={3} /> : <><circle r={r} fill="#f4f8ff" stroke="#b9c6ee" strokeWidth={3} /><circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.28} fill="#fff" /></>}
      </g>;
    })}
    {rub > 0.01 ? Array.from({ length: 26 }, (_, i) => { const p = 36, t = (f + i * 17) % p, k = Math.floor((f + i * 17) / p), x = 960 + (rnd(i + k * 31, 85) - 0.5) * 300, y = 930 + rnd(i + k * 31, 86) * 420, o = rub * Math.min(1, t / 4) * (1 - ramp(t, p - 10, p)), d = 6 + t * 1.7; return <g key={i} opacity={o}><Crackle kind="plus" x={x - d * 0.4} y={y - d} r={12} /><Crackle kind="minus" x={x + d * 0.4} y={y + d * 0.8} r={12} /></g>; }) : null}
  </g>
);
export type TongaProps = { f: number; cam: Cam; n: number; named?: [number, number, number]; rub?: number; name?: number };
/** One huge cloud with its lights coming on; under it the sea, and under that what it came out of. */
export const Tonga: React.FC<TongaProps> = ({ f, cam, n, named = [0, 0, 0], rub = 0, name = 1e9 }) => {
  const on = Math.floor(n), inside = ramp(cam.z, 1.3, 1.9);
  return (
    <g>
      <defs>
        <linearGradient id="TOs" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2={TSEA}><stop offset="0" stopColor="#1d1c4c" /><stop offset=".55" stopColor="#4d4488" /><stop offset="1" stopColor="#e0a0a8" /></linearGradient>
        <linearGradient id="TOw" gradientUnits="userSpaceOnUse" x1="0" y1={TSEA} x2="0" y2="2150"><stop offset="0" stopColor="#7a78b8" /><stop offset=".16" stopColor="#4a56a4" /><stop offset="1" stopColor="#1a2360" /></linearGradient>
        <linearGradient id="TOc" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stopColor="#a49ecb" /><stop offset=".42" stopColor="#7a749f" /><stop offset="1" stopColor="#57517f" /></linearGradient>
        <linearGradient id="TOe" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stopColor="#8f88b6" /><stop offset=".5" stopColor="#645d8d" /><stop offset="1" stopColor="#8d6f92" /></linearGradient>
        <clipPath id="TOk"><rect x={400} y={0} width={1120} height={TSEA + 2} /></clipPath>
        <linearGradient id="TOm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6a9a" /><stop offset="1" stopColor="#3d3470" /></linearGradient>
        <radialGradient id="TOl"><stop offset="0" stopColor="#fff" /><stop offset=".22" stopColor="#e6ebff" stopOpacity=".8" /><stop offset="1" stopColor="#a9b8ff" stopOpacity="0" /></radialGradient>
        <radialGradient id="TOf"><stop offset="0" stopColor="#ffd27a" /><stop offset=".4" stopColor="#ff9a5c" stopOpacity=".6" /><stop offset="1" stopColor="#ff7a5c" stopOpacity="0" /></radialGradient>
      </defs>
      <Layer cam={cam}>
        <rect x={-1600} y={-900} width={5120} height={TSEA + 900} fill="url(#TOs)" />
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-900 + rnd(i, 91) * 3700} cy={-500 + rnd(i, 92) * 1200} r={2 + rnd(i, 93) * 2.4} fill="#fff3cf" opacity={0.4} />)}
        {/* the sea in two halves: far water behind him, and the cut edge in front, so we see what is under it */}
        <rect x={-1600} y={TSEA - 26} width={5120} height={900} fill="url(#TOw)" />
        <circle cx={960} cy={1600} r={330} fill="url(#TOf)" opacity={0.85 + 0.15 * Math.sin(f / 20)} />
        <path d="M 330 2120 C 560 2040 740 1760 830 1616 Q 960 1588 1090 1616 C 1180 1760 1360 2040 1590 2120 Z" fill="url(#TOm)" /><path d="M 822 1630 Q 960 1596 1098 1630 Q 1072 1690 1044 1660 Q 1020 1736 984 1668 Q 940 1722 916 1660 Q 868 1700 822 1630 Z" fill="#ff9a5c" /><path d="M 330 2120 C 560 2040 740 1760 830 1616" stroke="#c8a0c0" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
        <path d={`M 850 1624 C 880 1560 830 1500 760 1440 H 1160 C 1090 1500 1040 1560 1070 1624 Z`} fill="#6e6a9c" opacity={0.9} />
        {Array.from({ length: 16 }, (_, i) => { const k = (f / 70 + rnd(i, 94)) % 1; return <circle key={i} cx={960 + (rnd(i, 95) - 0.5) * 360} cy={1650 - k * 130} r={5 + rnd(i, 96) * 8} fill="none" stroke="#d5e6ff" strokeWidth={3} opacity={0.6 * (1 - k)} />; })}
        <g clipPath="url(#TOk)"><rect x={850} y={700} width={220} height={800} fill="#645d8d" /><Billow p={P_STEM} fill="url(#TOe)" edge="#e3d9f2" f={f * 2.4} k={3} /></g>
        <g opacity={inside}><rect x={780} y={820} width={360} height={600} rx={150} fill="#544d80" opacity={0.9} filter="url(#TOx)" /><filter id="TOx" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26" /></filter><Mixture f={f} named={named} rub={rub} /></g>
        <ellipse cx={960} cy={470} rx={760} ry={290} fill="#6a648f" /><Billow p={P_HEAD} fill="url(#TOc)" edge="#dcd5f2" f={f} k={1} />
        {LIGHTS.map((p, i) => { if (i >= on) return null; const k = i < 40 ? Math.min(1, (n - i) / Math.max(1, i * 0.35)) : 1; return p.big ? <circle key={i} cx={p.x} cy={p.y} r={p.r * 5 * (0.4 + 0.6 * k)} fill="url(#TOl)" opacity={0.75 * k} /> : <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={0.88} />; })}
        {/* the waterline */}
        <ellipse cx={960} cy={TSEA + 2} rx={330} ry={26} fill="#efe6f6" opacity={0.85} />{[-1, 1].flatMap((d) => [0, 1, 2].map((i) => <ellipse key={`${d}${i}`} cx={960 + d * (190 + i * 74)} cy={TSEA - 10 + i * 6 + Math.sin(f / 11 + i) * 4} rx={58 - i * 8} ry={26 - i * 5} fill="#f6f0fb" opacity={0.8} />))}
        {[-1600].map((x) => <path key={x} d={`M ${x} ${TSEA} ${Array.from({ length: 57 }, () => "q 45 -13 90 0").join(" ")} `} stroke="#cfd6ff" strokeWidth={7} fill="none" opacity={0.6} strokeLinecap="round" />)}
        {f > name - 2 ? <><Letters f={f} at={name} text="Hunga" x={1600} y={1730} size={190} fill="#ffd45e" /><Letters f={f} at={name + 14} text="Tonga" x={1690} y={1880} size={120} /></> : null}
      </Layer>
    </g>
  );
};

// --- twenty-seven little lights --------------------------------------------

export const PASSING = 27;
/** They fly in one a frame while he says it, and hang in a row behind him so we can see how many that was; `off` lets them go. */
export const LittleLights: React.FC<{ f: number; at: number; dur: number; off: number }> = ({ f, at, dur, off }) => (
  <g>
    <defs><radialGradient id="LLg"><stop offset="0" stopColor="#fff" /><stop offset=".3" stopColor="#dfe6ff" stopOpacity=".85" /><stop offset="1" stopColor="#a9b8ff" stopOpacity="0" /></radialGradient></defs>
    {Array.from({ length: PASSING }, (_, i) => {
      const t0 = at + (i / PASSING) * dur, t = f - t0; if (t < -10) return null;
      const u = 1 - (i + 0.5) / PASSING, a = Math.min(1, Math.max(0, (t + 10) / 14)), k = 1 - (1 - a) ** 3, gone = ramp(f, off + i * 0.5, off + i * 0.5 + 24);
      const px = (v: number) => 120 + v * 1680, py = (v: number) => 330 - Math.sin(v * Math.PI) * 220, v = -0.25 + (u + 0.25) * k + gone * (1.3 - u + 0.1), x = px(v), y = py(Math.min(1, Math.max(0, v))) + Math.sin(f / 16 + i) * 3;
      return <g key={i}>{a < 1 ? <path d={`M ${x} ${y} L ${px(v - 0.12)} ${py(Math.min(1, Math.max(0, v - 0.12)))}`} stroke="#cfd8ff" strokeWidth={9} strokeLinecap="round" opacity={0.5 * (1 - a)} /> : null}<circle cx={x} cy={y} r={38} fill="url(#LLg)" opacity={0.8} /><circle cx={x} cy={y} r={11} fill="#fff" /></g>;
    })}
  </g>
);

// --- socks, a doorknob, and somebody very small ------------------------------

/** The round window at the end: the kid in socks along the carpet, hair standing up; then the doorknob from close by, the snap, and a Boom the size of a pea taking a bow. */
export const Doorknob: React.FC<{ f: number; from: number; reach: number; snap: number; bow: number }> = ({ f, from, reach, snap, bow }) => {
  const k = pop(f, from, 22), near = ramp(f, reach + 14, snap - 2), on = f >= snap && f < snap + 8;
  const rub = f < reach + 4 ? Math.sin((f - from) / 4.2) : 0, close = ramp(f, reach + 2, reach + 16), walk = Math.min(1, Math.max(0, (f - from) / (reach - from))), point = ramp(f, reach - 14, reach + 4), kx = -225 + 175 * walk, zoom = 1 + 2.4 * ramp(f, snap + 5, snap + 30), hand = near * 118;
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
          {on ? <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d="M 34 4 l 10 -16 l 6 14 l 14 -12" stroke="#8fc0ff" strokeWidth={13} /><path d="M 34 4 l 10 -16 l 6 14 l 14 -12" stroke="#fff" strokeWidth={6} /></g> : null}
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

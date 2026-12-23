import React from "react";
import { DripArt, RockArt, type Light, type Mood } from "../../lib/cute/cast";
import { groundY, Stand } from "../../lib/cute/lawn";
import { FONT, H, Layer, pop, ramp, rnd, W, type Cam } from "../../lib/cute/stage";
import { Letters } from "../moon/props";
import { Crackle, RodneyArt, type Pt } from "./cast";
import { BoomArt } from "./castMore";
import type { S } from "./engine";
import { MOUTHS } from "./mouths";
import { Bucket, Duck, mix } from "./sets";

// What only the last act needs: Boom's voice as waves, a face that falls, Drip in her
// pail, the postcard, the cloud over Tonga, the doorknob, and the kid from above.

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

const Sock: React.FC<{ x: number; dy?: number }> = ({ x, dy = 0 }) => (
  <g transform={`translate(${x} ${dy})`}>
    <path d="M -40 -760 V -190 H 40 V -760 Z" fill="#f3b58e" /><path d="M -46 -210 H 46 V -76 Q 60 -66 120 -56 Q 156 -46 150 -14 Q 146 0 122 0 H -30 Q -50 0 -48 -30 Z" fill="#ff9f8f" stroke="#c96a68" strokeWidth={6} strokeLinejoin="round" />
    <path d="M -46 -186 H 46 M -46 -146 H 46 M -46 -106 H 46" stroke="#fff6e6" strokeWidth={18} /><path d="M 104 -58 Q 92 -30 104 -2" stroke="#fff6e6" strokeWidth={12} fill="none" />
  </g>
);
/** The round window at the end: first the socks on the carpet, then up to the doorknob, the snap, and a Boom the size of a pea taking a bow. */
export const Doorknob: React.FC<{ f: number; from: number; reach: number; snap: number; bow: number }> = ({ f, from, reach, snap, bow }) => {
  const k = pop(f, from, 22), up = ramp(f, reach - 6, reach + 18), near = ramp(f, reach + 14, snap - 2), on = f >= snap && f < snap + 8;
  const rub = f < reach + 4 ? Math.sin((f - from) / 4.2) : 0, zoom = 1 + 2.4 * ramp(f, snap + 5, snap + 30), hand = near * 118;
  const born = pop(f, snap + 5, 18), b = ramp(f, bow, bow + 12) * (1 - ramp(f, bow + 26, bow + 38)), after = f > bow + 34;
  // the gap between finger and brass, in window units
  const gx = 34, gy = -26;
  return (
    <g transform={`translate(960 520) scale(${k})`}>
      <clipPath id="dk"><circle r={430} /></clipPath><circle r={450} fill="#1f1a4a" opacity={0.25} transform="translate(0 14)" /><circle r={448} fill="#fff6e2" />
      <g clipPath="url(#dk)">
        <g transform={`scale(${zoom}) translate(${-(gx - 10) * Math.min(1, (zoom - 1) / 2.4)} ${-(gy - 8) * Math.min(1, (zoom - 1) / 2.4)}) translate(0 ${(1 - up) * -980})`}>
          {/* the wall, the door */}
          <rect x={-460} y={-460} width={920} height={1700} fill="#d9a7a0" /><rect x={-460} y={1108} width={420} height={34} fill="#b98078" /><rect x={-40} y={-460} width={520} height={1604} fill="#6f4468" /><path d="M -40 -460 V 1144" stroke="#4a2f50" strokeWidth={16} /><rect x={210} y={-420} width={300} height={400} rx={26} fill="none" stroke="#8a5a80" strokeWidth={14} /><rect x={210} y={180} width={300} height={500} rx={26} fill="none" stroke="#8a5a80" strokeWidth={14} />
          <circle cx={156} cy={10} r={104} fill="#a9713a" /><circle cx={150} cy={-4} r={92} fill="#ffc95e" /><path d="M 82 44 A 92 92 0 0 0 226 48" stroke="#d9942e" strokeWidth={16} fill="none" strokeLinecap="round" /><ellipse cx={118} cy={-44} rx={28} ry={17} fill="#fff3c4" transform="rotate(-36 118 -44)" />
          {/* finger */}
          <g transform={`translate(${-108 + hand} 0)`}>
            <path d="M -460 176 L -250 96" stroke="#ef7468" strokeWidth={150} strokeLinecap="round" /><path d="M -236 88 q 30 -54 96 -46 q 40 12 36 58 q -14 52 -76 58 q -60 0 -56 -70 Z" fill="#f3b58e" /><path d="M -150 62 L 6 14" stroke="#f3b58e" strokeWidth={60} strokeLinecap="round" /><path d="M -6 -4 q 24 -6 30 14" stroke="#fbdcc8" strokeWidth={13} fill="none" strokeLinecap="round" /><path d="M -166 108 q 30 20 60 -4 M -178 134 q 26 16 50 0" stroke="#d98f6e" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
          {on ? <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d="M 34 4 l 10 -16 l 6 14 l 14 -12" stroke="#8fc0ff" strokeWidth={13} /><path d="M 34 4 l 10 -16 l 6 14 l 14 -12" stroke="#fff" strokeWidth={6} /></g> : null}
          {f > snap + 4 ? <g transform={`translate(${gx - 15} ${gy - 22}) rotate(${b * 34} 0 24) scale(${0.25 * born} ${0.25 * born * (1 - b * 0.12)})`}><BoomArt id="pea" light={{ x: 0.7, y: -0.6, shade: "#4c3a78", rim: "#ffe3a8", k: 0.8 }} t={f / 30} voice={0.5 * (1 - ramp(f, snap + 10, snap + 40))} mood={{ look: b > 0.2 ? [0.2, 1] : [0, 0], shut: b > 0.5, smile: 1, open: !after && b < 0.1 && f < bow ? 0.5 : 0, brow: 0.15 }} /></g> : null}
          {/* the carpet, one floor down */}
          <g transform="translate(0 980)">
            <rect x={-460} y={158} width={920} height={340} fill="#5a7ab8" />{Array.from({ length: 46 }, (_, i) => <path key={i} d={`M ${-450 + i * 20} 166 q ${rub * 6} -14 ${4 + rub * 9} -24`} stroke={i % 2 ? "#7f9ad2" : "#4a66a4"} strokeWidth={11} strokeLinecap="round" fill="none" />)}{[250, 330].map((y) => <path key={y} d={`M -460 ${y} H 460`} stroke="#ffd98a" strokeWidth={12} strokeDasharray="42 26" />)}
            <g opacity={1 - ramp(up, 0.25, 0.7)}><Sock x={-150 + rub * 46} dy={172} /><Sock x={80 - rub * 46} dy={196} /></g>
            {Array.from({ length: 12 }, (_, i) => { const t = (f - from - 14 - i * 6) / 26; if (t < 0 || t > 1.6) return null; const x = -170 + rnd(i, 97) * 340; return <Crackle key={i} kind={i % 2 ? "minus" : "plus"} x={x + (rnd(i, 98) - 0.5) * 90 * t} y={176 - pop(t, 0, 1) * (60 + rnd(i, 99) * 90)} r={16} o={1 - ramp(t, 1.1, 1.6)} />; })}
          </g>
        </g>
      </g>
    </g>
  );
};

// --- place 5 ----------------------------------------------------------------

/** The kid's way across the dark house: left and right again, as even as her steps in the sky. */
export const STEPS: Pt[] = [[250, 440], [478, 790], [706, 440], [934, 790], [1162, 446], [1390, 790], [1634, 690]];
/** The kid from above in pyjamas, arms out, facing along `turn` degrees. `feel` -1..1 sweeps the arms, `step` swings the feet, `jump` 0..1 is a fright. */
export const KidAbove: React.FC<{ turn: number; step: number; feel: number; jump?: number }> = ({ turn, step, feel, jump = 0 }) => (
  <g transform={`rotate(${turn}) scale(${1 + jump * 0.12})`}>
    <ellipse cx={6 + jump * 10} cy={10 + jump * 12} rx={72} ry={86} fill="#0c0d2c" opacity={0.45} />
    {[-1, 1].map((k) => <ellipse key={k} cx={22 + k * step * 40} cy={k * 28} rx={30} ry={16} fill="#c99488" />)}
    <g transform={`rotate(${feel * 17})`}><path d={`M 4 -50 Q 58 -86 ${106 - jump * 30} ${-52 - jump * 40} M 4 50 Q 58 86 ${106 - jump * 30} ${52 + jump * 40}`} stroke="#c06a78" strokeWidth={30} strokeLinecap="round" fill="none" />{[-1, 1].map((k) => <g key={k} transform={`translate(${110 - jump * 30} ${k * (54 + jump * 40)})`}><circle r={16} fill="#c99488" />{[-24, 4, 32].map((a) => <path key={a} transform={`rotate(${a * k})`} d="M 8 0 H 24" stroke="#c99488" strokeWidth={9} strokeLinecap="round" />)}</g>)}</g>
    <ellipse rx={46} ry={70} fill="#c06a78" /><ellipse cx={-14} rx={30} ry={58} fill="#a4566c" opacity={0.5} />{[[-34, -34], [-30, 40], [24, 50], [22, -52]].map(([x, y]) => <path key={`${x}${y}`} transform={`translate(${x} ${y})`} d="M0 -9 L2.6 -2.8 9 -2.5 4 1.8 5.6 8.4 0 4.8 -5.6 8.4 -4 1.8 -9 -2.5 -2.6 -2.8Z" fill="#d9bd84" />)}
    <g transform={`rotate(${feel * -24})`}><path d="M 46 0 C 46 40 14 54 -10 52 C -44 48 -56 20 -54 -2 C -52 -36 -28 -54 -4 -52 C 24 -50 46 -30 46 0 Z" fill="#6a4450" /><path d="M -10 -6 q -18 -6 -22 8 q 6 14 20 6 M 8 -30 q -20 -6 -30 0 M 10 30 q -16 8 -30 2" stroke="#523442" strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M -44 -6 l -20 -6 l 6 12 l -8 10 l 20 -2" fill="#6a4450" /></g>
  </g>
);
/** Footprints from step to step as far as leg `i`, `k` 0..1 of the way along it. `glow` lights them. */
export const Footprints: React.FC<{ i: number; k: number; glow: number }> = ({ i, k, glow }) => {
  const c = mix("#b9c2f2", "#ffffff", glow);
  return <g>{STEPS.slice(0, i + 1).flatMap(([px, py], j) => {
    const [qx, qy] = STEPS[j + 1] ?? [px, py], len = Math.hypot(qx - px, qy - py), n = Math.round(len / 52), a = (Math.atan2(qy - py, qx - px) * 180) / Math.PI;
    return Array.from({ length: n + 1 }, (_, d) => { const u = d / n; return j === i && u > k - 0.06 ? null : <g key={`${j}-${d}`} transform={`translate(${px + (qx - px) * u} ${py + (qy - py) * u}) rotate(${a}) translate(0 ${d % 2 ? 14 : -14})`} fill={c} opacity={0.8 + 0.2 * glow}><ellipse rx={14} ry={7.5} />{[-5, 0, 5].map((t) => <circle key={t} cx={18} cy={t} r={2.8} />)}</g>; });
  })}</g>;
};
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

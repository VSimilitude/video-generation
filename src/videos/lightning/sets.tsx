import React from "react";
import { interpolateColors } from "remotion";
import { KidArt, Soft, type Light, type Mood } from "../../lib/cute/cast";
import { groundY, Lawn, SKY_DEPTH, type LawnProps } from "../../lib/cute/lawn";
import { FONT, H, Layer, lightOf, mixSky, pop, ramp, rnd, SKIES, toScreen, W, type Cam, type Sky } from "../../lib/cute/stage";
import { Crackle, SparkHand } from "./cast";
import { TIP } from "./flash";

// The places of "One Question for Flash". One garden, drawn once: PoleTop looks
// down on the same garden from the top of the same pole. Stage units throughout;
// a scene brings a Sky, a Cam and a clock.

export { breathe, Glow, halo, hop, live, near, Svg } from "../moon/act1";

// --- the hours of the film -------------------------------------------------

export const SKY = {
  /** Scene 1: the bay at night, storm far out. */
  bay: { top: "#100f2c", mid: "#24214f", low: "#4b4180", seaA: "#3b3870", seaB: "#191b44", hillA: "#1f4450", hillB: "#2d5a60", edge: "#7fa79c", grass: "#183c48", stars: 0.51, shade: "#141338", rim: "#cfd2ff", lx: -0.6, ly: -0.75, win: 1 },
  /** Scene 2: low sun from frame left. */
  morning: { ...mixSky(SKIES.dawn, SKIES.day, 0.42), stars: 0, rim: "#ffeec4", lx: -0.95, ly: -0.3, win: 0 },
  /** Scenes 3 and 9: yellow-grey, wind, every window lit. */
  yellow: { top: "#5d5a72", mid: "#9c8f7e", low: "#e0cb8e", seaA: "#a89f86", seaB: "#4d5c72", hillA: "#4d7060", hillB: "#829456", edge: "#e6dda2", grass: "#3f6150", stars: 0.51, shade: "#3c345c", rim: "#fff0bd", lx: -0.6, ly: -0.7, win: 0.9 },
  /** Slow time: the approved storm of the look test. */
  storm: { top: "#211e55", mid: "#4b4398", low: "#a48fd6", seaA: "#8278c6", seaB: "#353a86", hillA: "#3a7478", hillB: "#4f9384", edge: "#bfe6c0", grass: "#2a5c66", stars: 0.51, shade: "#2a2466", rim: "#fff0cf", lx: 0.7, ly: -0.7, win: 1 },
  /** Scene 11: the rain thins, low gold light under the cloud. */
  clearing: { top: "#6d78ae", mid: "#dcae90", low: "#ffe2a0", seaA: "#eebb92", seaB: "#5a7eae", hillA: "#50906e", hillB: "#a2bf68", edge: "#fff0a8", grass: "#40806a", stars: 0, shade: "#4c3a78", rim: "#ffe3a8", lx: 0.95, ly: -0.35, win: 0.6 },
  /** Scene 13: the storm has gone over the hill. */
  dusk: { top: "#33306f", mid: "#7d5c9c", low: "#e39a98", seaA: "#a378a8", seaB: "#3d4488", hillA: "#33646a", hillB: "#4d8472", edge: "#d4d79c", grass: "#295560", stars: 0.2, shade: "#2a2360", rim: "#ffd6b0", lx: 0.8, ly: -0.3, win: 1 },
  /** The lights are out. */
  dark: { top: "#0f1030", mid: "#1e2050", low: "#34356e", seaA: "#2b2f66", seaB: "#141a42", hillA: "#16343f", hillB: "#1f4650", edge: "#517a80", grass: "#112e38", stars: 0.7, shade: "#0f1030", rim: "#9fb0e8", lx: -0.7, ly: -0.6, win: 0 },
  /** And then one light still on: the full moon, low at frame left. */
  silver: { top: "#191b4a", mid: "#3d4486", low: "#8d93c6", seaA: "#7d88c2", seaB: "#28346f", hillA: "#2c5b6b", hillB: "#4b8585", edge: "#e2f0dc", grass: "#23505c", stars: 1, shade: "#1a1c4e", rim: "#eef2ff", lx: -0.9, ly: -0.45, win: 0 },
} satisfies Record<string, Sky>;
/** A sky in the half second of a strike: a little brighter, never white. `k` from strikeGlow(). */
export const lit = (sky: Sky, k: number): Sky => (k <= 0 ? sky : mixSky(sky, { ...sky, top: "#8f9ae0", mid: "#b3bdf0", low: "#dfe4ff", seaA: "#aab6ec", seaB: "#6673c0", shade: mix(sky.shade, "#8a94d8", 0.8), hillA: mix(sky.hillA, "#a9cbe0", 0.5), hillB: mix(sky.hillB, "#bfe0e4", 0.5), edge: "#eef6ff" }, 0.55 * k));
export const mix = (a: string, b: string, t: number) => interpolateColors(t, [0, 1], [a, b]);

// --- slow time -------------------------------------------------------------

/**
 * How slow the world runs: 0 real speed, 1 stopped, 2 backwards. Give a number,
 * or a function of the frame when it changes inside the scene.
 */
export type Slow = number | ((f: number) => number);
export const slowAt = (slow: Slow, f: number) => (typeof slow === "number" ? slow : slow(f));
/** The world's own clock in frames. Feed it to anything that must hang still (Garden and Rain do). */
export const worldClock = (f: number, slow: Slow): number => {
  if (typeof slow === "number") return f * (1 - slow);
  let t = 0;
  for (let i = 0; i < f; i++) t += 1 - slow(i);
  return t;
};
const lum = (c: string) => { const m = c.startsWith("#") ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number); return (0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2]) / 255; };
/** The belly of a cloud under this sky: lighter than the sky above it, never as bright as the horizon. */
const belly = (sky: Sky) => mix(mix(sky.mid, sky.low, 0.52), sky.shade, Math.min(0.5, Math.max(0, (lum(sky.low) - 0.62) * 2.4)));
/** Lumps down the side of a cloud, for when its end is in the picture. */
const side = (x: number, y: number, up: number, s: number, k: number): [number, number, number, number][] => Array.from({ length: Math.ceil(up / (110 * s)) }, (_, i) => [x + (rnd(i, k) - 0.5) * 90 * s, y - i * 110 * s, (130 + rnd(i, k + 1) * 90) * s, (90 + rnd(i, k + 2) * 26) * s]);
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Keep a patch of picture free of drops, in screen pixels: x, y, radius. */
export type Clear = [number, number, number];
/**
 * Rain over the whole picture, at three distances. Streaks while it falls, glass
 * beads while it hangs; one `slow` drives both. `amount` 0..1 thins it.
 */
export const Rain: React.FC<{ f: number; slow?: Slow; amount?: number; cam?: Cam; clear?: Clear[]; n?: number; color?: string }> = ({ f, slow = 0, amount = 1, cam = { x: W / 2, y: H / 2, z: 1 }, clear = [], n = 96, color = "#a9dcf5" }) => {
  const t = worldClock(f, slow), v = Math.min(1, Math.abs(1 - slowAt(slow, f))), hang = 1 - Math.min(1, v * 1.6);
  if (amount <= 0) return null;
  return (
    <g>
      {Array.from({ length: Math.round(n * amount) }, (_, i) => {
        const near = i % 3, d = [0.45, 0.8, 1.15][near], r = (4 + rnd(i, 23) * 5) * (0.75 + near * 0.3), z = 1 + (cam.z - 1) * d;
        const x = mod(rnd(i, 21) * 2100 - (cam.x - W / 2) * d * z - t * 4.4 * d, 2100) - 90, y = mod(rnd(i, 22) * 1300 - (cam.y - H / 2) * d * z + t * (46 + rnd(i, 24) * 12) * d, 1300) - 110;
        const o = clear.reduce((k, [cx, cy, cr]) => Math.min(k, ramp(Math.hypot(x - cx, y - cy), cr * 0.8, cr)), 1) * [0.45, 0.65, 0.85][near];
        if (o < 0.02) return null;
        const len = v * (54 + near * 26);
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={o}>
            {v > 0.06 ? <path d={`M 0 0 l ${(len * 0.1).toFixed(1)} ${(-len).toFixed(1)}`} stroke={color} strokeWidth={r * 0.5} strokeLinecap="round" opacity={0.75 * Math.min(1, v * 1.5)} /> : null}
            {hang > 0.02 ? <g opacity={hang}><path d={`M 0 ${-r * 2} C ${r * 0.4} ${-r} ${r} ${-r * 0.4} ${r} ${r * 0.2} A ${r} ${r} 0 1 1 ${-r} ${r * 0.2} C ${-r} ${-r * 0.4} ${-r * 0.4} ${-r} 0 ${-r * 2} Z`} fill={color} /><circle cx={-r * 0.3} cy={-r * 0.1} r={r * 0.28} fill="#fff" /></g> : null}
          </g>
        );
      })}
    </g>
  );
};

// --- the cloud -------------------------------------------------------------

/** Underside of the storm cloud from x0 to x1 with its lowest lobes about 100 below y; solid above. `minus` 0..1 crowds the bottom with crackle. */
export const CloudBase: React.FC<{ id: string; sky: Sky; x0: number; x1: number; y: number; f?: number; minus?: number; up?: number; s?: number }> = ({ id, sky, x0, x1, y, f = 0, minus = 0, up = 1400, s = 1 }) => {
  const step = 250 * s, n = Math.ceil((x1 - x0) / step) + 1;
  const lobes = Array.from({ length: n }, (_, i): [number, number, number, number] => [x0 + i * step + (rnd(i, 41) - 0.5) * 60 * s + Math.sin(f / 60 + i) * 5, y + (rnd(i, 42) - 0.4) * 34 * s, (190 + rnd(i, 43) * 50) * s, (88 + rnd(i, 44) * 34) * s]);
  const a = mix(sky.top, sky.mid, 0.92), b = belly(sky), top = mix(sky.top, sky.mid, 0.4), hi = mix(a, b, 0.55);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={a} /></linearGradient>
        <filter id={`${id}b`} filterUnits="userSpaceOnUse" x={x0 - 300} y={y - 220 * s} width={x1 - x0 + 600} height={520 * s}><feGaussianBlur stdDeviation={18 * s} /></filter>
      </defs>
      <g filter={`url(#${id}b)`} opacity={0.5} fill={mix(sky.top, "#0c0a2c", 0.4)}>{lobes.map(([x, q, rx, ry], i) => <ellipse key={i} cx={x} cy={q + 34 * s} rx={rx} ry={ry} />)}</g>
      <rect x={x0 - 200} y={y - up} width={x1 - x0 + 400} height={up + 42 * s} fill={`url(#${id}u)`} />
      {[x0 - 200, x1 + 200].map((x, e) => side(x, y - 60 * s, up - 60 * s, s, 61 + e * 5).map(([p, q, rx, ry], i) => <ellipse key={`${e}${i}`} cx={p} cy={q} rx={rx} ry={ry} fill={mix(a, top, Math.min(1, (y - q) / up))} />))}
      {lobes.map(([x, q, rx, ry], i) => <ellipse key={i} cx={x} cy={q} rx={rx} ry={ry} fill={`url(#${id}g)`} />)}
      <g opacity={0.5} fill={hi}>{lobes.map(([x, q, rx, ry], i) => <ellipse key={i} cx={x + 26 * s} cy={q - 28 * s} rx={rx * 0.84} ry={ry * 0.8} />)}</g>
      <g fill="none" stroke={mix(b, "#ffffff", 0.35)} strokeWidth={6 * s} strokeLinecap="round" opacity={0.35}>{lobes.map(([x, q, rx, ry], i) => <path key={i} d={`M ${x - rx * 0.7} ${q + ry * 0.7} Q ${x} ${q + ry * 1.24} ${x + rx * 0.7} ${q + ry * 0.7}`} />)}</g>
      {minus > 0 ? Array.from({ length: Math.round((n - 1) * 2.4 * minus) }, (_, i) => { const m = Math.round((n - 1) * 2.4), u = (i * 7) % m; return <Crackle key={i} kind="minus" x={x0 + ((u + 0.5) / m) * (x1 - x0) + (rnd(i, 45) - 0.5) * 50} y={y + 26 * s + rnd(i, 46) * 34 * s + Math.sin(f / 14 + i * 2) * 3} r={12 * s} o={0.85} />; }) : null}
    </g>
  );
};
/** Storm far away: soft banks in the sky, behind the sea. `cover` 0..1 brings them in from frame left; above 1 they walk off over the hill. */
const FarCloud: React.FC<{ sky: Sky; cover: number; f: number }> = ({ sky, cover, f }) => {
  const c = mix(sky.top, sky.mid, 0.55), d = mix(sky.top, sky.mid, 0.85), off = (cover - 1) * 3400;
  return (
    <g transform={`translate(${off} 0)`}>
      {[{ y: 150, s: 1.25, c: d, k: 0 }, { y: 20, s: 1.6, c, k: 9 }].map((b) => (
        <g key={b.y} fill={b.c} opacity={0.94}><rect x={-1100} y={-1500} width={4200} height={1500 + b.y} />{[-1100, 3100].map((x, e) => side(x, b.y, 1100, b.s, 71 + e * 5 + b.k).map(([p, q, rx, ry], i) => <ellipse key={`${e}${i}`} cx={p} cy={q} rx={rx} ry={ry} />))}{Array.from({ length: 15 }, (_, i) => <ellipse key={i} cx={-1080 + i * 296 + rnd(i, 51 + b.k) * 80 + Math.sin(f / 90 + i) * 8} cy={b.y + rnd(i, 52 + b.k) * 40} rx={(150 + rnd(i, 53) * 60) * b.s} ry={(56 + rnd(i, 54) * 30) * b.s} />)}</g>
      ))}
    </g>
  );
};

// --- garden furniture ------------------------------------------------------

/** Where things stand in the garden (x on the lawn; y from groundY where they stand on it). */
export const SPOT = {
  house: 300, kid: 660, rock: 930, pole: 1180, shed: 1376, bucket: 1616, line: [1790, 2170] as [number, number],
  /** Tip of the pole; Rodney's face is 135 below it. */
  tip: [1180, -330] as [number, number],
};
export const RODNEY = { x: SPOT.pole, y: SPOT.tip[1] + 135, s: 0.9 };
/** The two everyday cameras: standing in the garden, and the wide with Rodney, the bay and the cloud all in it. */
export const GARDEN: Cam = { x: 1190, y: 610, z: 1 };
export const GARDEN_WIDE: Cam = { x: 1010, y: 100, z: 0.55 };

/** A yellow toy duck, about 60 wide, looking right. */
export const Duck: React.FC<{ look?: number }> = ({ look = 0 }) => (
  <g>
    <path d="M -34 6 q -2 -18 12 -14 q 10 4 18 -2 q -8 -26 14 -30 q 22 -2 22 18 q 0 8 -6 14 q 10 12 0 24 q -12 14 -36 12 q -22 -2 -24 -22 Z" fill="#ffd84a" stroke="#d99a20" strokeWidth={4} strokeLinejoin="round" />
    <path d="M 30 -26 q 16 -2 18 6 q -6 8 -20 4 Z" fill="#ff9a3a" stroke="#d9702a" strokeWidth={3} strokeLinejoin="round" />
    <path d="M -18 8 q 12 12 26 0" stroke="#e8a93a" strokeWidth={5} fill="none" strokeLinecap="round" /><circle cx={18 + look * 3} cy={-26} r={4.5} fill="#2b2440" /><circle cx={16.6 + look * 3} cy={-27.6} r={1.5} fill="#fff" />
  </g>
);

const WIN: [number, number, number, number][] = [[-166, -96, 76, 84], [66, -100, 92, 92]];
/** The kid's house from the garden side: four windows, 0 left, 1 right (the kid's), 2 and 3 in the roof. `on` lights each. */
export const GardenHouse: React.FC<{ light: Light; on: [number, number, number, number]; door?: number; doorGlow?: string; weather?: number; kid?: { wave?: number; duck?: boolean } }> = ({ light, on, door = 0, doorGlow = "#c9d6ff", weather = 0, kid }) => {
  const pane = (k: number) => <><rect width={100} height={100} rx={18} fill="#4d4a80" /><rect width={100} height={100} rx={18} fill="#ffdf8a" opacity={k} /></>;
  return (
    <g>
      <rect x={86} y={-330} width={46} height={96} rx={8} fill="#8d5470" /><rect x={80} y={-336} width={58} height={16} rx={7} fill="#a5667f" />
      <Soft id="ghw" size={210} light={light} fill="#e2ad8d" d="M -194 -160 Q 0 -176 194 -160 L 202 60 Q 0 76 -202 60 Z"><path d="M -200 34 Q 0 50 200 34 V 80 H -200 Z" fill="#b9806f" opacity={0.5} /></Soft>
      <Soft id="ghr" size={230} light={light} fill="#c05a72" d="M -252 -138 C -190 -178 -88 -290 -8 -318 Q 8 -322 20 -314 C 100 -276 196 -182 252 -138 Q 256 -118 236 -121 Q 0 -146 -236 -121 Q -256 -118 -252 -138 Z">
        {[-1, 0, 1, 2, 3].map((r) => <path key={r} d={`M -262 ${-156 - r * 34} ${Array.from({ length: 15 }, () => "q 17 16 35 0").join(" ")}`} stroke="#9c4560" strokeWidth={6} fill="none" opacity={0.55} />)}
      </Soft>
      {/* roof windows */}
      {[-82, 74].map((x, i) => <g key={x} transform={`translate(${x} -196)`}><path d="M -44 40 V -14 Q 0 -54 44 -14 V 40 Z" fill="#e2ad8d" /><path d="M -54 -8 Q 0 -66 54 -8" stroke="#9c4560" strokeWidth={13} fill="none" strokeLinecap="round" /><g transform="translate(-27 -20) scale(.54 .54)">{pane(on[i + 2])}</g><path d="M 0 -20 V 34 M -27 7 H 27" stroke="#a85f52" strokeWidth={5} /></g>)}
      {WIN.map(([x, y, w, h], i) => (
        <g key={x}>
          <g transform={`translate(${x} ${y}) scale(${w / 100} ${h / 100})`}>{pane(on[i])}</g>
          {i === 1 && kid ? <><clipPath id="ghk"><rect x={x} y={y} width={w} height={h} rx={16} /></clipPath><g clipPath="url(#ghk)"><g transform={`translate(${x + 38} ${y + 92}) scale(.3)`}><KidArt id="ghkid" light={{ ...light, k: 0.6 }} up={kid.duck ? 1 : 0} wave={kid.wave ?? 0} /></g>{kid.duck ? <g transform={`translate(${x + 72 + Math.sin(kid.wave ?? 0) * 4} ${y + 32}) scale(.44) rotate(${Math.sin(kid.wave ?? 0) * 8})`}><Duck /></g> : null}</g></> : null}
          <rect x={x} y={y} width={w} height={h} rx={16} fill="none" stroke="#a85f52" strokeWidth={8} /><path d={`M ${x + w / 2} ${y} v ${h} M ${x} ${y + h * 0.5} h ${w}`} stroke="#a85f52" strokeWidth={i === 1 && kid ? 3 : 7} opacity={i === 1 && kid ? 0.6 : 1} />
          <rect x={x - 8} y={y + h - 2} width={w + 16} height={13} rx={6} fill="#c98a74" />
        </g>
      ))}
      {/* the door, hinged on its left */}
      <path d="M -62 64 v -98 q 0 -46 44 -46 q 44 0 44 46 v 98 Z" fill={door > 0 ? mix("#2a2450", doorGlow, 0.25) : "#4a2f50"} />
      <g transform={`translate(-62 0) scale(${1 - door * 0.78} 1) skewY(${door * -8})`}><path d="M 0 64 v -98 q 0 -46 44 -46 q 44 0 44 46 v 98 Z" fill="#6f4468" /><path d="M 16 40 v -66 q 2 -26 28 -28 q 26 2 28 28 v 66 Z" fill="none" stroke="#8a5a80" strokeWidth={5} opacity={0.8} /><circle cx={74} cy={0} r={6.5} fill="#ffdf8a" /></g>
      <path d="M -78 66 q 60 -10 122 0 l 8 14 h -138 Z" fill="#b99fae" />
      {/* the weathercock */}
      <g transform="translate(0 -316)">
        <path d="M 0 6 V -74" stroke="#4b4468" strokeWidth={7} strokeLinecap="round" /><path d="M -30 -40 H 30" stroke="#4b4468" strokeWidth={5} strokeLinecap="round" />
        <g transform={`translate(0 -80) scale(${Math.cos(weather)} 1)`}><path d="M -40 2 C -50 -26 -34 -44 -22 -30 C -16 -20 -6 -14 6 -16 C 8 -36 24 -44 32 -32 L 44 -24 L 32 -20 C 34 4 16 18 -4 16 C -22 16 -34 12 -40 2 Z" fill="#574f78" /><path d="M 16 -40 q 2 -12 8 -4 q 6 -10 8 4 Z" fill="#c05a72" /></g>
      </g>
    </g>
  );
};

/** The garden shed, 0,0 on the ground under its door; 300 wide. `open` swings the door; a bucket shows inside. */
export const Shed: React.FC<{ light: Light; open?: number; inside?: React.ReactNode }> = ({ light, open = 0, inside }) => (
  <g>
    <Soft id="shw" size={170} light={light} fill="#8fb0b4" d="M -148 -222 Q 0 -232 148 -222 L 154 0 Q 0 12 -154 0 Z">
      {[-112, -74, 74, 112].map((x) => <path key={x} d={`M ${x} -230 V 10`} stroke="#6d8f98" strokeWidth={5} opacity={0.7} />)}
      {[[-128, -150], [-92, -60], [92, -180], [130, -96]].map(([x, y], i) => <path key={i} d={`M ${x - 9} ${y} q 9 7 18 0`} stroke="#6d8f98" strokeWidth={4} fill="none" strokeLinecap="round" />)}
      <path d="M -160 -16 Q 0 0 160 -16 V 20 H -160 Z" fill="#56707e" opacity={0.45} />
    </Soft>
    <Soft id="shr" size={190} light={light} fill="#c05a72" d="M -190 -204 L -112 -322 Q -106 -330 -94 -330 H 94 Q 106 -330 112 -322 L 190 -204 Q 194 -190 176 -190 H -176 Q -194 -190 -190 -204 Z">
      {[0, 1, 2, 3].map((r) => <path key={r} d={`M -210 ${-218 - r * 32} ${Array.from({ length: 12 }, () => "q 17 14 35 0").join(" ")}`} stroke="#9c4560" strokeWidth={6} fill="none" opacity={0.55} />)}
      <path d="M -112 -330 q 26 20 54 2 q 22 22 48 0 q 16 14 30 -2 Z" fill="#7fbf7a" />
    </Soft>
    {/* doorway */}
    <path d="M -56 2 V -146 q 0 -16 16 -16 h 80 q 16 0 16 16 V 2 Z" fill="#3a3358" />
    {inside && open > 0.05 ? <><clipPath id="shd"><path d="M -56 4 V -146 q 0 -16 16 -16 h 80 q 16 0 16 16 V 4 Z" /></clipPath><g clipPath="url(#shd)">{inside}</g></> : null}
    <g transform={`translate(-56 0) scale(${1 - open * 0.84} 1) skewY(${open * -7})`}>
      <path d="M 0 2 V -146 q 0 -16 16 -16 h 80 q 16 0 16 16 V 2 Z" fill="#e8cfa4" /><path d="M 37 -160 V 2 M 75 -160 V 2" stroke="#c9a87c" strokeWidth={5} /><path d="M 10 -34 L 102 -124" stroke="#c9a87c" strokeWidth={13} strokeLinecap="round" />
      <path d="M 56 -120 C 46 -134 30 -124 38 -110 L 56 -92 L 74 -110 C 82 -124 66 -134 56 -120 Z" fill="#6d5570" /><circle cx={98} cy={-70} r={7} fill="#8a5a48" />
    </g>
    <path d="M -62 4 V -152 q 0 -16 16 -16 h 92 q 16 0 16 16 V 4" stroke="#f0dcb8" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>
);
/** The bucket: grey. 0,0 at its foot, 84 tall. The rim is at y -80. */
export const Bucket: React.FC<{ light: Light; water?: boolean }> = ({ light, water }) => (
  <g>
    <path d="M -44 -78 C -60 -150 60 -150 44 -78" stroke="#8b93b0" strokeWidth={7} fill="none" /><path d="M -12 -132 h 24" stroke="#a9714a" strokeWidth={14} strokeLinecap="round" />
    <Soft id="bkt" size={62} light={light} fill="#aeb4c9" d="M -50 -80 L -36 -4 Q 0 8 36 -4 L 50 -80 Z"><path d="M -48 -56 Q 0 -44 48 -56 M -42 -24 Q 0 -12 42 -24" stroke="#858cab" strokeWidth={5} fill="none" /></Soft>
    <ellipse cy={-80} rx={51} ry={13} fill="#6b7296" /><ellipse cy={-79} rx={42} ry={8.5} fill={water ? "#6fc6e8" : "#4a4f74"} /><ellipse cy={-80} rx={51} ry={13} fill="none" stroke="#d5daea" strokeWidth={5} />
  </g>
);
/** Crumb of a spark on something that is trying: k 0..1. */
export const Crumb: React.FC<{ x: number; y: number; k: number; s?: number; f?: number }> = ({ x, y, k, s = 0.4, f = 0 }) => (k <= 0.01 ? null : <g transform={`translate(${x} ${y}) rotate(-90) scale(${k})`}><circle r={70 * s} fill="#ff9ab8" opacity={0.25} /><SparkHand color="#ff9ab8" core="#fff0f4" s={s} wag={f / 4} /></g>);
const Socks: React.FC<{ light: Light; f: number; wind: number; effort: number }> = ({ light, f, wind, effort }) => {
  const [a, b] = SPOT.line, top = 716, sw = (i: number) => Math.sin(f / (9 - wind * 4) + i * 1.3) * (4 + wind * 16) - wind * 14;
  const at = (t: number): [number, number] => [a + (b - a) * t, top + Math.sin(t * Math.PI) * 30];
  const wash: [number, string, string][] = [[0.14, "sock", "#ff9f8f"], [0.29, "sock", "#ff9f8f"], [0.52, "shirt", "#ffe08f"], [0.76, "towel", "#8fd0e8"]];
  return (
    <g>
      {[a, b].map((x, i) => <g key={x}><path d={`M ${x} ${top - 16} V ${groundY(x) + 34}`} stroke={i ? "#8a5a48" : mix("#8a5a48", "#ff9ab8", effort)} strokeWidth={15} strokeLinecap="round" /><path d={`M ${x - 4} ${top - 10} V ${groundY(x) + 20}`} stroke={light.rim} strokeWidth={3} opacity={0.4} /><circle cx={x} cy={top - 20} r={12} fill={i ? "#a9714a" : mix("#a9714a", "#ff9ab8", effort)} /></g>)}
      <path d={`M ${a} ${top} Q ${(a + b) / 2} ${top + 60} ${b} ${top}`} stroke="#fff3d8" strokeWidth={4} fill="none" />
      {wash.map(([t, kind, c], i) => { const [x, y] = at(t); return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${sw(i)})`}>
          <path d={kind === "sock" ? "M -14 0 H 14 V 46 Q 34 50 34 62 Q 32 74 8 72 Q -14 72 -14 54 Z" : kind === "shirt" ? "M -34 0 H 34 L 62 26 L 46 44 L 36 36 V 92 H -36 V 36 L -46 44 L -62 26 Z" : "M -38 0 H 38 V 104 Q 0 114 -38 104 Z"} fill={c} stroke={mix(c, light.shade, 0.35)} strokeWidth={4} strokeLinejoin="round" />
          {kind === "sock" ? <path d="M -14 14 H 14 M -14 26 H 14" stroke="#fff6e6" strokeWidth={6} /> : kind === "towel" ? <path d="M -36 22 H 36 M -36 84 H 36" stroke="#fff6e6" strokeWidth={8} /> : <path d="M -14 0 Q 0 16 14 0" stroke="#e0b04a" strokeWidth={5} fill="none" />}
          <rect x={-18} y={-10} width={8} height={20} rx={3} fill="#ef7468" /><rect x={10} y={-10} width={8} height={20} rx={3} fill="#ef7468" />
        </g>); })}
      <Crumb x={a} y={top - 32} k={effort} s={0.34} f={f} />
    </g>
  );
};
const Fence: React.FC<{ sky: Sky; x0: number; x1: number; y: (x: number) => number }> = ({ sky, x0, x1, y }) => {
  const n = Math.floor((x1 - x0) / 46), c = mix("#f2e4cc", sky.shade, 0.22), d = mix("#d2bda6", sky.shade, 0.3);
  const rail = (o: number) => Array.from({ length: n }, (_, i) => `${i ? "L" : "M"} ${x0 + i * 46} ${y(x0 + i * 46) + o}`).join(" ");
  return (
    <g>
      <path d={`${rail(-52)} ${rail(-22)}`} stroke={d} strokeWidth={9} fill="none" />
      {Array.from({ length: n }, (_, i) => { const x = x0 + i * 46, g = y(x) + (rnd(i, 71) - 0.5) * 5; return <g key={i} transform={`translate(${x} ${g}) rotate(${(rnd(i, 72) - 0.5) * 5})`}><path d="M -13 6 V -66 L 0 -82 L 13 -66 V 6 Z" fill={c} stroke={d} strokeWidth={3} strokeLinejoin="round" /><path d="M -9 2 V -64 L 0 -76" stroke={sky.rim} strokeWidth={3} fill="none" opacity={0.6} /></g>; })}
    </g>
  );
};
/** The lawn's own top edge, for things that stand along the back of it. */
const edgeY = (x: number) => { const seg: [number, number, number, number, number, number, number, number][] = [[900, 800, 1260, 860, 1620, 830, 1980, 930], [1980, 930, 2300, 1000, 2600, 1000, 2900, 1060], [2900, 1060, 3300, 1130, 3700, 1090, 4200, 1140], [4200, 1140, 4600, 1153, 5000, 1167, 5400, 1180]]; for (const [ax, ay, , by, , cy, dx, dy] of seg) if (x <= dx) { const t = (x - ax) / (dx - ax), u = 1 - t; return u * u * u * ay + 3 * u * u * t * by + 3 * u * t * t * cy + t * t * t * dy; } return 1180; };
const TREES = [[1700, 0.8], [1840, 1.1], [2010, 0.9], [2240, 1.2], [2420, 0.85], [2610, 1.05], [2900, 1.15], [3150, 0.9], [3420, 1.2]];
const hillY = (x: number) => 596 + 90 * Math.cos((x - 2350) / 560) * -1 + Math.max(0, (1750 - x) * 0.42);
const MORE = Array.from({ length: 90 }, (_, i) => ({ x: 2230 + rnd(i, 81) * 2700, y: rnd(i, 82) * 330, k: i % 3, s: 0.8 + rnd(i, 83) * 0.6 }));

export type GardenProps = Omit<LawnProps, "house" | "clear"> & {
  /** Runs the wind and the washing; Lawn's `f` should be the world's clock too. */
  wind?: number;
  /** Storm cover: 0 none, 1 overhead, 2 gone off over the hill at frame right. */
  cover?: number; minus?: number; /** The near cloud, above Rodney; false leaves only the far banks. */ deck?: boolean;
  windows?: [number, number, number, number]; door?: number; kid?: { wave?: number; duck?: boolean };
  shedOpen?: number; bucket?: "in" | "out"; water?: boolean;
  /** The pole, and who is on it (drawn with 0,0 at the middle of his face). */
  pole?: boolean; rodney?: React.ReactNode;
  /** The trying of the ground, 0..1: washing line pole, weathercock. */
  effort?: { line?: number; cock?: number };
  weather?: number; clear?: LawnProps["clear"];
  /** On top of the garden but under the near cloud. */
  over?: React.ReactNode;
};
/**
 * Place 1. The ep 7 lawn, further along: the kid's house beyond at the left, the bay and the
 * volcano behind it, Rock, the pole and the shed, the washing line, the fence, and the hill the
 * storm leaves over at the right.
 */
export const Garden: React.FC<GardenProps> = ({ wind = 0.1, cover = 0, minus = 0, deck = true, windows, door, kid, shedOpen = 0, bucket = "out", water, pole = true, rodney, effort = {}, weather = 0, over, children, inSky, clear, ...lawn }) => {
  const { sky, f, cam } = lawn, light = lightOf(sky), hill = mix(sky.hillA, sky.mid, 0.34), hillB = mix(sky.hillB, sky.mid, 0.3);
  const on = windows ?? [sky.win, sky.win, sky.win, sky.win];
  const [tx, ty] = SPOT.tip, py = groundY(tx) + 62;
  const covered = cover > 0.05 && cover < 1.95;
  return (
    <g>
      <Lawn {...lawn} house={false} clear={covered ? { x: 960, y: 0, r: 99999 } : clear} inSky={<>{inSky}{covered ? <FarCloud sky={sky} cover={cover} f={f} /> : null}</>}>
        <defs>
          <linearGradient id="Ghill" gradientUnits="userSpaceOnUse" x1="0" y1="480" x2="0" y2="1000"><stop offset="0" stopColor={hillB} /><stop offset="1" stopColor={hill} /></linearGradient>
          <linearGradient id="Gright" gradientUnits="userSpaceOnUse" x1="0" y1="1000" x2="0" y2="1900"><stop offset="0" stopColor={sky.hillB} /><stop offset="1" stopColor={sky.hillA} /></linearGradient>
          <linearGradient id="Gleft" gradientUnits="userSpaceOnUse" x1="0" y1="1000" x2="0" y2="1900"><stop offset="0" stopColor={mix(sky.hillA, sky.hillB, 0.18)} /><stop offset="1" stopColor={mix(sky.hillA, sky.hillB, 0.84)} /></linearGradient>
          <linearGradient id="Gpole" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={mix("#7f88b0", sky.shade, 0.25)} /><stop offset=".5" stopColor={mix("#c6cfeb", sky.shade, 0.12)} /><stop offset="1" stopColor={mix("#8d95bb", sky.shade, 0.2)} /></linearGradient>
        </defs>
        {/* the hill at frame right, and more garden than the lawn has */}
        <path d={`M 1330 832 ${Array.from({ length: 40 }, (_, i) => { const x = 1400 + i * 100; return `L ${x} ${hillY(x).toFixed(1)}`; }).join(" ")} L 5300 1400 L 2900 1400 L 2900 1060 C 2600 1000 2300 1000 1980 930 C 1620 830 1400 850 1330 832 Z`} fill="url(#Ghill)" stroke={mix(sky.edge, hill, 0.35)} strokeWidth={7} strokeLinejoin="round" />
        {TREES.map(([x, s], i) => { const c = mix(mix(sky.hillA, "#1e4a50", 0.35), sky.mid, 0.25); return <g key={x} transform={`translate(${x} ${hillY(x) + 16}) scale(${s})`}><path d="M 0 0 V -30" stroke={mix("#6a4a50", sky.mid, 0.3)} strokeWidth={11} strokeLinecap="round" /><path d="M -44 -30 C -66 -60 -40 -92 -20 -88 C -10 -118 34 -112 34 -84 C 62 -80 62 -34 38 -26 Q 0 -16 -44 -30 Z" fill={c} /><path d="M -30 -66 Q -20 -88 2 -92" stroke={mix(sky.edge, c, 0.4)} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.7} />{i % 2 ? <circle cx={14} cy={-56} r={9} fill={mix(sky.edge, c, 0.65)} opacity={0.6} /> : null}</g>; })}
        <path d="M 2896 1059 C 3300 1130 3700 1090 4200 1140 L 5400 1180 V 1900 H 2896 Z" fill="url(#Gright)" /><path d="M 2896 1059 C 3300 1130 3700 1090 4200 1140 L 5400 1180" stroke={sky.edge} strokeWidth={9} fill="none" opacity={0.75} />
        <path d="M -896 1000 C -1300 1080 -1700 1060 -2300 1140 V 1900 H -896 Z" fill="url(#Gleft)" /><path d="M -896 1000 C -1300 1080 -1700 1060 -2300 1140" stroke={sky.edge} strokeWidth={9} fill="none" opacity={0.75} />
        {MORE.map((t, i) => <path key={i} transform={`translate(${t.x} ${edgeY(t.x) + 90 + t.y}) scale(${t.s}) rotate(${Math.sin(f / 28 + t.x / 160) * 4})`} d="M 0 0 q -3 -14 -9 -20 M 0 0 q 1 -16 1 -26 M 0 0 q 4 -14 10 -19" stroke={t.k ? sky.grass : sky.edge} strokeWidth={4} strokeLinecap="round" fill="none" opacity={t.k ? 0.75 : 0.5} />)}
        <Fence sky={sky} x0={1560} x1={5200} y={(x) => edgeY(x) + 26} />
        {/* the house beyond */}
        <ellipse cx={SPOT.house + 10} cy={878} rx={300} ry={64} fill="url(#Lwin)" opacity={Math.max(...on)} />
        <g transform={`translate(${SPOT.house} 822) scale(.7)`}><GardenHouse light={light} on={on} door={door} kid={kid} weather={weather} /><Crumb x={0} y={-440} k={effort.cock ?? 0} s={0.8} f={f} /></g>
        {/* a path of flat stones from the door to the shed */}
        {Array.from({ length: 9 }, (_, i) => { const x = SPOT.house + 40 + i * 112; return <ellipse key={i} cx={x} cy={884 + 56 * Math.sin((i / 9) * 2.4) + (i > 6 ? (i - 6) * 12 : 0)} rx={30 + i * 2.2} ry={9 + i * 0.7} fill={mix("#c9bccb", sky.shade, 0.35)} opacity={0.75} />; })}
        <Socks light={light} f={f} wind={wind} effort={effort.line ?? 0} />
        {/* the shed and the very tall pole on its corner */}
        <g transform={`translate(${SPOT.shed} ${groundY(SPOT.shed) + 34})`}><ellipse cy={6} rx={210} ry={22} fill={sky.shade} opacity={0.4} filter="url(#Lb5)" /><Shed light={light} open={shedOpen} inside={<><rect x={-60} y={-170} width={120} height={180} fill="#4a4168" /><path d="M -60 -104 H 60" stroke="#6d5f88" strokeWidth={8} /><rect x={-44} y={-134} width={22} height={28} rx={4} fill="#c98a74" /><rect x={10} y={-128} width={30} height={22} rx={4} fill="#7fb0a8" />{bucket === "in" ? <g transform="translate(6 0) scale(.92)"><Bucket light={light} /></g> : null}</>} /></g>
        {pole ? <g>
          <ellipse cx={tx} cy={py} rx={40} ry={9} fill={sky.shade} opacity={0.4} filter="url(#Lb5)" />
          <path d={`M ${tx - 8} ${ty + 150} L ${tx - 13} ${py} H ${tx + 13} L ${tx + 8} ${ty + 150} Z`} fill="url(#Gpole)" />
          {[210, 480, 740].map((d) => <path key={d} d={`M ${tx - 14} ${py - d} H ${tx + 14}`} stroke={mix("#6d76a4", sky.shade, 0.2)} strokeWidth={12} strokeLinecap="round" />)}
          <path d={`M ${tx} ${py - 90} H ${SPOT.shed - 146} M ${tx} ${py - 190} H ${SPOT.shed - 146}`} stroke={mix("#6d76a4", sky.shade, 0.2)} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${tx - 34} ${py + 6} Q ${tx} ${py - 22} ${tx + 34} ${py + 6} Z`} fill={mix("#8b93b8", sky.shade, 0.25)} />
        </g> : null}
        {bucket === "out" ? <g transform={`translate(${SPOT.bucket} ${groundY(SPOT.bucket) + 76})`}><ellipse rx={56} ry={10} fill={sky.shade} opacity={0.4} filter="url(#Lb5)" /><Bucket light={light} water={water} /></g> : null}
        {rodney ? <g transform={`translate(${RODNEY.x} ${RODNEY.y}) scale(${RODNEY.s})`}>{rodney}</g> : null}
        {children}
      </Lawn>
      <Layer cam={cam}>{over}</Layer>
      {covered && deck ? <Layer cam={cam}><g transform={`translate(${(cover - 1) * 4600} 0)`}><CloudBase id="Gcb" sky={sky} x0={-1500} x1={4300} y={-880} f={f} minus={minus} s={1.25} /></g></Layer> : null}
    </g>
  );
};
/** Rock's spot, foot of the pole, bucket rim, the kid's window...: where to hang things and bubbles, in garden units. */
export const GARDEN_AT = {
  rock: [SPOT.rock, groundY(SPOT.rock) - 30], rodney: [RODNEY.x, RODNEY.y], bucketRim: [SPOT.bucket, groundY(SPOT.bucket) - 4], shedDoor: [SPOT.shed, groundY(SPOT.shed) - 50],
  window: [SPOT.house + 78, 784], door: [SPOT.house - 12, 822], weathercock: [SPOT.house, 530], linePole: [SPOT.line[0], 696],
} satisfies Record<string, [number, number]>;

// --- place 3: the top of the pole ------------------------------------------

/** The garden far below: it moves less than we do up and down, and the foot of the pole stays straight under him. */
const below = (cam: Cam): Cam => { const z = 0.6 * (1 + (cam.z - 1) * 0.35); return { x: SPOT.pole - ((TIP[0] - cam.x) * cam.z) / z, y: 205 + (cam.y - 540) * 0.3, z }; };
/** The spark hand's place on the tip of the pole; `reach` 0..1.2 stretches it. */
export const PoleSpark: React.FC<{ reach: number; f: number; turn?: number }> = ({ reach, f, turn = -38 }) => (reach <= 0.01 ? null : (
  <g transform={`translate(${TIP[0] + 2} ${TIP[1] - 4}) rotate(${turn})`}>
    <path d={`M 0 0 L ${28 * reach} ${-6 * reach} L ${40 * reach} ${7 * reach} L ${62 * reach} 0`} stroke="#ff9ab8" strokeWidth={17} fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d={`M 0 0 L ${28 * reach} ${-6 * reach} L ${40 * reach} ${7 * reach} L ${62 * reach} 0`} stroke="#fff0f4" strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <g transform={`translate(${62 * reach} 0)`}><SparkHand color="#ff9ab8" core="#fff0f4" wag={f / 6} s={0.66 * Math.min(1.1, reach)} /></g>
  </g>
));
/**
 * Place 3, in pole-top units: 1920x1080 at the default camera, Rodney's tip at TIP, his face 150
 * under it, the cloud base at y -840. The garden lies small below and moves less than we do.
 */
export const PoleTop: React.FC<{ f: number; cam: Cam; sky: Sky; slow?: Slow; rodney: React.ReactNode; pluses?: number; minus?: number; clear?: Clear[]; garden?: Partial<GardenProps>; behind?: React.ReactNode; children?: React.ReactNode }> = ({ f, cam, sky, slow = 1, rodney, pluses = 0, minus = 1, clear = [], garden, behind, children }) => {
  const bg = below(cam), t = worldClock(f, slow), [fx, fy] = toScreen(bg, SPOT.pole, groundY(SPOT.pole) + 50);
  // where the foot of the pole lands, brought back into this place's own units
  const px = (fx - W / 2) / cam.z + cam.x, py = (fy - H / 2) / cam.z + cam.y, [rx, ry] = toScreen(cam, TIP[0], TIP[1] + 150);
  return (
    <g>
      <Garden f={t} cam={bg} sky={sky} pole={false} cover={1} deck={false} {...garden} />
      <Rain f={f} slow={slow} cam={{ x: W / 2 + (cam.x - W / 2) * 0.5, y: H / 2 + (cam.y - H / 2) * 0.5, z: 1 }} clear={[[rx, ry, 190 * cam.z], ...clear]} />
      <Layer cam={cam}>
        <defs>
          <linearGradient id="Ppole" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6d76a4" /><stop offset=".6" stopColor="#c6cfeb" /><stop offset="1" stopColor={sky.rim} /></linearGradient>
          <radialGradient id="Pgap"><stop offset="0" stopColor="#fffdf0" /><stop offset=".16" stopColor="#ffeebc" stopOpacity=".75" /><stop offset=".5" stopColor="#ffb9d0" stopOpacity=".28" /><stop offset="1" stopColor="#b79cff" stopOpacity="0" /></radialGradient>
        </defs>
        {behind}
        <path d={`M ${TIP[0] - 17} ${TIP[1] + 230} L ${px - 5} ${py} H ${px + 5} L ${TIP[0] + 17} ${TIP[1] + 230} Z`} fill="url(#Ppole)" />
        {pluses > 0 ? Array.from({ length: 7 }, (_, i) => { const u = mod(i / 7 + f / 150, 1), q = u * u; return u > pluses ? null : <Crackle key={i} kind="plus" x={px + (TIP[0] - px) * q + (i % 2 ? 1 : -1) * (8 + 28 * q)} y={py + (TIP[1] + 250 - py) * q} r={7 + 13 * q} o={Math.min(1, u * 5)} />; }) : null}
        {children}
        <CloudBase id="Pcb" sky={sky} x0={-700} x1={3500} y={-890} f={t} minus={minus} s={1.1} />
        <g transform={`translate(${TIP[0]} ${TIP[1] + 150})`}>{rodney}</g>
      </Layer>
    </g>
  );
};
/** The glow between two sparks. */
export const Gap: React.FC<{ x: number; y: number; r?: number; k?: number }> = ({ x, y, r = 250, k = 1 }) => <circle cx={x} cy={y} r={r} fill="url(#Pgap)" opacity={k} />;

// --- place 2: the slow sky -------------------------------------------------

/** Place 2: only sky, the cloud's underside at y about 60, and drops that hang. Her steps go down from there; the picture is about 2600 deep. */
export const SlowSky: React.FC<{ f: number; cam: Cam; sky?: Sky; slow?: Slow; minus?: number; clear?: Clear[]; cloudFlicker?: number; children?: React.ReactNode }> = ({ f, cam, sky = SKY.storm, slow = 1, minus = 1, clear, cloudFlicker = 0, children }) => {
  const c = mix(sky.mid, sky.low, 0.35), t = worldClock(f, slow);
  return (
    <g>
      <defs><linearGradient id="SSsky" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="2300"><stop offset="0" stopColor={sky.top} /><stop offset=".42" stopColor={sky.mid} /><stop offset="1" stopColor={sky.low} /></linearGradient><filter id="SSb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter></defs>
      <Layer cam={cam} depth={0.5}><rect x={-1500} y={-1400} width={5000} height={4600} fill="url(#SSsky)" />
        {/* far banks and far rain */}
        {[[200, 470, 1.2], [1500, 330, 1.5], [2150, 760, 1.1], [820, 860, 1], [-160, 1010, 1.4], [1500, 1180, 1.3]].map(([x, y, s], i) => <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M -220 40 q 40 -70 110 -40 q 40 -80 130 -30 q 90 -50 130 40 q 70 -10 80 30 Z" fill={c} opacity={0.34} filter="url(#SSb)" />)}
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-300 + i * 310} -200 l -150 2600`} stroke={sky.low} strokeWidth={70 + rnd(i, 91) * 90} opacity={0.05} />)}
      </Layer>
      <Rain f={f} slow={slow} cam={cam} clear={clear} n={78} />
      <Layer cam={cam}>
        {children}
        <CloudBase id="SScb" sky={sky} x0={-900} x1={2900} y={-20} f={t} minus={minus} s={1.15} />
        {cloudFlicker > 0 ? <g filter="url(#SSb)" fill="none" stroke="#e9e4ff" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" opacity={cloudFlicker * 0.7}><path d="M 240 -70 l 90 34 l -26 22 l 120 26 M 1420 -90 l 110 40 l -30 20 l 140 34" /></g> : null}
      </Layer>
    </g>
  );
};
/** Inside the cloud: soft walls, and the bottom of it as a floor (y about 900) where the minuses crowd. */
export const CloudInside: React.FC<{ f: number; sky?: Sky; children?: React.ReactNode }> = ({ f, sky = SKY.storm, children }) => {
  const a = mix(sky.top, sky.mid, 0.6), b = mix(sky.mid, sky.low, 0.6);
  return (
    <g>
      <defs><radialGradient id="CIbg" cx=".5" cy=".42" r=".75"><stop offset="0" stopColor={mix(b, "#ffffff", 0.18)} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={a} /></radialGradient><linearGradient id="CIfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(b, "#ffffff", 0.12)} /><stop offset="1" stopColor={a} /></linearGradient><filter id="CIb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22" /></filter></defs>
      <rect width={1920} height={1080} fill="url(#CIbg)" />
      <g filter="url(#CIb)" fill={mix(b, "#ffffff", 0.3)} opacity={0.4}>{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={rnd(i, 95) * 1920 + Math.sin(f / 60 + i) * 14} cy={160 + rnd(i, 96) * 640} rx={150 + rnd(i, 97) * 130} ry={54 + rnd(i, 98) * 40} />)}</g>
      <g fill={mix(a, sky.top, 0.35)}>{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={i * 240} cy={-12 + rnd(i, 101) * 30} rx={180} ry={92} />)}</g>
      {children}
      <g fill="url(#CIfl)">{Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={i * 214 - 10} cy={1050 + rnd(i, 102) * 24} rx={170} ry={92} />)}</g>
      <g fill="none" stroke={mix(b, "#ffffff", 0.5)} strokeWidth={6} opacity={0.45} strokeLinecap="round">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${i * 214 - 116} ${990 + rnd(i, 102) * 24} q 104 -58 208 0`} />)}</g>
    </g>
  );
};

/** The big swimming pool, as a ruler: `len` long, lying along +x from 0,0, seen from above. The duck rides at `duck` 0..1 and looks where told. */
export const PoolRuler: React.FC<{ len: number; w?: number; f?: number; duck?: number; duckLook?: number }> = ({ len, w = 150, f = 0, duck = 0.72, duckLook = 0 }) => (
  <g>
    <rect x={-20} y={-20} width={len + 40} height={w + 40} rx={26} fill="#1f1a4a" opacity={0.22} transform="translate(0 12)" />
    <rect x={-20} y={-20} width={len + 40} height={w + 40} rx={26} fill="#fff3dc" /><rect width={len} height={w} rx={12} fill="#58c6e6" />
    {[1, 2, 3].map((i) => <path key={i} d={`M 16 ${(w * i) / 4} H ${len - 16}`} stroke={i === 2 ? "#ff9f8f" : "#ffe08f"} strokeWidth={6} strokeDasharray="16 12" />)}
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${len * (0.1 + i * 0.19)} ${w * (0.14 + (i % 3) * 0.3) + Math.sin(f / 12 + i) * 3} q 12 -8 24 0 q 12 8 24 0`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />)}
    <rect x={len - 34} y={w * 0.36} width={86} height={w * 0.28} rx={9} fill="#fffaf0" stroke="#e8b04a" strokeWidth={6} />
    {[0, 1].map((i) => <path key={i} d={`M ${26 + i * 22} -20 v 34`} stroke="#aeb4c9" strokeWidth={7} strokeLinecap="round" />)}
    <g transform={`translate(${len * duck} ${w * 0.56 + Math.sin(f / 14) * 3}) rotate(${Math.sin(f / 18) * 5})`}><ellipse cy={22} rx={42} ry={9} fill="#bdeefa" opacity={0.7} /><Duck look={duckLook} /></g>
  </g>
);

// --- place 5: the dark house, from above -----------------------------------

/** Dotted zigzag of the kid's steps; FOOT[i] is where step i ends. */
export const HOUSE_STEPS: [number, number][] = [[330, 250], [640, 430], [520, 690], [900, 560], [1010, 800], [1330, 610], [1560, 700]];
/** Place 5 from above, blue dark. The way out is the door at the right. `door` 0..1 opens it and lets the light in. */
export const DarkHouse: React.FC<{ f: number; door?: number; light?: string; children?: React.ReactNode }> = ({ door = 0, light = "#dfe7ff", children }) => (
  <g>
    <defs>
      <radialGradient id="DHv" cx=".5" cy=".5" r=".72"><stop offset=".3" stopColor="#0b0c2a" stopOpacity="0" /><stop offset="1" stopColor="#0b0c2a" stopOpacity=".8" /></radialGradient>
      <linearGradient id="DHl" gradientUnits="userSpaceOnUse" x1="1780" y1="0" x2="700" y2="0"><stop offset="0" stopColor={light} stopOpacity=".85" /><stop offset="1" stopColor={light} stopOpacity="0" /></linearGradient>
      <filter id="DHs" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
    <rect width={1920} height={1080} fill="#14153c" />
    {/* boards */}
    <rect x={120} y={90} width={1660} height={900} fill="#30356e" />
    {Array.from({ length: 13 }, (_, r) => <g key={r}><path d={`M 120 ${90 + r * 72} H 1780`} stroke="#262a5c" strokeWidth={5} />{[0, 1, 2, 3].map((c) => <path key={c} d={`M ${240 + c * 420 + (r % 2) * 210} ${90 + r * 72} v 72`} stroke="#262a5c" strokeWidth={5} />)}</g>)}
    {/* rug */}
    <g transform="translate(960 640)"><ellipse rx={330} ry={210} fill="#5a4a94" /><ellipse rx={286} ry={176} fill="none" stroke="#7d6cb8" strokeWidth={13} strokeDasharray="34 20" /><ellipse rx={206} ry={118} fill="#6a5aa6" /></g>
    {/* furniture: bed, table and chairs, plant, shelf, boots by the door */}
    <g fill="#0c0d2c" opacity={0.5} filter="url(#DHs)"><rect x={150} y={650} width={290} height={320} rx={30} /><circle cx={1240} cy={300} r={140} /><rect x={700} y={106} width={330} height={84} rx={14} /><circle cx={1690} cy={910} r={70} /></g>
    <g><rect x={140} y={630} width={280} height={320} rx={28} fill="#4a4f94" /><rect x={160} y={742} width={240} height={194} rx={26} fill="#6f77c4" /><path d="M 160 800 Q 280 770 400 800" stroke="#8d95dc" strokeWidth={9} fill="none" /><rect x={186} y={650} width={188} height={76} rx={30} fill="#b9c0f0" />{[[210, 850], [300, 880], [350, 830]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y}) scale(1.6)`} d="M0 -9 L2.6 -2.8 9 -2.5 4 1.8 5.6 8.4 0 4.8 -5.6 8.4 -4 1.8 -9 -2.5 -2.6 -2.8Z" fill="#c9cff5" />)}</g>
    <g>{[[1240, 150], [1390, 330], [1090, 330]].map(([x, y]) => <rect key={x} x={x - 42} y={y - 42} width={84} height={84} rx={24} fill="#4d4688" stroke="#6a62ac" strokeWidth={7} />)}<circle cx={1240} cy={290} r={126} fill="#5a5298" /><circle cx={1240} cy={290} r={108} fill="none" stroke="#756cb8" strokeWidth={6} /><circle cx={1204} cy={262} r={30} fill="#8d95dc" /><circle cx={1204} cy={262} r={19} fill="#5e66b4" /><path d="M 1276 330 l 46 -18" stroke="#a9b0e8" strokeWidth={8} strokeLinecap="round" /></g>
    <g><rect x={690} y={94} width={330} height={80} rx={12} fill="#4a4380" />{[706, 740, 782, 818, 872, 906, 950].map((x, i) => <rect key={x} x={x} y={104} width={24 + (i % 3) * 6} height={58} rx={4} fill={["#6d78c8", "#8a6cb0", "#5a93b0"][i % 3]} opacity={0.75} />)}</g>
    <g transform="translate(1690 900)">{[0, 60, 120, 180, 240, 300].map((r) => <path key={r} transform={`rotate(${r})`} d="M 0 0 Q 30 -44 0 -84 Q -30 -44 0 0 Z" fill="#3f7280" stroke="#5a96a0" strokeWidth={4} />)}<circle r={22} fill="#7a5a88" /></g>
    {/* walls, and the doorway at the right */}
    <path d="M 1800 580 V 70 H 100 V 1010 H 1800 V 800" fill="none" stroke="#6a66a8" strokeWidth={44} strokeLinejoin="round" /><path d="M 1800 580 V 70 H 100 V 1010 H 1800 V 800" fill="none" stroke="#8884c4" strokeWidth={9} strokeLinejoin="round" />
    {door > 0 ? <path d="M 1800 584 L 640 330 V 1000 L 1800 796 Z" fill="url(#DHl)" opacity={door} /> : null}
    <g transform={`translate(1800 584) rotate(${90 - door * 84})`}><rect x={0} y={-11} width={212} height={22} rx={8} fill="#8a5a80" /><circle cx={186} cy={-18} r={9} fill="#ffdf8a" /></g>
    {children}
    <rect width={1920} height={1080} fill="url(#DHv)" opacity={1 - door * 0.45} />
  </g>
);

// --- cards, labels, stand-ins ----------------------------------------------

/** A card of words on the night, for a jump in time. */
export const TimeCard: React.FC<{ f: number; text: string; sun?: number }> = ({ f, text, sun = 1 }) => {
  const k = pop(f, 4, 20), up = ramp(f, 0, 46) * sun;
  return (
    <g>
      <defs><linearGradient id="TCbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#1f1c52", "#6f7ec4", up)} /><stop offset="1" stopColor={mix("#4a3f86", "#ffcfa4", up)} /></linearGradient><radialGradient id="TCsun"><stop offset="0" stopColor="#fff3c4" /><stop offset=".3" stopColor="#ffdf8a" stopOpacity=".8" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
      <rect width={1920} height={1080} fill="url(#TCbg)" /><circle cx={960} cy={1260 - up * 300} r={620} fill="url(#TCsun)" />
      <g transform={`translate(960 ${560 + (1 - k) * 60}) scale(${k})`} fontFamily={FONT} fontWeight={700} fontSize={124} textAnchor="middle"><text y={8} fill="#2b2558" stroke="#2b2558" strokeWidth={20} strokeLinejoin="round">{text}</text><text fill="#fff6d8">{text}</text></g>
    </g>
  );
};
/** Stand-in for a character whose new art is not finished: a labelled ring, radius 100. Replace with castMore.tsx. */
export const StandIn: React.FC<{ name: string; color: string; f?: number; mouth?: number; look?: Mood["look"] }> = ({ name, color, f = 0, mouth = 0, look = [0, 0] }) => (
  <g>
    {[1.2, 1.45].map((k, i) => <circle key={k} r={100 * k + Math.sin(f / 8 + i) * 4} fill="none" stroke={color} strokeWidth={6} opacity={0.5 - i * 0.2} strokeDasharray="22 16" />)}
    <circle r={100} fill={color} opacity={0.75} /><circle r={100} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="14 12" />
    {[-32, 32].map((x) => <circle key={x} cx={x + look[0] * 8} cy={-18 + look[1] * 8} r={11} fill="#2b2440" />)}
    <ellipse cx={look[0] * 8} cy={14 + look[1] * 8} rx={18} ry={3 + mouth * 18} fill="#2b2440" />
    <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill="#2b2440">{name}</text>
  </g>
);
export { SKY_DEPTH };

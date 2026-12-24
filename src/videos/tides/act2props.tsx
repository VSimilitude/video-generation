import React from "react";
import { RockArt, type Light, type Mood } from "../../lib/cute/cast";
import { mixSky, pop, ramp, rnd, SKIES, type Sky } from "../../lib/cute/stage";
import { NipperArt, SandBall, TINTS } from "./cast";
import { halo, Hat, LINE, ringR, ROCK } from "./sets";

// What scenes 5 and 6 need and nobody else has: Nipper with a free claw, shadows that show the hour, the inside of the
// world, the walk as a simple drawing, and the ring of sea in three pieces.

export type Pt = [number, number];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smooth 0..1 between a and b, for numbers that are not frames (`ramp` needs a whole frame between them). */
export const soft = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

// --- scene 5: the morning --------------------------------------------------

/** Shadow of something standing at x: `sun` 1 = Sunny low at the left (it falls to the right), 0 = overhead, -1 = low at the right. */
export const Cast: React.FC<{ x: number; y: number; w: number; tall: number; sun: number; k?: number }> = ({ x, y, w, tall, sun, k = 1 }) => {
  const dx = sun * tall;
  return <ellipse cx={x + dx * 0.55} cy={y} rx={w + Math.abs(dx) * 0.55} ry={w * 0.13 + 3} fill="#4a2f4a" opacity={0.27 * k} filter="url(#Lb5)" />;
};
type CrabProps = Omit<React.ComponentProps<typeof NipperArt>, "look" | "ball"> & {
  x: number; y?: number; s?: number; rot?: number; /** Stretch, + tall, - flat. */ sq?: number; lift?: number;
  /** The hundredth: in both claws, or held up in one (then `arms` is free). */ ball?: "hug" | "up"; children?: React.ReactNode;
};
/** Nipper with his feet on the sand at (x, y), always with his ball. */
export const Crab: React.FC<CrabProps> = ({ x, y = LINE + 64, s = 0.7, rot = 0, sq = 0, lift = 0, ball = "hug", children, ...art }) => {
  const a = art.arms ?? 0;
  return (
    <g transform={`translate(${x} ${y - lift}) rotate(${rot}) scale(${s * (1 - sq * 0.6)} ${s * (1 + sq)}) translate(0 -92)`}>
      <NipperArt look="nipper" {...art} ball={ball === "hug"} />
      {ball === "up" ? <g transform={`translate(${171 - a * 2} ${-44 - a * 92})`}><SandBall id={`${art.id}up`} light={art.light} /></g> : null}
      {children}
    </g>
  );
};
/** A scallop shell, for a hat. Its brim is at y 0. */
export const ShellHat: React.FC = () => (
  <g><path d="M -92 0 C -112 -52 -58 -104 0 -106 C 58 -104 112 -52 92 0 Q 0 24 -92 0 Z" fill="#ffc7b0" stroke="#e58f80" strokeWidth={7} strokeLinejoin="round" />
    <path d="M 0 8 V -98 M -30 7 Q -40 -50 -26 -94 M 30 7 Q 40 -50 26 -94 M -60 4 Q -78 -40 -56 -76 M 60 4 Q 78 -40 56 -76" stroke="#e58f80" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.75} />
    <path d="M -62 -58 Q -46 -82 -18 -88" stroke="#fff4ea" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.8} /></g>
);
/** A ribbon of seaweed from x0 to x1; `taut` 1 is straight as a ruler. */
export const Seaweed: React.FC<{ x0: number; x1: number; y: number; taut: number; f: number }> = ({ x0, x1, y, taut, f }) => {
  let d = ""; const n = 70; for (let i = 0; i <= n; i++) { const t = i / n; d += `${i ? "L" : "M"} ${lerp(x0, x1, t).toFixed(1)} ${(y + Math.sin(t * 21 + f / 5) * 26 * (1 - taut) - Math.sin(t * Math.PI) * 46 * (1 - taut)).toFixed(1)} `; }
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={d} stroke="#2f7a56" strokeWidth={19} /><path d={d} stroke="#57b57a" strokeWidth={8} />{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={lerp(x0, x1, (i + 0.5) / 9)} cy={y + (i % 2 ? 13 : -13)} rx={12} ry={6} fill="#2f7a56" transform={`rotate(${i % 2 ? 24 : -24} ${lerp(x0, x1, (i + 0.5) / 9)} ${y})`} opacity={taut} />)}</g>;
};
/** Rock on holiday, seeing everything. */
export const HatRock: React.FC<{ light: Light; mood: Mood; sun?: number }> = ({ light, mood, sun = 0 }) => (
  <g><Cast x={ROCK.x} y={ROCK.y} w={146} tall={210} sun={sun} /><g transform={`translate(${ROCK.x} ${ROCK.y - 98 * ROCK.s}) scale(${ROCK.s})`}><RockArt id="r" light={light} mood={mood} /><g transform="translate(12 -84) rotate(4) scale(.95)"><Hat /></g></g></g>
);
export const Twinkle: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => (k <= 0.01 ? null : <path transform={`translate(${x} ${y}) scale(${k * s}) rotate(${k * 40})`} d="M 0 -30 Q 4 -4 30 0 Q 4 4 0 30 Q -4 4 -30 0 Q -4 -4 0 -30 Z" fill="#fffdf0" />);

// --- straight through the world --------------------------------------------

/** Heights of the column under the beach, in screen pixels below the top of the beach picture. */
export const DOWN = { sand: 1010, rock: 1560, hot: 2320, rock2: 3380, sand2: 4080, air: 4500, moon: 5200 };
const wavy = (y: number, a: number, n: number) => { let d = `M -40 ${y}`; for (let x = -40; x < 1960; x += 80) d += ` L ${x + 80} ${(y + Math.sin((x + 80) / 97 + n) * a + Math.sin((x + 80) / 41 + n * 2) * a * 0.4).toFixed(1)}`; return d; };
const band = (y0: number, a0: number, y1: number, n: number) => `${wavy(y0, a0, n)} L 1960 ${y1 + 60} L -40 ${y1 + 60} Z`;
/** Everything between our sand and the sky on the other side. Drawn from y DOWN.sand to DOWN.moon + 1080. */
export const Through: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="thHot" gradientUnits="userSpaceOnUse" x1="0" y1={DOWN.hot} x2="0" y2={DOWN.rock2}><stop offset="0" stopColor="#c8443a" /><stop offset=".3" stopColor="#ff8a3c" /><stop offset=".5" stopColor="#ffe28a" /><stop offset=".7" stopColor="#ff8a3c" /><stop offset="1" stopColor="#c8443a" /></linearGradient>
      <linearGradient id="thRk" gradientUnits="userSpaceOnUse" x1="0" y1={DOWN.rock} x2="0" y2={DOWN.hot}><stop offset="0" stopColor="#8a6a74" /><stop offset="1" stopColor="#5a3348" /></linearGradient>
      <linearGradient id="thRk2" gradientUnits="userSpaceOnUse" x1="0" y1={DOWN.rock2} x2="0" y2={DOWN.sand2}><stop offset="0" stopColor="#5a3348" /><stop offset="1" stopColor="#6d5f86" /></linearGradient>
      <linearGradient id="thSky" gradientUnits="userSpaceOnUse" x1="0" y1={DOWN.air} x2="0" y2={DOWN.moon + 500}><stop offset="0" stopColor="#c787ac" /><stop offset=".3" stopColor="#5a4a9c" /><stop offset=".75" stopColor="#2b2768" /><stop offset="1" stopColor="#211e56" /></linearGradient>
    </defs>
    {/* from the top down, each on top of the last: sand, damp sand, rock, the hot middle of the world, rock, their sand */}
    <path d={band(DOWN.sand, 12, DOWN.rock, 2)} fill="#e3bb85" /><path d={wavy(DOWN.sand, 12, 2)} stroke="#fbe6b8" strokeWidth={12} fill="none" />
    <path d={band(DOWN.sand + 330, 26, DOWN.rock, 3)} fill="#cb9c6d" />
    <path d={band(DOWN.rock, 30, DOWN.hot, 1)} fill="url(#thRk)" />
    <path d={band(DOWN.hot, 34, DOWN.rock2, 5)} fill="url(#thHot)" /><path d={wavy(DOWN.hot, 34, 5)} stroke="#ff7a3a" strokeWidth={16} fill="none" />
    {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={rnd(i, 51) * 1920} cy={DOWN.hot + 170 + rnd(i, 52) * 720 + Math.sin(f / 9 + i) * 24} rx={50 + rnd(i, 53) * 130} ry={18 + rnd(i, 54) * 26} fill={i % 2 ? "#fff0b0" : "#ff6a3a"} opacity={0.45} />)}
    <path d={band(DOWN.rock2, 34, DOWN.sand2, 4)} fill="url(#thRk2)" />
    <path d={band(DOWN.sand2, 24, DOWN.air, 6)} fill="#8d7f9c" /><path d={band(DOWN.sand2 + 210, 18, DOWN.air, 9)} fill="#a596ac" />
    <path d={band(DOWN.air, 12, DOWN.moon + 1500, 7)} fill="url(#thSky)" /><path d={wavy(DOWN.air, 12, 7)} stroke="#e9ddf0" strokeWidth={12} fill="none" />
    {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i, 41) * 1920} cy={DOWN.air + 240 + rnd(i, 42) * 1500} r={1.8 + rnd(i, 43) ** 3 * 4} fill="#fff3cf" opacity={0.5 + 0.4 * Math.sin(f / 14 + i)} />)}
    {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={rnd(i, 61) * 1920} cy={DOWN.sand + 50 + rnd(i, 62) * 480} r={3 + rnd(i, 63) * 5} fill={i % 3 ? "#b98a5e" : "#fff2cf"} opacity={0.6} />)}
    <g transform={`translate(1460 ${DOWN.sand + 190}) rotate(28)`}><path d="M 0 0 V 150" stroke="#d6dbe8" strokeWidth={18} strokeLinecap="round" /><ellipse cy={-24} rx={34} ry={48} fill="#eef1f8" /></g>
    <g transform={`translate(420 ${DOWN.sand + 300})`}><path d={`M -120 20 q 40 ${-50 + Math.sin(f / 5) * 10} 80 0 t 80 0 t 70 -12`} stroke="#f29bb0" strokeWidth={34} strokeLinecap="round" fill="none" /><circle cx={106} cy={-2} r={6} fill="#2b2440" /><circle cx={124} cy={-4} r={6} fill="#2b2440" /></g>
    {/* rock, both sides of the hot middle */}
    {Array.from({ length: 18 }, (_, i) => { const up = i % 2, y = up ? DOWN.rock2 + 60 + rnd(i, 72) * 560 : DOWN.rock + 90 + rnd(i, 72) * 560; return <path key={i} d={`M ${rnd(i, 71) * 1800} ${y} l ${90 + rnd(i, 73) * 90} ${-26 + rnd(i, 74) * 50} l 60 40 l -100 40 Z`} fill={up ? "#7a6a94" : "#a8848a"} opacity={0.45} />; })}
    <g transform={`translate(1330 ${DOWN.rock + 330})`} fill="none" stroke="#e8cdb0" strokeWidth={16} strokeLinecap="round"><path d="M 90 10 C 90 -70 -70 -90 -80 10 C -84 90 50 90 48 14 C 44 -40 -36 -36 -36 12 C -34 44 12 40 10 14" /><path d="M -78 -14 l -18 -10 M -58 -52 l -14 -16 M -16 -76 l -4 -20 M 36 -72 l 10 -18 M 78 -36 l 18 -10" strokeWidth={11} /></g>
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={rnd(i, 81) * 1920} cy={DOWN.sand2 + 60 + rnd(i, 82) * 300} r={3 + rnd(i, 83) * 5} fill="#efe6f4" opacity={0.45} />)}
    {/* somebody's beach: they are the right way up, for them */}
    <g transform={`translate(1480 ${DOWN.air - 4}) scale(1 -1)`}><path d="M 0 0 C 10 -120 -30 -240 -80 -330" stroke="#5a4668" strokeWidth={36} strokeLinecap="round" fill="none" />{[-150, -105, -60, -15, 30].map((r, i) => <path key={r} transform={`translate(-80 -330) rotate(${r + Math.sin(f / 16 + i) * 3})`} d="M 0 0 C 60 -56 150 -46 206 24 C 140 -6 70 6 0 0 Z" fill={i % 2 ? "#3f7f78" : "#4f9a86"} />)}</g>
    <g transform={`translate(560 ${DOWN.air - 8}) scale(1.15 -1.15)`}><g transform="translate(0 -92)"><NipperArt id="far" look="nipper" tint={TINTS.teal} light={{ x: 0.4, y: -0.8, shade: "#2a2466", rim: "#dfe0ff", k: 0.9 }} mood={{ shut: true, smile: 0.7 }} arms={0} /></g></g>
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={790 + i * 78} cy={DOWN.air + 30} r={24} fill="#d8c6cf" />)}
  </g>
);
/** Light round her in space. */
export const Halo = halo;

// --- scene 6: the walk, simple as a drawing --------------------------------

/** The kid, running, from behind and a little to the side: hair, no face. Feet at y 0, about 250 tall. */
export const WalkKid: React.FC<{ t: number; go: number }> = ({ t, go }) => {
  const a = Math.sin(t) * 42 * go, b = Math.sin(t) * 38 * go;
  const leg = (r: number) => <g transform={`translate(0 -82) rotate(${r})`}><path d="M 0 0 V 62" stroke="#f3b58e" strokeWidth={24} strokeLinecap="round" /><path d="M -2 70 h 20" stroke="#ef7468" strokeWidth={22} strokeLinecap="round" /></g>;
  return (
    <g fill="none" transform={`rotate(${7 * go})`}>
      {leg(a)}{leg(-a)}
      <g transform={`translate(-8 -150) rotate(${b - 10})`}><path d="M 0 0 V 52" stroke="#ef7468" strokeWidth={24} strokeLinecap="round" /><circle cy={60} r={13} fill="#f3b58e" /></g>
      <path d="M -26 -164 C -44 -120 -52 -90 -50 -70 Q 0 -54 52 -70 C 50 -100 40 -130 26 -164 Z" fill="#f58a7b" />
      {[[-18, -124], [16, -108], [-22, -86], [28, -80]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(1.1)`} d="M0 -9 L2.6 -2.8 9 -2.5 4 1.8 5.6 8.4 0 4.8 -5.6 8.4 -4 1.8 -9 -2.5 -2.6 -2.8Z" fill="#ffe08f" />)}
      <g transform={`translate(10 -150) rotate(${-b - 14})`}><path d="M 0 0 V 52" stroke="#ef7468" strokeWidth={24} strokeLinecap="round" /><circle cy={60} r={13} fill="#f3b58e" /></g>
      <path d={`M 4 -276 C 52 -276 66 -238 62 -204 C 58 -170 30 -156 0 -156 C -34 -156 -58 -166 ${-66 - go * 14} ${-150 - go * 10} C -62 -180 -66 -196 -60 -222 C -54 -258 -30 -276 4 -276 Z`} fill="#7a4a35" />
      <path d="M 6 -262 q 24 26 14 70 M -20 -258 q -16 34 -18 76" stroke="#63392a" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};
/** The grown-up: legs, and shorts to the knee. Nothing above them, ever. Feet at y 0, the shorts end at y -345. */
export const WalkLegs: React.FC<{ t: number; go: number }> = ({ t, go }) => {
  const leg = (p: number, shade: string, skin: string) => {
    const th = Math.sin(t + p) * 19 * go, bend = Math.max(0, Math.cos(t + p)) * 34 * go;
    return <g transform={`translate(0 -330) rotate(${-th})`}><g transform={`translate(0 170) rotate(${bend})`}><path d="M 0 0 V 128" stroke={skin} strokeWidth={42} strokeLinecap="round" /><path d="M -10 146 h 44" stroke="#8a5a48" strokeWidth={30} strokeLinecap="round" /></g><path d="M -50 -15 H 50 L 44 178 Q 0 190 -44 178 Z" fill={shade} /></g>;
  };
  return <g fill="none">{leg(Math.PI, "#43609a", "#d99a76")}{leg(0, "#4f6fae", "#e9ab85")}<path d="M -58 -430 H 58 L 60 -310 Q 0 -276 -60 -310 Z" fill="#4f6fae" /></g>;
};
/** The red wagon with Rock in it, rolling right. Wheels on y 0. `roll` turns the wheels, in degrees. */
export const WalkWagon: React.FC<{ id: string; roll: number; mood?: Mood; bounce?: number }> = ({ id, roll, mood, bounce = 0 }) => (
  <g>
    <path d="M 108 -58 Q 146 -62 158 -128" stroke="#5b4a70" strokeWidth={11} strokeLinecap="round" fill="none" /><path d="M 144 -134 l 30 6" stroke="#5b4a70" strokeWidth={13} strokeLinecap="round" />
    <g transform={`translate(0 ${-140 - bounce}) scale(.86)`}><RockArt id={id} light={{ x: 0.5, y: -0.8, shade: "#5a3f80", rim: "#fff3cf", k: 0.6 }} mood={mood} /><g transform="translate(12 -84) rotate(4) scale(.95)"><Hat /></g></g>
    <path d="M -126 -98 H 126 L 114 -42 Q 0 -34 -114 -42 Z" fill="#e8483f" /><path d="M -126 -98 H 126" stroke="#ff9a8a" strokeWidth={13} strokeLinecap="round" />
    {[-76, 76].map((x) => <g key={x} transform={`translate(${x} -30) rotate(${roll})`}><circle r={30} fill="#3f3558" /><circle r={19} fill="#fff3d8" /><path d="M -17 0 H 17 M 0 -17 V 17" stroke="#3f3558" strokeWidth={6} /></g>)}
  </g>
);

// --- the ring of sea, in three pieces --------------------------------------

export const SEA_BASE = 208;
/** How far each piece has come (0..1): the sea in front, the world, the sea behind. */
export type Pulled = { near: number; mid: number; far: number };
/** What a full pull is, in world units: the ring at the end is exactly `ringR(.., a)` round a world that has moved `SHIFT`. */
export const SHIFT = 47;
/**
 * The outside of the sea while she pulls. Each point goes from the round sea to the stretched one, as far as the piece it
 * belongs to has come. World units, from the place where the middle of the world was before.
 */
export const pulledPath = (p: Pulled, a: number, f: number, from = 0, to = 360) => {
  let d = "";
  for (let at = from; at <= to; at += 3) {
    const q = (at * Math.PI) / 180, c = Math.cos(q), s = Math.sin(q), w = Math.sin(at * 0.20943 + f / 9) * 0.7;
    const k = c > 0 ? lerp(p.mid, p.near, soft(c, 0, 1)) : lerp(p.mid, p.far, soft(-c, 0, 1)), R = ringR(at, a) + w, r = SEA_BASE + w;
    d += `${d ? "L" : "M"} ${lerp(r * c, SHIFT + R * c, k).toFixed(1)} ${lerp(r * s, R * s, k).toFixed(1)} `;
  }
  return d;
};
/** One half of the round sea, spreading from the middle of its side (`k` 0..1) until it meets the other half. `side` 1 is hers. */
export const SeaHalf: React.FC<{ side: 1 | -1; k: number; fill: string; foam: string; f: number }> = ({ side, k, fill, foam, f }) => {
  if (k <= 0.01) return null;
  const a = 90.8 * Math.min(1, k); let d = "";
  for (let i = 0; i <= 40; i++) { const at = (side > 0 ? 0 : 180) - a + (i / 40) * a * 2, r = SEA_BASE + Math.sin(at * 0.20943 + f / 9) * 0.7, q = (at * Math.PI) / 180; d += `${i ? "L" : "M"} ${(Math.cos(q) * r).toFixed(1)} ${(Math.sin(q) * r).toFixed(1)} `; }
  return <g opacity={0.94}><path d={`${d} L 0 0 Z`} fill={fill} /><path d={d} stroke={foam} strokeWidth={7} strokeLinecap="round" fill="none" /></g>;
};
/** Her pull on something at (x, y): dots running towards her and a head. `size` 1 is the most. */
export const Pull: React.FC<{ x: number; y: number; size: number; k: number; f: number; len: number }> = ({ x, y, size, k, f, len }) => {
  if (k <= 0.01) return null;
  const L = len * k, r = 4 + 11 * size, gap = r * 2.9, n = Math.max(1, Math.floor(L / gap)), run = ((f / 14) % 1) * gap, h = r * 3.1;
  return (
    <g transform={`translate(${x} ${y})`} opacity={Math.min(1, k * 2)}>
      {[{ c: "#2b2558", e: 5 }, { c: "#fff0c4", e: 0 }].map(({ c, e }) => <g key={c} fill={c}>
        {Array.from({ length: n }, (_, i) => { const u = i * gap + run; return <circle key={i} cx={u} r={(r + e) * clamp01(Math.min(u / gap + 0.25, (L - u) / gap + 0.4))} />; })}
        <path d={`M ${L} ${-h} L ${L + h * 1.35} 0 L ${L} ${h} Q ${L + h * 0.3} 0 ${L} ${-h} Z`} stroke={c} strokeWidth={8 + e * 2} strokeLinejoin="round" />
      </g>)}
    </g>
  );
};

// --- the flag's own day ----------------------------------------------------

/** How high the sea stands at the flag, 0 (thin) to 1 (the top of a pile): read off the ring, so the two always agree. */
export const seaAt = (turn: number, a: number) => clamp01((ringR(turn, a) - ringR(90, a)) / (ringR(0, a) - ringR(90, a)));
/** The hour at the flag: 180 is noon (Sunny is far off at the left), 90 evening, 0 midnight, -90 morning. */
export const skyAt = (turn: number): Sky => {
  const u = ((((180 - turn) / 360) % 1) + 1) % 1, keys: [number, Sky][] = [[0, SKIES.day], [0.17, SKIES.day], [0.25, SKIES.sunset], [0.34, SKIES.night], [0.66, SKIES.night], [0.75, SKIES.dawn], [0.83, SKIES.day], [1, SKIES.day]];
  const i = Math.max(1, keys.findIndex(([at]) => u <= at)), [a, A] = keys[i - 1], [b, B] = keys[i];
  return mixSky(A, B, clamp01((u - a) / (b - a)));
};
/** His beach, sticking up out of the world at the rim. (0, 0) is the middle of the world; goes behind the world. */
export const Mound: React.FC = () => (
  <g>
    <path d="M -92 -80 C -96 -130 -90 -176 -66 -186 C -40 -194 40 -194 66 -184 C 92 -174 98 -130 94 -80 Z" fill="#f0cf9a" /><path d="M -86 -166 C -82 -178 -74 -183 -66 -186 C -40 -194 40 -194 66 -184 Q 78 -178 86 -166" stroke="#fff0c8" strokeWidth={4} strokeLinecap="round" fill="none" />
    {[[-60, -166], [4, -160], [34, -168], [62, -146], [-74, -138], [-24, -138], [22, -128]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#b98a5e" />)}
  </g>
);

// --- the Big Word ----------------------------------------------------------

/** One letter that comes and goes with the sea. Standing at (x, y); `wet` 0..1 how deep it sits in the water. */
export const SeaLetter: React.FC<{ c: string; x: number; y: number; size: number; rot: number; font: string }> = ({ c, x, y, size, rot, font }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} fontFamily={font} fontWeight={700} fontSize={size} textAnchor="middle"><text y={size * 0.05} stroke="#2b2558" strokeWidth={size * 0.15} strokeLinejoin="round" fill="#2b2558">{c}</text><text fill="#ffd45e">{c}</text><text fill="none" stroke="#fff3cf" strokeWidth={size * 0.018}>{c}</text></g>
);
export { pop, ramp };

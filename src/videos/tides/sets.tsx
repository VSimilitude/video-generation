import React from "react";
import { interpolateColors } from "remotion";
import { DripArt, MoonArt, SunnyArt, VolcanoArt, type Light, type Mood } from "../../lib/cute/cast";
import { HORIZON, House, SKY_DEPTH } from "../../lib/cute/lawn";
import { FONT, Layer, lightOf, pop, ramp, rnd, SKIES, type Cam, type Sky } from "../../lib/cute/stage";
import { SandBall, SunHat } from "./cast";
import { Stars, World } from "../moon/props";
import { litPath } from "../../lib/cute/cast";

export { breathe, darkOf, Glow, halo, hop, live, near, Svg } from "../moon/act1";
export { Letters, Stamp, Stars, World } from "../moon/props";
export { bump, during, eyes, wobble } from "../lightning/act12props";
export { Bucket } from "../lightning/sets";
export { EmberArt } from "../lightning/castMore";

/*
 * PLACE 1, THE BEACH. One long strip: house and lawn at the left, the sea at the right. Nipper's line runs
 * from his front door straight at the sea, so x on the stage IS how far out the sea has gone.
 * `edge` is the one number of the tide: the x where the water's edge crosses the line of balls.
 */
/** The height on the stage of the line of balls, and of the feet of whoever stands on it. */
export const LINE = 930;
/** Nipper's hole. */
export const DOOR = 230;
/** Where ball n lies (1, 2, 3 ...). */
export const ballX = (n: number) => 400 + 46 * (n - 1);
/** Where the sea's edge stands. It goes out this far on each of the days of the script; `high` is right up to his door. */
export const EDGE = { high: 262, day1: ballX(99) + 34, day2: ballX(96) + 34, half: ballX(80) + 34, furthest: ballX(100) + 2300 };
/** The kid's spade, put in at the water's edge on the first day. */
export const SPADE_X = ballX(99) + 60;
/** Rock on holiday: above the highest water. */
export const ROCK = { x: -60, y: 905, s: 1.25 };
/** The top line of the sand at x: far off it is the waterline at the back, near `edge` it swings down across the line. */
export const sandTop = (x: number, edge: number) => 752 + 178 * Math.exp((x - edge) / 420);

const mix = (a: string, b: string, t: number) => interpolateColors(Math.min(1, Math.max(0, t)), [0, 1], [a, b]);
const curve = (edge: number, x0: number, x1: number, f: number, k: number) => {
  let d = ""; for (let x = x0; x <= x1 + 40; x += 40) { const y = sandTop(x, edge); d += `${d ? "L" : "M"} ${x} ${(y + Math.sin(x / 61 + f / 30) * 4 * k + Math.sin(x / 143 - f / 41) * 5 * k).toFixed(1)} `; if (y > 1500) break; } return d;
};
export type ShoreProps = {
  /** Two shores on screen at once (a round window) need two names. */
  id?: string; f: number; cam: Cam; sky: Sky; edge: number;
  /** The sand is still wet and shining up to here (default: 420 back from the edge). */
  wet?: number;
  /** How many balls lie in the line (a fraction pops the last one in). Water takes every ball it reaches. */
  balls?: number;
  /** The furthest in the sea has come since they were laid: balls beyond this x are gone for good. */
  reached?: number;
  /** Ball 101. */
  black?: boolean;
  /** 0..1 small wind waves running in on top of the tide. */
  waves?: number; spade?: boolean; volcano?: Mood; house?: boolean;
  /** Drawn in the sky: use SKY_DEPTH for bubbles. */
  inSky?: React.ReactNode;
  /** Behind the line of balls, and in front of it. */
  behind?: React.ReactNode; children?: React.ReactNode;
};
/** Ember's island on the horizon, on the screen: for her bubble. */
export const islandAt = (cam: Cam): [number, number] => [960 + (1085 - (960 + (cam.x - 960) * 0.1)) * cam.z, 540 + (HORIZON - 30 - cam.y) * cam.z];
export const Shore: React.FC<ShoreProps> = ({ id = "S", f, cam, sky, edge, wet, balls = 0, reached = Infinity, black, waves = 0.5, spade, volcano, house = true, inSky, behind, children }) => {
  const light = lightOf(sky), u = (n: string) => `url(#${id}${n})`, half = 960 / cam.z + 80;
  const x0 = Math.floor((cam.x - half) / 40) * 40, x1 = cam.x + half, dark = sky.stars * 0.5;
  const sand = (c: string) => mix(c, sky.seaB, dark), wx = wet ?? edge - 420, bottom = Math.max(1500, cam.y + 700 / cam.z);
  const far = { x: 960 + (cam.x - 960) * 0.1, y: cam.y, z: cam.z };
  const area = (e: number, k: number) => `${curve(e, x0, x1, f, k)} L ${x1 + 60} ${bottom} L ${x0} ${bottom} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2={HORIZON + 10}><stop offset="0" stopColor={sky.top} /><stop offset=".55" stopColor={sky.mid} /><stop offset="1" stopColor={sky.low} /></linearGradient>
        <linearGradient id={`${id}sea`} gradientUnits="userSpaceOnUse" x1="0" y1={HORIZON} x2="0" y2="1080"><stop offset="0" stopColor={sky.seaA} /><stop offset=".45" stopColor={sky.seaB} /><stop offset="1" stopColor={mix(sky.seaB, "#1d2f66", 0.35)} /></linearGradient>
        <linearGradient id={`${id}dry`} gradientUnits="userSpaceOnUse" x1="0" y1="750" x2="0" y2="1120"><stop offset="0" stopColor={sand("#e2ba8c")} /><stop offset="1" stopColor={sand("#f6dcab")} /></linearGradient>
        <linearGradient id={`${id}wet`} gradientUnits="userSpaceOnUse" x1="0" y1="750" x2="0" y2="1120"><stop offset="0" stopColor={mix(sand("#b98d70"), sky.low, 0.3)} /><stop offset="1" stopColor={mix(sand("#cfa27c"), sky.low, 0.16)} /></linearGradient>
        <radialGradient id="Lglow"><stop offset="0" stopColor="#ffd98a" stopOpacity=".85" /><stop offset=".5" stopColor="#ffb95e" stopOpacity=".35" /><stop offset="1" stopColor="#ffb95e" stopOpacity="0" /></radialGradient>
        <filter id="Lb5"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <Layer cam={cam} depth={0.12}>
        <rect x={-1800} y={-1600} width={6000} height={3400} fill={u("sky")} />
      </Layer>
      {sky.stars > 0.02 ? <Layer cam={{ ...cam, x: 960 + (cam.x - 960) * 0.15 }} depth={0.12}>{Array.from({ length: 110 }, (_, i) => <circle key={i} cx={-300 + rnd(i, 1) * 2520} cy={-500 + rnd(i, 2) * 1080} r={1.6 + rnd(i, 3) ** 3 * 4} fill="#fff3cf" opacity={sky.stars * (0.45 + 0.4 * Math.sin(f / 14 + i))} />)}</Layer> : null}
      <Layer cam={{ ...cam, x: 960 + (cam.x - 960) * 0.1 }} depth={SKY_DEPTH}>{inSky}</Layer>
      <Layer cam={far}>
        <rect x={-900} y={HORIZON} width={3800} height={1500} fill={u("sea")} />
        <g transform={`translate(740 ${HORIZON + 8}) scale(.8)`}><VolcanoArt id={`${id}vol`} light={light} t={f} mood={{ smile: 0.6, shut: (f + 40) % 131 < 4, ...volcano }} /></g>
        <g transform={`translate(1085 ${HORIZON + 8})`}><path d="M -74 2 Q -50 -46 0 -48 Q 52 -46 74 2 Z" fill="#54406e" /><path d="M -66 3 Q 0 -9 66 3 Z" fill="#2f2940" /><path d="M -8 -48 q 0 -20 -16 -24 M -8 -48 q 4 -18 18 -18" stroke="#6fae74" strokeWidth={6} strokeLinecap="round" fill="none" /></g>
      </Layer>
      <Layer cam={cam}>
        {/* the sea has glints at rest, and little waves in a hurry that run at the sand */}
        {Array.from({ length: 34 }, (_, i) => { const gx = x0 + ((rnd(i, 21) * 2 * half + 4000) % (2 * half + 160)); return <path key={i} d={`M ${gx + Math.sin(f / 25 + i) * 14} ${HORIZON + 22 + rnd(i, 22) ** 1.5 * 360} q 16 -9 32 0 q 16 9 32 0`} stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.2} />; })}
        {waves > 0 ? [0, 1, 2, 3].map((i) => { const k = ((f / 118 + i / 4) % 1), off = 620 * (1 - k) + 26, a = Math.sin(k * Math.PI) ** 0.7; return <path key={i} d={curve(edge + off, Math.max(x0, edge - 900 + off), x1, f + i * 50, 1.6)} stroke="#eefaff" strokeWidth={5 + 9 * k} strokeLinecap="round" fill="none" opacity={a * 0.62 * waves} />; }) : null}
        <path d={area(edge, 1)} fill={u("wet")} />
        <path d={curve(edge - 26, x0, x1, f, 1.2)} stroke={sky.seaA} strokeWidth={30} fill="none" opacity={0.42} />
        <path d={curve(edge, x0, x1, f, 1.2)} stroke="#fffaf0" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.92} />
        <path d={area(wx, 0.4)} fill={u("dry")} />
        {Array.from({ length: 80 }, (_, i) => { const px = Math.floor(x0 / 2000) * 2000 + ((i * 367) % 4000), py = sandTop(px, edge) + 60 + rnd(i, 32) * 380; return px > x1 || px < x0 || py > bottom ? null : <circle key={i} cx={px} cy={py} r={2 + rnd(i, 33) * 3} fill={i % 3 ? "#b98a5e" : "#fff2cf"} opacity={0.5} />; })}
        {house && x0 < 0 ? <g>
          <path d="M -2600 1700 L -2600 700 C -1900 640 -1500 640 -1080 690 C -760 728 -560 800 -420 960 C -340 1060 -330 1300 -330 1700 Z" fill={mix(sky.hillB, sky.hillA, 0.25)} />
          <path d="M -2600 700 C -1900 640 -1500 640 -1080 690 C -760 728 -560 800 -420 960" stroke={sky.edge} strokeWidth={9} fill="none" opacity={0.75} />
          <defs><clipPath id={`${id}lawn`}><path d="M -2600 1700 L -2600 700 C -1900 640 -1500 640 -1080 690 C -760 728 -560 800 -420 960 C -340 1060 -330 1300 -330 1700 Z" /></clipPath></defs>
          <path clipPath={`url(#${id}lawn)`} d="M -1172 775 L -1112 775 C -930 800 -760 880 -640 960 C -520 1040 -420 1060 -240 1076 L -240 1200 C -460 1190 -620 1130 -760 1030 C -880 940 -1040 850 -1172 800 Z" fill={sand("#efd3a0")} opacity={0.95} />
          <g transform="translate(-1120 706) scale(.95)"><House light={light} lit={sky.win} /></g>
          {Array.from({ length: 16 }, (_, i) => <path key={i} transform={`translate(${-1000 + i * 41} ${sandTop(0, 9999) - 20 + i * 9 + rnd(i, 8) * 20}) rotate(${Math.sin(f / 28 + i) * 4})`} d="M 0 0 q -3 -18 -11 -28 M 0 0 q 1 -20 1 -36 M 0 0 q 4 -18 12 -26" stroke={sky.edge} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />)}
        </g> : null}
        {behind}
        {spade ? <Spade x={SPADE_X} light={light} under={edge < SPADE_X} /> : null}
        {Array.from({ length: Math.min(101, Math.ceil(balls)) }, (_, i) => {
          const x = ballX(i + 1); if (x < x0 - 40 || x > x1 + 40 || x > reached) return null;
          const wash = 1 - ramp(edge, x - 26, x + 22), k = i + 1 > balls ? pop(balls - i, 0, 1) : 1; if (wash > 0.98) return null;
          return <g key={i} transform={`translate(${x} ${LINE - 14 + wash * 12}) scale(${0.66 * k * (1 + wash * 0.5)} ${0.66 * k * (1 - wash * 0.85)})`}><Ball id={`${id}b${i}`} light={light} black={black && i === 100} near={cam.z > 1.4} /></g>;
        })}
        {children}
      </Layer>
    </g>
  );
};
/** A ball of the line. Lit with care only when we are close: there can be a hundred. */
const Ball: React.FC<{ id: string; light: Light; black?: boolean; near: boolean }> = ({ id, light, black, near: close }) => close ? <SandBall id={id} light={light} black={black} /> : (
  <g><circle r={30} fill={black ? "#3a3348" : "#d3ab74"} /><circle cx={light.x * 5} cy={light.y * 5} r={24} fill={black ? "#574d6b" : "#f6dfae"} /></g>
);
export const Spade: React.FC<{ x: number; light: Light; under?: boolean }> = ({ x, under }) => (
  <g transform={`translate(${x} ${LINE - 24}) rotate(7)`}><rect x={-9} y={-190} width={18} height={150} rx={9} fill="#f2b84b" /><path d="M -34 -196 h 68" stroke="#f2b84b" strokeWidth={18} strokeLinecap="round" /><path d="M -44 -52 Q 0 -66 44 -52 L 36 20 Q 0 40 -36 20 Z" fill="#e8574f" /><path d="M -30 -38 Q -28 -4 -24 12" stroke="#ff9a8a" strokeWidth={8} strokeLinecap="round" fill="none" />{under ? <ellipse cy={2} rx={62} ry={11} fill="none" stroke="#fffaf0" strokeWidth={6} opacity={0.8} /> : <path d="M -56 24 Q 0 -8 56 24 Z" fill="#d9ad7c" />}</g>
);
/** Shadow on the sand. */
export const Shadow: React.FC<{ x: number; y?: number; w: number; k?: number }> = ({ x, y = LINE + 4, w, k = 1 }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.1} fill="#4a2f4a" opacity={0.3 * k} filter="url(#Lb5)" />;
export const Hat = SunHat;

/** Where Drip rides: just out from the edge of the sea. Her face is about here (for bubbles). */
export const dripAt = (edge: number): [number, number] => [edge + 190, LINE - 60];
/**
 * Drip as the tide: the front of the sea swells into a mound, and it is her. She rides `edge`; `up` 0..1 is how
 * much of her has come out of the water; `over` 0..1 a small wave going right over the top of her.
 */
export const TideDrip: React.FC<{ id?: string; f: number; edge: number; sky: Sky; mood?: Mood; up?: number; wave?: number; hold?: React.ReactNode; lift?: number; over?: number; s?: number }> = ({ id = "d", f, edge, sky, mood, up = 1, wave = 0, hold, lift = 0, over = 0, s = 1.15 }) => {
  const L = lightOf(sky), [x, y] = dripAt(edge), sea = mix(sky.seaB, sky.seaA, 0.35), b = Math.sin(f / 17) * 6;
  return (
    <g transform={`translate(${x} ${y + 70 + (1 - up) * 190 + b})`}>
      <defs><clipPath id={`${id}water`}><path d={`M -700 -900 H 700 V ${62 - b - (1 - up) * 190} H -700 Z`} /></clipPath></defs>
      <g clipPath={`url(#${id}water)`}><g transform={`translate(0 -70) scale(${s})`}><DripArt id={id} light={L} mood={mood} wave={wave} hold={hold} lift={lift} /></g></g>
      <g transform={`translate(0 ${-b - (1 - up) * 190})`} opacity={Math.min(1, up * 3)}>
        <path d={`M -210 66 C -150 58 -140 ${30 + Math.sin(f / 9) * 4} -96 34 C -50 ${50 + Math.sin(f / 11) * 4} 40 ${52 - Math.sin(f / 10) * 4} 96 34 C 140 30 160 58 220 66 Q 0 104 -210 66 Z`} fill={sea} />
        <path d={`M -170 60 C -140 34 -110 28 -92 38 M 92 38 C 116 28 146 38 176 60`} stroke="#fffaf0" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.85} />
      </g>
      {over > 0.01 && over < 0.99 ? <g transform={`translate(${340 - over * 680} ${-40 - Math.sin(over * Math.PI) * 60})`} opacity={Math.min(1, Math.sin(over * Math.PI) * 2.4)}><path d="M 190 120 C 170 -20 80 -130 -50 -120 C -120 -112 -150 -70 -130 -40 C -104 -66 -66 -62 -56 -30 C -44 10 -90 70 -150 120 Z" fill={mix(sky.seaA, "#ffffff", 0.25)} /><path d="M 60 -96 C -10 -140 -110 -120 -132 -46 M -20 -40 q 30 40 10 90" stroke="#fffaf0" strokeWidth={14} strokeLinecap="round" fill="none" /></g> : null}
    </g>
  );
};

/*
 * PLACE 2, SPACE. The world in the middle, the sea round it as one ring that changes shape and never changes amount.
 */
export const WORLD_R = 138;
/** How far the ring is stretched: her alone, both in line (new and full moon), and pulling crosswise (half moon). */
export const STRETCH = { moon: 0.2, spring: 0.3, neap: 0.1, sunny: 0.085, round: 0 };
/** Height of the sea's outside from the world's middle, `at` degrees (0 = right, clockwise), for a ring stretched `a` towards `dir`. */
export const ringR = (at: number, a: number, dir = 0, base = 208) => { const q = ((at - dir) * Math.PI) / 180, A = base * (1 + a), B = base / (1 + a); return (A * B) / Math.hypot(B * Math.cos(q), A * Math.sin(q)); };
export const ringPath = (a: number, dir = 0, base = 208, f = 0) => { let d = ""; for (let i = 0; i < 120; i++) { const at = i * 3, r = ringR(at, a, dir, base) + Math.sin(i * 0.6283 + f / 9) * 0.7, q = (at * Math.PI) / 180; d += `${i ? "L" : "M"} ${(Math.cos(q) * r).toFixed(1)} ${(Math.sin(q) * r).toFixed(1)} `; } return `${d}Z`; };
export const Space: React.FC<React.PropsWithChildren<{ f: number }>> = ({ f, children }) => (
  <g><defs><radialGradient id="Vsp"><stop offset="0" stopColor="#3b3580" /><stop offset="1" stopColor="#17153f" /></radialGradient></defs><rect width={1920} height={1080} fill="url(#Vsp)" /><Stars f={f} />{children}</g>
);
/** World and sea. `turn` degrees turns the world (and Nipper's flag on it) under the ring; the ring does not turn with it. */
export const SeaWorld: React.FC<{ id?: string; f: number; a: number; dir?: number; turn?: number; flag?: boolean; umbrella?: number; lit?: number; night?: number; ring?: string; children?: React.ReactNode }> = ({ id = "w", f, a, dir = 0, turn = 0, flag = true, umbrella = 0, lit = 180, night = 0.35, ring = "#4fb4e6", children }) => (
  <g>
    <path d={ringPath(a, dir, 208, f)} fill={ring} opacity={0.92} /><path d={ringPath(a, dir, 208, f)} fill="none" stroke="#d9f6ff" strokeWidth={7} opacity={0.9} />
    <g transform={`rotate(${turn})`}><g transform="rotate(90)"><World id={id} f={0} r={WORLD_R} lit={lit - turn - 90} night={night} /></g></g>
    {flag ? <g transform={`rotate(${turn}) translate(${WORLD_R - 6} 0) rotate(90)`}><Flag f={f} umbrella={umbrella} /></g> : null}
    {children}
  </g>
);
/** Nipper's flag, standing up from (0, 0): a claw on it. It can put up an umbrella. */
export const Flag: React.FC<{ f: number; umbrella?: number }> = ({ f, umbrella = 0 }) => (
  <g><path d="M 0 6 V -118" stroke="#fff6d8" strokeWidth={8} strokeLinecap="round" /><path d={`M 3 -116 Q 34 ${-126 + Math.sin(f / 7) * 5} 74 ${-108 + Math.sin(f / 7 + 1) * 5} L 72 -62 Q 34 ${-76 + Math.sin(f / 7) * 5} 3 -66 Z`} fill="#f2705f" /><path transform="translate(36 -90) scale(.32) rotate(18)" d="M 6 32 C -36 38 -60 4 -52 -34 C -46 -64 -18 -82 12 -78 C 0 -62 -6 -46 -2 -30 C 10 -20 26 -34 46 -50 C 60 -28 40 30 6 32 Z" fill="#fff6d8" />
    {umbrella > 0.01 ? <g transform={`translate(0 -122) scale(${umbrella})`}><path d="M -58 4 C -54 -44 54 -44 58 4 Q 44 -8 29 4 Q 14 -8 0 4 Q -14 -8 -29 4 Q -44 -8 -58 4 Z" fill="#ffd45e" stroke="#2b2558" strokeWidth={4} strokeLinejoin="round" /><path d="M 0 -32 V -44" stroke="#2b2558" strokeWidth={6} strokeLinecap="round" /></g> : null}</g>
);
/** A round window: draws its children (a whole 1920x1080 picture) small inside a ring. (cx, cy) is the point of that picture in the middle. */
export const RoundWindow: React.FC<React.PropsWithChildren<{ id: string; x: number; y: number; r: number; zoom?: number; cx?: number; cy?: number; k?: number }>> = ({ id, x, y, r, zoom = 0.5, cx = 960, cy = 700, k = 1, children }) => (k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}><defs><clipPath id={`${id}clip`}><circle r={r} /></clipPath></defs><circle r={r + 10} fill="#1f1a4a" opacity={0.3} cy={8} /><g clipPath={`url(#${id}clip)`}><g transform={`scale(${zoom}) translate(${-cx} ${-cy})`}>{children}</g></g><circle r={r} fill="none" stroke="#fff6d8" strokeWidth={14} /></g>
));

/** A new day: words on night blue, the moon above them going from one shape to the next (0 full, .25 half and lit on the left, .5 new). */
export const DayCard: React.FC<{ f: number; text: string; from: number; to: number }> = ({ f, text, from, to }) => {
  const p = ramp(f, 8, 44, from, to), k = pop(f, 6, 18);
  return <Space f={f}><g transform="translate(960 400) scale(1.7)"><circle r={102} fill="none" stroke="#6d66b4" strokeWidth={2.5} strokeDasharray="5 9" opacity={0.8} /><path d={litPath(p, 100)} fill="#fff0c4" /></g><text x={960} y={790} transform={`translate(960 790) scale(${k}) translate(-960 -790)`} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={96} fill="#fff6d8">{text}</text></Space>;
};
/** Faces of the two who pull, for space and sky. */
export { MoonArt, SunnyArt };
export const SKY = { ...SKIES, noon: { ...SKIES.day, lx: 0.1, ly: -1 } } as typeof SKIES & { noon: Sky };

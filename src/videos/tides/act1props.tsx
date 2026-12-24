import React from "react";
import { interpolateColors } from "remotion";
import { DripArt, MoonArt, RockArt, Soft, type Light, type Mood } from "../../lib/cute/cast";
import { SKY_DEPTH } from "../../lib/cute/lawn";
import { FONT, lightOf, ramp, rnd, toScreen, type Cam, type Sky } from "../../lib/cute/stage";
import { SandBall, SunHat } from "./cast";
import { DOOR, halo, LINE, ROCK, Shadow, TideDrip } from "./sets";

/*
 * THE WALK TO THE BEACH, side on, everybody going right. Each piece has its feet or wheels at y 0 and its middle at x 0.
 * Scene 1 walks it for real; scene 6 tells the two piles of sea with it.
 */
const SKIN = "#f3b58e", SKIN2 = "#dc9576";
/** The kid from behind, barefoot, about 400 tall. `t` seconds moves the legs; `run` 0 stands, 1 runs; `up` 0..1 lifts the right hand, with `hand` in it. */
export const WalkKid: React.FC<{ id: string; light: Light; t: number; run?: number; up?: number; hand?: React.ReactNode; spade?: boolean }> = ({ id, light, t, run = 1, up = 0, hand, spade }) => {
  const q = t * 15, sw = Math.sin(q) * run, bob = Math.abs(Math.cos(q)) * 16 * run;
  const hx = 78 + 26 * up + sw * 22 * (1 - up), hy = 82 - 176 * up - Math.abs(sw) * 26 * (1 - up);
  const leg = (s: number) => { const a = Math.sin(q + (s > 0 ? 0 : Math.PI)) * run, l = Math.max(0, Math.cos(q + (s > 0 ? 0 : Math.PI))) * 34 * run; return <g key={s}><path d={`M ${s * 26} -96 Q ${s * 26 + a * 14} -50 ${s * 27 + a * 48} ${-16 - l}`} stroke={s > 0 ? SKIN : SKIN2} strokeWidth={34} strokeLinecap="round" fill="none" /><ellipse cx={s * 27 + a * 48 + 9} cy={-12 - l} rx={29} ry={13} fill={s > 0 ? SKIN : SKIN2} transform={`rotate(${-l * 0.6} ${s * 27 + a * 48} ${-11 - l})`} /></g>; };
  return (
    <g>
      {leg(-1)}{leg(1)}
      <g transform={`translate(0 ${-212 - bob}) rotate(${7 * run} 0 150)`}>
        {spade ? <g transform={`translate(-82 40) rotate(${-24 + sw * 5}) scale(.72)`}><path d="M 0 130 V -96" stroke="#f2b84b" strokeWidth={17} strokeLinecap="round" /><path d="M -32 130 h 64" stroke="#f2b84b" strokeWidth={17} strokeLinecap="round" /><path d="M -42 -96 Q 0 -84 42 -96 L 35 -168 Q 0 -188 -35 -168 Z" fill="#e8574f" /></g> : null}
        <g stroke="#ef7468" strokeWidth={34} strokeLinecap="round" fill="none"><path d={`M -52 8 Q -84 ${40 - sw * 8} ${-82 - sw * 16} ${68 - Math.abs(sw) * 22}`} /><path d={`M 48 12 Q ${88 - up * 4} ${34 - up * 40} ${hx} ${hy}`} /></g>
        <circle cx={-84 - sw * 17} cy={76 - Math.abs(sw) * 24} r={18} fill={SKIN} />
        {hand ? <g transform={`translate(${hx} ${hy})`}>{hand}</g> : null}
        <circle cx={hx} cy={hy} r={19} fill={SKIN} />
        <Soft id={`${id}p`} size={90} light={light} fill="#f58a7b" d="M -50 -24 C -74 40 -76 110 -70 146 Q 0 166 70 146 C 76 110 74 40 50 -24 Z">
          {[[-34, 26], [22, 8], [-6, 62], [42, 74], [-40, 104], [18, 118]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(.9)`} d="M0 -9 L2.6 -2.8 9 -2.5 4 1.8 5.6 8.4 0 4.8 -5.6 8.4 -4 1.8 -9 -2.5 -2.6 -2.8Z" fill="#ffe08f" />)}
        </Soft>
        <circle cx={-84} cy={-78} r={16} fill={SKIN} /><circle cx={84} cy={-78} r={16} fill={SKIN} />
        <Soft id={`${id}h`} size={92} light={light} fill="#7a4a35" d="M 0 -184 C 14 -204 40 -196 30 -178 C 74 -172 96 -132 92 -88 C 90 -34 50 -8 0 -8 C -50 -8 -90 -34 -92 -88 C -96 -138 -62 -178 -14 -180 C -20 -196 -8 -200 0 -184 Z">
          <path d="M -20 -150 q 22 34 6 70 M 24 -140 q 22 30 14 64 M -56 -112 q 12 24 4 50" stroke="#63392a" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.7} />
        </Soft>
      </g>
    </g>
  );
};
/**
 * A pair of grown-up legs, barefoot, in plain knee-length shorts. The hem is about 290 up. There is no grown-up above the shorts:
 * the cloth goes on up to `top`, so let the edge of the picture (or a clip) cut it off below that.
 */
export const WalkLegs: React.FC<{ light: Light; t: number; walk?: number; top?: number; speed?: number }> = ({ light, t, walk = 1, top = 780, speed = 5.4 }) => {
  const A = 262, B = 250, W = [0, Math.PI].map((o) => { const p = t * speed + o, a = Math.sin(p) * 0.4 * walk, b = a - (0.07 + Math.max(0, Math.cos(p)) * 0.62 * walk); return { a, b, kx: Math.sin(a) * A, ky: Math.cos(a) * A, x: Math.sin(a) * A + Math.sin(b) * B, y: Math.cos(a) * A + Math.cos(b) * B }; });
  const hip = -Math.max(W[0].y, W[1].y) - 30, deg = 180 / Math.PI;
  const leg = (i: number) => {
    const w = W[i], near = i === 0, skin = near ? SKIN : SKIN2, cloth = near ? "#4f6fae" : "#43609a";
    return (
      <g key={i} transform={`translate(${near ? 14 : -14} ${hip})`}>
        <path d={`M ${w.kx * 0.7} ${w.ky * 0.7} Q ${w.kx} ${w.ky} ${w.x} ${w.y}`} stroke={skin} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {near ? <path d={`M ${w.kx + light.x * 16} ${w.ky + 20} Q ${w.kx + light.x * 18} ${w.ky + 50} ${w.x + light.x * 18} ${w.y - 30}`} stroke={light.rim} strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.5} /> : null}
        <g transform={`translate(${w.x} ${w.y}) rotate(${-w.b * deg * 0.75})`}><path d="M -40 8 Q -42 -30 -6 -30 Q 40 -28 82 2 Q 96 18 84 29 H -34 Q -44 26 -40 8 Z" fill={skin} /><path d="M 62 -10 Q 66 -2 64 6 M 74 -4 Q 78 2 76 8" stroke={near ? SKIN2 : "#c57f62"} strokeWidth={5} strokeLinecap="round" fill="none" /></g>
        <g transform={`rotate(${-w.a * deg})`}><path d={`M -76 -10 Q 0 -70 76 -10 L 76 ${A * 0.93} Q 0 ${A * 1.0} -76 ${A * 0.93} Z`} fill={cloth} stroke={cloth} strokeWidth={10} strokeLinejoin="round" /></g>
      </g>
    );
  };
  return <g>{leg(1)}{leg(0)}<path d={`M -100 ${hip + 6} L -108 ${-top} H 108 L 100 ${hip + 6} Q 96 ${hip + 62} 40 ${hip + 66} H -40 Q -96 ${hip + 62} -100 ${hip + 6} Z`} fill="#4f6fae" /></g>;
};
/** What the wagon does by itself: `roll` is how far it has come (it turns the wheels), `tip` in degrees over the front wheel. Rock rides in it unless `rock` is null. About 330 wide, the rim 112 up. */
export const WalkWagon: React.FC<{ id: string; light: Light; roll: number; tip?: number; rock?: Mood | null; hat?: boolean; f?: number }> = ({ id, light, roll, tip = 0, rock = {}, hat, f = 0 }) => {
  const r = 38, wheel = (x: number, k: number) => (
    <g transform={`translate(${x} ${-r}) rotate(${Math.sin(roll / 21) * 5 * k})`}><circle r={r} fill="#4a4358" /><circle r={r - 11} fill="#f3e3c2" /><g transform={`rotate(${(roll / r) * 57.3})`}><path d="M -26 0 H 26 M 0 -26 V 26" stroke="#c9a77a" strokeWidth={8} /></g><circle r={8} fill="#e8574f" /></g>
  );
  return (
    <g transform={`rotate(${tip} 104 0)`}>
      <g transform={`rotate(${Math.sin(roll / 21) * 0.9})`}>
        <path d={`M 146 -62 Q 190 -66 ${232} ${-92 + Math.sin(f / 9) * 5} l 14 -22 m -26 6 l 34 -2`} stroke="#4a4358" strokeWidth={11} strokeLinecap="round" fill="none" transform="translate(0 6)" />
        {rock ? <g transform="translate(-6 -178)"><RockArt id={`${id}r`} light={light} mood={rock} />{hat ? <g transform="translate(12 -84) rotate(4) scale(.95)"><SunHat /></g> : null}</g> : null}
        <Soft id={id} size={120} light={{ ...light, k: 0.6 }} fill="#e8574f" d="M -158 -112 H 158 Q 162 -112 161 -106 L 150 -52 Q 148 -44 138 -44 H -138 Q -148 -44 -150 -52 L -161 -106 Q -162 -112 -158 -112 Z"><path d="M -156 -82 H 156" stroke="#fff6d8" strokeWidth={12} /></Soft>
        <path d="M -160 -112 H 160" stroke="#c43f3f" strokeWidth={13} strokeLinecap="round" />
      </g>
      {wheel(-100, 1)}{wheel(104, 0.3)}
    </g>
  );
};

// --- Nipper's front door -----------------------------------------------------

/** The dark of the hole and the sand behind it. Draw `HoleFront` over whoever is in it. */
export const Hole: React.FC<{ dark?: number; k?: number }> = ({ dark = 0, k = 1 }) => <g transform={`translate(${DOOR} ${LINE + 2}) scale(${k})`}><ellipse cy={-6} rx={104} ry={29} fill={interpolateColors(dark, [0, 1], ["#d3a270", "#8d7484"])} /><ellipse rx={80} ry={20} fill={interpolateColors(dark, [0, 1], ["#5b3b46", "#665673"])} /></g>;
export const HoleFront: React.FC = () => <path d={`M ${DOOR - 88} ${LINE} Q ${DOOR} ${LINE + 46} ${DOOR + 88} ${LINE} Q ${DOOR + 116} ${LINE + 8} ${DOOR + 108} ${LINE + 22} Q ${DOOR} ${LINE + 62} ${DOOR - 108} ${LINE + 22} Q ${DOOR - 116} ${LINE + 8} ${DOOR - 88} ${LINE} Z`} fill="#ecc690" />;
/** Only what is above the front lip of the hole. */
export const InHole: React.FC<React.PropsWithChildren> = ({ children }) => <g><defs><clipPath id="A1hole"><path d={`M ${DOOR - 400} ${LINE - 500} H ${DOOR + 400} V ${LINE - 36} H ${DOOR + 88} V ${LINE} Q ${DOOR} ${LINE + 46} ${DOOR - 88} ${LINE} V ${LINE - 36} H ${DOOR - 400} Z`} /></clipPath></defs><g clipPath="url(#A1hole)">{children}</g></g>;
/** A shop sign on a stick. `turn` 0..1 flips it from CLOSED to OPEN. Foot at y 0. */
export const ShopSign: React.FC<{ turn: number; swing?: number }> = ({ turn, swing = 0 }) => {
  const c = Math.cos(turn * Math.PI), open = c < 0;
  return <g><path d="M 0 4 V -96" stroke="#a9714a" strokeWidth={9} strokeLinecap="round" /><g transform={`translate(0 -104) rotate(${swing}) scale(${Math.max(0.04, Math.abs(c))} 1)`}><rect x={-58} y={-28} width={116} height={52} rx={12} fill={open ? "#fff6d8" : "#d9c2a4"} stroke="#a9714a" strokeWidth={6} /><text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={open ? 34 : 25} fill={open ? "#2f8f6a" : "#8a5b52"}>{open ? "OPEN" : "CLOSED"}</text></g></g>;
};
/** Everything he owns. Foot at y 0. */
export const Suitcase: React.FC<{ light: Light }> = ({ light }) => (
  <g><path d="M -14 -52 v -10 q 0 -8 8 -8 h 12 q 8 0 8 8 v 10" stroke="#6b4632" strokeWidth={6} fill="none" /><Soft id="A1case" size={42} light={light} fill="#b9744a" d="M -38 -54 H 38 Q 44 -54 44 -48 V -6 Q 44 0 38 0 H -38 Q -44 0 -44 -6 V -48 Q -44 -54 -38 -54 Z"><path d="M -24 -54 V 0 M 24 -54 V 0" stroke="#8a5236" strokeWidth={7} /><circle cx={-4} cy={-34} r={9} fill="#7fd3dc" /><path d="M 4 -22 l 14 3 -4 13 -13 -4 Z" fill="#ffd45e" /></Soft></g>
);
/** Somebody's thumb, pointing down, its tip at (0, 0), the nail towards us. */
export const Thumb: React.FC<{ light: Light }> = ({ light }) => (
  <Soft id="A1thumb" size={215} light={{ ...light, k: 0.55 }} fill={SKIN} d="M -104 -620 C -108 -420 -122 -250 -116 -150 C -112 -50 -60 0 0 0 C 60 0 112 -50 116 -150 C 122 -250 112 -420 122 -620 Z">
    <path d="M -72 -168 C -74 -196 -40 -208 0 -208 C 40 -208 74 -196 72 -168 C 74 -80 60 -28 0 -26 C -60 -28 -74 -80 -72 -168 Z" fill="#ffdccb" stroke="#e29d80" strokeWidth={5} /><path d="M -60 -176 Q 0 -148 60 -176 Q 50 -200 0 -201 Q -50 -200 -60 -176 Z" fill="#fff3ea" /><path d="M -46 -128 Q -48 -84 -30 -58" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.8} />
    <path d="M -58 -288 Q 0 -272 60 -288 M -44 -310 Q 0 -298 46 -310" stroke="#dc9576" strokeWidth={6} strokeLinecap="round" fill="none" />
  </Soft>
);

// --- under things --------------------------------------------------------------

/** A shell, lying dome up. Its edge is at y 0. */
export const ShellArt: React.FC<{ fill?: string; line?: string }> = ({ fill = "#ffc6ae", line = "#e58d78" }) => <g><path d="M -62 0 C -72 -46 -38 -80 0 -82 C 38 -80 72 -46 62 0 Q 0 16 -62 0 Z" fill={fill} stroke={line} strokeWidth={5} strokeLinejoin="round" /><path d="M 0 -80 V 4 M -14 -78 Q -40 -40 -38 0 M 14 -78 Q 40 -40 38 0" stroke={line} strokeWidth={5} strokeLinecap="round" fill="none" /><path d="M -48 -34 Q -42 -56 -24 -64" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.7} /></g>;
/** Seaweed: a heap on the sand (`wig` 0) or hanging off somebody's eyes (1). Its top is at y 0. */
export const Seaweed: React.FC<{ f: number; wig?: number }> = ({ f, wig = 0 }) => (
  <g>{[-62, -40, -20, 0, 22, 42, 62].map((x, i) => { const n = Math.sin(f / 9 + i) * 4, lie = 1 - wig, e = x * (1.25 + lie * 0.55), y = 62 + (i % 3) * 12 - lie * (26 + (i % 3) * 8); return <path key={x} d={`M ${x * 0.3} 6 C ${x * 0.9} ${-8 + lie * 10} ${x * 1.3 + n} ${y * 0.4} ${e + n} ${y}`} stroke={i % 2 ? "#3f9a63" : "#2f7d58"} strokeWidth={19} strokeLinecap="round" fill="none" />; })}<path d="M -26 8 Q 0 -10 26 8" stroke="#6cc07e" strokeWidth={13} strokeLinecap="round" fill="none" />{[[-52, 34], [48, 30], [6, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y * (0.6 + wig * 0.4)} r={7} fill="#8fd68f" />)}</g>
);
/** A small wave in a hurry, running left. Foot of it at y 20; `h` 1 is about 130 high; k 0..1 is its life. */
export const Wavelet: React.FC<{ k: number; h: number; sky: Sky; x: number; y: number; travel?: number }> = ({ k, h, sky, x, y, travel = 380 }) => (k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x + travel * (0.5 - k)} ${y}) scale(${h} ${h * (0.35 + 0.65 * Math.sin(k * Math.PI))})`} opacity={Math.min(1, Math.sin(k * Math.PI) * 3)}>
    <path d="M 300 20 C 220 10 176 -40 128 -88 C 84 -130 16 -152 -52 -138 C -112 -126 -146 -88 -136 -44 C -116 -80 -80 -88 -58 -66 C -28 -36 -60 6 -176 20 Q 40 34 300 20 Z" fill={interpolateColors(0.28, [0, 1], [sky.seaA, "#ffffff"])} />
    <path d="M -30 -58 C 6 -30 -10 6 -70 22 Q 100 32 300 20 C 220 10 176 -40 128 -88 C 100 -60 40 -70 -30 -58 Z" fill={sky.seaB} opacity={0.4} />
    <g stroke="#fffaf0" strokeLinecap="round" fill="none"><path d="M 30 -58 C 62 -36 74 -14 74 6 M 92 -58 C 126 -34 146 -14 156 6" strokeWidth={7} opacity={0.55} /><path d="M 112 -100 C 72 -134 10 -150 -50 -136 C -108 -124 -140 -90 -135 -50" strokeWidth={15} /></g>
    <g fill="#fffaf0">{[[-134, -44, 13], [-116, -62, 11], [-140, -72, 12], [-124, -98, 12], [-94, -122, 11], [-170, 16, 12], [-140, 12, 15], [-104, 16, 13]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} />)}</g>
  </g>
));
/** A small bulge of the tide on its way along the coast, with a face. Its foot is at (x, y); `up` 0..1 as in TideDrip. */
export const MiniTide: React.FC<{ id: string; f: number; x: number; y: number; sky: Sky; s?: number; up?: number; mood?: Mood; wave?: number }> = ({ id, f, x, y, sky, s = 0.52, up = 1, mood, wave }) => <g transform={`translate(${x} ${y}) scale(${s}) translate(-190 ${-LINE - 10})`}><TideDrip id={id} f={f} edge={0} sky={sky} up={up} mood={mood} wave={wave} /></g>;
/** Water running off somebody who has just come up. */
export const Drops: React.FC<{ f: number; at: number; x: number; y: number; n?: number; up?: number }> = ({ f, at, x, y, n = 12, up = 11 }) => { const t = f - at; return t <= 0 || t > 34 ? null : <g fill="#c8f0ff">{Array.from({ length: n }, (_, i) => { const a = (rnd(i, 5) - 0.5) * 2.6, v = up * (0.6 + rnd(i, 6) * 0.7); return <ellipse key={i} cx={x + Math.sin(a) * v * t} cy={y - Math.cos(a) * v * t + 0.62 * t * t} rx={6 + rnd(i, 7) * 7} ry={8 + rnd(i, 7) * 9} opacity={1 - (t / 34) ** 3} />; })}</g>; };

// --- up there -------------------------------------------------------------------

/** The beach's sky moves less than other skies (sets.tsx): where a point of it is on the screen, and back. */
const skyCam = (cam: Cam): Cam => ({ ...cam, x: 960 + (cam.x - 960) * 0.1 });
export const skyAt = (cam: Cam, x: number, y: number) => toScreen(skyCam(cam), x, y, SKY_DEPTH);
/** Something in the sky that has to be at (sx, sy) of the screen, whatever the camera does. */
export const AtSky: React.FC<React.PropsWithChildren<{ cam: Cam; x: number; y: number; s: number }>> = ({ cam, x, y, s, children }) => { const z = 1 + (cam.z - 1) * SKY_DEPTH, [ox, oy] = skyAt(cam, 0, 0); return <g transform={`translate(${(x - ox) / z} ${(y - oy) / z}) scale(${s / z})`}>{children}</g>; };
/** Her pull: a soft dotted line, the dots walking up to her. `k` 0..1 lets it down from her. Screen pixels. */
export const PullLine: React.FC<{ f: number; k: number; from: [number, number]; to: [number, number]; o?: number; w?: number }> = ({ f, k, from, to, o = 1, w = 12 }) => (k <= 0.01 || o <= 0.01 ? null : (
  <g opacity={o}>{[[2.4, 0.16], [1, 0.95]].map(([m, a], i) => <path key={i} d={`M ${from[0] + (to[0] - from[0]) * k} ${from[1] + (to[1] - from[1]) * k} L ${from[0]} ${from[1]}`} stroke="#fff6d8" strokeWidth={w * m} strokeLinecap="round" strokeDasharray="0.1 30" strokeDashoffset={-f * 1.1} opacity={a} fill="none" />)}</g>
));
/** A fly. */
export const Fly: React.FC<{ f: number; fly: number; look?: [number, number] }> = ({ f, fly, look = [0, 0] }) => (
  <g>
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 15} cy={-15} rx={17} ry={8} transform={`rotate(${s * (fly > 0.5 ? (f % 2 ? 34 : -20) : -24)} ${s * 5} -10)`} fill="#e9f4ff" opacity={0.8} />)}
    <path d="M -8 6 l -6 9 M 0 8 v 9 M 8 6 l 6 9" stroke="#2b2440" strokeWidth={3} strokeLinecap="round" /><ellipse rx={14} ry={11} fill="#4b4168" />
    {[-1, 1].map((s) => <g key={s}><circle cx={s * 7} cy={-8} r={7.5} fill="#fff" /><circle cx={s * 7 + look[0] * 3} cy={-8 + look[1] * 3.4} r={3.8} fill="#2b2440" /></g>)}
  </g>
);

/** The myth itself, on a card: the sea going down a plughole. */
export const PlugCard: React.FC<{ f: number }> = ({ f }) => (
  <g><rect x={-290} y={-190} width={580} height={380} rx={34} fill="#fffaf0" /><defs><clipPath id="A1card"><rect x={-268} y={-168} width={536} height={336} rx={22} /></clipPath></defs>
    <g clipPath="url(#A1card)"><rect x={-268} y={-168} width={536} height={336} fill="#bfe6f2" /><path d={`M -268 -20 ${Array.from({ length: 14 }, (_, i) => `Q ${-248 + i * 40} ${-34 - 6 * Math.sin(f / 6 + i)} ${-228 + i * 40} -20`).join(" ")} V 168 H -268 Z`} fill="#4fa9d6" />
      <g transform="translate(0 70)">{[0, 1, 2, 3].map((i) => <ellipse key={i} rx={190 - i * 44} ry={62 - i * 14} fill="none" stroke="#d9f6ff" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${150 - i * 30} ${60 - i * 10}`} strokeDashoffset={f * (5 + i * 2)} />)}<ellipse rx={44} ry={15} fill="#2b2440" /><ellipse rx={44} ry={15} fill="none" stroke="#c9d2e6" strokeWidth={8} /></g>
      <path d="M 40 66 Q 150 -30 120 -110 M 96 -112 h 48" stroke="#8b93b0" strokeWidth={7} strokeLinecap="round" strokeDasharray="1 14" fill="none" /><g transform="translate(120 -112)"><path d="M -30 0 h 60 l -8 26 h -44 Z" fill="#3a3348" /><circle cy={-12} r={11} fill="none" stroke="#8b93b0" strokeWidth={6} /></g></g></g>
);

/**
 * The whole ocean from the side. Everything in it goes sideways, towards the place under her: `lean` 0..1 is how far the
 * far side has gone down and her side has filled (low and wide), `slide` is how far the water has come along (it only
 * grows), `mark` 0..1 leaves a dotted line where the level was.
 */
export const Ocean: React.FC<{ f: number; sky: Sky; mx: number; lean: number; lines: number; slide: number; mark: number; dripX: number; ride: number; dripMood?: Mood; moonMood?: Mood; my?: number }> = ({ f, sky, mx, lean, lines, slide, mark, dripX, ride, dripMood, moonMood, my = 220 }) => {
  const L = lightOf(sky), LEVEL = 640, top = (x: number) => LEVEL + lean * (104 - 132 * Math.exp(-(((x - mx) / 760) ** 2))), wav = (x: number) => Math.sin((x - slide * 420) / 47) * 4 + Math.sin((x - slide * 420) / 111) * 5 + Math.sin(f / 13 + x / 300) * 3;
  let d = ""; for (let x = -60; x <= 1980; x += 20) d += `${d ? "L" : "M"} ${x} ${(top(x) + wav(x)).toFixed(1)} `;
  const on = Math.min(1, slide * 5), dy = top(dripX) - 86 + Math.sin(f / 13) * 4;
  return (
    <g>
      <defs><linearGradient id="Osky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky.top} /><stop offset=".5" stopColor={sky.mid} /><stop offset=".72" stopColor={sky.low} /></linearGradient><linearGradient id="Osea" gradientUnits="userSpaceOnUse" x1="0" y1="540" x2="0" y2="1080"><stop offset="0" stopColor="#5aa9e0" /><stop offset=".4" stopColor="#2f62ad" /><stop offset="1" stopColor="#1a2360" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#Osky)" />
      {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 1920} cy={rnd(i, 2) * 560} r={1.6 + rnd(i, 3) ** 3 * 4} fill="#fff3cf" opacity={0.45 + 0.4 * Math.sin(f / 14 + i)} />)}
      {Array.from({ length: 9 }, (_, i) => { const x = 60 + i * 225; return <PullLine key={i} f={f} k={ramp(lines * 100, i * 5, 60 + i * 5)} from={[mx, my]} to={[x, top(x) - 10]} w={9} o={0.7 - 0.4 * on} />; })}
      <g transform={`translate(${mx} ${my}) scale(1.55)`}>{halo(260, 0.8)}<MoonArt id="m" phase={0.07} dark={sky.mid} darkCrater={sky.mid} darkK={0} mood={{ look: [-0.5, 0.8], smile: 0.7, ...moonMood }} /></g>
      {/* where the level was */}
      {mark > 0 ? <path d={`M -20 ${LEVEL} H ${2000 * mark}`} stroke="#fff6d8" strokeWidth={8} strokeLinecap="round" strokeDasharray="2 26" fill="none" /> : null}
      {ride > 0.05 ? [0, 1, 2, 3].map((i) => <path key={i} d={`M ${dripX - 150 - i * 16 - ((f * 9 + i * 70) % 90)} ${dy + 62 - i * 38} h ${-(90 + i * 24) * ride}`} stroke="#eafaff" strokeWidth={11 - i * 1.5} strokeLinecap="round" opacity={0.75 * ride} />) : null}
      <g transform={`translate(${dripX} ${dy}) rotate(${8 * on + 9 * ride})`}><DripArt id="od" light={L} mood={dripMood} lift={0.42} hold={<g />} /></g>
      <path d={`${d} L 1980 1140 L -60 1140 Z`} fill="url(#Osea)" opacity={0.93} /><path d={d} stroke="#eafaff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.9} />
      <g clipPath="url(#Obody)"><defs><clipPath id="Obody"><path d={`${d} L 1980 1140 L -60 1140 Z`} /></clipPath></defs>
        {/* seaweed holds on, and leans with the water */}
        {[90, 330, 700, 980, 1290, 1540, 1810].map((x, i) => { const b = (x < mx ? 1 : -1) * on * (118 + Math.sin(f / 6 + i) * 14) + (1 - on) * Math.sin(f / 18 + i) * 14, h = 150 + (i % 3) * 34; return <path key={x} d={`M ${x} 1100 Q ${x + b * 0.1} ${1100 - h * 0.6} ${x + b} ${1100 - h * (1 - on * 0.24)} M ${x + 26} 1100 Q ${x + 26 + b * 0.1} ${1100 - h * 0.4} ${x + 26 + b * 0.8} ${1100 - h * 0.7}`} stroke={i % 2 ? "#3f9a7a" : "#2f7d72"} strokeWidth={17} strokeLinecap="round" fill="none" />; })}
        {/* the water itself: streaks, all going her way */}
        {Array.from({ length: 58 }, (_, i) => { const left = i % 5 !== 0, span = left ? mx + 160 : 1960 - mx + 200, k = (rnd(i, 41) + slide * (0.55 + rnd(i, 44) * 0.35) * (left ? 1 : 1.6)) % 1, x = left ? -120 + k * span : 2040 - k * span, y = LEVEL + 60 + rnd(i, 42) ** 1.2 * 370, len = (30 + 190 * on * (0.6 + rnd(i, 45) * 0.6)) * (left ? -1 : 1); return <g key={i} opacity={0.75 * Math.min(1, k * 8, (1 - k) * 5)}><path d={`M ${x} ${y} h ${len}`} stroke="#bfeaff" strokeWidth={5 + rnd(i, 43) * 5} strokeLinecap="round" opacity={0.6} />{on > 0.3 ? <circle cx={x} cy={y} r={5 + rnd(i, 43) * 4} fill="#eafaff" /> : null}</g>; })}
        {/* and whoever is in it: most of them enjoy it */}
        {([[-70, 850, "#ffd45e", 1.15, 1], [170, 960, "#ff8fb0", 0.85, 1], [420, 830, "#ff9f6b", 1.05, -1], [-420, 950, "#8fe0b0", 0.95, 1], [-760, 870, "#ff8fb0", 0.8, 1], [1880, 900, "#ffd45e", 0.8, -1]] as const).map(([x0, y, c, k, face], i) => { const left = x0 < mx, x = left ? x0 + Math.min(slide * (610 + i * 30), mx - 90 - x0 - i * 40) : x0 - Math.min(slide * 260, 200), against = left && face < 0, w = against ? 1.1 : 3; return <g key={i} transform={`translate(${x} ${y + Math.sin(f / 10 + i) * 7}) scale(${face * k} ${k}) rotate(${(against ? 12 * on : 0) + Math.sin(f / 5 + i) * 4})`}><path d={`M -40 0 L -78 ${-24 + Math.sin(f / w) * 8} L -78 ${24 + Math.sin(f / w) * 8} Z`} fill={c} stroke={c} strokeWidth={8} strokeLinejoin="round" /><ellipse rx={54} ry={34} fill={c} /><ellipse cx={-6} cy={16} rx={34} ry={14} fill="#fff" opacity={0.35} /><circle cx={26} cy={-8} r={13} fill="#fff" /><circle cx={against && on > 0.1 ? 20 : 29} cy={-8} r={7} fill="#2b2440" /><ellipse cx={46} cy={10} rx={4} ry={on > 0.1 ? 7 : 2} fill="#2b2440" /></g>; })}
      </g>
    </g>
  );
};

/** Rock in his place on the sand, hat and all. */
export const RockHere: React.FC<{ light: Light; mood: Mood; x?: number; y?: number; rot?: number; hat?: number; hatUp?: number; sq?: number }> = ({ light, mood, x = ROCK.x, y = ROCK.y, rot = 0, hat = 1, hatUp = 0, sq = 0 }) => (
  <g><Shadow x={x} y={ROCK.y} w={150} /><g transform={`translate(${x} ${y}) scale(${ROCK.s * (1 + sq)} ${ROCK.s * (1 - sq)}) translate(0 -98) rotate(${rot})`}><RockArt id="r" light={light} mood={mood} />{hat > 0 ? <g transform={`translate(12 ${-84 - hatUp}) rotate(4) scale(.95)`}><SunHat /></g> : null}</g></g>
);
export { SandBall };

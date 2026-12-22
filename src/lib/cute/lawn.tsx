import React from "react";
import { VolcanoArt, Soft, type Light, type Mood } from "./cast";
import { Layer, lightOf, rnd, type Cam, type Sky } from "./stage";

// The kid's lawn above the sea: the series' home set. Everything is a function
// of a Sky (time of day), so one set plays every hour of a month.
export const HORIZON = 690;
/** Ground height of the lawn at x, for standing things on it. */
export const groundY = (x: number) => 800 + 110 * Math.pow(Math.max(0, (x - 700) / 1300), 1.5) + 50 * Math.pow(Math.max(0, (500 - x) / 560), 2) + 85;

export const House: React.FC<{ light: Light; lit: number }> = ({ light, lit }) => (
  <g>
    <rect x={62} y={-318} width={44} height={90} rx={8} fill="#8d5470" />
    <Soft id="hw" size={190} light={light} fill="#e2ad8d" d="M -150 -160 Q 0 -176 150 -160 L 158 60 Q 0 76 -158 60 Z" />
    <Soft id="hr" size={200} light={light} fill="#c05a72" d="M -204 -138 C -150 -176 -70 -280 -6 -310 Q 6 -314 16 -306 C 80 -270 160 -180 204 -138 Q 208 -120 190 -122 Q 0 -146 -190 -122 Q -208 -120 -204 -138 Z">
      {[-1, 0, 1, 2].map((r) => <path key={r} d={`M -210 ${-160 - r * 36} ${Array.from({ length: 12 }, () => "q 17 16 35 0").join(" ")}`} stroke="#9c4560" strokeWidth={6} fill="none" opacity={0.55} />)}
    </Soft>
    <rect x={24} y={-104} width={88} height={88} rx={18} fill="#6f6aa6" /><rect x={24} y={-104} width={88} height={88} rx={18} fill="#ffdf8a" opacity={lit} />
    <path d="M 68 -104 v 88 M 24 -60 h 88" stroke="#a85f52" strokeWidth={9} />
    <path d="M -98 64 v -94 q 0 -46 42 -46 q 42 0 42 46 v 94 Z" fill="#6f4468" /><circle cx={-28} cy={2} r={6} fill="#ffdf8a" />
  </g>
);

const cloudD = "M 0 0 q 60 -58 130 -22 q 60 -66 140 -8 q 74 -26 96 30 Z";
const TUFTS = Array.from({ length: 120 }, (_, i) => { const x = -300 + rnd(i, 7) * 2520; return { x, y: groundY(x) - 40 + rnd(i, 8) * 330, k: i % 3, s: 0.8 + rnd(i, 9) * 0.6 }; });
const FLOWERS = Array.from({ length: 16 }, (_, i) => { const x = -100 + rnd(i, 11) * 2100; return { x, y: groundY(x) + 40 + rnd(i, 12) * 190, c: i % 2 }; });

export type LawnProps = {
  f: number; cam: Cam; sky: Sky;
  /** Drawn in the sky, behind the volcano and sea (moon, Sunny). Stage coordinates, depth 0.35. */
  inSky?: React.ReactNode;
  /** A light on the water: where it stands (x) and how strong. */
  glint?: { x: number; k: number; color?: string };
  /** Nothing shines through the moon: no stars within r of (x, y) in the sky layer. */
  clear?: { x: number; y: number; r: number };
  volcano?: Mood; house?: boolean; children?: React.ReactNode; front?: React.ReactNode;
};
export const SKY_DEPTH = 0.35;
export const Lawn: React.FC<LawnProps> = ({ f, cam, sky, inSky, glint, clear, volcano, house = true, children, front }) => {
  const light = lightOf(sky);
  return (
    <g>
      <defs>
        <linearGradient id="Lsky" gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2={HORIZON + 10}><stop offset="0" stopColor={sky.top} /><stop offset=".55" stopColor={sky.mid} /><stop offset="1" stopColor={sky.low} /></linearGradient>
        <linearGradient id="Lsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky.seaA} /><stop offset="1" stopColor={sky.seaB} /></linearGradient>
        <linearGradient id="Lhill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={sky.hillA} /><stop offset=".6" stopColor={sky.hillB} /><stop offset="1" stopColor={sky.hillA} /></linearGradient>
        <radialGradient id="Lglow"><stop offset="0" stopColor="#ffd98a" stopOpacity=".85" /><stop offset=".5" stopColor="#ffb95e" stopOpacity=".35" /><stop offset="1" stopColor="#ffb95e" stopOpacity="0" /></radialGradient><radialGradient id="Lwin"><stop offset="0" stopColor="#ffd98a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        <filter id="Lb5"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <Layer cam={cam} depth={0.12}>
        <rect x={-800} y={-900} width={3520} height={2600} fill="url(#Lsky)" />
        {sky.stars > 0.02 ? Array.from({ length: 110 }, (_, i) => clear && Math.hypot(-300 + rnd(i, 1) * 2520 - clear.x, -500 + rnd(i, 2) * 980 - clear.y) < clear.r ? null : <circle key={i} cx={-300 + rnd(i, 1) * 2520} cy={-500 + rnd(i, 2) * 980} r={1.6 + rnd(i, 3) ** 3 * 4} fill="#fff3cf" opacity={sky.stars * (0.45 + 0.4 * Math.sin(f / 14 + i))} />) : null}
      </Layer>
      <Layer cam={cam} depth={SKY_DEPTH}>{inSky}</Layer>
      <Layer cam={cam} depth={0.4}>
        <g fill={sky.stars > 0.5 ? "#c78fc0" : "#ffffff"} opacity={sky.stars > 0.5 ? 0.42 : 0.7} filter="url(#Lb5)">
          <path d={cloudD} transform={`translate(${60 + f * 0.12} 572) scale(.9)`} /><path d={cloudD} transform={`translate(${1500 + f * 0.08} 540) scale(.8)`} />
        </g>
      </Layer>
      <Layer cam={cam} depth={0.5}>
        <rect x={-800} y={HORIZON} width={3520} height={900} fill="url(#Lsea)" />
        {glint && glint.k > 0.01 ? Array.from({ length: 30 }, (_, i) => { const w = 24 + i * 7; return <rect key={i} x={glint.x - w / 2 + (rnd(i, 5) - 0.5) * (40 + i * 5) + Math.sin(f / 12 + i) * 6} y={HORIZON + 12 + i * 9} width={w} height={5} rx={2.5} fill={glint.color ?? "#ffeec0"} opacity={glint.k * (0.8 - i * 0.022)} />; }) : null}
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${-300 + rnd(i, 21) * 2500 + Math.sin(f / 25 + i) * 14} ${HORIZON + 26 + rnd(i, 22) * 160} q 16 -9 32 0 q 16 9 32 0`} stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.22} />)}
        <g transform={`translate(700 ${HORIZON + 8}) scale(.92)`}><VolcanoArt id="Lvol" light={light} t={f} mood={{ smile: 0.6, shut: (f + 40) % 131 < 4, ...volcano }} /></g>
        <g transform={`translate(985 ${HORIZON + 8})`}><path d="M -74 2 Q -50 -46 0 -48 Q 52 -46 74 2 Z" fill="#54406e" /><path d="M -8 -48 q 0 -20 -16 -24 M -8 -48 q 4 -18 18 -18" stroke="#6fae74" strokeWidth={6} strokeLinecap="round" fill="none" /></g>
      </Layer>
      <Layer cam={cam}>
        <path d="M -900 1900 L -900 1000 C -500 880 -300 880 -60 850 C 260 730 560 742 900 800 C 1260 860 1620 830 1980 930 C 2300 1000 2600 1000 2900 1060 L 2900 1900 Z" fill="url(#Lhill)" />
        <path d="M -900 1000 C -500 880 -300 880 -60 850 C 260 730 560 742 900 800 C 1260 860 1620 830 1980 930 C 2300 1000 2600 1000 2900 1060" stroke={sky.edge} strokeWidth={9} fill="none" opacity={0.75} />
        {TUFTS.map((t, i) => <path key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s}) rotate(${Math.sin(f / 28 + t.x / 160) * 4})`} d="M 0 0 q -3 -14 -9 -20 M 0 0 q 1 -16 1 -26 M 0 0 q 4 -14 10 -19" stroke={t.k ? sky.grass : sky.edge} strokeWidth={4} strokeLinecap="round" fill="none" opacity={t.k ? 0.75 : 0.5} />)}
        {FLOWERS.map((t, i) => <g key={i} transform={`translate(${t.x} ${t.y})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-9} rx={6} ry={9} transform={`rotate(${a})`} fill={t.c ? "#ffc4d6" : "#fff0d0"} />)}<circle r={5} fill="#ffb44d" /></g>)}
        {house ? <g><ellipse cx={330} cy={870} rx={360} ry={120} fill="url(#Lwin)" opacity={sky.win} /><g transform="translate(200 812) scale(1.05)"><House light={light} lit={sky.win} /></g></g> : null}
        {children}
      </Layer>
      {front ? <Layer cam={cam} depth={1.25}>{front}</Layer> : null}
    </g>
  );
};
/** Standing on the lawn at x; `lift` raises it, the shadow stays down. */
export const Stand: React.FC<React.PropsWithChildren<{ x: number; dy?: number; foot: number; s?: number; lift?: number; w?: number; rot?: number; sq?: number; flip?: boolean }>> = ({ x, dy = 65, foot, s = 1, lift = 0, w = 120, rot = 0, sq = 0, flip, children }) => (
  <g transform={`translate(${x} ${groundY(x) + dy})`}>
    <Under w={w * s * (1 - Math.min(0.5, lift / 500))} k={1 - Math.min(0.7, lift / 300)} />
    <g transform={`translate(0 ${-lift}) rotate(${rot}) scale(${s * (1 + sq) * (flip ? -1 : 1)} ${s * (1 - sq)}) translate(0 ${-foot})`}>{children}</g>
  </g>
);
/** Soft shadow under anything that stands on the lawn. */
export const Under: React.FC<{ w?: number; k?: number }> = ({ w = 130, k = 1 }) => <ellipse rx={w} ry={w * 0.14} fill="#1e2456" opacity={0.32 * k} filter="url(#Lb5)" />;
/** Film grain, last. */
export const Grain: React.FC = () => (
  <g><defs><filter id="Lgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .5 .5 0 0 -.28" /></filter></defs>
    <rect width={1920} height={1080} filter="url(#Lgrain)" opacity={0.16} style={{ mixBlendMode: "soft-light" }} /></g>
);

import { VolcanoArt } from "../../lib/cute/cast";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Light } from "../../lib/cute/cast";
import { Grain, House } from "../../lib/cute/lawn";
import { rnd } from "../../lib/cute/stage";
import { Crackle, FlashArt, RodneyArt, SparkHand, StepPath, type Pt } from "./cast";

// Style still: scene 7's last picture. Slow time, two sparks a finger apart.
const GAP = { x: 948, y: 392 };
const POLE = 620, HEAD = 560, BASE = 1010;
const light: Light = { x: 0.75, y: -0.65, shade: "#2a2466", rim: "#ffeec2", k: 0.9 };
const far: Light = { x: 0.3, y: -0.8, shade: "#2a2466", rim: "#cfc4ff", k: 0.7 };
const LEFTY: Pt[] = [[1990, 200], [1850, 296], [1766, 250], [1610, 366], [1510, 326], [1350, 424], [1240, 398]];
const OTHER: Pt[] = [[1440, 20], [1500, 82], [1436, 122], [1530, 178], [1478, 206], [1552, 250]];
const cloud = "M -60 -80 H 1980 V 70 q -70 70 -170 26 q -80 80 -200 20 q -90 66 -210 6 q -100 74 -230 8 q -90 60 -200 0 q -110 70 -230 0 q -90 66 -210 2 q -110 60 -210 -8 q -110 60 -230 -20 Z";

export const LightningLookTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <linearGradient id="Ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#232058" /><stop offset=".5" stopColor="#4a4295" /><stop offset="1" stopColor="#8d7cc6" /></linearGradient>
          <linearGradient id="Ssea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a72bd" /><stop offset="1" stopColor="#3a3f88" /></linearGradient>
          <linearGradient id="Shill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c8a86" /><stop offset="1" stopColor="#2c5c6e" /></linearGradient>
          <linearGradient id="Spole" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6d76a4" /><stop offset=".6" stopColor="#c6cfeb" /><stop offset="1" stopColor="#fff0cf" /></linearGradient>
          <radialGradient id="Sgap"><stop offset="0" stopColor="#fffdf0" stopOpacity=".95" /><stop offset=".22" stopColor="#ffe9c0" stopOpacity=".5" /><stop offset="1" stopColor="#c9a8ff" stopOpacity="0" /></radialGradient>
          <radialGradient id="Swin"><stop offset="0" stopColor="#ffd98a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
          <filter id="Sb"><feGaussianBlur stdDeviation="9" /></filter><filter id="Lb5"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        <rect width={1920} height={760} fill="url(#Ssky)" />
        <path d={cloud} fill="#3b3578" transform="translate(0 34)" filter="url(#Sb)" /><path d={cloud} fill="#544b98" transform="translate(-40 -14)" />
        {Array.from({ length: 15 }, (_, i) => <Crackle key={i} kind="minus" x={60 + i * 131 + rnd(i, 3) * 40} y={26 + rnd(i, 4) * 46} r={13} o={0.85} />)}
        <rect y={748} width={1920} height={340} fill="url(#Ssea)" />
        <g transform="translate(1180 752)"><g transform="scale(.52)"><VolcanoArt id="Svol" light={light} mood={{ smile: 0.7, look: [-0.8, -0.6] }} t={f} /></g><path d="M 130 4 q 22 -32 54 -30 q 30 2 42 30 Z" fill="#4e3f7c" /></g>
        <path d="M -20 930 C 300 850 700 890 1000 880 C 1350 866 1650 850 1940 900 V 1100 H -20 Z" fill="url(#Shill)" />
        {Array.from({ length: 46 }, (_, i) => { const x = rnd(i, 41) * 1920; return <path key={i} d={`M ${x} ${945 + rnd(i, 42) * 125} q -2 -7 -5 -11 m 5 11 q 1 -8 1 -14 m -1 14 q 3 -7 6 -10`} stroke="#7cc3a0" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.5} />; })}
        <path d="M -20 930 C 300 850 700 890 1000 880 C 1350 866 1650 850 1940 900" stroke="#b9e2c0" strokeWidth={6} fill="none" opacity={0.6} />
        <ellipse cx={1500} cy={972} rx={150} ry={36} fill="url(#Swin)" />
        <g transform="translate(1480 958) scale(.36)">
          <House light={far} lit={1} />
          <g transform="translate(68 -60)"><path d="M -34 44 q 0 -34 24 -34 q 24 0 24 34 Z" fill="#7a4a35" /><circle cx={-10} cy={6} r={19} fill="#7a4a35" /><path d="M 14 30 V 0" stroke="#ef7468" strokeWidth={9} strokeLinecap="round" /><path d="M 4 -8 q 0 -14 12 -14 q 10 0 10 10 q 12 0 10 8 q -4 12 -18 12 q -14 0 -14 -16 Z" fill="#ffd84a" /></g>
        </g>
        {/* the shed, far down there */}
        <g transform={`translate(${POLE - 50} ${BASE + 6}) scale(.62)`}><path d="M -66 0 L -60 80 H 62 L 66 0 Z" fill="#8a6a86" /><path d="M -92 8 L -52 -44 H 56 L 94 8 Z" fill="#b3566e" /><path d="M -74 -14 H 78" stroke="#8d3f5a" strokeWidth={5} /></g>
        <path d={`M ${POLE - 20} ${HEAD + 90} L ${POLE - 3.5} ${BASE + 52} H ${POLE + 3.5} L ${POLE + 20} ${HEAD + 90} Z`} fill="url(#Spole)" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const t = 1 - Math.pow(1 - i / 6, 1.5); return <Crackle key={i} kind="plus" x={POLE + (i % 2 ? 1 : -1) * (30 - t * 20)} y={HEAD + 172 + t * 290} r={20 - t * 12} />; })}
        {Array.from({ length: 9 }, (_, i) => <Crackle key={i} kind="plus" x={i < 4 ? 330 + i * 52 : 480 + i * 50} y={1004 + rnd(i, 10) * 40} r={8} o={0.9} />)}
        {/* rain, hanging like beads */}
        {Array.from({ length: 58 }, (_, i) => { const x = rnd(i, 21) * 1920, y = 130 + rnd(i, 22) * 900, r = 5 + rnd(i, 23) * 8; return Math.hypot(x - GAP.x, y - GAP.y) < 270 || Math.hypot(x - POLE, y - HEAD) < 215 || (x > 1200 && x < 1760 && y < 470) ? null : <g key={i} transform={`translate(${x} ${y})`} opacity={0.8}><path d={`M 0 ${-r * 2} C ${r * 0.4} ${-r} ${r} ${-r * 0.4} ${r} ${r * 0.2} A ${r} ${r} 0 1 1 ${-r} ${r * 0.2} C ${-r} ${-r * 0.4} ${-r * 0.4} ${-r} 0 ${-r * 2} Z`} fill="#a9dcf5" /><circle cx={-r * 0.3} cy={-r * 0.1} r={r * 0.28} fill="#fff" /></g>; })}
        <g><StepPath pts={OTHER} k={0.6} w={9} /><circle cx={OTHER[5][0]} cy={OTHER[5][1]} r={20} fill="#cdbbff" opacity={0.85} /></g>
        <StepPath pts={LEFTY} />
        <circle cx={GAP.x} cy={GAP.y} r={330} fill="url(#Sgap)" />
        {/* his arm of spark, from the tip of him */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {([["#ffb52e", 30, 0.3], ["#ffd45e", 16, 1], ["#fffbe6", 7, 1]] as [string, number, number][]).map(([c, w, o]) => <path key={c} d={`M ${POLE} ${HEAD - 152} L ${POLE + 62} ${HEAD - 200} L ${POLE + 108} ${HEAD - 162} L ${POLE + 212} ${GAP.y + 8}`} stroke={c} strokeWidth={w} opacity={o} />)}
        </g>
        <g transform={`translate(${POLE + 212} ${GAP.y + 8}) rotate(-4)`}><SparkHand color="#ffd45e" core="#fffbe6" wag={f / 6} /></g>
        <g transform={`translate(${GAP.x + 110} ${GAP.y + 2}) rotate(178)`}><SparkHand color="#b79cff" core="#fbf7ff" wag={f / 6 + 2} s={0.92} /></g>
        <g transform={`translate(${GAP.x + 212} ${GAP.y + 6})`}><FlashArt id="fl" light={{ ...light, x: -0.8, y: -0.2 }} mood={{ look: [-2.4, 0.5], open: 0.35 }} /></g>
        <g transform={`translate(${POLE} ${HEAD})`}><RodneyArt id="ro" light={light} tie={-6} mood={{ look: [2.1, -2.3], open: 0.3, brow: 0.3 }} /></g>
        <Grain />
      </svg>
    </AbsoluteFill>
  );
};

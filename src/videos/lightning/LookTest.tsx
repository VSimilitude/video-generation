import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CuteFace, KidArt } from "../../lib/cute/cast";
import { Grain, House, Lawn } from "../../lib/cute/lawn";
import { lightOf, rnd, type Cam, type Sky } from "../../lib/cute/stage";
import { boltPath, Crackle, DimBolt, RodneyArt, SparkHand } from "./cast";

// Style still: scene 7's last picture. Slow time, two sparks a finger apart.
// Everything but the lawn is in screen pixels: we are up at the top of the pole.
export const STORM: Sky = { top: "#211e55", mid: "#4b4398", low: "#a48fd6", seaA: "#8278c6", seaB: "#353a86", hillA: "#3a7478", hillB: "#4f9384", edge: "#bfe6c0", grass: "#2a5c66", stars: 0.51, shade: "#2a2466", rim: "#e6dcff", lx: 0.7, ly: -0.7, win: 1 };
const CAM: Cam = { x: 700, y: 210, z: 0.6 };
const TIP = { x: 610, y: 476 }, GAP = { x: 716, y: 428 };
const light = { ...lightOf(STORM), rim: "#fff0cf", k: 0.85 };

const MAIN = boltPath([[1500, 10, 124], [1296, 322, 112], [1446, 336, 98], [1292, 548, 66], [1392, 558, 54], [1316, 724, 0]], "x", 20);
const LEFTY = boltPath([[1380, 268, 44], [1112, 398, 40], [1126, 350, 35], [930, 446, 28], [942, 408, 24], [748, 426, 0]], "y", 13);
const TWIG = boltPath([[1470, 176, 46], [1640, 326, 34], [1590, 333, 28], [1672, 478, 0]], "x", 12);

const lobes: [number, number, number, number][] = [[60, 20, 190, 96], [300, 4, 210, 112], [560, 22, 200, 92], [800, 0, 200, 106], [1050, 18, 210, 98], [1300, 6, 230, 118], [1560, 20, 210, 100], [1800, 2, 220, 114]];

export const LightningLookTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <linearGradient id="Spole" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6d76a4" /><stop offset=".6" stopColor="#c6cfeb" /><stop offset="1" stopColor="#fff0cf" /></linearGradient>
          <radialGradient id="Sgap"><stop offset="0" stopColor="#fffdf0" stopOpacity="1" /><stop offset=".16" stopColor="#ffeebc" stopOpacity=".75" /><stop offset=".5" stopColor="#d9b9ff" stopOpacity=".28" /><stop offset="1" stopColor="#b79cff" stopOpacity="0" /></radialGradient>
          <linearGradient id="Scl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4290" /><stop offset="1" stopColor="#7d72c4" /></linearGradient>
          <filter id="Sb"><feGaussianBlur stdDeviation="16" /></filter>
        </defs>
        <Lawn f={f} cam={CAM} sky={STORM} house={false} clear={{ x: 960, y: 0, r: 9999 }} volcano={{ look: [-0.8, -1.4], smile: 0.8, shut: false }}>
          <ellipse cx={1960} cy={1000} rx={330} ry={90} fill="url(#Lwin)" opacity={0.9} />
          <g transform="translate(1900 930)">
            <House light={lightOf(STORM)} lit={1} />
            <clipPath id="Skid"><rect x={26} y={-102} width={84} height={84} rx={16} /></clipPath>
            <g clipPath="url(#Skid)"><g transform="translate(50 -14) scale(.27)"><KidArt id="Sk" light={lightOf(STORM)} up={1} /></g>
              <path transform="translate(90 -70) scale(1)" d="M -13 2 q 0 -14 12 -14 q 10 0 10 10 q 12 0 10 8 q -4 12 -18 12 q -14 0 -14 -16 Z" fill="#ffd84a" stroke="#d99a20" strokeWidth={2} /></g>
          </g>
          {/* the shed he looks after, a long way down */}
          <g transform="translate(20 1010) scale(1.05)"><path d="M -66 0 L -60 96 H 62 L 66 0 Z" fill="#93708e" /><path d="M -16 96 V 34 q 0 -10 10 -10 h 14 q 10 0 10 10 V 96 Z" fill="#5f4468" /><path d="M -92 8 L -52 -46 H 56 L 94 8 Z" fill="#c05a72" stroke="#c05a72" strokeWidth={10} strokeLinejoin="round" /><path d="M -72 -16 H 76" stroke="#9c4560" strokeWidth={6} /></g>
        </Lawn>

        {/* his pole, down and down */}
        <path d={`M ${TIP.x - 17} 700 L ${TIP.x - 5} 1046 H ${TIP.x + 5} L ${TIP.x + 17} 700 Z`} fill="url(#Spole)" />
        {[0, 1, 2, 3, 4].map((i) => <Crackle key={i} kind="plus" x={TIP.x + (i % 2 ? 1 : -1) * (34 - i * 5)} y={812 + i * 50 - i * i * 2} r={19 - i * 2.4} />)}
        {[-250, -190, -128, 110, 176, 244, 316].map((x, i) => <Crackle key={i} kind="plus" x={TIP.x + x} y={1022 + rnd(i, 10) * 26} r={8.5} o={0.95} />)}

        {/* rain, hanging like beads */}
        {Array.from({ length: 70 }, (_, i) => { const x = rnd(i, 21) * 1920, y = 150 + rnd(i, 22) * 880, r = 5 + rnd(i, 23) * 8; return Math.hypot(x - GAP.x, y - GAP.y) < 210 || Math.hypot(x - TIP.x, y - 626) < 175 || (x > 860 && x < 1720 && y < 690) || (x > 1500 && x < 1860 && y > 760) ? null : <g key={i} transform={`translate(${x} ${y})`} opacity={0.8}><path d={`M 0 ${-r * 2} C ${r * 0.4} ${-r} ${r} ${-r * 0.4} ${r} ${r * 0.2} A ${r} ${r} 0 1 1 ${-r} ${r * 0.2} C ${-r} ${-r * 0.4} ${-r * 0.4} ${-r} 0 ${-r * 2} Z`} fill="#a9dcf5" /><circle cx={-r * 0.3} cy={-r * 0.1} r={r * 0.28} fill="#fff" /></g>; })}

        <circle cx={GAP.x} cy={GAP.y} r={300} fill="url(#Sgap)" opacity={0.95} />
        <DimBolt id="fl" parts={[TWIG, MAIN, LEFTY]} box={[740, 0, 970, 730]} light={light}
          minus={[[1500, 152, 10], [1392, 158, 9], [1300, 306, 10], [1392, 312, 9], [1436, 372, 10], [1370, 436, 10], [1306, 520, 8], [1376, 596, 7], [1208, 350, 9], [1122, 384, 8], [1040, 396, 8], [952, 432, 7], [1576, 262, 7], [1626, 376, 6]]}>
          <g transform="translate(1362 234)"><CuteFace gap={42} r={21} blush="#ff9fd0" ink="#2a2160" mood={{ look: [-1.1, 0.7], open: 0.35, brow: 0.35 }} /></g>
        </DimBolt>
        {/* the cloud, with minus crowding along the bottom of it */}
        <g filter="url(#Sb)" opacity={0.55}>{lobes.map(([x, y, a, b], i) => <ellipse key={i} cx={x} cy={y + 34} rx={a} ry={b} fill="#1b184c" />)}</g>
        <rect x={-20} y={-60} width={1960} height={110} fill="#4a4290" />
        {lobes.map(([x, y, a, b], i) => <ellipse key={i} cx={x} cy={y} rx={a} ry={b} fill="url(#Scl)" />)}
        <g opacity={0.5}>{lobes.map(([x, y, a, b], i) => <ellipse key={i} cx={x + 26} cy={y - 26} rx={a * 0.86} ry={b * 0.82} fill="#5d53a8" />)}</g>
        {[90, 250, 420, 610, 800, 985, 1150, 1330, 1450, 1580, 1720, 1850].map((x, i) => <Crackle key={i} kind="minus" x={x} y={52 + rnd(i, 4) * 26} r={12} o={0.75} />)}
        <g transform={`translate(${TIP.x} ${TIP.y + 150})`}><RodneyArt id="ro" light={light} tie={-6} mood={{ look: [1.7, -2], open: 0.35, brow: 0.35 }} /></g>
        <g transform={`translate(${TIP.x + 4} ${TIP.y - 4}) rotate(-26)`}><SparkHand color="#ffd45e" core="#fffbe6" wag={f / 6} s={0.92} /></g>
        <Grain />
      </svg>
    </AbsoluteFill>
  );
};

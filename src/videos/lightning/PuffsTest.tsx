import React from "react";
import { AbsoluteFill } from "remotion";
import type { Light, Mood } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { rnd } from "../../lib/cute/stage";
import { AirPuffArt, boltPath, puffPath } from "./cast";

// Style still: inside the bolt, time stopped, an instant after the touch. The
// air in the path sits still. Only the light moves, from puff to puff, upward.
const light: Light = { x: 0.2, y: 0.9, shade: "#2a2466", rim: "#d6ecff", k: 0.8 };
const CHANNEL: [number, number, number][] = [[1330, -160, 250], [950, 420, 236], [1190, 436, 228], [700, 1260, 250]];
// x, y, size, how lit, seed. Drawn top to bottom, so the lit ones sit in front.
const IN: [number, number, number, number, number][] = [
  [1130, 26, 92, 0, 1], [1360, 60, 88, 0, 2], [1010, 214, 94, 0, 3], [1218, 236, 96, 0, 4],
  [868, 376, 80, 0, 5], [1282, 446, 84, 0.12, 6], [1074, 432, 112, 0.5, 7],
  [1176, 622, 98, 1, 8], [946, 640, 104, 1, 9], [1046, 822, 100, 1, 10], [812, 838, 102, 1, 11], [920, 1016, 100, 1, 12], [690, 1034, 98, 1, 13],
];
const OUT: [number, number, number, number][] = [[430, 330, 84, 21], [250, 620, 74, 22], [560, 610, 66, 23], [170, 250, 58, 24], [1610, 420, 82, 25], [1760, 690, 72, 26], [1470, 760, 78, 27], [1700, 190, 58, 28], [380, 900, 70, 29], [1640, 950, 74, 30]];
const LIT_Y = 432;

export const LightningPuffs: React.FC = () => {
  const d = boltPath(CHANNEL, "x", 40);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <linearGradient id="Qbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#272260" /><stop offset="1" stopColor="#5a51a8" /></linearGradient>
          <linearGradient id="Qch" gradientUnits="userSpaceOnUse" x1="0" y1={LIT_Y - 90} x2="0" y2={LIT_Y + 170}><stop offset="0" stopColor="#6a5fc2" /><stop offset="1" stopColor="#cfe6ff" /></linearGradient>
          <linearGradient id="Qgl" gradientUnits="userSpaceOnUse" x1="0" y1={LIT_Y - 40} x2="0" y2={LIT_Y + 220}><stop offset="0" stopColor="#8cc4ff" stopOpacity="0" /><stop offset="1" stopColor="#8cc4ff" stopOpacity=".95" /></linearGradient>
          <filter id="Qb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="46" /></filter>
          <filter id="Qs" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2" /></filter>
        </defs>
        <rect width={1920} height={1080} fill="url(#Qbg)" />
        {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 1920} cy={rnd(i, 2) * 1080} r={18 + rnd(i, 3) * 46} fill="#8a80d0" opacity={0.1} />)}
        <path d={d} fill="url(#Qgl)" stroke="url(#Qgl)" strokeWidth={120} filter="url(#Qb)" />
        {/* ordinary air, looking on */}
        <g filter="url(#Qs)">
          {OUT.map(([x, y, r, s], i) => { const m: Mood = { look: [x < 960 ? 1.6 : -1.6, y > 560 ? -0.5 : 0.5], open: i % 3 === 1 ? 0.5 : 0, smile: 0.7, brow: 0.3 }; return <g key={i} transform={`translate(${x} ${y})`} opacity={0.92}><AirPuffArt id={`o${i}`} d={puffPath(r, s)} r={r} light={{ ...light, x: x < 960 ? 0.9 : -0.9, y: 0.2 }} mood={m} /></g>; })}
        </g>
        <path d={d} fill="url(#Qch)" stroke="#e6f1ff" strokeOpacity={0.75} strokeWidth={12} strokeLinejoin="round" />
        {IN.map(([x, y, r, lit, s], i) => {
          const mood: Mood = lit >= 1 ? { smile: 1.1, open: i % 2 ? 0.75 : 0.45, look: [0, -0.3], shut: i === 9 || i === 12 } : lit > 0.3 ? { open: 1, brow: 0.9, look: [0, 0.2] } : { look: [x > 1066 ? -0.8 : 0.8, 2.4], smile: 0.4, brow: 0.3, open: i === 3 ? 0.3 : 0 };
          return <g key={i} transform={`translate(${x} ${y})`}><AirPuffArt id={`p${i}`} d={puffPath(r, s)} r={r} light={light} lit={lit} dim={lit < 1} mood={mood} /></g>;
        })}
        <Grain />
      </svg>
    </AbsoluteFill>
  );
};

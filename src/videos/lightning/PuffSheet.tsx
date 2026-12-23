import React from "react";
import { AbsoluteFill } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import type { Mood } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { FONT } from "../../lib/cute/stage";
import { Puff } from "../../lib/kid/characters/Puff";
import { PuffBreath, PuffGust, PuffSwirl, type AirState } from "./cast";

// Puff as a puff of air: the old one, then three ways to redraw him.
const M: Record<AirState, Mood> = { air: { look: [0.6, 0], open: 0.35, smile: 1 }, dim: { look: [0.4, 1.2], smile: 0.5, brow: 0.3 }, lit: { open: 0.8, smile: 1.1, brow: 0.6 } };
const COLS = [
  { k: "A", name: "a gust", C: PuffGust }, { k: "B", name: "a curl of breath", C: PuffSwirl }, { k: "C", name: "the old one, airier", C: PuffBreath },
];
const T: React.FC<{ x: number; y: number; s?: number; o?: number; children: React.ReactNode }> = ({ x, y, s = 30, o = 0.85, children }) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={s} fill="#fff6d8" opacity={o}>{children}</text>;

export const LightningPuffSheet: React.FC = () => (
  <BookFontGate>
    <AbsoluteFill style={{ background: "linear-gradient(#5b70bd, #7d86cf 55%, #4b4398)" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x={16} y={16} width={384} height={1048} rx={30} fill="#1f1a4a" opacity={0.28} />
        <T x={208} y={78} s={44} o={1}>The old Puff</T>
        {COLS.map(({ k, name, C }, c) => {
          const x = 420 + c * 500, m = x + 240;
          return (
            <g key={k}>
              <rect x={x} y={16} width={484} height={1048} rx={30} fill="#1f1a4a" opacity={0.28} />
              <circle cx={x + 52} cy={64} r={32} fill="#ffd45e" /><text x={x + 52} y={79} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={42} fill="#2b2440">{k}</text>
              <text x={x + 98} y={77} fontFamily={FONT} fontWeight={600} fontSize={36} fill="#fff6d8">{name}</text>
              <g transform={`translate(${m + 34} 300) scale(1)`}><C id={`${k}a`} state="air" mood={M.air} t={0.8} /></g>
              <g transform={`translate(${m - 92} 612) scale(.56)`}><C id={`${k}d`} state="dim" mood={M.dim} t={2} /></g>
              <g transform={`translate(${m + 142} 612) scale(.56)`}><C id={`${k}l`} state="lit" mood={M.lit} t={3} /></g>
              <T x={m - 104} y={740}>waiting</T><T x={m + 130} y={740}>lit up</T>
              <clipPath id={`${k}clip`}><rect x={x + 16} y={776} width={452} height={270} rx={22} /></clipPath><rect x={x + 16} y={776} width={452} height={270} rx={22} fill="#4a3f98" opacity={0.8} />
              <g clipPath={`url(#${k}clip)`}>{[0, 1, 2, 3, 4, 5].map((i) => { const st: AirState = i < 3 ? "dim" : "lit"; return <g key={i} transform={`translate(${x + 118 + (i % 3) * 126 + (i < 3 ? 0 : 14)} ${i < 3 ? 856 : 964}) scale(.42)`}><C id={`${k}r${i}`} state={st} mood={i < 3 ? M.dim : M.lit} t={i * 1.7} /></g>; })}</g>
            </g>
          );
        })}
        <Grain />
      </svg>
      <Puff x={232} y={300} scale={0.86} opacity={1} phase={0.4} emotion="happy" look="camera" />
      <Puff x={232} y={612} scale={0.62} opacity={0.4} phase={1.4} emotion="neutral" look="camera" />
    </AbsoluteFill>
  </BookFontGate>
);

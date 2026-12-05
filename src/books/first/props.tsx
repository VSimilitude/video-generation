import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { GROUND_Y, PAGE_W, Tree } from "../lib";

// "First!" props: the long path along the ground, and the blue streak that
// crosses the whole page (pages 7 and 16).

const G = GROUND_Y;

/** The path: a pale strip lying on the ground band, left edge to right edge. */
export const Path: React.FC<{ x0?: number; x1?: number }> = ({ x0 = -20, x1 = PAGE_W + 20 }) => (
  <g>
    <path
      d={`M ${x0} ${G - 4} L ${x1} ${G - 4} L ${x1} ${G + 30} L ${x0} ${G + 30} Z`}
      fill="#e8d6b0"
      opacity={0.75}
    />
    <path d={`M ${x0} ${G + 30} L ${x1} ${G + 30}`} stroke="#d4bd8f" strokeWidth={4} strokeDasharray="34 26" strokeLinecap="round" />
  </g>
);

/** The finish tree, standing on the path. */
export const FinishTree: React.FC<{ x: number; s: number; leaves?: number; seed?: number }> = ({ x, s, leaves = 0, seed = 3 }) => (
  <Tree x={x} y={G} s={s} leaves={leaves} seed={seed} />
);

/**
 * A blue streak across the page: a tapering smear from x0 to the face at
 * (x1, y), with long speed lines inside it.
 */
export const LongStreak: React.FC<{ x0: number; x1: number; y: number; h: number; strong?: boolean }> = ({ x0, x1, y, h, strong }) => (
  <g>
    <path
      d={`M ${x1} ${y - h / 2} Q ${(x0 + x1) / 2} ${y - h * 0.42} ${x0} ${y + h * 0.05} Q ${(x0 + x1) / 2} ${y + h * 0.55} ${x1} ${y + h / 2} Z`}
      fill={kidTheme.water}
      opacity={strong ? 0.6 : 0.28}
      stroke={strong ? "#2f6fae" : undefined}
      strokeWidth={strong ? 5 : undefined}
      strokeOpacity={strong ? 0.6 : undefined}
    />
    <g stroke="#2f6fae" strokeWidth={strong ? 11 : 9} strokeLinecap="round" opacity={strong ? 0.9 : 0.55}>
      {[-0.3, -0.1, 0.1, 0.3].map((k, i) => {
        const len = (x1 - x0) * (i % 2 ? 0.8 : 0.62);
        return <line key={k} x1={x1 - 140} y1={y + k * h} x2={x1 - 140 - len} y2={y + k * h} />;
      })}
    </g>
  </g>
);

/** Little bounce arcs under someone hopping (a "boing" without the word). */
export const BounceMarks: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g stroke={kidTheme.ink} strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.5}>
    <path d={`M ${x - w * 0.55} ${y} q ${-12} ${14} ${-30} ${18}`} />
    <path d={`M ${x + w * 0.55} ${y} q ${12} ${14} ${30} ${18}`} />
    <ellipse cx={x} cy={G + 6} rx={w * 0.5} ry={12} fill={kidTheme.ink} stroke="none" opacity={0.35} />
  </g>
);

/**
 * Walking cue: two small step ticks and a tiny dust puff behind a walker
 * (who faces right) standing at x with the given scale. Drawn under the
 * cast, low on the path, so it never touches a face.
 */
export const Steps: React.FC<{ x: number; s: number }> = ({ x, s }) => {
  const k = s / 1.35;
  const bx = x - 128 * k; // the trailing end of the wave ribbon
  return (
    <g>
      <g fill="#cdb685" opacity={0.85}>
        <circle cx={bx - 6 * k} cy={G + 8 * k} r={13 * k} />
        <circle cx={bx - 30 * k} cy={G + 2 * k} r={10 * k} />
        <circle cx={bx - 26 * k} cy={G + 20 * k} r={8 * k} />
      </g>
      <g stroke={kidTheme.ink} strokeWidth={6 * k} strokeLinecap="round" opacity={0.5}>
        <line x1={bx - 46 * k} y1={G + 6 * k} x2={bx - 80 * k} y2={G + 2 * k} />
        <line x1={bx - 44 * k} y1={G + 24 * k} x2={bx - 76 * k} y2={G + 26 * k} />
      </g>
    </g>
  );
};

/** A bump: short lines bursting from where Blue hit the tree. */
export const Bump: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 60 }) => (
  <g stroke={kidTheme.ink} strokeWidth={8} strokeLinecap="round" opacity={0.7}>
    {[-150, -120, -90, -60].map((a) => {
      const r = (a * Math.PI) / 180;
      return (
        <line
          key={a}
          x1={x + Math.cos(r) * size * 0.5}
          y1={y + Math.sin(r) * size * 0.5}
          x2={x + Math.cos(r) * size * 1.1}
          y2={y + Math.sin(r) * size * 1.1}
        />
      );
    })}
  </g>
);

/**
 * The finish tree seen close, for the arrival (31, 32, 34): the same tree
 * (trunk, round leaf puffs, colours) nearer to us, so its leaves hang low
 * and wide over the path. `bottom` = the page y of the lowest leaves (where
 * the three arrivals' heads touch them); the canopy spans x0..x1.
 */
export const ArrivalTree: React.FC<{ x0: number; x1: number; bottom: number; trunkDx?: number }> = ({ x0, x1, bottom, trunkDx = 0 }) => {
  const w = x1 - x0;
  const r = w / 5.2;
  const low = [0.1, 0.3, 0.5, 0.7, 0.9].map((k, i) => ({ cx: x0 + k * w, cy: bottom - r + (i % 2 ? 6 : -10), r: r * (i % 2 ? 1.02 : 0.96) }));
  const high = [0.22, 0.5, 0.78].map((k, i) => ({ cx: x0 + k * w, cy: bottom - r * 2.15 - (i === 1 ? r * 0.35 : 0), r: r * 1.05 }));
  const puffs = [...high, ...low];
  const mid = (x0 + x1) / 2 + trunkDx;
  return (
    <g>
      <path d={`M ${mid - 34} ${G} L ${mid - 24} ${bottom - r} L ${mid + 24} ${bottom - r} L ${mid + 34} ${G} Z`} fill="#9a6a3e" stroke="#6b4423" strokeWidth={9} strokeLinejoin="round" />
      <g fill={kidTheme.grass} stroke={kidTheme.grassDark} strokeWidth={18}>
        {puffs.map((p, i) => (
          <circle key={i} cx={p.cx} cy={p.cy} r={p.r} />
        ))}
      </g>
      <g fill={kidTheme.grass}>
        {puffs.map((p, i) => (
          <circle key={i} cx={p.cx} cy={p.cy} r={p.r} />
        ))}
      </g>
      <ellipse cx={x0 + w * 0.3} cy={bottom - r * 3} rx={w * 0.07} ry={r * 0.18} fill="#ffffff" opacity={0.25} />
    </g>
  );
};

/**
 * Shake lines on ONE side of a character (the kit's ShakeLines draws both):
 * on 30 Blue stands right under the tree's canopy, so only his left-hand
 * lines are drawn. Same spacing, weight and opacity as the kit's.
 */
export const ShakeSide: React.FC<{ cx: number; cy: number; rx: number; ry: number; side: 1 | -1; pairs?: number; width?: number }> = ({ cx, cy, rx, ry, side, pairs = 2, width = 7 }) => (
  <g stroke={kidTheme.ink} strokeWidth={width} strokeLinecap="round" fill="none" opacity={0.6}>
    {Array.from({ length: pairs }, (_, i) => {
      const off = rx + 24 + i * 26;
      const h = ry * (0.55 - i * 0.12);
      const x = cx + side * off;
      return <path key={i} d={`M ${x} ${cy - h} Q ${x + side * 16} ${cy} ${x} ${cy + h}`} />;
    })}
  </g>
);

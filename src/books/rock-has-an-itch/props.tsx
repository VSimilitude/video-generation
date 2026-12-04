import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { Ladybug } from "../lib";

// "Rock Has an Itch" props (SVG, page px; draw in `under` / `over`).

const WATER = "#7cc8f2";
const WATER_EDGE = "#2d7fb8";

/** One water drop, point up, centred on its round part. */
const Drop: React.FC<{ x: number; y: number; r: number; tilt?: number }> = ({ x, y, r, tilt = 0 }) => (
  <path
    transform={`translate(${x} ${y}) rotate(${tilt})`}
    d={`M 0 ${-r * 1.7} C ${r * 0.5} ${-r * 0.7} ${r} ${-r * 0.1} ${r} ${r * 0.3} A ${r} ${r} 0 0 1 ${-r} ${r * 0.3} C ${-r} ${-r * 0.1} ${-r * 0.5} ${-r * 0.7} 0 ${-r * 1.7} Z`}
    fill={WATER}
    stroke={WATER_EDGE}
    strokeWidth={Math.max(2.5, r * 0.28)}
    strokeLinejoin="round"
  />
);

/**
 * A small splash where Drip lands: drops flung up and out either side of
 * (x, y) (the landing spot on Rock's top), tilted away from the middle.
 */
export const Splash: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g>
    {[
      [-1, 110, 70, 13],
      [-1, 150, 20, 10],
      [-1, 70, 115, 9],
      [1, 110, 70, 13],
      [1, 150, 20, 10],
      [1, 70, 115, 9],
    ].map(([side, dx, dy, r], i) => (
      <Drop key={i} x={x + side * dx * s} y={y - dy * s} r={r * s} tilt={side * (30 + dy * 0.3)} />
    ))}
  </g>
);

/**
 * Rock "a little wet on top": a pale blue sheen hugging the top of his dome
 * at (x, y) (his top point) and two drops running down his front-left.
 */
export const WetTop: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <path
      d={`M ${x - w / 2} ${y + w * 0.13} Q ${x} ${y - w * 0.05} ${x + w / 2} ${y + w * 0.13} Q ${x} ${y + w * 0.02} ${x - w / 2} ${y + w * 0.13} Z`}
      fill={WATER}
      opacity={0.75}
    />
    <Drop x={x - w * 0.44} y={y + w * 0.19} r={w * 0.022} />
    <Drop x={x + w * 0.42} y={y + w * 0.17} r={w * 0.02} />
  </g>
);

/**
 * Bold air lines blowing from (x, y) toward (tx, ty): Puff's WHOOSH. Each
 * line is a wavy stroke, fanned `spread` px either side of the centre line.
 */
export const WindLines: React.FC<{
  x: number;
  y: number;
  tx: number;
  ty: number;
  count?: number;
  spread?: number;
  width?: number;
  /** Fan the lines out from (x, y) (a blowing mouth) instead of running them parallel. */
  fan?: boolean;
}> = ({ x, y, tx, ty, count = 4, spread = 90, width = 11, fan = false }) => {
  const dx = tx - x;
  const dy = ty - y;
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`} stroke={kidTheme.airEdge} strokeWidth={width} strokeLinecap="round" fill="none" opacity={0.9}>
      {Array.from({ length: count }, (_, i) => {
        const k = count === 1 ? 0 : i / (count - 1) - 0.5;
        if (fan) {
          // every line leaves the mouth (a narrow fan, ±18 px there) and
          // spreads to ±spread at the target
          const ax = 4 + Math.abs(k) * 16;
          const ay = k * 36;
          const bx = len * (1 - Math.abs(k) * 0.3);
          const by = k * spread * 2 * (bx / len);
          const sl = Math.hypot(bx - ax, by - ay);
          const ux = (bx - ax) / sl;
          const uy = (by - ay) / sl;
          const waves = Math.max(2, Math.round(sl / 64));
          const step = sl / waves;
          let d = `M ${ax} ${ay}`;
          for (let j = 0; j < waves; j++) {
            const w = j % 2 ? 12 : -12;
            const cx = ax + ux * step * (j + 0.5) - uy * w;
            const cy = ay + uy * step * (j + 0.5) + ux * w;
            d += ` Q ${cx} ${cy} ${ax + ux * step * (j + 1)} ${ay + uy * step * (j + 1)}`;
          }
          return <path key={i} d={d} />;
        }
        const off = k * spread * 2;
        const l = len * (1 - Math.abs(k) * 0.45);
        const start = Math.abs(k) * len * 0.15;
        const waves = Math.max(2, Math.round((l - start) / 64));
        const step = (l - start) / waves;
        let d = `M ${start} ${off}`;
        for (let j = 0; j < waves; j++) d += ` q ${step / 2} ${j % 2 ? 14 : -14} ${step} 0`;
        return <path key={i} d={d} />;
      })}
    </g>
  );
};

/**
 * The ladybug hanging on (pages 15, 23): the kit's walk pose, slightly
 * crouched (shell lowered about her feet, eyes still showing), legs braced,
 * with two small grip marks at her front and back feet. (x, y) = her feet,
 * `tilt` stands her on the surface, `s`/`dir` as `Ladybug`.
 */
export const HoldBug: React.FC<{ x: number; y: number; s: number; dir?: 1 | -1; tilt?: number }> = ({ x, y, s, dir = 1, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <g transform={`scale(${s * dir} ${s})`}>
      <g transform="scale(1.06 0.84)">
        <Ladybug x={0} y={0} s={1} pose="walk" marks={false} />
      </g>
      {/* grip marks: a short pair of ticks splaying out from each end foot */}
      <g stroke={kidTheme.ink} strokeWidth={3.6} strokeLinecap="round" fill="none">
        <path d="M -30 -4 l -10 -6" />
        <path d="M -30 2 l -12 1" />
        <path d="M 30 -4 l 10 -6" />
        <path d="M 30 2 l 12 1" />
      </g>
    </g>
  </g>
);

/**
 * Puff blowing: a round "O" mouth drawn over the rig's own mouth at `m`
 * (PUFF.mouth(pose)); `k` = Puff's scale. The rig has no blowing mouth, so a
 * patch of his face colour covers the flat line first.
 */
export const BlowMouth: React.FC<{ m: { x: number; y: number }; k: number }> = ({ m, k }) => (
  <g>
    <ellipse cx={m.x} cy={m.y + 8 * k} rx={48 * k} ry={22 * k} fill={kidTheme.airLight} />
    <ellipse cx={m.x} cy={m.y + 4 * k} rx={17 * k} ry={20 * k} fill="#3a4a66" stroke={kidTheme.ink} strokeWidth={5 * k} />
    <ellipse cx={m.x} cy={m.y + 9 * k} rx={8 * k} ry={8 * k} fill="#6b7d9c" />
  </g>
);

/** Sun rays from `from` fanning out to each point in `to` (so every ray can end on a surface). */
export const RaysTo: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }[] }> = ({ from, to }) => (
  <g opacity={0.62}>
    {to.map((e, i) => {
      const dx = e.x - from.x;
      const dy = e.y - from.y;
      const len = Math.hypot(dx, dy);
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const w0 = 9;
      const w1 = 26;
      return (
        <path
          key={i}
          d={
            `M ${from.x + nx * w0} ${from.y + ny * w0} L ${e.x + nx * w1} ${e.y + ny * w1}` +
            ` Q ${e.x + ux * 14} ${e.y + uy * 14} ${e.x - nx * w1} ${e.y - ny * w1}` +
            ` L ${from.x - nx * w0} ${from.y - ny * w0} Z`
          }
          fill={kidTheme.sunLight}
          stroke={kidTheme.sunDark}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      );
    })}
  </g>
);

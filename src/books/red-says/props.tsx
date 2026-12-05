import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { GROUND_Y } from "../lib";

// "Red Says" props: hop marks, swirl marks, a dizzy curl and a soft ground
// shadow. All page px, drawn in a page's `under` (never over a body or face).

const G = GROUND_Y;
const INK = kidTheme.ink;

/** A soft grey-blue pool on the ground under something in the air (or on its head). */
export const GroundShadow: React.FC<{ x: number; w: number; opacity?: number }> = ({ x, w, opacity = 0.22 }) => (
  <ellipse cx={x} cy={G + 8} rx={w / 2} ry={Math.max(10, w * 0.07)} fill="#5a6b8c" opacity={opacity} />
);

/**
 * Hop marks for someone whose whole body is raised: a ground shadow where they
 * left the ground, and short upward ticks in the gap between the body and the
 * ground (the "boing" without a word). `bottom` = the raised body's lowest y.
 */
export const HopMarks: React.FC<{ x: number; bottom: number; w: number }> = ({ x, bottom, w }) => {
  const top = bottom + 14;
  const low = G - 14;
  const mid = (top + low) / 2;
  const h = Math.max(20, (low - top) * 0.7);
  return (
    <g>
      <GroundShadow x={x} w={w * 0.9} />
      <g stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.55}>
        <line x1={x - w * 0.28} y1={mid + h / 2} x2={x - w * 0.32} y2={mid - h / 2} />
        <line x1={x} y1={mid + h / 2 + 6} x2={x} y2={mid - h / 2 + 6} />
        <line x1={x + w * 0.28} y1={mid + h / 2} x2={x + w * 0.32} y2={mid - h / 2} />
        {/* little dust kicks at the ground */}
        <path d={`M ${x - w * 0.48} ${G - 4} q ${-14} ${-14} ${-34} ${-14}`} />
        <path d={`M ${x + w * 0.48} ${G - 4} q ${14} ${-14} ${34} ${-14}`} />
      </g>
    </g>
  );
};

/**
 * Swirl marks round a spinning body: two big curved arrows chasing each other
 * round an ellipse centred on (cx, cy), drawn outside the body. dir 1 = clockwise.
 */
export const SwirlMarks: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  dir?: 1 | -1;
  color?: string;
  /** Push the right-hand arrow this many px further out (clear of a ribbon end or a tail). */
  pushRight?: number;
  /** End the right-hand arc this many degrees short at its low end (clear of a ribbon end). */
  trimRightLow?: number;
}> = ({ cx, cy, rx, ry, dir = 1, color = INK, pushRight = 0, trimRightLow = 0 }) => {
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  };
  // Two arcs, each ~100 degrees, opposite each other; clockwise in screen
  // space = increasing angle.
  // On the left and right sides, so the top of the head stays clear for a tail.
  const arcs = [
    [140, 230],
    [-40, 50 - trimRightLow],
  ];
  const head = (deg: number) => {
    const p = pt(deg);
    const a = ((deg + 90 * dir) * Math.PI) / 180; // tangent direction of travel
    const tx = Math.cos(a);
    const ty = Math.sin(a);
    const L = 30;
    const back = { x: p.x - tx * L, y: p.y - ty * L };
    const nx = -ty;
    const ny = tx;
    return `M ${back.x + nx * L * 0.6} ${back.y + ny * L * 0.6} L ${p.x} ${p.y} L ${back.x - nx * L * 0.6} ${back.y - ny * L * 0.6}`;
  };
  return (
    <g stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.6}>
      {arcs.map(([a0, a1]) => {
        const s = pt(dir === 1 ? a0 : a1);
        const e = pt(dir === 1 ? a1 : a0);
        return (
          <g key={a0} transform={a0 < 0 && pushRight ? `translate(${pushRight} 0)` : undefined}>
            <path d={`M ${s.x} ${s.y} A ${rx} ${ry} 0 0 ${dir === 1 ? 1 : 0} ${e.x} ${e.y}`} />
            <path d={head(dir === 1 ? a1 : a0)} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * The face of a shard standing on its head. The rig's face turned 180° put
 * the mouth on top and the brows underneath (read as a broken face), so the
 * upside-down shards are drawn with their rig face painted out — a disc the
 * exact size and colour of the rig's own opaque face disc (rx 58, ry 48 local
 * units round the face centre, shard fill) — and this simple face drawn on it
 * the right way up for the reader: two clear eyes with pupils, a small closed
 * mouth, no brows. `cx, cy` = the face centre (page px), `scale` = the pose
 * scale; face units match the rig (Face size 0.9, eyeScale 0.98).
 */
export const UpsideFace: React.FC<{
  cx: number;
  cy: number;
  scale: number;
  fill: string;
  /** Pupil direction, -1..1 each (x right, y down). */
  look?: { x: number; y: number };
  mouth: "smile" | "flat" | "sad";
}> = ({ cx, cy, scale, fill, look = { x: 0, y: 0 }, mouth }) => {
  const k = scale * 0.9;
  const es = 0.98;
  const rx = 17 * es;
  const ry = 19 * es;
  const pr = 9.4 * es;
  const ey = -8;
  const my = 28;
  const mouthD =
    mouth === "smile"
      ? `M -13 ${my - 3} Q 0 ${my + 9} 13 ${my - 3}`
      : mouth === "flat"
        ? `M -11 ${my} L 11 ${my}`
        : `M -12 ${my + 5} Q 0 ${my - 6} 12 ${my + 5}`;
  return (
    <g>
      {/* paint out the rig's face: its own opaque disc, same size, same colour */}
      <ellipse cx={cx} cy={cy} rx={58 * scale} ry={48 * scale} fill={fill} />
      <g transform={`translate(${cx} ${cy}) scale(${k})`}>
        {[-1, 1].map((side) => {
          const ex = side * 23;
          const px = ex + look.x * (rx - pr - 1.5);
          const py = ey + look.y * (ry - pr - 1.5);
          return (
            <g key={side}>
              <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#ffffff" stroke={INK} strokeWidth={2.6} />
              <circle cx={px} cy={py} r={pr} fill={INK} />
              <circle cx={px - pr * 0.36} cy={py - pr * 0.44} r={pr * 0.36} fill="#ffffff" />
            </g>
          );
        })}
        <path d={mouthD} stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
};

/** A small dizzy curl over a head (x, y = just above the top of the head). */
export const DizzyCurl: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  // An Archimedean spiral, ~1.75 turns.
  const pts: string[] = [];
  const turns = 1.75;
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * turns * 2 * Math.PI;
    const r = (4 + (i / n) * 30) * s;
    pts.push(`${(x + r * Math.cos(t)).toFixed(1)} ${(y - 34 * s + r * 0.55 * Math.sin(t)).toFixed(1)}`);
  }
  return (
    <path d={`M ${pts.join(" L ")}`} stroke={INK} strokeWidth={7 * s} strokeLinecap="round" fill="none" opacity={0.6} />
  );
};

/**
 * Wobble marks for a headstander: little bracket ticks either side of the
 * raised end of the body (the "legs" in the air), so the balance reads.
 * (x, y) = the middle of the raised end, `w` = its width.
 */
export const WobbleMarks: React.FC<{ x: number; y: number; w: number; s?: number }> = ({ x, y, w, s = 1 }) => (
  <g stroke={INK} strokeWidth={8 * s} strokeLinecap="round" fill="none" opacity={0.6}>
    {[-1, 1].map((side) =>
      [0, 1].map((k) => {
        const bx = x + side * (w / 2 + (24 + k * 26) * s);
        const h = (44 - k * 10) * s;
        return <path key={`${side}${k}`} d={`M ${bx} ${y - h / 2} Q ${bx + side * 14 * s} ${y} ${bx} ${y + h / 2}`} />;
      }),
    )}
  </g>
);

/**
 * The flip arc: a big curved arrow from the ground on one side, up over the
 * body and down the other side, so a reader sees the character turned over.
 * `x` = the body's centre, `top` = the arc's highest y, `rx` = half its width,
 * `dir` 1 = left to right.
 */
export const FlipArc: React.FC<{ x: number; top: number; rx: number; dir?: 1 | -1; s?: number; ground?: number }> = ({
  x,
  top,
  rx,
  dir = 1,
  s = 1,
  ground = G - 40,
}) => {
  const x0 = x - dir * rx;
  const x1 = x + dir * rx;
  const y1 = ground - 70 * s;
  // A half-ellipse from (x0, ground) over the top to (x1, y1).
  const d = `M ${x0} ${ground} C ${x0} ${top - 10 * s} ${x1} ${top - 10 * s} ${x1} ${y1}`;
  const L = 34 * s;
  return (
    <g stroke={INK} strokeWidth={9 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.55}>
      <path d={d} strokeDasharray={`${26 * s} ${18 * s}`} />
      <path d={`M ${x1 - L * 0.7} ${y1 - L * 0.8} L ${x1} ${y1} L ${x1 + L * 0.7} ${y1 - L * 0.8}`} />
    </g>
  );
};

/** Little dust puffs kicked up at the ground either side of someone sitting down hard. */
export const DustPuffs: React.FC<{ x: number; w: number; s?: number }> = ({ x, w, s = 1 }) => (
  <g fill="#e8dcc2" stroke="#c9b48a" strokeWidth={4 * s} opacity={0.95}>
    {[-1, 1].map((side) =>
      [0, 1, 2].map((k) => {
        const cx = x + side * (w / 2 + (14 + k * 30) * s);
        const r = (22 - k * 5) * s;
        return <circle key={`${side}${k}`} cx={cx} cy={G - 8 * s - k * 12 * s} r={r} />;
      }),
    )}
  </g>
);

/** Downward "plonk" ticks above a head that has just dropped (sitting down at once). */
export const DropMarks: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g stroke={INK} strokeWidth={8 * s} strokeLinecap="round" fill="none" opacity={0.55}>
    {[-1, 0, 1].map((k) => (
      <g key={k}>
        <line x1={x + k * 40 * s} y1={y - 70 * s + Math.abs(k) * 16 * s} x2={x + k * 40 * s} y2={y - 20 * s + Math.abs(k) * 16 * s} />
        <path d={`M ${x + k * 40 * s - 12 * s} ${y - 32 * s + Math.abs(k) * 16 * s} L ${x + k * 40 * s} ${y - 18 * s + Math.abs(k) * 16 * s} L ${x + k * 40 * s + 12 * s} ${y - 32 * s + Math.abs(k) * 16 * s}`} />
      </g>
    ))}
  </g>
);

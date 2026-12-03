import React from "react";
import { kidTheme } from "../../lib/kid/theme";

// Book-only props for "You Are in My Way!". Sunny's own rays are fixed in
// his rig (BOOKS.md rig limits), so blazing is drawn here as a ring of long
// extra rays behind him.

/**
 * Sunny blazing: a few wide, soft wedges of glow all round him, drawn behind
 * his rig — no outline, fading out towards their tips, so they read as glare,
 * not shards. (x, y) is his centre, `s` his scale; `reach` how far they go.
 */
export const Blaze: React.FC<{ x: number; y: number; s: number; reach?: number; count?: number }> = ({
  x,
  y,
  s,
  reach = 1,
  count = 9,
}) => {
  const r0 = 120 * s;
  const r1 = (220 + 200 * reach) * s;
  const half = (Math.PI / count) * 0.55;
  const id = `blaze-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g opacity={0.5}>
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r1}>
          <stop offset={r0 / r1} stopColor={kidTheme.sunLight} stopOpacity={1} />
          <stop offset={0.7} stopColor={kidTheme.sunLight} stopOpacity={0.75} />
          <stop offset={1} stopColor={kidTheme.sunLight} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g fill={`url(#${id})`}>
        {Array.from({ length: count }, (_, i) => {
          const a = (i / count) * Math.PI * 2 + 0.3;
          const r = i % 2 ? r1 * 0.85 : r1;
          const p = (rr: number, aa: number) => `${(x + Math.cos(aa) * rr).toFixed(1)} ${(y + Math.sin(aa) * rr).toFixed(1)}`;
          // A soft wedge: straight sides, a rounded far end.
          return <path key={i} d={`M ${p(r0, a - half)} L ${p(r, a - half * 0.7)} Q ${p(r * 1.06, a)} ${p(r, a + half * 0.7)} L ${p(r0, a + half)} Z`} />;
        })}
      </g>
    </g>
  );
};

/**
 * A thin sliver of sunlight (a beam that only just gets past Cloudia):
 * a narrow soft wedge from `from` to `to`.
 */
export const Sliver: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; w0?: number; w1?: number }> = ({
  from,
  to,
  w0 = 3,
  w1 = 9,
}) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  return (
    <path
      d={`M ${from.x + nx * w0} ${from.y + ny * w0} L ${to.x + nx * w1} ${to.y + ny * w1} L ${to.x - nx * w1} ${to.y - ny * w1} L ${from.x - nx * w0} ${from.y - ny * w0} Z`}
      fill={kidTheme.sunLight}
      stroke={kidTheme.sunDark}
      strokeWidth={2.5}
      strokeLinejoin="round"
      opacity={0.62}
    />
  );
};

/**
 * The flower wilting (DROOP): the stem bends right over like a crook, the
 * head hangs face-down from its end (petals fanned downward, centre hidden)
 * and the upper leaf hangs limp. Same stem base, size and colours as the
 * kit's Flower, so it is the same flower in another state.
 */
export const WiltedFlower: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const stem = "M 0 0 C 0 -100 4 -168 42 -170 C 70 -170 80 -146 76 -118";
  const leaf = (lx: number, ly: number, rot: number) => (
    <path
      d="M 0 0 Q 26 -22 58 -6 Q 28 12 0 0 Z"
      transform={`translate(${lx} ${ly}) rotate(${rot})`}
      fill={kidTheme.grass}
      stroke={kidTheme.grassDark}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={stem} stroke={kidTheme.grassDark} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={stem} stroke={kidTheme.grass} strokeWidth={7} fill="none" strokeLinecap="round" />
      {leaf(2, -50, -18)}
      {/* the limp leaf, hanging */}
      {leaf(-2, -96, 118)}
      {/* the head, hanging face-down from the end of the stem */}
      <g transform="translate(76 -112) rotate(-6)">
        {[-56, 56, -28, 28, 0].map((a) => (
          <ellipse
            key={a}
            cx={0}
            cy={34}
            rx={19}
            ry={32}
            transform={`rotate(${a})`}
            fill={kidTheme.pink}
            stroke={kidTheme.pinkDeep}
            strokeWidth={5}
          />
        ))}
        {/* the green cup where the head meets the stem */}
        <path d="M -20 4 Q 0 -16 20 4 Q 0 18 -20 4 Z" fill={kidTheme.grass} stroke={kidTheme.grassDark} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** A plain falling raindrop (no face: these are just water). */
export const PlainDrop: React.FC<{ x: number; y: number; s?: number; tilt?: number }> = ({ x, y, s = 1, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <path d="M 0 -70 L 0 -44" stroke={kidTheme.waterDark} strokeWidth={4} strokeLinecap="round" opacity={0.45} />
    <path
      d="M 0 -30 C 7 -16 20 -6 20 8 A 20 20 0 0 1 -20 8 C -20 -6 -7 -16 0 -30 Z"
      fill={kidTheme.water}
      stroke={kidTheme.waterDeep}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    <ellipse cx={-6} cy={2} rx={4} ry={7} fill="#ffffff" opacity={0.7} />
  </g>
);

/**
 * The flower in Cloudia's shade: the same flower drawn dimmer, with a soft
 * shadow on the ground. `half` shades only the right part (page 34 on: half
 * sun, half shade), fading across a soft edge rather than a hard split; pass
 * the sunlit flower as `children` to draw under it.
 */
export const ShadedFlower: React.FC<{
  x: number;
  y: number;
  s: number;
  half?: boolean;
  /** Centre of the ground shadow (default x; under the head when it lies over). */
  groundX?: number;
  /** Where the shade starts when `half` (default x), and how soft the edge is. */
  edgeX?: number;
  soft?: number;
  children: React.ReactNode;
}> = ({ x, y, s, half, groundX, edgeX, soft = 60, children }) => {
  const id = `fshade-${Math.round(x)}-${half ? "h" : "f"}`;
  const ex = edgeX ?? x;
  return (
    <g>
      {half ? (
        <defs>
          <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={ex - soft} y1={0} x2={ex + soft} y2={0}>
            <stop offset={0} stopColor="#000" />
            <stop offset={1} stopColor="#fff" />
          </linearGradient>
          <mask id={id} maskUnits="userSpaceOnUse" x={x - 500 * s} y={y - 500 * s} width={1000 * s} height={600 * s}>
            <rect x={x - 500 * s} y={y - 500 * s} width={1000 * s} height={600 * s} fill={`url(#${id}-g)`} />
          </mask>
        </defs>
      ) : null}
      {half ? children : null}
      <g mask={half ? `url(#${id})` : undefined}>
        <ellipse cx={groundX ?? x} cy={y + 8} rx={120 * s} ry={16 * s} fill={kidTheme.ink} opacity={0.16} />
        <g style={{ filter: "brightness(0.78) saturate(0.8)" }}>{children}</g>
      </g>
    </g>
  );
};

/**
 * A sliver of cloud shadow across a close-up: everything right of `x` a
 * little darker, with a soft edge (page 33: Cloudia is just off the page).
 */
export const ShadowSliver: React.FC<{ x: number; soft?: number; opacity?: number }> = ({ x, soft = 70, opacity = 0.13 }) => (
  <g>
    <defs>
      <linearGradient id="sliver-g" gradientUnits="userSpaceOnUse" x1={x - soft} y1={0} x2={x + soft} y2={0}>
        <stop offset={0} stopColor={kidTheme.ink} stopOpacity={0} />
        <stop offset={1} stopColor={kidTheme.ink} stopOpacity={opacity} />
      </linearGradient>
    </defs>
    <rect x={x - soft} y={0} width={1700 - x + soft} height={1200} fill="url(#sliver-g)" />
  </g>
);

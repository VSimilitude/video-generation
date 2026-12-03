import React from "react";
import { kidTheme, mixHex } from "../../lib/kid/theme";
import { DEFAULT_PAPER, NIGHT_PAPER, rectsOverlap, type Rect } from "./frame";

// Scenery for the picture books: flat SVG in page px, the series' ink and
// palette, nothing painted. Draw inside a PageSvg (`under` on a page).
// Everything stands with its base at (x, y) — y is usually GROUND_Y.

/** Deterministic 0..1 hash. */
function h01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// --- flower -------------------------------------------------------------------

export type FlowerState = "up" | "droop" | "flat";

/**
 * A simple flower: stem, two leaves, five petals round a yellow middle.
 *   up     standing, open
 *   droop  head hanging over to one side (`side`)
 *   flat   lying over on the ground
 * `bud` adds a second small closed bud on its own short stem; `face` gives
 * the head two dot eyes and a mouth (default: no face).
 */
export const Flower: React.FC<{
  x: number;
  y: number;
  s?: number;
  state?: FlowerState;
  bud?: boolean;
  face?: boolean;
  side?: 1 | -1;
  petal?: string;
  petalDeep?: string;
}> = ({ x, y, s = 1, state = "up", bud = false, face = false, side = 1, petal = kidTheme.pink, petalDeep = kidTheme.pinkDeep }) => {
  // Head position and rotation (local units, stem from 0,0 upward ~170).
  const head =
    state === "up"
      ? { x: 0, y: -170, rot: 0, c: { x: 6, y: -90 } }
      : state === "droop"
        ? { x: side * 62, y: -112, rot: side * 150, c: { x: side * 6, y: -190 } }
        : { x: side * 165, y: -20, rot: side * 100, c: { x: side * 80, y: -18 } };
  const stem = `M 0 0 Q ${head.c.x} ${head.c.y} ${head.x} ${head.y}`;
  const ink = kidTheme.ink;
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
  const flat = state === "flat";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {bud ? (
        <g>
          <path d={`M 0 -40 Q ${-side * 40} -80 ${-side * 54} -112`} stroke={kidTheme.grassDark} strokeWidth={8} fill="none" strokeLinecap="round" />
          <ellipse cx={-side * 56} cy={-126} rx={14} ry={20} fill={petal} stroke={petalDeep} strokeWidth={5} />
          <path d={`M ${-side * 70} -112 Q ${-side * 56} -100 ${-side * 42} -112`} stroke={kidTheme.grassDark} strokeWidth={6} fill={kidTheme.grass} />
        </g>
      ) : null}
      <path d={stem} stroke={kidTheme.grassDark} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={stem} stroke={kidTheme.grass} strokeWidth={7} fill="none" strokeLinecap="round" />
      {flat ? (
        <>
          {leaf(side * 40, -4, side > 0 ? -8 : 188)}
          {leaf(side * 90, -6, side > 0 ? 170 : 10)}
        </>
      ) : (
        <>
          {leaf(2, -60, -30)}
          {leaf(-2, -90, 210)}
        </>
      )}
      <g transform={`translate(${head.x} ${head.y}) rotate(${head.rot})`}>
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * 360 - 90;
          return (
            <ellipse
              key={i}
              cx={0}
              cy={-30}
              rx={20}
              ry={30}
              transform={`rotate(${a + 90})`}
              fill={petal}
              stroke={petalDeep}
              strokeWidth={5}
            />
          );
        })}
        <circle r={24} fill={kidTheme.sun} stroke={kidTheme.sunDeep} strokeWidth={5} />
        {face ? (
          <g transform={`rotate(${-head.rot})`}>
            {state === "flat" ? (
              <>
                <path d="M -12 -4 q 4 4 8 0" stroke={ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                <path d="M 4 -4 q 4 4 8 0" stroke={ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx={-8} cy={-5} r={3.6} fill={ink} />
                <circle cx={8} cy={-5} r={3.6} fill={ink} />
              </>
            )}
            <path
              d={state === "up" ? "M -9 6 Q 0 14 9 6" : "M -8 11 Q 0 5 8 11"}
              stroke={ink}
              strokeWidth={3.5}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ) : null}
      </g>
    </g>
  );
};

// --- hills -----------------------------------------------------------------------

/**
 * Low rolling hills along the horizon: `bumps` rounded humps from x0 to x1,
 * standing on `y`, the tallest `height`. Pair with the ground band; the
 * hills sit behind everything (draw them in `under`).
 */
export type HillsSpec = { x0: number; x1: number; y: number; height: number; bumps?: number };

/** The y of the hill line at x (for standing someone on a hill). */
export function hillY(h: HillsSpec, x: number): number {
  const n = h.bumps ?? 3;
  const u = (x - h.x0) / (h.x1 - h.x0);
  if (u <= 0 || u >= 1) return h.y;
  const k = Math.min(n - 1, Math.floor(u * n));
  const lu = u * n - k;
  const hk = h.height * (k % 2 === 0 ? 1 : 0.72);
  return h.y - hk * Math.sin(Math.PI * lu) ** 0.8;
}

/** The top of hill number `i` (0 = the first, nearest x0). */
export function hillTop(h: HillsSpec, i: number): { x: number; y: number } {
  const n = h.bumps ?? 3;
  const x = h.x0 + ((i + 0.5) / n) * (h.x1 - h.x0);
  return { x, y: hillY(h, x) };
}

export const Hills: React.FC<
  HillsSpec & { night?: boolean; paper?: string; fill?: string; line?: string }
> = ({ night = false, paper, fill, line, ...h }) => {
  const base = paper ?? (night ? NIGHT_PAPER : DEFAULT_PAPER);
  const f = fill ?? (night ? mixHex(base, "#ffffff", 0.06) : mixHex(base, "#8a6a3a", 0.07));
  const l = line ?? (night ? mixHex(base, "#ffffff", 0.24) : "#d9c7a1");
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = h.x0 + ((h.x1 - h.x0) * i) / 120;
    pts.push(`${x.toFixed(1)} ${hillY(h, x).toFixed(1)}`);
  }
  return (
    <g>
      <path d={`M ${pts.join(" L ")} L ${h.x1} ${h.y + 4} L ${h.x0} ${h.y + 4} Z`} fill={f} />
      <path d={`M ${pts.join(" L ")}`} fill="none" stroke={l} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

// --- tree ------------------------------------------------------------------------

/**
 * A round, friendly tree: trunk and a canopy of four puffs. (x, y) is the
 * foot of the trunk; at s = 1 it is ~430 px tall. `leaves` falling leaves
 * beside it (bumped), `seed` varies where they fall.
 */
export const Tree: React.FC<{ x: number; y: number; s?: number; leaves?: number; seed?: number; night?: boolean }> = ({
  x,
  y,
  s = 1,
  leaves = 0,
  seed = 1,
  night = false,
}) => {
  const green = night ? mixHex(kidTheme.grass, NIGHT_PAPER, 0.45) : kidTheme.grass;
  const deep = night ? mixHex(kidTheme.grassDark, NIGHT_PAPER, 0.35) : kidTheme.grassDark;
  const puffs: [number, number, number][] = [
    [-80, -280, 95],
    [70, -290, 100],
    [0, -360, 110],
    [0, -250, 105],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -26 0 L -18 -220 L 18 -220 L 26 0 Z" fill="#9a6a3e" stroke="#6b4423" strokeWidth={8} strokeLinejoin="round" />
      <g fill={green} stroke={deep} strokeWidth={18}>
        {puffs.map(([cx, cy, r]) => (
          <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <g fill={green}>
        {puffs.map(([cx, cy, r]) => (
          <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <ellipse cx={-50} cy={-380} rx={40} ry={18} fill="#ffffff" opacity={night ? 0.08 : 0.25} />
      {Array.from({ length: leaves }, (_, i) => {
        const lx = (h01(i * 3.3 + seed) - 0.5) * 420;
        const ly = -150 + h01(i * 5.1 + seed) * 140;
        const rot = h01(i * 7.7 + seed) * 360;
        return (
          <path
            key={i}
            d="M 0 0 Q 12 -12 28 -3 Q 13 7 0 0 Z"
            transform={`translate(${lx} ${ly}) rotate(${rot})`}
            fill={green}
            stroke={deep}
            strokeWidth={4}
          />
        );
      })}
    </g>
  );
};

/** One thin blade of grass from (x, y), `h` tall, leaning `lean` degrees. */
export const GrassBlade: React.FC<{ x: number; y: number; h?: number; lean?: number; w?: number }> = ({
  x,
  y,
  h = 220,
  lean = 6,
  w = 14,
}) => {
  const a = (lean * Math.PI) / 180;
  const tx = x + Math.sin(a) * h;
  const ty = y - Math.cos(a) * h;
  const cx = x + Math.sin(a) * h * 0.3;
  const cy = y - h * 0.6;
  return (
    <path
      d={`M ${x - w / 2} ${y} Q ${cx - w * 0.3} ${cy} ${tx} ${ty} Q ${cx + w * 0.3} ${cy} ${x + w / 2} ${y} Z`}
      fill={kidTheme.grass}
      stroke={kidTheme.grassDark}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  );
};

// --- finish -----------------------------------------------------------------------

/**
 * A finish line: a chequered strip across the ground at x, and a pole with a
 * chequered flag (`flag: false` for just the line). `h` is the pole height.
 */
export const FinishLine: React.FC<{ x: number; y: number; h?: number; flag?: boolean; side?: 1 | -1 }> = ({
  x,
  y,
  h = 300,
  flag = true,
  side = 1,
}) => {
  const sq = 18;
  const ink = kidTheme.ink;
  return (
    <g>
      {/* The line itself: a chequered strip lying flat on the ground band. */}
      <g transform={`translate(${x} ${y + 8})`}>
        {Array.from({ length: 2 }, (_, r) =>
          Array.from({ length: 8 }, (_, c) => (
            <rect key={`${r}-${c}`} x={-4 * sq + c * sq} y={-8 + r * 8} width={sq} height={8} fill={(r + c) % 2 ? ink : "#ffffff"} />
          )),
        )}
        <rect x={-4 * sq} y={-8} width={8 * sq} height={16} fill="none" stroke={ink} strokeWidth={3} />
      </g>
      {flag ? (
        <g>
          <line x1={x} y1={y} x2={x} y2={y - h} stroke={ink} strokeWidth={9} strokeLinecap="round" />
          <g transform={`translate(${x} ${y - h}) scale(${side} 1)`}>
            <path d="M 4 0 Q 60 -14 120 4 L 120 84 Q 60 66 4 80 Z" fill="#ffffff" stroke={ink} strokeWidth={6} strokeLinejoin="round" />
            {Array.from({ length: 4 }, (_, r) =>
              Array.from({ length: 6 }, (_, c) =>
                (r + c) % 2 ? (
                  <rect key={`${r}-${c}`} x={4 + c * 19.3} y={r * 20 + 2 - (c < 3 ? c : 5 - c) * 1.5} width={19.3} height={19} fill={ink} />
                ) : null,
              ),
            )}
          </g>
          <circle cx={x} cy={y - h - 6} r={10} fill={kidTheme.sun} stroke={ink} strokeWidth={4} />
        </g>
      ) : null}
    </g>
  );
};

// --- night sky ------------------------------------------------------------------------

/** Small four-point stars in `area`, skipping `avoid` (bubbles, faces). */
export const Stars: React.FC<{ area: Rect; count?: number; avoid?: Rect[]; seed?: number; color?: string }> = ({
  area,
  count = 18,
  avoid = [],
  seed = 1,
  color = "#f6f0c8",
}) => (
  <g fill={color}>
    {Array.from({ length: count }, (_, i) => {
      const x = area.x0 + h01(i * 2.1 + seed) * (area.x1 - area.x0);
      const y = area.y0 + h01(i * 4.7 + seed) * (area.y1 - area.y0);
      const r = 6 + h01(i * 9.3 + seed) * 8;
      if (avoid.some((a) => rectsOverlap({ x0: x - r, y0: y - r, x1: x + r, y1: y + r }, a, 6))) return null;
      return (
        <path
          key={i}
          d={`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`}
          opacity={0.6 + h01(i * 1.3 + seed) * 0.4}
        />
      );
    })}
  </g>
);

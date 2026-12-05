import React from "react";

// Smoke for still pages (SVG, page px; draw in `under` / `over`): a
// hand-drawn smoke RING, a soft smoke PUFF, and a column of rings rising
// from a point (a volcano's crater: `volcanoCrater(pose)`). Warm light grey
// with a darker grey line, so smoke reads on the cream paper (by its line)
// and on the night page (by its fill).

export const SMOKE_FILL = "#e9e3df";
export const SMOKE_LINE = "#8e8380";

/** Deterministic wobble in -1..1. */
function wob(seed: number, i: number): number {
  const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

/** A closed, slightly wobbly ellipse (hand-drawn), as a path. */
function wobblyEllipse(cx: number, cy: number, rx: number, ry: number, seed: number, amp: number): string {
  const n = 26;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + amp * (0.6 * wob(seed, i) + 0.4 * Math.sin(a * 3 + seed));
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  const mid = (p: [number, number], q: [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const f = (p: number[]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let d = `M ${f(mid(pts[n - 1], pts[0]))}`;
  for (let i = 0; i < n; i++) d += ` Q ${f(pts[i])} ${f(mid(pts[i], pts[(i + 1) % n]))}`;
  return `${d} Z`;
}

/**
 * A smoke ring: a fat soft loop. (cx, cy) centre, `r` its outer half-width
 * (height is ~0.45 r), `tilt` degrees, `opacity`. `seed` changes the
 * hand-drawn wobble (give each ring in a column its own).
 *
 * A ring worn as a HOOP (round Cloudia's middle, Boom's tummy, Drip jumping
 * through) is drawn in two halves: `part="back"` (the far, upper half) in
 * the page's `under`, and `part="front"` (the near, lower half) in `over`,
 * with the same numbers — the character sits between them.
 */
export const SmokeRing: React.FC<{
  cx: number;
  cy: number;
  r: number;
  opacity?: number;
  tilt?: number;
  seed?: number;
  fill?: string;
  line?: string;
  part?: "all" | "back" | "front";
  /** Height of the loop as a fraction of its width (default 0.45); lower = seen more edge-on (a hoop round a waist). */
  flat?: number;
  /** Thickness of the smoke as a fraction of r (default 0.36); a hoop reads better thinner. */
  thick?: number;
}> = ({ cx, cy, r, opacity = 0.9, tilt = 0, seed = 1, fill = SMOKE_FILL, line = SMOKE_LINE, part = "all", flat = 0.45, thick: thickK = 0.36 }) => {
  const ry = r * flat;
  const thick = r * thickK;
  const lw = Math.max(3, r * 0.07);
  const outer = wobblyEllipse(0, 0, r, ry, seed, 0.05);
  const inner = wobblyEllipse(0, ry * 0.04, r - thick, Math.max(ry - thick * 0.62, ry * 0.18), seed + 7, 0.07);
  const clipId = part === "all" ? undefined : `book-ring-${part}-${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}-${seed}`;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${tilt})`} opacity={opacity}>
      {clipId ? (
        <defs>
          <clipPath id={clipId}>
            <rect x={-r * 2} y={part === "back" ? -r * 2 : 0} width={r * 4} height={r * 2} />
          </clipPath>
        </defs>
      ) : null}
      <g clipPath={clipId ? `url(#${clipId})` : undefined}>
      {/* the loop itself: outer shape minus the hole */}
      <path d={`${outer} ${inner}`} fill={fill} fillRule="evenodd" />
      {/* a lighter curl along its top: the ring is round, not a washer */}
      <path
        d={`M ${-r * 0.72} ${-ry * 0.5} Q 0 ${-ry * 1.05} ${r * 0.72} ${-ry * 0.5}`}
        stroke="#ffffff"
        strokeWidth={thick * 0.32}
        strokeLinecap="round"
        fill="none"
        opacity={0.55}
      />
      <path d={outer} fill="none" stroke={line} strokeWidth={lw} strokeLinejoin="round" />
      <path d={inner} fill="none" stroke={line} strokeWidth={lw * 0.8} strokeLinejoin="round" opacity={0.85} />
      </g>
    </g>
  );
};

/**
 * A little ring of water drops (Drip's own tiny hiccup): `count` drops round
 * an ellipse at (cx, cy), `r` its half-width (height 0.45 r), `tilt`.
 */
export const DropRing: React.FC<{
  cx: number;
  cy: number;
  r: number;
  count?: number;
  tilt?: number;
  drop?: number;
}> = ({ cx, cy, r, count = 9, tilt = 0, drop }) => {
  const d = drop ?? Math.max(5, r * 0.16);
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${tilt})`}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r * 0.45;
        // far drops a touch smaller and paler: it reads as a ring, not a smile
        const k = 0.8 + 0.2 * Math.sin(a);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`} opacity={0.75 + 0.25 * Math.sin(a)}>
            <path
              d={`M 0 ${-d * 1.5} C ${d * 0.5} ${-d * 0.6} ${d} ${-d * 0.1} ${d} ${d * 0.35} A ${d} ${d} 0 0 1 ${-d} ${d * 0.35} C ${-d} ${-d * 0.1} ${-d * 0.5} ${-d * 0.6} 0 ${-d * 1.5} Z`}
              fill="#7cc8f2"
              stroke="#2d7fb8"
              strokeWidth={Math.max(2, d * 0.28)}
              strokeLinejoin="round"
            />
            <circle cx={-d * 0.35} cy={d * 0.05} r={d * 0.25} fill="#ffffff" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * A light grey dusting of ash on the ground: soft specks scattered along a
 * strip `w` wide centred on (cx, y). `seed`, `count`, `color`.
 */
export const AshDust: React.FC<{
  cx: number;
  y: number;
  w: number;
  count?: number;
  seed?: number;
  color?: string;
}> = ({ cx, y, w, count = 40, seed = 1, color = "#b9b2ae" }) => (
  <g fill={color}>
    {Array.from({ length: count }, (_, i) => {
      const u = (wob(seed, i) + 1) / 2;
      const v = (wob(seed + 3, i) + 1) / 2;
      const r = 3 + 4 * ((wob(seed + 5, i) + 1) / 2);
      return <ellipse key={i} cx={cx - w / 2 + u * w} cy={y - 4 + v * 26} rx={r * 1.4} ry={r * 0.7} opacity={0.55 + 0.35 * v} />;
    })}
  </g>
);

/**
 * Soft grey smudges (soot) over a character: `count` dabs inside the ellipse
 * (cx, cy, rx, ry) — pass an adapter's `hull(pose)`. Draw it in `over`.
 */
export const Smudges: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  count?: number;
  seed?: number;
  color?: string;
}> = ({ cx, cy, rx, ry, count = 5, seed = 2, color = "#6f6866" }) => (
  <g fill={color}>
    {Array.from({ length: count }, (_, i) => {
      const a = (wob(seed, i) + 1) * Math.PI;
      const k = 0.35 + 0.5 * ((wob(seed + 4, i) + 1) / 2);
      const r = Math.min(rx, ry) * (0.1 + 0.06 * ((wob(seed + 8, i) + 1) / 2));
      return (
        <g key={i} opacity={0.4}>
          <ellipse cx={cx + Math.cos(a) * rx * k} cy={cy + Math.sin(a) * ry * k} rx={r * 1.3} ry={r} />
          <ellipse cx={cx + Math.cos(a) * rx * k + r * 0.8} cy={cy + Math.sin(a) * ry * k - r * 0.4} rx={r * 0.7} ry={r * 0.55} />
        </g>
      );
    })}
  </g>
);

/**
 * A soft puff of smoke: a little cloud of overlapping rounds with one shared
 * outline. (cx, cy) centre, `r` its half-width, `opacity`, `seed`.
 */
export const SmokePuff: React.FC<{
  cx: number;
  cy: number;
  r: number;
  opacity?: number;
  seed?: number;
  fill?: string;
  line?: string;
}> = ({ cx, cy, r, opacity = 0.9, seed = 1, fill = SMOKE_FILL, line = SMOKE_LINE }) => {
  const lobes: [number, number, number][] = [
    [0, -0.18, 0.56],
    [-0.5, 0.08, 0.42],
    [0.5, 0.06, 0.45],
    [-0.2, 0.26, 0.4],
    [0.24, 0.3, 0.38],
  ].map(([x, y, rr], i) => [cx + (x + 0.06 * wob(seed, i)) * r, cy + (y + 0.05 * wob(seed, i + 9)) * r, rr * r]);
  const lw = Math.max(3, r * 0.08);
  return (
    <g opacity={opacity}>
      {/* every lobe's outline first, every fill over it: one outer outline */}
      {lobes.map(([x, y, rr], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={rr} fill={line} stroke={line} strokeWidth={lw * 2} />
      ))}
      {lobes.map(([x, y, rr], i) => (
        <circle key={`f${i}`} cx={x} cy={y} r={rr} fill={fill} />
      ))}
      <circle cx={lobes[0][0] - r * 0.12} cy={lobes[0][1] - r * 0.14} r={r * 0.16} fill="#ffffff" opacity={0.55} />
    </g>
  );
};

/**
 * A column of smoke rings rising from (x, y) (the crater): `count` rings, the
 * lowest `size` across and each one higher, bigger (`grow`) and fainter, and
 * drifting sideways by `drift` px per ring. `puff` puts a small puff at the
 * mouth of the vent under the column.
 */
export const SmokeRings: React.FC<{
  x: number;
  y: number;
  count?: number;
  size?: number;
  grow?: number;
  gap?: number;
  drift?: number;
  fade?: number;
  tilt?: number;
  puff?: boolean;
  fill?: string;
  line?: string;
}> = ({ x, y, count = 3, size = 60, grow = 1.25, gap, drift = 10, fade = 0.18, tilt = 0, puff = false, fill, line }) => {
  const rings: React.ReactNode[] = [];
  let r = size;
  let cy = y - size * 0.75;
  for (let i = 0; i < count; i++) {
    rings.push(
      <SmokeRing
        key={i}
        cx={x + drift * i}
        cy={cy}
        r={r}
        tilt={tilt + (i % 2 ? 4 : -3)}
        opacity={Math.max(0.2, 0.95 - fade * i)}
        seed={i + 3}
        fill={fill}
        line={line}
      />,
    );
    const next = r * grow;
    cy -= gap ?? (r + next) * 0.62;
    r = next;
  }
  return (
    <g>
      {puff ? <SmokePuff cx={x} cy={y - size * 0.15} r={size * 0.45} seed={2} fill={fill} line={line} /> : null}
      {rings}
    </g>
  );
};

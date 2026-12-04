import React from "react";
import { kidTheme } from "../../lib/kid/theme";

// "Sorry, Bubble!" props (SVG, page px; draw in `under` / `over`).

const WATER = "#7cc8f2";
const WATER_EDGE = "#2d7fb8";
/** Blue's own colours (SPECTRUM "Blue"). */
export const BLUE_LIGHT = "#8ccbf5";
export const BLUE_DEEP = "#17679f";

const BUBBLE_EDGE = "#5fa6da";

/** One water drop, point up at tilt 0, centred on its round part. */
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

/** A tiny three-lobed puff of air (the air inside a bubble). (x, y) = centre, w = width. */
const TinyPuff: React.FC<{ x: number; y: number; w: number; opacity?: number }> = ({ x, y, w, opacity = 0.75 }) => {
  const r = w / 4;
  const d =
    `M ${x - w / 2} ${y + r * 0.6}` +
    ` A ${r * 0.95} ${r * 0.95} 0 0 1 ${x - r * 0.9} ${y - r * 0.5}` +
    ` A ${r * 1.15} ${r * 1.15} 0 0 1 ${x + r * 0.9} ${y - r * 0.6}` +
    ` A ${r * 0.95} ${r * 0.95} 0 0 1 ${x + w / 2} ${y + r * 0.6} Z`;
  return (
    <path d={d} fill={kidTheme.airLight} stroke={kidTheme.airEdge} strokeWidth={Math.max(2.5, w * 0.06)} strokeLinejoin="round" opacity={opacity} />
  );
};

/**
 * A floating bubble: clear, with a pale blue edge, one bright highlight and
 * a tiny faint puff of air inside. Round, never squashed. `puff` scales the
 * puff inside (1 = faint and small; page 8 shows it bigger and clearer).
 */
export const SkyBubble: React.FC<{ x: number; y: number; r: number; puff?: number }> = ({ x, y, r, puff = 1 }) => {
  const edge = Math.max(5, r * 0.075);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#d7ecfa" fillOpacity={0.42} />
      {/* faint sheen on the lower right rim */}
      <path
        d={`M ${x + r * 0.78} ${y + r * 0.2} A ${r * 0.8} ${r * 0.8} 0 0 1 ${x + r * 0.1} ${y + r * 0.8}`}
        stroke="#c9b7f2"
        strokeWidth={edge * 0.9}
        strokeLinecap="round"
        fill="none"
        opacity={0.5}
      />
      <TinyPuff x={x + r * 0.06} y={y + r * 0.2} w={r * 0.62 * puff} opacity={puff > 1 ? 0.95 : 0.7} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={BUBBLE_EDGE} strokeWidth={edge} />
      {/* the one bright highlight: a curved glint upper left, and a dot */}
      <path
        d={`M ${x - r * 0.62} ${y - r * 0.12} A ${r * 0.64} ${r * 0.64} 0 0 1 ${x - r * 0.16} ${y - r * 0.6}`}
        stroke="#ffffff"
        strokeWidth={Math.max(5, r * 0.13)}
        strokeLinecap="round"
        fill="none"
      />
      <circle cx={x - r * 0.68} cy={y - r * 0.42} r={Math.max(3, r * 0.06)} fill="#ffffff" />
    </g>
  );
};

/**
 * A pop: a small friendly ring of water drops flying outward from (x, y)
 * (the bubble's old centre), each drop's point toward the middle, plus a
 * few tiny dots. Nothing sharp. `shift` moves single drops sideways
 * (drop index -> dx px), to keep one off a sound word.
 */
export const PopBurst: React.FC<{ x: number; y: number; r: number; seed?: number; shift?: Record<number, number> }> = ({ x, y, r, seed = 0, shift = {} }) => {
  const n = 9;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = ((i / n) * 360 + seed * 17) % 360;
        const rad = (a * Math.PI) / 180;
        const d = r * (1.0 + 0.22 * Math.sin(i * 2.3 + seed));
        const dr = Math.max(6, r * (0.13 + 0.03 * Math.cos(i * 1.7 + seed)));
        return <Drop key={i} x={x + Math.cos(rad) * d + (shift[i] ?? 0)} y={y + Math.sin(rad) * d} r={dr} tilt={a - 90} />;
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const a = ((i / 6) * 360 + 30 + seed * 11) * (Math.PI / 180);
        const d = r * 0.6;
        return <circle key={`d${i}`} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={Math.max(4, r * 0.06)} fill={WATER} stroke={WATER_EDGE} strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** A few drops falling from where a bubble popped (a page later). */
export const FallingDrops: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g opacity={0.9}>
    {[
      [-0.5, 0.3, 0.12],
      [0.3, 0.7, 0.1],
      [-0.1, 1.2, 0.11],
      [0.6, 1.5, 0.09],
    ].map(([dx, dy, k], i) => (
      <Drop key={i} x={x + dx * r} y={y + dy * r} r={Math.max(6, k * r)} />
    ))}
  </g>
);

/**
 * Blue's zig-zag: a soft band of his colour along the points (he changes
 * direction at each corner), ending at the last point (Blue himself).
 */
export const ZigZag: React.FC<{ pts: { x: number; y: number }[]; width?: number }> = ({ pts, width = 46 }) => {
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={BLUE_LIGHT} strokeWidth={width} opacity={0.5} />
      <path d={d} stroke={BLUE_DEEP} strokeWidth={5} opacity={0.35} strokeDasharray="22 18" />
    </g>
  );
};

/** Little bounce ticks where the zig-zag hits a page edge: (x, y), facing `dir` (1 = the wall is on the right). */
export const BounceTicks: React.FC<{ x: number; y: number; dir: 1 | -1 }> = ({ x, y, dir }) => (
  <g stroke={kidTheme.ink} strokeWidth={6} strokeLinecap="round" opacity={0.55}>
    {[-40, 0, 40].map((a) => {
      const r = (((dir === 1 ? 180 : 0) + a) * Math.PI) / 180;
      return <line key={a} x1={x + Math.cos(r) * 30} y1={y + Math.sin(r) * 30} x2={x + Math.cos(r) * 62} y2={y + Math.sin(r) * 62} />;
    })}
  </g>
);

/**
 * The dive splash: drops flung up either side of (x, y) on the puddle and
 * two ripple rings on the water. `gap` pushes every drop out sideways by that many px.
 */
export const DiveSplash: React.FC<{ x: number; y: number; s?: number; gap?: number }> = ({ x, y, s = 1, gap = 0 }) => (
  <g>
    {[
      [-1, 120, 60, 13],
      [-1, 165, 10, 10],
      [-1, 75, 120, 10],
      [1, 120, 60, 13],
      [1, 165, 10, 10],
      [1, 75, 120, 10],
      [-1, 30, 150, 8],
      [1, 30, 150, 8],
    ].map(([side, dx, dy, r], i) => (
      <Drop key={i} x={x + side * (dx * s + gap)} y={y - 20 * s - dy * s} r={r * s} tilt={side * (25 + dy * 0.25)} />
    ))}
  </g>
);

// --- the dive (pages 4 and 34) ---------------------------------------------

/** Puff's vapour outline, frozen (the rig's `puffBlob` at t = 0; local units, he faces +x). */
function puffOutline(r: number, squash: number): string {
  const N = 44;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const wob = 0.15 * Math.sin(3 * a) + 0.075 * Math.sin(5 * a) + 0.04 * Math.sin(7 * a);
    const back = (0.5 - 0.5 * Math.cos(a)) ** 1.7;
    const rr = r * (1 + wob) * (1 + 0.22 * back);
    const sy = squash * (1 - 0.26 * back);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * sy]);
  }
  const n = pts.length;
  const at = (i: number) => pts[((i % n) + n) % n];
  const f = (v: number) => v.toFixed(1);
  let d = `M ${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d} Z`;
}

/** Puff's curl off his crown (the rig's `curlTail` at t = 0). */
function puffCurl(): string {
  const cx = -24;
  const cy = -112;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const a = 0.16 * Math.PI + u * 1.5 * Math.PI;
    const rad = 47 - 35 * u;
    const w = (22 * (1 - u) ** 0.85 + 2) / 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    outer.push(`${(px + Math.cos(a) * w).toFixed(1)} ${(py + Math.sin(a) * w).toFixed(1)}`);
    inner.push(`${(px - Math.cos(a) * w).toFixed(1)} ${(py - Math.sin(a) * w).toFixed(1)}`);
  }
  inner.reverse();
  return `M ${outer[0]} L ${outer.slice(1).join(" L ")} L ${inner.join(" L ")} Z`;
}

/**
 * Puff going into the puddle head first: his own body (the rig's vapour
 * shape, fill, dashed edge, curl and wisps, at the books' 0.85 visibility)
 * tipped nose-down by `tilt` degrees, everything below the waterline cut
 * away, and his two little arms kicked up behind him. His face is under the
 * water, so it is not drawn. `flip` dives to the left. (x, y) = where his middle is (below the water);
 * `waterY` = the waterline; `s` = page px per rig unit (the books' Puff is 0.9).
 */
export const DivePuff: React.FC<{ x: number; y: number; waterY: number; s: number; tilt: number; flip?: boolean }> = ({ x, y, waterY, s, tilt, flip }) => {
  const f = flip ? -1 : 1;
  const id = `dive-cut-${Math.round(x)}-${Math.round(waterY)}`;
  const body = puffOutline(96, 0.9);
  // Arms: from the back of him, kicked out behind (rig arm weight and hands).
  const arms = [
    { d: "M -56 -62 Q -70 -96 -98 -124", hand: [-98, -124] },
    { d: "M -92 -18 Q -128 -26 -156 -58", hand: [-156, -58] },
  ];
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={0} y={0} width={1600} height={waterY} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${f * s} ${s})`}>
          {/* one wisp trailing behind him (up out of the water) */}
          <path d="M -128 24 q -40 8 -66 -10 q -20 -14 -36 -4" fill="none" stroke={kidTheme.airEdge} strokeWidth={8} strokeLinecap="round" opacity={0.55} />
          <path d={puffCurl()} fill={kidTheme.airEdge} opacity={0.88} />
          <path d={body} fill={kidTheme.air} opacity={0.92} />
          <path d={puffOutline(96 * 0.6, 0.88)} fill={kidTheme.airLight} opacity={0.6} transform="translate(-20 -16)" />
          <path
            d={body}
            fill="none"
            stroke={kidTheme.airEdge}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray="112 26 64 22 84 28"
            opacity={0.95}
          />
          <g opacity={0.95}>
            {arms.map((a, i) => (
              <g key={i}>
                <path d={a.d} stroke={kidTheme.airEdge} strokeWidth={17} strokeLinecap="round" fill="none" />
                <circle cx={a.hand[0]} cy={a.hand[1]} r={15} fill={kidTheme.airEdge} />
              </g>
            ))}
          </g>
        </g>
      </g>
      {/* kick marks beside each hand */}
      <g stroke={kidTheme.airEdge} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8}>
        {arms.map((a, i) => {
          const r = (tilt * Math.PI) / 180;
          const lx = f * a.hand[0];
          const hx = x + (lx * Math.cos(r) - a.hand[1] * Math.sin(r)) * s;
          const hy = y + (lx * Math.sin(r) + a.hand[1] * Math.cos(r)) * s;
          const side = (i === 0 ? 1 : -1) * f;
          return (
            <g key={i}>
              <path d={`M ${hx + side * 34} ${hy - 20} q ${side * 12} 14 ${side * 4} 30`} />
              <path d={`M ${hx + side * 52} ${hy - 30} q ${side * 16} 20 ${side * 6} 42`} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Ripple rings on the puddle round (x, y). */
export const Ripples: React.FC<{ x: number; y: number; rx: number; ry: number }> = ({ x, y, rx, ry }) => (
  <g fill="none" stroke="#ffffff" strokeLinecap="round" opacity={0.85}>
    <ellipse cx={x} cy={y} rx={rx * 0.55} ry={ry * 0.5} strokeWidth={5} />
    <ellipse cx={x} cy={y} rx={rx} ry={ry * 0.85} strokeWidth={4} strokeDasharray="30 22" />
  </g>
);

/** Short rising dashes under a bubble that is floating up (page 5). */
export const RiseDashes: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g stroke={BUBBLE_EDGE} strokeWidth={6} strokeLinecap="round" opacity={0.6}>
    <line x1={x - r * 0.45} y1={y + r * 1.25} x2={x - r * 0.45} y2={y + r * 1.75} />
    <line x1={x + r * 0.05} y1={y + r * 1.35} x2={x + r * 0.05} y2={y + r * 2.0} />
    <line x1={x + r * 0.5} y1={y + r * 1.25} x2={x + r * 0.5} y2={y + r * 1.7} />
  </g>
);

/** A dotted drift trail from `a` to `b` (the last bubble drifting toward Rock). */
export const DriftTrail: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; bow?: number }> = ({ a, b, bow = -60 }) => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 + bow;
  return (
    <path
      d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
      stroke={BUBBLE_EDGE}
      strokeWidth={7}
      strokeLinecap="round"
      strokeDasharray="0.1 26"
      fill="none"
      opacity={0.75}
    />
  );
};

/**
 * Puff holding his breath: two round full cheeks either side of his mouth
 * and the mouth pressed into a small tight line. Drawn over the rig's face
 * (m = PUFF.mouth(pose), k = his scale); his body is not reshaped.
 */
export const FullCheeks: React.FC<{ m: { x: number; y: number }; k: number }> = ({ m, k }) => (
  <g>
    {/* cover the rig's mouth with his face colour */}
    <ellipse cx={m.x} cy={m.y + 4 * k} rx={34 * k} ry={17 * k} fill={kidTheme.airLight} />
    {[-1, 1].map((s) => (
      <g key={s}>
        <circle cx={m.x + s * 52 * k} cy={m.y - 2 * k} r={27 * k} fill="#f7dbe6" stroke={kidTheme.airEdge} strokeWidth={4.5 * k} />
        <path
          d={`M ${m.x + s * 40 * k} ${m.y - 16 * k} Q ${m.x + s * 50 * k} ${m.y - 22 * k} ${m.x + s * 60 * k} ${m.y - 15 * k}`}
          stroke="#ffffff"
          strokeWidth={5 * k}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    ))}
    <path d={`M ${m.x - 14 * k} ${m.y + 2 * k} Q ${m.x} ${m.y - 3 * k} ${m.x + 14 * k} ${m.y + 2 * k}`} stroke={kidTheme.ink} strokeWidth={6 * k} strokeLinecap="round" fill="none" />
  </g>
);

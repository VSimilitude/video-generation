import React from "react";
import { kidInkOutline, kidTheme } from "../../lib/kid/theme";
import { BOOK_FONT, BOOK_WEIGHT_BOLD, DEFAULT_PAPER } from "../lib/frame";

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

/**
 * The little puff of air (inside a bubble, and let out of one): Puff's own
 * comma of vapour in miniature (round front, soft wing trailing left), pale
 * fill and his edge colour, no face. (x, y) = centre, w = width. `strong` =
 * fully opaque with a heavier edge (close-ups, the wisp).
 */
export const TinyPuff: React.FC<{ x: number; y: number; w: number; opacity?: number; strong?: boolean }> = ({ x, y, w, opacity = 0.85, strong }) => {
  // puffOutline(96) spans about 230 units across
  const k = w / 230;
  const sw = Math.max(strong ? 4 : 2.5, w * (strong ? 0.07 : 0.055)) / k;
  return (
    <g opacity={strong ? 1 : opacity} transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={puffOutline(96, 0.9)} fill={kidTheme.airLight} stroke={kidTheme.airEdge} strokeWidth={sw} strokeLinejoin="round" />
      <path d={puffOutline(52, 0.85)} fill="#ffffff" opacity={0.8} transform="translate(26 -18)" />
    </g>
  );
};

/**
 * The little puff let out of a popped bubble: the same tiny puff, rising on
 * a curly trail from (x, y) (where the bubble was). `s` = size (1 ≈ 90 px
 * puff); `dir` = which way the trail curls.
 */
export const Wisp: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1 }> = ({ x, y, s = 1, dir = 1 }) => {
  const k = s;
  const top = { x: x + dir * 40 * k, y: y - 150 * k };
  const trail = `M ${x} ${y} C ${x - dir * 40 * k} ${y - 40 * k} ${x + dir * 50 * k} ${y - 70 * k} ${x + dir * 10 * k} ${y - 100 * k}`;
  return (
    <g>
      <path d={trail} fill="none" stroke={kidTheme.airEdge} strokeWidth={Math.max(5, 9 * k)} strokeLinecap="round" strokeDasharray={`${18 * k} ${14 * k}`} />
      <TinyPuff x={top.x} y={top.y} w={90 * k} strong />
      {/* little rising ticks either side */}
      <g stroke={kidTheme.airEdge} strokeWidth={Math.max(4, 6 * k)} strokeLinecap="round" opacity={0.8}>
        <line x1={top.x - 68 * k} y1={top.y + 10 * k} x2={top.x - 68 * k} y2={top.y - 22 * k} />
        <line x1={top.x + 68 * k} y1={top.y + 18 * k} x2={top.x + 68 * k} y2={top.y - 14 * k} />
      </g>
    </g>
  );
};

/** A tear on a cheek: (x, y) = the tear's round bottom, `s` ≈ 1 for a 30 px tear. */
export const Tear: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <Drop x={x} y={y} r={11 * s} />;

/**
 * A floating bubble: clear, with a pale blue edge, one bright highlight and
 * a tiny puff of air inside. Round, never squashed. `puff` scales the
 * puff inside (1 = small; > 1 bigger and fully opaque, for close-ups).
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
      <TinyPuff x={x + r * 0.06} y={y + r * 0.22} w={r * 0.62 * puff} opacity={0.85} strong={puff > 1} />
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

/** A rounder vapour outline (his body without the trailing wing): gentle scallops on a near-circle. */
function roundPuff(r: number, squash: number): string {
  const N = 40;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = r * (1 + 0.035 * Math.sin(5 * a + 0.6) + 0.02 * Math.sin(7 * a));
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * squash]);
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

/**
 * A crown of splashed water standing up round whatever went in at (x, y)
 * (the waterline): a ring of rounded points in front, `w` wide, `h` tall,
 * with soap foam dots along its foot. Drawn OVER the diver, it hides where
 * he is cut off at the water.
 */
export const SplashCrown: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  // rounded lobes (water, not teeth): each lobe a fat arc between two dips
  const n = 5;
  let d = `M ${x - w / 2} ${y + 14} L ${x - w / 2} ${y - h * 0.25}`;
  for (let i = 0; i < n; i++) {
    const x1 = x - w / 2 + ((i + 1) / n) * w;
    const ph = h * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.9 + 0.7)));
    const lw = w / n / 2;
    d += ` A ${lw} ${ph * 0.75} 0 0 1 ${x1} ${y - h * 0.25}`;
  }
  d += ` L ${x + w / 2} ${y + 14} Q ${x} ${y + 34} ${x - w / 2} ${y + 14} Z`;
  return (
    <g>
      <path d={d} fill={WATER} fillOpacity={0.92} stroke={WATER_EDGE} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${x - w * 0.36} ${y - h * 0.12} Q ${x - w * 0.3} ${y - h * 0.45} ${x - w * 0.22} ${y - h * 0.55}`} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.85} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={x - w / 2 + 10 + (i / 8) * (w - 20)} cy={y + 18 + 6 * Math.sin(i * 2.1)} r={9 + 5 * Math.abs(Math.sin(i * 1.3))} fill="#ffffff" stroke="#9cc6e3" strokeWidth={3} />
      ))}
    </g>
  );
};

/**
 * Puff going into the puddle head first (pages 4 and 35): his round back end
 * standing up out of the soapy water on a slant (his own vapour shape, fill,
 * solid outline and streaming dashed edge), his two little arms (the rig's
 * arm weight and ball hands) sticking up together out of the top of him and
 * kicking, like legs, and speed lines above him streaming down into the
 * water along his slant. His face (and crown curl) are under the water.
 * (x, waterY) = where he goes in; s = page px per rig unit; `tilt` = degrees
 * his back end leans off upright.
 */
export const DiveBackEnd: React.FC<{ x: number; waterY: number; s: number; flip?: boolean; tilt?: number }> = ({ x, waterY, s, flip, tilt = 24 }) => {
  const f = flip ? -1 : 1;
  const id = `dive-back-${Math.round(x)}-${Math.round(waterY)}`;
  // an oval of him, long along his slant, half in the water
  const R = 92;
  const body = roundPuff(R, 0.55);
  // how far his middle is under the waterline (R - sink of him sticks out)
  const sink = 4;
  const top = -(R - sink);
  const arm = (side: 1 | -1) => {
    // out of the top of him, up and a little apart, a bend at the elbow: kicking
    const sx = side * 20;
    const sy = top + 14;
    return {
      d: `M ${sx} ${sy} Q ${sx + side * 4} ${sy - 30} ${sx + side * 16} ${sy - 56}`,
      hand: [sx + side * 16, sy - 56] as [number, number],
    };
  };
  const arms = [arm(-1), arm(1)];
  return (
    <g transform={`translate(${x} ${waterY}) scale(${f * s} ${s})`}>
      <defs>
        <clipPath id={id}>
          <rect x={-400} y={-400} width={800} height={400} />
        </clipPath>
      </defs>
      <g transform={`rotate(${tilt})`}>
        {/* speed lines above him, streaming down into the water */}
        <g stroke={kidTheme.airEdge} strokeWidth={6} strokeLinecap="round" opacity={0.75}>
          <line x1={-68} y1={top + 30} x2={-68} y2={top - 50} />
          <line x1={-96} y1={top + 70} x2={-96} y2={top + 10} />
          <line x1={68} y1={top + 30} x2={68} y2={top - 30} />
        </g>
        {arms.map((a, i) => (
          <g key={i}>
            {/* his own arms: pale (the rig's edge colour, see-through), blue hands */}
            <path d={a.d} stroke={kidTheme.airEdge} strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.45} />
            <circle cx={a.hand[0]} cy={a.hand[1]} r={13} fill={kidTheme.airEdge} />
          </g>
        ))}
        {/* kick marks beside each hand */}
        <g stroke={kidTheme.airEdge} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.85}>
          {arms.map((a, i) => {
            const side = i === 0 ? -1 : 1;
            const [hx, hy] = a.hand;
            return (
              <g key={i}>
                <path d={`M ${hx + side * 18} ${hy - 4} q ${side * 10} 10 ${side * 4} 24`} />
                <path d={`M ${hx + side * 32} ${hy - 12} q ${side * 14} 14 ${side * 6} 34`} />
              </g>
            );
          })}
        </g>
      </g>
      <g clipPath={`url(#${id})`}>
        <g transform={`rotate(${tilt}) rotate(-90) translate(${-sink} 0)`}>
          <path d={body} fill={kidTheme.air} opacity={0.95} />
          <path d={roundPuff(44, 0.6)} fill={kidTheme.airLight} opacity={0.7} transform="translate(40 -12)" />
          {/* his normal broken vapour edge (as the rig draws it), no solid outline */}
          <path d={body} fill="none" stroke={kidTheme.airEdge} strokeWidth={10} strokeLinecap="round" strokeDasharray="112 26 64 22 84 28" opacity={0.7} />
        </g>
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

/**
 * Shake lines on ONE side of a character (the kit's ShakeLines draws both):
 * on the wide set Blue stands right beside Drip, and his left-hand lines
 * fell across her arm. Same spacing, weight and opacity as the kit's.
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

// --- lettering with a plain "B" ------------------------------------------------
//
// Fredoka's "B" (Bold and SemiBold alike) joins its two counters into one
// bracket-shaped hole, so under an ink ring it reads as a boxed "E". This
// book's title and BLOOP draw each "B" as an SVG letter of the same size and
// weight with two separate counters, inked inside like every other letter's
// (an ink band round each counter, a little paper in the middle, as in the "o").

/** Glyph box in 1/100 em: Fredoka Bold's cap height (0.68 em), a "B"'s advance (0.63 em). */
const B_W = 63;
const B_H = 68;
const B_OUTER =
  "M 5 9 Q 5 0 14 0 H 34 C 49 0 56 8 56 18 C 56 25 52 30 47 32 C 54 35 59 41 59 50 C 59 61 51 68 37 68 H 14 Q 5 68 5 59 Z";
const B_COUNTERS = [
  { x: 20, y: 12, w: 19, h: 14 },
  { x: 20, y: 38, w: 22, h: 17 },
];

const SvgB: React.FC<{ size: number; color: string; ring: number; spacing: number }> = ({ size, color, ring, spacing }) => {
  const u = size / 100; // px per glyph unit
  const r = ring / u; // ring in glyph units
  return (
    <svg
      width={B_W * u}
      height={B_H * u}
      viewBox={`0 0 ${B_W} ${B_H}`}
      style={{ display: "inline-block", verticalAlign: "baseline", overflow: "visible", marginRight: spacing }}
      aria-hidden
    >
      {ring > 0 ? <path d={B_OUTER} fill={kidTheme.ink} stroke={kidTheme.ink} strokeWidth={2 * r} strokeLinejoin="round" /> : null}
      <path d={B_OUTER} fill={color} />
      {B_COUNTERS.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={Math.min(c.w, c.h) / 2} fill={ring > 0 ? kidTheme.ink : DEFAULT_PAPER} />
          {ring > 0 && c.w > 2 * r && c.h > 2 * r ? (
            <rect x={c.x + r} y={c.y + r} width={c.w - 2 * r} height={c.h - 2 * r} rx={Math.max(0, Math.min(c.w, c.h) / 2 - r)} fill={DEFAULT_PAPER} />
          ) : null}
        </g>
      ))}
    </svg>
  );
};

const softB = (text: string, size: number, color: string, ring: number, spacing: number): React.ReactNode =>
  [...text].map((c, i) =>
    c === "B" ? <SvgB key={i} size={size} color={color} ring={ring} spacing={spacing} /> : <React.Fragment key={i}>{c}</React.Fragment>,
  );

/** The kit's `Lettering` (one line), with a plain "B". */
export const TitleB: React.FC<{ text: string; x: number; y: number; size: number; color: string; ring: number }> = ({ text, x, y, size, color, ring }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: "translate(-50%, 0)",
      fontFamily: BOOK_FONT,
      fontWeight: BOOK_WEIGHT_BOLD,
      fontSize: size,
      lineHeight: 1.08,
      letterSpacing: size * 0.02,
      color,
      textShadow: kidInkOutline(ring),
      textAlign: "center",
      whiteSpace: "nowrap",
    }}
  >
    {softB(text, size, color, ring, size * 0.02)}
  </div>
);

/** The kit's `SoundWord`, with a plain "B" (draw it in `html`; the page's own sound word is kept, unseen, for book.json). */
export const SoundB: React.FC<{ text: string; x: number; y: number; size: number; rotate?: number; color?: string; ring?: number }> = ({
  text,
  x,
  y,
  size,
  rotate = 0,
  color = kidTheme.water,
  ring = 7,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
      fontFamily: BOOK_FONT,
      fontWeight: BOOK_WEIGHT_BOLD,
      fontSize: size,
      letterSpacing: 4,
      color,
      textShadow: ring > 0 ? kidInkOutline(ring, kidTheme.ink) : undefined,
      whiteSpace: "nowrap",
      lineHeight: 1,
    }}
  >
    {softB(text, size, color, ring, 4)}
  </div>
);

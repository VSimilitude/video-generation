import React from "react";
import { CuteFace, Soft, type Light, type Mood } from "../../lib/cute/cast";

// The two new bodies of "One Question for Flash". Crackle comes in two kinds:
// gold plus (the ground, Rodney) and violet minus (the cloud, Flash).
export const PLUS = "#ffd45e", MINUS = "#b9a2ff";
export type Pt = [number, number];
const line = (p: Pt[]) => p.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");

/** One dot of crackle, marked with its kind. */
export const Crackle: React.FC<{ kind: "plus" | "minus"; x: number; y: number; r?: number; o?: number }> = ({ kind, x, y, r = 15, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r * 1.7} fill={kind === "plus" ? PLUS : MINUS} opacity={0.2} />
    <circle r={r} fill={kind === "plus" ? PLUS : MINUS} />
    <path d={`M ${-r * 0.52} 0 H ${r * 0.52}${kind === "plus" ? ` M 0 ${-r * 0.52} V ${r * 0.52}` : ""}`} stroke={kind === "plus" ? "#7a4a10" : "#33246e"} strokeWidth={r * 0.32} strokeLinecap="round" />
  </g>
);

/** The way she has felt out so far: dim, soft, one bend per step. */
export const StepPath: React.FC<{ pts: Pt[]; k?: number; w?: number }> = ({ pts, k = 1, w = 11 }) => (
  <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={k}>
    <path d={line(pts)} stroke="#8f74ff" strokeWidth={w * 4.4} opacity={0.16} />
    <path d={line(pts)} stroke="#a58cff" strokeWidth={w * 2} opacity={0.38} />
    <path d={line(pts)} stroke="#e4d9ff" strokeWidth={w * 0.8} opacity={0.92} />
    {pts.slice(1, -1).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={w * 0.95} fill="#efe8ff" stroke="none" />)}
  </g>
);

/** A spark hand: five little forks from the wrist at 0,0, reaching along +x. */
export const SparkHand: React.FC<{ color: string; core: string; s?: number; wag?: number }> = ({ color, core, s = 1, wag = 0 }) => {
  const fingers = [[-62, 50], [-29, 72], [0, 82], [29, 72], [64, 48]].map(([a, l], i) => {
    const t = ((a + Math.sin(wag + i) * 4) * Math.PI) / 180, c = Math.cos(t), q = Math.sin(t), n = i % 2 ? 7 : -7;
    return `M 0 0 L ${c * l * 0.55 - q * n} ${q * l * 0.55 + c * n} L ${c * l} ${q * l}`;
  });
  return (
    <g transform={`scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {fingers.map((d, i) => <path key={i} d={d} stroke={color} strokeWidth={26} opacity={0.3} />)}
      {fingers.map((d, i) => <path key={i} d={d} stroke={color} strokeWidth={14} />)}
      {fingers.map((d, i) => <path key={i} d={d} stroke={core} strokeWidth={6} />)}
      <circle r={14} fill={core} stroke={color} strokeWidth={6} />
    </g>
  );
};

/** Flash in slow time: small, soft, violet, like a lamp not yet switched on. Radius about 80. */
export const FlashArt: React.FC<{ id: string; light: Light; mood?: Mood }> = ({ id, light, mood }) => (
  <g>
    <defs><radialGradient id={`${id}h`}><stop offset=".25" stopColor="#b79cff" stopOpacity=".6" /><stop offset="1" stopColor="#b79cff" stopOpacity="0" /></radialGradient></defs>
    <circle r={190} fill={`url(#${id}h)`} />
    {/* her curl: a little bolt */}
    <path d="M 6 -66 L 34 -100 L 16 -106 L 46 -142 L 40 -114 L 58 -108 L 26 -64 Z" fill="#f3ecff" stroke="#a58cff" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke" />
    <Soft id={id} size={86} light={{ ...light, k: 0.5 }} fill="#cdbbff" d="M -84 6 C -86 -44 -50 -78 0 -78 C 52 -78 90 -42 84 6 Q 82 32 66 48 C 36 84 -36 84 -66 50 Q -82 32 -84 6 Z">
      <ellipse cx={-34} cy={-42} rx={11} ry={20} transform="rotate(42 -34 -42)" fill="#fff" opacity={0.8} />
      {([[-2, -46], [48, -30], [-52, 44], [2, 60], [50, 42]] as Pt[]).map(([x, y], i) => <path key={i} d={`M ${x - 8} ${y} h 16`} stroke="#7a5fd6" strokeWidth={6} strokeLinecap="round" />)}
    </Soft>
    <CuteFace y={2} gap={34} r={16} blush="#ff9fd0" ink="#2f2263" mood={mood} />
  </g>
);

/** Rodney: a round metal head with a bow tie, 0,0 at the middle of his face. The pole is the set's. */
export const RodneyArt: React.FC<{ id: string; light: Light; mood?: Mood; tie?: number }> = ({ id, light, mood, tie = 0 }) => (
  <g>
    <path d="M 0 -92 V -150" stroke="#8b93b8" strokeWidth={20} strokeLinecap="round" /><path d="M -4 -94 V -148" stroke="#dfe6ff" strokeWidth={6} strokeLinecap="round" />
    <Soft id={id} size={100} light={light} fill="#c3cce6" d="M 0 -104 C 62 -104 106 -60 106 0 C 106 60 62 102 0 102 C -62 102 -106 60 -106 0 C -106 -60 -62 -104 0 -104 Z">
      <path d="M -108 -58 Q 0 -96 108 -58" stroke="#8f98bf" strokeWidth={8} fill="none" opacity={0.7} />
      {[-62, 0, 62].map((x) => <circle key={x} cx={x} cy={-82 + Math.abs(x) * 0.17} r={5} fill="#8089b2" />)}
      <ellipse cx={-52} cy={-34} rx={12} ry={25} transform="rotate(36 -52 -34)" fill="#fff" opacity={0.8} />
    </Soft>
    <CuteFace y={14} gap={42} r={19} blush="#ff9fae" ink="#2b2a4e" mood={mood} />
    <g transform={`translate(0 116) rotate(${tie})`}>
      <path d="M 0 0 C -22 -30 -64 -34 -60 0 C -64 34 -22 30 0 0 C 22 -30 64 -34 60 0 C 64 34 22 30 0 0 Z" fill="#e8475f" stroke="#a82a48" strokeWidth={5} strokeLinejoin="round" />
      <circle r={13} fill="#c23552" />
    </g>
  </g>
);

// --- Flash as a thick classic bolt -----------------------------------------

/** One bend of a bolt: where it is and half how thick it is there (0 = the tip). */
export type Bend = [number, number, number];
/** The bolt's outline, corners softened by `r`. `axis` is the way its thickness runs. */
export function boltPath(p: Bend[], axis: "x" | "y" = "x", r = 15): string {
  const off = (b: Bend, s: number): Pt => (axis === "x" ? [b[0] + s * b[2], b[1]] : [b[0], b[1] + s * b[2]]);
  const tip = p[p.length - 1][2] === 0;
  const poly = [...p.map((b) => off(b, -1)), ...(tip ? p.slice(0, -1) : p).slice().reverse().map((b) => off(b, 1))];
  return poly.map((c, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length];
    const cut = (q: Pt): string => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1, k = Math.min(r, d * 0.42) / d; return `${(c[0] + (q[0] - c[0]) * k).toFixed(1)} ${(c[1] + (q[1] - c[1]) * k).toFixed(1)}`; };
    return `${i ? "L" : "M"} ${cut(a)} Q ${c[0]} ${c[1]} ${cut(b)}`;
  }).join(" ") + " Z";
}

/**
 * Flash before the touch: one see-through body however many ways she forks.
 * `parts` are outlines from boltPath in stage coordinates; box is what they cover.
 */
export const DimBolt: React.FC<{ id: string; parts: string[]; box: [number, number, number, number]; light: Light; minus?: [number, number, number][]; children?: React.ReactNode }> = ({ id, parts, box: [x, y, w, h], light, minus = [], children }) => {
  const all = (p: React.SVGProps<SVGPathElement>) => parts.map((d, i) => <path key={i} d={d} strokeLinejoin="round" {...p} />);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1={x + w} y1={y} x2={x} y2={y + h}><stop offset="0" stopColor="#7f74d8" /><stop offset=".55" stopColor="#a195ef" /><stop offset="1" stopColor="#c9c6ff" /></linearGradient>
        <clipPath id={`${id}c`}>{all({})}</clipPath>
        <filter id={`${id}g`} filterUnits="userSpaceOnUse" x={x - 160} y={y - 160} width={w + 320} height={h + 320}><feGaussianBlur stdDeviation={26} /></filter>
        <filter id={`${id}s`} filterUnits="userSpaceOnUse" x={x - 60} y={y - 60} width={w + 120} height={h + 120}><feGaussianBlur stdDeviation={9} /></filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={x - 60} y={y - 60} width={w + 120} height={h + 120}><rect x={x - 60} y={y - 60} width={w + 120} height={h + 120} fill="#fff" /><g transform={`translate(${light.x * 20} ${light.y * 20})`} filter={`url(#${id}s)`}>{all({ fill: "#000" })}</g></mask>
      </defs>
      <g filter={`url(#${id}g)`} opacity={0.55}>{all({ fill: "#8f9dff", stroke: "#8f9dff", strokeWidth: 26 })}</g>
      <g opacity={0.9}>
        {all({ fill: "none", stroke: "#c3d4ff", strokeWidth: 10 })}
        {all({ fill: `url(#${id}f)` })}
        <g clipPath={`url(#${id}c)`}>
          <rect x={x - 60} y={y - 60} width={w + 120} height={h + 120} fill="#40359a" opacity={0.55} mask={`url(#${id}m)`} />
          <g filter={`url(#${id}s)`} opacity={0.45}>{parts.length ? <g transform={`translate(${light.x * -5} ${light.y * -5})`}><path d={parts[parts.length - 2] ?? parts[0]} fill="none" stroke="#eef5ff" strokeWidth={12} /></g> : null}</g>
        </g>
      </g>
      {minus.map(([a, b, r], i) => <path key={i} d={`M ${a - r} ${b} h ${r * 2}`} stroke="#5a4bbd" strokeWidth={r * 0.72} strokeLinecap="round" opacity={0.8} />)}
      {children}
    </g>
  );
};

/** A puff's outline: round, with a few soft bumps. */
export const puffPath = (r: number, seed: number) => {
  const n = 40, p = Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * Math.PI * 2, k = r * (1 + 0.03 * Math.cos(2 * a + seed) + 0.022 * Math.cos(3 * a + seed * 2.3)); return [Math.cos(a) * k * 1.04, Math.sin(a) * k * 0.95]; });
  return p.map((q, i) => { const m = p[(i + 1) % n]; return `${i ? "" : `M ${(p[n - 1][0] + q[0]) / 2} ${(p[n - 1][1] + q[1]) / 2} `}Q ${q[0]} ${q[1]} ${(q[0] + m[0]) / 2} ${(q[1] + m[1]) / 2}`; }).join(" ") + " Z";
};
/** One puff of the air. `lit` 0..1 fills it with light from below, like a bulb coming on. */
export const AirPuffArt: React.FC<{ id: string; d: string; r: number; light: Light; lit?: number; dim?: boolean; mood?: Mood }> = ({ id, d, r, light, lit = 0, dim = false, mood }) => (
  <g>
    <defs>
      <radialGradient id={`${id}h`}><stop offset=".35" stopColor="#bfe2ff" stopOpacity=".85" /><stop offset="1" stopColor="#7db8ff" stopOpacity="0" /></radialGradient>
      <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1="0" y1={r} x2="0" y2={-r}><stop offset={Math.max(0, lit - 0.16)} stopColor="#f6fbff" /><stop offset={Math.min(1, lit + 0.16)} stopColor="#f6fbff" stopOpacity={lit >= 1 ? 1 : 0} /></linearGradient>
    </defs>
    {lit > 0.05 ? <circle r={r * 1.75} cy={(1 - lit) * r * 0.7} fill={`url(#${id}h)`} opacity={lit} /> : null}
    <path d={`M ${r * 0.1} ${-r * 0.86} C ${r * 0.02} ${-r * 1.24} ${r * 0.52} ${-r * 1.34} ${r * 0.5} ${-r * 1.08} C ${r * 0.48} ${-r * 0.94} ${r * 0.28} ${-r * 0.98} ${r * 0.33} ${-r * 1.1}`} fill="none" stroke={lit > 0.9 ? "#8cc4ff" : dim ? "#a99fee" : "#8fc3d2"} strokeWidth={r * 0.1} strokeLinecap="round" />
    <Soft id={id} size={r} light={{ ...light, k: lit >= 1 ? 0.3 : 0.7, shade: lit >= 1 ? "#6fb0ff" : light.shade }} fill={dim ? "#8f86d6" : "#bfe6ec"} d={d}>
      <path d={d} fill={`url(#${id}l)`} opacity={lit > 0 ? 1 : 0} />
      <ellipse cx={-r * 0.42} cy={-r * 0.5} rx={r * 0.11} ry={r * 0.22} transform={`rotate(48 ${-r * 0.42} ${-r * 0.5})`} fill="#fff" opacity={0.75} />
    </Soft>
    <path d={d} fill="none" stroke={lit > 0.5 ? "#8cc4ff" : dim ? "#6b60bd" : "#8fc3d2"} strokeWidth={r * 0.06} strokeLinejoin="round" opacity={0.85} />
    <CuteFace y={-r * 0.02} gap={r * 0.36} r={r * 0.165} blush="#ff9fb8" ink={lit > 0.5 ? "#24427c" : "#2f2a63"} mood={mood} />
  </g>
);

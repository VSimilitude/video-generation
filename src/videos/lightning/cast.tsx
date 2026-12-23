import React from "react";
import { CuteFace, Soft, type Light, type Mood } from "../../lib/cute/cast";

// The two new bodies of "One Question for Flash". Crackle comes in two kinds:
// warm pink plus (the ground, Rodney) and violet minus (the cloud, Flash). Gold is Flash's edge.
export const PLUS = "#ff9ab8", MINUS = "#b9a2ff";
export type Pt = [number, number];
const line = (p: Pt[]) => p.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");

/** One dot of crackle, marked with its kind. */
export const Crackle: React.FC<{ kind: "plus" | "minus"; x: number; y: number; r?: number; o?: number }> = ({ kind, x, y, r = 15, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r * 1.7} fill={kind === "plus" ? PLUS : MINUS} opacity={0.2} />
    <circle r={r} fill={kind === "plus" ? PLUS : MINUS} />
    <path d={`M ${-r * 0.52} 0 H ${r * 0.52}${kind === "plus" ? ` M 0 ${-r * 0.52} V ${r * 0.52}` : ""}`} stroke={kind === "plus" ? "#7d1f4c" : "#33246e"} strokeWidth={r * 0.32} strokeLinecap="round" />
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

// --- Puff, redrawn as a puff of AIR: three candidates ----------------------

export type AirState = "air" | "dim" | "lit";
const AIR: Record<AirState, { body: string; core: string; edge: string; line: string; ink: string; blush: string; o: number }> = {
  air: { body: "#bfe9ef", core: "#f1fcff", edge: "#e2f8fb", line: "#9fdbe6", ink: "#2b3a66", blush: "#ff9bb6", o: 0.62 },
  dim: { body: "#8d84d8", core: "#aaa2e8", edge: "#bdb5f3", line: "#a59cec", ink: "#2a2360", blush: "#e08fc4", o: 0.5 },
  lit: { body: "#cfe8ff", core: "#ffffff", edge: "#ffffff", line: "#bfe0ff", ink: "#1f3f7c", blush: "#ffa6bd", o: 0.95 },
};
/** A tapering ribbon along a curve: `at` gives the middle, `w` half the width, u 0..1. */
const ribbon = (at: (u: number) => Pt, w: (u: number) => number, n = 60) => {
  const a: string[] = [], b: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = at(u), q = at(Math.min(1, u + 0.004)), o = at(Math.max(0, u - 0.004));
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, k = Math.max(0.6, w(u));
    a.push(`${(p[0] - (dy / l) * k).toFixed(1)} ${(p[1] + (dx / l) * k).toFixed(1)}`);
    b.push(`${(p[0] + (dy / l) * k).toFixed(1)} ${(p[1] - (dx / l) * k).toFixed(1)}`);
  }
  return `M ${a.join(" L ")} L ${b.reverse().join(" L ")} Z`;
};
const swell = (u: number, max: number, peak = 0.55) => max * Math.pow(Math.sin(Math.PI * Math.pow(u, Math.log(0.5) / Math.log(peak))), 0.8);
/** A gust: along a line, then curling over at the end. dir -1 curls up, 1 down. */
const gust = (x0: number, x1: number, y: number, r: number, dir: 1 | -1, bow = 0) => (u: number): Pt => {
  const s = 0.6;
  if (u < s) { const k = u / s; return [x0 + (x1 - x0) * k, y + Math.sin(k * Math.PI) * bow]; }
  const k = (u - s) / (1 - s), a = -dir * (Math.PI / 2) + dir * k * Math.PI * 1.55, rr = r * (1 - 0.45 * k);
  return [x1 + Math.cos(a) * rr, y + dir * r + Math.sin(a) * rr];
};
/** The vapour of the old Puff: lobed, with a wing swept back to the left. */
const vapour = (r: number, t: number, wing = 0.62) => {
  const p = Array.from({ length: 48 }, (_, i): Pt => {
    const a = (i / 48) * Math.PI * 2, back = Math.pow(0.5 - 0.5 * Math.cos(a), 1.7);
    const k = r * (1 + 0.1 * Math.sin(3 * a + t) + 0.045 * Math.sin(4 * a - t * 0.7)) * (1 + wing * back);
    return [Math.cos(a) * k, Math.sin(a) * k * 0.86 * (1 - 0.52 * back) + back * r * 0.16];
  });
  return p.map((q, i) => { const m = p[(i + 1) % 48], z = p[47]; return `${i ? "" : `M ${(z[0] + q[0]) / 2} ${(z[1] + q[1]) / 2} `}Q ${q[0]} ${q[1]} ${(q[0] + m[0]) / 2} ${(q[1] + m[1]) / 2}`; }).join(" ") + " Z";
};
type PuffLook = { id: string; state: AirState; mood?: Mood; t?: number; /** 0..1, how pink. */ cheeks?: number; /** One brow up and a lopsided grin. */ cheeky?: boolean };
/** Puff's cheeky face: the cute kit's eyes, one brow cocked, the grin running up one side. */
const CheekyFace: React.FC<{ gap: number; r: number; ink: string; mood?: Mood }> = ({ gap, r, ink, mood = {} }) => {
  const [lx, ly] = mood.look ?? [0, 0], o = mood.open ?? 0;
  return (
    <g transform={`translate(${lx * r * 0.45} ${ly * r * 0.4})`}>
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * gap} 0)`}>
          {mood.shut ? <path d={`M ${-r * 0.8} 0 Q 0 ${r * 0.85} ${r * 0.8} 0`} fill="none" stroke={ink} strokeWidth={r * 0.3} strokeLinecap="round" /> : <><ellipse rx={r * 0.82} ry={r * 0.94} fill={ink} /><ellipse cx={-r * 0.22 + lx * r * 0.18} cy={-r * 0.36} rx={r * 0.3} ry={r * 0.33} fill="#fff" /><circle cx={r * 0.27} cy={r * 0.36} r={r * 0.14} fill="#fff" opacity={0.85} /></>}
          <path d={k < 0 ? `M ${-r * 0.75} ${-r * 1.42} q ${r * 0.75} ${-r * 0.2} ${r * 1.5} ${r * 0.12}` : `M ${-r * 0.75} ${-r * 1.75} q ${r * 0.8} ${-r * 0.75} ${r * 1.5} ${r * 0.05}`} fill="none" stroke={ink} strokeWidth={r * 0.24} strokeLinecap="round" />
        </g>
      ))}
      {o > 0.05 ? <path d={`M ${-r * 0.75} ${r * 0.92} Q ${r * 0.2} ${r * 1.12} ${r * 1.1} ${r * 0.5} Q ${r * 1.05} ${r * (1.3 + o)} ${r * 0.15} ${r * (1.35 + o)} Q ${-r * 0.6} ${r * (1.3 + o * 0.7)} ${-r * 0.75} ${r * 0.92} Z`} fill="#7a2f45" stroke={ink} strokeWidth={r * 0.14} strokeLinejoin="round" /> : <path d={`M ${-r * 0.7} ${r * 0.98} Q ${r * 0.35} ${r * 1.6} ${r * 1.05} ${r * 0.62}`} fill="none" stroke={ink} strokeWidth={r * 0.22} strokeLinecap="round" />}
    </g>
  );
};
const PuffShell: React.FC<React.PropsWithChildren<PuffLook & { face?: Pt; gap?: number; r?: number }>> = ({ id, state, mood, children, cheeks = 1, cheeky = false, face = [0, 0], gap = 35, r = 17 }) => {
  const c = AIR[state];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}b`}><stop offset="0" stopColor={c.core} stopOpacity={Math.min(1, c.o + 0.3)} /><stop offset=".55" stopColor={c.body} stopOpacity={c.o} /><stop offset="1" stopColor={c.body} stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}h`}><stop offset=".2" stopColor="#a9d6ff" stopOpacity=".9" /><stop offset="1" stopColor="#7db8ff" stopOpacity="0" /></radialGradient>
        <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={2} /></filter>
        <filter id={`${id}v`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7} /></filter>
      </defs>
      {state === "lit" ? <circle r={210} fill={`url(#${id}h)`} /> : null}
      {children}
      <ellipse cx={face[0]} cy={face[1] + 6} rx={74} ry={52} fill={c.core} opacity={state === "dim" ? 0.45 : 0.8} filter={`url(#${id}v)`} />
      <g transform={`translate(${face[0]} ${face[1]})`}>{cheeky ? <>{cheeks > 0 ? [-1, 1].map((k) => <ellipse key={k} cx={k * gap * 1.5} cy={r * 1.35} rx={r * 0.85} ry={r * 0.52} fill={c.blush} opacity={0.6 * cheeks} />) : null}<CheekyFace gap={gap} r={r} ink={c.ink} mood={mood} /></> : <CuteFace gap={gap} r={r} blush={c.blush + Math.round(cheeks * 255).toString(16).padStart(2, "0")} ink={c.ink} mood={mood} />}</g>
    </g>
  );
};
/** A: a gust. Streams of air run through him and curl over; the face rides in front. */
export const PuffGust: React.FC<PuffLook> = (p) => {
  const c = AIR[p.state], w = Math.sin(p.t ?? 0) * 5;
  return (
    <PuffShell {...p} face={[14, 0]}>
      <ellipse rx={150} ry={98} fill={`url(#${p.id}b)`} />
      <g filter={`url(#${p.id}s)`}>
        <path d={ribbon(gust(-190, 50, -56, 40, -1, 10 + w), (u) => swell(u, 15))} fill={c.edge} opacity={0.95} />
        <path d={ribbon(gust(-150, 66, 60, 32, 1, -8 - w), (u) => swell(u, 13))} fill={c.edge} opacity={0.9} />
        <path d={ribbon((u) => [-215 + u * 130, 2 + Math.sin(u * 5) * 9], (u) => swell(u, 9))} fill={c.line} opacity={0.9} />
        <path d={ribbon((u) => [-176 + u * 90, 32 + Math.sin(u * 4 + 1) * 7], (u) => swell(u, 6))} fill={c.line} opacity={0.7} />
      </g>
    </PuffShell>
  );
};
/** B: one breath, curled round itself. A single ribbon with a long tail. */
export const PuffSwirl: React.FC<PuffLook> = (p) => {
  const c = AIR[p.state];
  const coil = (k: number, turn: number) => (u: number): Pt => {
    const a = ((158 - u * turn) * Math.PI) / 180, r = 98 * k + 128 * Math.pow(Math.max(0, 1 - u * 3.4), 1.6) - 26 * u;
    return [Math.cos(a) * r * 1.08, Math.sin(a) * r * 0.92];
  };
  return (
    <PuffShell {...p}>
      <ellipse rx={118} ry={102} fill={`url(#${p.id}b)`} />
      <g filter={`url(#${p.id}s)`}>
        <path d={ribbon(coil(1, 430), (u) => swell(u, 20, 0.45), 110)} fill={c.edge} opacity={0.95} />
        <path d={ribbon(coil(1.24, 250), (u) => swell(u, 7, 0.5), 90)} fill={c.line} opacity={0.75} />
      </g>
    </PuffShell>
  );
};
/**
 * Puff, one body with two shapes: `rush` 0 = air sitting still, curled up in a loose
 * swirl; 1 = air in a hurry, stretched into a gust. The same ribbons do both, so he
 * uncurls. Two small curls of air are his hands; `wave` lifts the right one.
 */
export const PuffArt: React.FC<PuffLook & { rush?: number; wave?: number }> = (p) => {
  const c = AIR[p.state], t = p.t ?? 0, k = Math.min(1, Math.max(0, p.rush ?? 0));
  const mix = (A: (u: number) => Pt, B: (u: number) => Pt) => (u: number): Pt => { const a = A(u), b = B(u), e = Math.min(1, Math.max(0, k * 1.5 - (1 - u) * 0.5)); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; };
  const breath = 1 + Math.sin(t) * 0.025;
  const coil = (m: number, from: number, turn: number, tail: number) => (u: number): Pt => {
    const a = ((from - u * turn) * Math.PI) / 180, r = (94 * m + tail * Math.pow(Math.max(0, 1 - u * 3), 1.5) - 20 * u) * breath;
    return [Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.9];
  };
  const hand = (side: 1 | -1, lift: number) => (u: number): Pt => { const a = (side > 0 ? 200 - u * 330 : -20 + u * 330) * (Math.PI / 180), r = 25 * (1 - 0.6 * u); return [side * (128 - k * 18) + Math.cos(a) * r, 50 - lift * 74 + Math.sin(t * 1.1 + side) * 4 + Math.sin(a) * r]; };
  const flap = Math.sin(t * 2.2) * 5;
  return (
    <PuffShell {...p} face={[14 * k, 0]}>
      <ellipse rx={118 + 34 * k} ry={104 - 8 * k} fill={`url(#${p.id}b)`} />
      <g filter={`url(#${p.id}s)`}>
        <path d={ribbon(mix(coil(1, 150, 285, 74), gust(-190, 50, -56, 40, -1, 10 + flap)), (u) => swell(u, 17 - 2 * k, 0.5), 90)} fill={c.edge} opacity={0.95} />
        <path d={ribbon(mix(coil(1.04, -28, 235, 62), gust(-150, 66, 60, 32, 1, -8 - flap)), (u) => swell(u, 13, 0.5), 90)} fill={c.edge} opacity={0.88} />
        <path d={ribbon(mix(coil(1.3, 170, 95, 10), (u) => [-215 + u * 130, 2 + Math.sin(u * 5 + t) * 9]), (u) => swell(u, 7 + 2 * k))} fill={c.line} opacity={0.8} />
        <path d={ribbon(mix(coil(1.32, -20, 80, 10), (u) => [-176 + u * 90, 32 + Math.sin(u * 4 + 1 + t) * 7]), (u) => swell(u, 6))} fill={c.line} opacity={0.65} />
        <path d={ribbon(hand(-1, 0), (u) => swell(u, 7, 0.4))} fill={c.edge} opacity={0.95 * (1 - k)} />
        <path d={ribbon(hand(1, p.wave ?? 0), (u) => swell(u, 7, 0.4))} fill={c.edge} opacity={0.95 * (1 - k)} />
      </g>
    </PuffShell>
  );
};
/** C: the old Puff, breathed out again: vapour, an edge that never closes, his curl, his wisps. */
export const PuffBreath: React.FC<PuffLook> = (p) => {
  const c = AIR[p.state], t = p.t ?? 0.8;
  return (
    <PuffShell {...p} face={[14, 2]}>
      <path d={vapour(104, t)} fill={c.body} opacity={c.o} filter={`url(#${p.id}v)`} />
      <path d={vapour(74, t + 1.4, 0.2)} fill={c.core} opacity={c.o * 0.8} filter={`url(#${p.id}v)`} transform="translate(12 -12)" />
      <g filter={`url(#${p.id}s)`}>
        <path d={vapour(104, t)} fill="none" stroke={c.edge} strokeWidth={7} strokeLinecap="round" strokeDasharray="120 46 34 38 86 60" opacity={0.95} />
        <path d={ribbon((u) => { const a = (100 - u * 330) * (Math.PI / 180), r = 34 - 23 * u; return [4 + Math.cos(a) * r * 1.2, -112 + Math.sin(a) * r]; }, (u) => swell(u, 9, 0.35))} fill={c.edge} />
        {[-34, 4, 42].map((y, i) => <path key={y} d={ribbon((u) => [-172 - u * (52 + i * 12), y + 8 + Math.sin(u * 4 + i) * 10], (u) => swell(u, 7 - i, 0.35))} fill={c.line} opacity={0.85 - i * 0.15} />)}
      </g>
    </PuffShell>
  );
};

// --- Flash, already a little lit; and the moment of the touch --------------

type BoltLook = { id: string; parts: string[]; /** x, y, w, h that the glow may cover, if she is not where the look sheet stands her. */ box?: [number, number, number, number]; children?: React.ReactNode };
/** Like a lamp turned right down: her own light runs down the middle of her, and her edge is warm. */
export const WarmBolt: React.FC<BoltLook & { spines: Pt[][]; /** Width of the light down each spine. */ cores?: number[]; minus?: [number, number, number][] }> = ({ id, parts, spines, cores, minus = [], box: [bx, by, bw, bh] = [500, -200, 1500, 1200], children }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <clipPath id={`${id}c`}>{parts.map((d, i) => <path key={i} d={d} />)}</clipPath>
      <filter id={`${id}g`} filterUnits="userSpaceOnUse" x={bx} y={by} width={bw} height={bh}><feGaussianBlur stdDeviation={24} /></filter>
      <filter id={`${id}s`} filterUnits="userSpaceOnUse" x={bx} y={by} width={bw} height={bh}><feGaussianBlur stdDeviation={15} /></filter>
    </defs>
    <g filter={`url(#${id}g)`} opacity={0.6}>{parts.map((d, i) => <path key={i} d={d} fill="#ffe6b0" stroke="#ffe0a0" strokeWidth={22} />)}</g>
    {parts.map((d, i) => <path key={i} d={d} fill="none" stroke="#ffe7a6" strokeWidth={11} />)}
    {parts.map((d, i) => <path key={i} d={d} fill="#968bec" />)}
    <g clipPath={`url(#${id}c)`}><g filter={`url(#${id}s)`} fill="none" stroke="#f3f4ff" opacity={0.6}>{spines.map((p, i) => <path key={i} d={line(p)} strokeWidth={cores?.[i] ?? (i ? 26 : 74)} />)}</g></g>
    {minus.map(([a, b, r], i) => <path key={i} d={`M ${a - r} ${b} h ${r * 2}`} stroke="#6757c8" strokeWidth={r * 0.72} opacity={0.75} />)}
    {children}
  </g>
);
/** The touch: she blazes from (x, y), where they meet, up towards the cloud. */
export const BlazeBolt: React.FC<BoltLook & { at: Pt; reach?: number }> = ({ id, parts, at, reach = 980, box: [bx, by, bw, bh] = [400, -200, 1700, 1300], children }) => (
  <g strokeLinejoin="round">
    <defs>
      {(["#ffffff", "#5aa6ff", "#9fd0ff"] as const).map((c, i) => <radialGradient key={c} id={`${id}${i}`} gradientUnits="userSpaceOnUse" cx={at[0]} cy={at[1]} r={reach}><stop offset=".72" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}
      <filter id={`${id}g`} filterUnits="userSpaceOnUse" x={bx} y={by} width={bw} height={bh}><feGaussianBlur stdDeviation={34} /></filter>
    </defs>
    <g filter={`url(#${id}g)`}>{parts.map((d, i) => <path key={i} d={d} fill={`url(#${id}2)`} stroke={`url(#${id}2)`} strokeWidth={56} />)}</g>
    {parts.map((d, i) => <path key={i} d={d} fill="none" stroke={`url(#${id}1)`} strokeWidth={20} />)}
    {parts.map((d, i) => <path key={i} d={d} fill={`url(#${id}0)`} />)}
    {children}
  </g>
);

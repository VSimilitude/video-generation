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

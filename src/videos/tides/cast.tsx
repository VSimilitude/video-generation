import React from "react";
import { CuteFace, Soft, type Light, type Mood } from "../../lib/cute/cast";

// New faces for the tides episode. Same rules as src/lib/cute/cast.tsx: solid dark
// eyes, tiny mouth, blush, stub limbs, everything lit from the scene's one light.

export type Tint = { shell: string; belly: string; limb: string; claw: string; blush: string };
/** Pale sand hides a sand-coloured crab, so each of these stands off it. */
export const TINTS = {
  toffee: { shell: "#d98a4e", belly: "#ffe0b0", limb: "#b9683a", claw: "#e9a05f", blush: "#ff8f7c" },
  coral: { shell: "#f2705f", belly: "#ffd3bd", limb: "#cf4f4c", claw: "#ff8a74", blush: "#ffb0a0" },
  teal: { shell: "#3fa79a", belly: "#c9f0dc", limb: "#2c7f7c", claw: "#5cc4b0", blush: "#ff9f9a" },
} satisfies Record<string, Tint>;

const INK = "#2b2440";
/** One eye of the kit's kind, by itself: for eyes that stand on stalks. */
const Eye: React.FC<{ r: number; mood: Mood }> = ({ r, mood }) => {
  const [lx, ly] = mood.look ?? [0, 0];
  return mood.shut ? <path d={`M ${-r * 0.8} 0 Q 0 ${r * 0.85} ${r * 0.8} 0`} fill="none" stroke={INK} strokeWidth={r * 0.3} strokeLinecap="round" /> : (
    <g transform={`translate(${lx * r * 0.16} ${ly * r * 0.14})`}>
      <ellipse rx={r * 0.84} ry={r} fill={INK} />
      <ellipse cx={lx * r * 0.18 - r * 0.22} cy={ly * r * 0.2 - r * 0.38} rx={r * 0.3} ry={r * 0.34} fill="#fff" />
      <circle cx={lx * r * 0.18 + r * 0.27} cy={ly * r * 0.2 + r * 0.38} r={r * 0.14} fill="#fff" opacity={0.85} />
    </g>
  );
};

/** The ball: sand, rolled. Radius 30. */
export const SandBall: React.FC<{ id: string; light: Light; black?: boolean }> = ({ id, light, black }) => (
  <Soft id={id} size={32} light={light} fill={black ? "#4a4258" : "#f3d9a4"} d="M 0 -30 C 18 -30 30 -17 30 0 C 30 17 17 30 0 30 C -17 30 -30 17 -30 0 C -30 -17 -18 -30 0 -30 Z">
    {[[-10, -8], [8, -14], [14, 6], [-4, 12], [-18, 8], [4, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill={black ? "#7d7494" : "#c99f62"} opacity={0.8} />)}
  </Soft>
);

const Claw: React.FC<{ fill: string; edge: string; open?: number }> = ({ fill, edge, open = 0.5 }) => (
  <g stroke={edge} strokeWidth={4} strokeLinejoin="round">
    <path transform={`rotate(${-open * 16})`} d="M -20 8 C -34 -14 -24 -42 -4 -48 C 0 -36 -4 -24 -2 -14 Z" fill={fill} />
    <path transform={`rotate(${open * 16})`} d="M -4 -12 C 4 -24 12 -32 24 -36 C 34 -16 26 10 4 20 C -10 24 -20 16 -20 6 Z" fill={fill} />
  </g>
);

export type NipperLook = "pea" | "stalks" | "face";
/**
 * Nipper, a sand bubbler crab. Feet at y 92.
 *  pea     round as his own sand balls, eyes on short stalks
 *  stalks  a flat wide shell, eyes on long stalks that show his mood (`droop` 0..1)
 *  face    eyes on the body like everybody else in the cast, two little feelers
 * `ball` puts the held ball in his claws; `arms` 0..1 raises them; `t` moves the legs.
 */
export const NipperArt: React.FC<{ id: string; light: Light; look: NipperLook; tint?: Tint; mood?: Mood; ball?: boolean; black?: boolean; arms?: number; droop?: number; t?: number; walk?: number }> = ({ id, light, look, tint = TINTS.coral, mood = {}, ball, black, arms = 0, droop = 0, t = 0, walk = 0 }) => {
  const flat = look === "stalks", w = flat ? 112 : 90, h = flat ? 58 : 78;
  const d = flat
    ? "M -112 6 C -112 -40 -62 -58 0 -58 C 62 -58 112 -40 112 6 C 104 46 56 62 0 62 C -56 62 -104 46 -112 6 Z"
    : "M 0 -80 C 58 -80 92 -42 92 4 C 92 50 54 76 0 76 C -54 76 -92 50 -92 4 C -92 -42 -58 -80 0 -80 Z";
  const len = flat ? 92 - droop * 34 : 40 - droop * 14, er = flat ? 21 : 25, ex = flat ? 40 : 38, top = -h + 14;
  const hold = !!ball, ay = hold ? 34 : 26 - arms * 104, ax = hold ? 34 : w + 34 - arms * 6;
  const legs = [0, 1, 2].map((i) => { const k = Math.sin(t * 9 + i * 2.1) * 9 * walk; return { x: w * (0.86 - i * 0.24), foot: w + 44 - i * 34, lift: Math.max(0, k) }; });
  return (
    <g>
      {[-1, 1].map((s) => <g key={s} stroke={tint.limb} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {legs.map((l, i) => <path key={i} d={`M ${s * l.x * 0.8} ${h * 0.42} Q ${s * (l.foot + 6)} ${h * 0.3 + i * 8} ${s * l.foot} ${88 - (s > 0 ? l.lift : legs[2 - i].lift)}`} />)}
      </g>)}
      {look !== "face" ? [-1, 1].map((s) => {
        const tipX = s * (ex + droop * (flat ? 34 : 10)), tipY = top - len;
        return <path key={s} d={`M ${s * ex * 0.8} ${top + 14} Q ${s * ex * 0.85} ${tipY + len * 0.4} ${tipX} ${tipY}`} stroke={tint.limb} strokeWidth={flat ? 13 : 17} strokeLinecap="round" fill="none" />;
      }) : [-1, 1].map((s) => <g key={s}><path d={`M ${s * 26} ${-h + 6} q ${s * 4} -26 ${s * 20} ${-34 + droop * 22}`} stroke={tint.limb} strokeWidth={8} strokeLinecap="round" fill="none" /><circle cx={s * 46} cy={-h - 28 + droop * 22} r={9} fill={tint.claw} /></g>)}
      <Soft id={id} size={w} light={light} fill={tint.shell} d={d}>
        <ellipse cy={h * 0.78} rx={w * 0.72} ry={h * 0.52} fill={tint.belly} opacity={0.75} />
        <ellipse cx={-w * 0.46} cy={-h * 0.5} rx={w * 0.17} ry={h * 0.13} transform={`rotate(-28 ${-w * 0.46} ${-h * 0.5})`} fill="#fff" opacity={0.55} />
        {[[0.5, -0.5], [0.62, -0.22], [0.32, -0.68]].map(([x, y], i) => <circle key={i} cx={x * w} cy={y * h} r={5 - i} fill={tint.limb} opacity={0.4} />)}
      </Soft>
      {look === "face" ? <CuteFace y={-10} gap={37} r={20} blush={tint.blush} mood={mood} mouth={0.95} /> : (
        <>
          {[-1, 1].map((s) => <g key={s} transform={`translate(${s * (ex + droop * (flat ? 34 : 10))} ${top - len})`}>
            <circle r={er * 1.16} fill={tint.claw} /><Eye r={er} mood={mood} />
            {mood.brow !== undefined ? <path d={`M ${-er * 0.6} ${-er * 1.6 - s * mood.brow * er * 0.3} q ${er * 0.6} ${-er * 0.3} ${er * 1.2} 0`} fill="none" stroke={INK} strokeWidth={er * 0.22} strokeLinecap="round" /> : null}
          </g>)}
          {/* the mouth and the blush stay on the body: the kit's face with its eyes left out */}
          {[-1, 1].map((s) => <ellipse key={s} cx={s * w * 0.5} cy={flat ? 2 : -2} rx={17} ry={10} fill={tint.blush} opacity={0.75} />)}
          <Mouth y={flat ? -8 : -14} r={20} mood={mood} />
        </>
      )}
      {hold ? <g transform="translate(0 44)"><SandBall id={`${id}ball`} light={light} black={black} /></g> : null}
      {[-1, 1].map((s) => <g key={s}>
        <path d={hold ? `M ${s * w * 0.86} 10 Q ${s * (w + 14)} 52 ${s * 48} 54` : `M ${s * w * 0.88} 10 Q ${s * (w + 34)} ${16 - arms * 10} ${s * ax} ${ay}`} stroke={tint.limb} strokeWidth={16} strokeLinecap="round" fill="none" />
        <g transform={hold ? `translate(${s * 44} 52) rotate(${s * -62}) scale(${s * 0.82} .82)` : `translate(${s * ax} ${ay}) rotate(${s * (14 - arms * 10)}) scale(${s} 1)`}><Claw fill={tint.claw} edge={tint.limb} open={hold ? 0.9 : 0.4 + arms * 0.5} /></g>
      </g>)}
    </g>
  );
};
const Mouth: React.FC<{ y: number; r: number; mood: Mood }> = ({ y, r, mood }) => {
  const o = mood.open ?? 0, sm = mood.smile ?? 1, w = r * 0.85;
  return <g transform={`translate(${(mood.look?.[0] ?? 0) * 8} ${y})`}>{o > 0.05 ? (
    <g transform={mood.frown ? `translate(0 ${r * (1.35 + o * 0.9)}) scale(.8 -.72)` : `translate(0 ${r * 0.6})`}>
      <path d={`M ${-w} 0 Q 0 ${r * 0.18} ${w} 0 Q ${w * 0.9} ${r * (0.6 + o * 1.3)} 0 ${r * (0.6 + o * 1.3)} Q ${-w * 0.9} ${r * (0.6 + o * 1.3)} ${-w} 0 Z`} fill="#7a2f45" stroke={INK} strokeWidth={r * 0.14} strokeLinejoin="round" />
      <ellipse cy={r * (0.42 + o * 1.05)} rx={w * 0.5} ry={r * 0.26 * (0.5 + o)} fill="#ff8f96" />
    </g>
  ) : <path d={`M ${-w * 0.8} ${r * 0.78} Q 0 ${r * (0.78 + 0.66 * sm)} ${w * 0.8} ${r * 0.78}`} fill="none" stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />}</g>;
};

/** The horseshoe crab, side on, walking right. Feet at y 70; about 420 long with her tail. */
export const HorseshoeArt: React.FC<{ id: string; light: Light; mood?: Mood; t?: number }> = ({ id, light, mood, t = 0 }) => (
  <g>
    <path d={`M -150 34 Q -240 ${26 + Math.sin(t * 3) * 6} -318 ${4 + Math.sin(t * 3) * 12} Q -240 ${44 + Math.sin(t * 3) * 6} -148 52 Z`} fill="#6e4a3a" />
    <g stroke="#6e4a3a" strokeWidth={13} strokeLinecap="round" fill="none">{[-70, -30, 10, 50, 88].map((x, i) => <path key={x} d={`M ${x} 40 q ${8 + Math.sin(t * 7 + i * 1.3) * 12} 16 ${2 + Math.sin(t * 7 + i * 1.3) * 16} ${30 - Math.max(0, Math.cos(t * 7 + i * 1.3)) * 9}`} />)}</g>
    <Soft id={`${id}a`} size={100} light={light} fill="#93644a" d="M -30 -46 C -90 -44 -146 -10 -166 36 L -158 48 L -144 42 L -134 54 L -120 46 L -108 56 L -30 56 Z" />
    <Soft id={id} size={130} light={light} fill="#a8755a" d="M -62 56 C -78 -20 -44 -92 28 -96 C 104 -98 156 -40 162 30 C 164 48 154 58 138 58 Q 40 68 -62 56 Z">
      <path d="M -36 -30 Q 20 -76 96 -52" stroke="#c59478" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.6} />
      <ellipse cx={40} cy={64} rx={120} ry={26} fill="#7d5340" opacity={0.55} />
    </Soft>
    <g transform="translate(92 -8)"><CuteFace gap={25} r={12} blush="#ff9f8a" mood={{ smile: 0.8, ...mood }} /></g>
  </g>
);

/** One small dinosaur, a good while late. Feet at y 92. */
export const DinoArt: React.FC<{ id: string; light: Light; mood?: Mood; t?: number }> = ({ id, light, mood, t = 0 }) => {
  const a = Math.sin(t * 11) * 16;
  return (
    <g>
      <g stroke="#4d9468" strokeWidth={24} strokeLinecap="round" fill="none"><path d={`M -14 44 L ${-14 + a} 82 l 12 2`} /><path d={`M 24 44 L ${24 - a} 82 l 12 2`} /></g>
      <Soft id={id} size={90} light={light} fill="#6fbf85" d="M -150 -8 C -110 10 -86 -6 -62 -26 C -36 -46 -6 -40 6 -60 C 0 -112 28 -142 70 -140 C 114 -138 132 -108 124 -82 C 116 -58 84 -56 68 -50 C 74 0 60 58 4 60 C -56 62 -104 36 -150 -8 Z">
        <path d="M 60 -46 C 62 0 46 50 4 56 C 34 30 32 -10 30 -40 Z" fill="#d8f3c4" opacity={0.8} />
      </Soft>
      <path d="M -84 -18 l 10 -22 l 14 14 l 8 -26 l 16 14 l 10 -24 l 14 12" fill="#ffb45e" stroke="#ffb45e" strokeWidth={5} strokeLinejoin="round" />
      <path d="M 52 -14 q 22 2 26 16" stroke="#4d9468" strokeWidth={13} strokeLinecap="round" fill="none" />
      <g transform="translate(82 -104)"><CuteFace gap={21} r={11} blush="#ff9f8a" mood={mood} /></g>
    </g>
  );
};

/** Rock's holiday hat. Sits on his dome; its brim is at y 0. */
export const SunHat: React.FC = () => (
  <g><path d="M -62 0 C -60 -58 -34 -72 0 -72 C 34 -72 60 -58 62 0 Z" fill="#f6d98a" /><path d="M -62 -30 Q 0 -14 62 -30 L 62 4 Q 0 20 -62 4 Z" fill="#ef7468" /><ellipse cy={6} rx={128} ry={20} fill="#f6d98a" /><path d="M -124 8 Q 0 40 124 8" stroke="#d9b45e" strokeWidth={5} fill="none" /></g>
);

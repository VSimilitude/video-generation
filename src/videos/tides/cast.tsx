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

/** A proper pincer: a fat hand with a hooked finger, and a thumb that snaps. Wrist at (0, 24). */
const Claw: React.FC<{ id: string; light: Light; fill: string; edge: string; open?: number }> = ({ id, light, fill, edge, open = 0.5 }) => (
  <g>
    <g transform={`rotate(${open * 30} 14 14)`}><path d="M 4 -4 C 10 -24 26 -44 46 -50 C 60 -28 54 8 28 24 C 10 32 -2 16 4 -4 Z" fill={fill} stroke={edge} strokeWidth={6} strokeLinejoin="round" /></g>
    <g transform={`rotate(${-open * 12})`}>
      <path d="M 6 32 C -36 38 -60 4 -52 -34 C -46 -64 -18 -82 12 -78 C 0 -62 -6 -46 -2 -30 C 2 -20 14 -14 26 -10 C 34 8 28 30 6 32 Z" fill={edge} stroke={edge} strokeWidth={12} strokeLinejoin="round" />
      <Soft id={id} size={60} light={{ ...light, k: 0.7 }} fill={fill} d="M 6 32 C -36 38 -60 4 -52 -34 C -46 -64 -18 -82 12 -78 C 0 -62 -6 -46 -2 -30 C 2 -20 14 -14 26 -10 C 34 8 28 30 6 32 Z">
        <ellipse cx={-32} cy={-34} rx={7} ry={17} transform="rotate(18 -32 -34)" fill="#fff" opacity={0.6} />
      </Soft>
    </g>
  </g>
);

export type NipperLook = "nipper" | "pea" | "stalks" | "face";
/**
 * Nipper, a sand bubbler crab. Feet at y 92.
 *  nipper  THE LOOK (Mike, 2026-12-23): the flat wide shell on short eye stalks, big claws
 *  pea     round as his own sand balls, eyes on short stalks
 *  stalks  a flat wide shell, eyes on long stalks that show his mood (`droop` 0..1)
 *  face    eyes on the body like everybody else in the cast, two little feelers
 * `ball` puts the held ball in his claws; `arms` 0..1 raises them; `t` moves the legs.
 */
export const NipperArt: React.FC<{ id: string; light: Light; look: NipperLook; tint?: Tint; mood?: Mood; ball?: boolean; black?: boolean; arms?: number; droop?: number; t?: number; walk?: number; /** How far the pincers stand open, 0..1. */ snap?: number; /** Cross brows, 0..1. */ cross?: number }> = ({ id, light, look, snap, cross = 0, tint = TINTS.coral, mood = {}, ball, black, arms = 0, droop = 0, t = 0, walk = 0 }) => {
  const long = look === "stalks", flat = long || look === "nipper", w = flat ? 112 : 90, h = flat ? 58 : 78;
  const d = flat
    ? "M -112 6 C -112 -40 -62 -58 0 -58 C 62 -58 112 -40 112 6 C 104 46 56 62 0 62 C -56 62 -104 46 -112 6 Z"
    : "M 0 -80 C 58 -80 92 -42 92 4 C 92 50 54 76 0 76 C -54 76 -92 50 -92 4 C -92 -42 -58 -80 0 -80 Z";
  const len = long ? 92 - droop * 34 : 42 - droop * 14, er = long ? 21 : 26, ex = flat ? 42 : 38, top = -h + 14;
  const hold = !!ball, ay = hold ? 34 : 14 - arms * 92, ax = hold ? 34 : w + 40 - arms * 2;
  const legs = [0, 1, 2].map((i) => { const k = Math.sin(t * 9 + i * 2.1) * 9 * walk; return { x: w * (0.86 - i * 0.24), foot: w + 44 - i * 34, lift: Math.max(0, k) }; });
  return (
    <g>
      {[-1, 1].map((s) => <g key={s} stroke={tint.limb} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {legs.map((l, i) => <path key={i} d={`M ${s * l.x * 0.8} ${h * 0.42} Q ${s * (l.foot + 6)} ${h * 0.3 + i * 8} ${s * l.foot} ${88 - (s > 0 ? l.lift : legs[2 - i].lift)}`} />)}
      </g>)}
      {look !== "face" ? [-1, 1].map((s) => {
        const tipX = s * (ex + droop * (long ? 34 : 10)), tipY = top - len;
        return <path key={s} d={`M ${s * ex * 0.8} ${top + 14} Q ${s * ex * 0.85} ${tipY + len * 0.4} ${tipX} ${tipY}`} stroke={tint.limb} strokeWidth={long ? 13 : 18} strokeLinecap="round" fill="none" />;
      }) : [-1, 1].map((s) => <g key={s}><path d={`M ${s * 26} ${-h + 6} q ${s * 4} -26 ${s * 20} ${-34 + droop * 22}`} stroke={tint.limb} strokeWidth={8} strokeLinecap="round" fill="none" /><circle cx={s * 46} cy={-h - 28 + droop * 22} r={9} fill={tint.claw} /></g>)}
      <Soft id={id} size={w} light={light} fill={tint.shell} d={d}>
        <ellipse cy={h * 0.78} rx={w * 0.72} ry={h * 0.52} fill={tint.belly} opacity={0.75} />
        <ellipse cx={-w * 0.46} cy={-h * 0.5} rx={w * 0.17} ry={h * 0.13} transform={`rotate(-28 ${-w * 0.46} ${-h * 0.5})`} fill="#fff" opacity={0.55} />
        {[[0.5, -0.5], [0.62, -0.22], [0.32, -0.68]].map(([x, y], i) => <circle key={i} cx={x * w} cy={y * h} r={5 - i} fill={tint.limb} opacity={0.4} />)}
      </Soft>
      {look === "face" ? <CuteFace y={-10} gap={37} r={20} blush={tint.blush} mood={mood} mouth={0.95} /> : (
        <>
          {[-1, 1].map((s) => <g key={s} transform={`translate(${s * (ex + droop * (long ? 34 : 10))} ${top - len})`}>
            <circle r={er * 1.16} fill={tint.claw} /><Eye r={er} mood={mood} />
            {mood.brow !== undefined ? <path d={`M ${-er * 0.6} ${-er * 1.6 - s * mood.brow * er * 0.3} q ${er * 0.6} ${-er * 0.3} ${er * 1.2} 0`} fill="none" stroke={INK} strokeWidth={er * 0.22} strokeLinecap="round" /> : null}
          </g>)}
          {/* the mouth and the blush stay on the body: the kit's face with its eyes left out */}
          {[-1, 1].map((s) => <ellipse key={s} cx={s * w * 0.5} cy={flat ? 2 : -2} rx={17} ry={10} fill={tint.blush} opacity={0.75} />)}
          <Mouth y={flat ? -8 : -14} r={20} mood={mood} />
        </>
      )}
      {[-1, 1].map((s) => <g key={s}>
        <path d={hold ? `M ${s * w * 0.86} 10 Q ${s * (w + 20)} 58 ${s * 62} 62` : `M ${s * w * 0.88} 12 Q ${s * (w + 36)} ${22 - arms * 10} ${s * ax} ${ay + 16}`} stroke={tint.limb} strokeWidth={22} strokeLinecap="round" fill="none" />
        <g transform={hold ? `translate(${s * 70} 66) rotate(${s * -40}) scale(${s * 0.66} .66)` : `translate(${s * ax} ${ay}) rotate(${s * (16 - arms * 14)}) scale(${s * 1.08} 1.08)`}><Claw id={`${id}cl${s}`} light={s > 0 ? light : { ...light, x: -light.x }} fill={tint.claw} edge={tint.limb} open={snap ?? (hold ? 0.7 : 0.35 + arms * 0.5)} /></g>
      </g>)}
      {hold ? <g transform="translate(0 62) scale(1.15)"><SandBall id={`${id}ball`} light={light} black={black} /></g> : null}
      {cross > 0.01 && look !== "face" ? [-1, 1].map((s) => <path key={s} opacity={cross} transform={`translate(${s * ex} ${top - len - er * 0.92}) rotate(${s * -20 * cross})`} d={`M ${-er * 1.05} 0 Q 0 ${-er * 0.3} ${er * 1.05} 0`} stroke={INK} strokeWidth={er * 0.42} strokeLinecap="round" fill="none" />) : null}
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

/** Where the spines stand on the rim of her back shell. */
const SPINES: [number, number, number][] = [[-196, 18, -66], [-190, -8, -48], [-176, -31, -36], [-157, -49, -26], [-134, -61, -16]];
/**
 * The horseshoe crab, walking right: a wide helmet with a pale brim and three ridges, a hinged back
 * shell with spines, a long straight tail. Old and calm; two barnacles have moved in. Feet at y 72;
 * about 560 long with her tail. `t` moves the legs, `tail` lifts the tail in degrees.
 */
export const HorseshoeArt: React.FC<{ id: string; light: Light; mood?: Mood; t?: number; tail?: number }> = ({ id, light, mood, t = 0, tail = 0 }) => (
  <g>
    <g transform={`rotate(${8 + tail + Math.sin(t * 3) * 2} -176 26)`}><path d="M -170 8 C -230 14 -300 20 -372 27 C -300 34 -230 40 -170 44 Z" fill="#7a3f33" stroke="#7a3f33" strokeWidth={5} strokeLinejoin="round" /><path d="M -186 19 L -330 25" stroke="#c98260" strokeWidth={6} strokeLinecap="round" opacity={0.8} /></g>
    <g stroke="#7a3f33" strokeWidth={17} strokeLinecap="round" fill="none">{[-66, -22, 22, 66, 110].map((x, i) => { const k = t * 8 + i * 1.35; return <path key={x} d={`M ${x} 42 q ${6 + Math.sin(k) * 10} 12 ${2 + Math.sin(k) * 17} ${28 - Math.max(0, Math.cos(k)) * 10}`} />; })}</g>
    {SPINES.map(([x, y, r], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M -9 6 Q -3 -20 0 -22 Q 3 -20 9 6 Z" fill="#e0a878" stroke="#e0a878" strokeWidth={3} strokeLinejoin="round" />)}
    <Soft id={`${id}a`} size={105} light={light} fill="#9a5140" d="M -40 -70 C -110 -76 -186 -44 -200 24 C -202 42 -192 52 -174 52 L -40 56 Z">
      <path d="M -70 -44 C -116 -40 -150 -16 -162 22" stroke="#c98260" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.6} />
    </Soft>
    <Soft id={id} size={150} light={light} fill="#b9654a" d="M -100 34 C -104 -52 -44 -116 42 -118 C 130 -118 190 -54 196 32 Q 50 62 -100 34 Z">
      <path d="M 48 -112 C 34 -78 30 -40 34 8" stroke="#d98c68" strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.75} />
      <path d="M -4 -104 C -38 -74 -54 -36 -56 6" stroke="#d98c68" strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.75} />
      <ellipse cx={-26} cy={-70} rx={34} ry={13} transform="rotate(-42 -26 -70)" fill="#fff" opacity={0.32} />
    </Soft>
    <Soft id={`${id}b`} size={150} light={{ ...light, k: 0.3 }} fill="#f6cd98" d="M -104 22 Q 48 58 200 20 C 212 24 212 44 200 52 Q 48 84 -106 52 C -118 44 -116 26 -104 22 Z" />
    {[[-58, -84, 1], [-32, -103, 0.72]].map(([x, y, k], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${-34 + i * 12}) scale(${k})`}><path d="M -21 10 L -10 -17 Q 0 -22 10 -17 L 21 10 Q 0 17 -21 10 Z" fill="#fff1dc" stroke="#d8b99c" strokeWidth={3.5} strokeLinejoin="round" /><ellipse cy={-17} rx={9} ry={4} fill="#8a5b52" /><path d="M -8 7 L -4 -11 M 8 7 L 4 -11" stroke="#d8b99c" strokeWidth={3} strokeLinecap="round" /></g>)}
    <g transform="translate(116 -28)"><CuteFace gap={35} r={18} blush="#ff9f8a" mood={{ smile: 0.8, ...mood }} mouth={0.8} /></g>
  </g>
);

/** The first trees, in a hurry. Feet at y 92. */
export const TreeArt: React.FC<{ id: string; light: Light; mood?: Mood; t?: number }> = ({ id, light, mood, t = 0 }) => {
  const a = Math.sin(t * 11) * 15;
  return (
    <g transform={`rotate(${6 + Math.sin(t * 11) * 3} 0 92)`}>
      <g stroke="#7c5440" strokeWidth={20} strokeLinecap="round" fill="none"><path d={`M -14 50 L ${-16 + a} 84 l 10 3`} /><path d={`M 14 50 L ${16 - a} 84 l 10 3`} /></g>
      {[-78, -44, 44, 78, 0].map((r, i) => <g key={r} transform={`translate(0 -146) rotate(${r + Math.sin(t * 11 + i) * 5})`}><path d="M 0 8 C -34 -24 -36 -86 0 -128 C 36 -86 34 -24 0 8 Z" fill={i % 2 ? "#5da867" : "#78c27a"} /><path d="M 0 0 V -104" stroke="#3f8556" strokeWidth={5} strokeLinecap="round" /></g>)}
      <Soft id={id} size={70} light={light} fill="#a87454" d="M -28 -146 Q 0 -160 28 -146 C 30 -80 36 0 42 52 Q 0 70 -42 52 C -36 0 -30 -80 -28 -146 Z">
        <path d="M -34 -100 Q 0 -88 34 -100 M -40 24 Q 0 38 42 24" stroke="#875a42" strokeWidth={6} fill="none" opacity={0.7} />
      </Soft>
      <g transform="translate(5 -52)"><CuteFace gap={16} r={10} blush="#ff9f8a" mood={mood} /></g>
    </g>
  );
};
/** The first bird. Feet at y 92. */
export const BirdArt: React.FC<{ id: string; light: Light; mood?: Mood; t?: number }> = ({ id, light, mood, t = 0 }) => {
  const a = Math.sin(t * 13) * 13;
  return (
    <g>
      <g stroke="#e88a3c" strokeWidth={9} strokeLinecap="round" fill="none"><path d={`M -12 58 L ${-12 + a} 88 l 14 2`} /><path d={`M 14 58 L ${14 - a} 88 l 14 2`} /></g>
      <path d="M -54 18 L -112 -8 L -98 18 L -114 36 L -56 44 Z" fill="#3f86c8" stroke="#3f86c8" strokeWidth={8} strokeLinejoin="round" />
      <Soft id={id} size={74} light={light} fill="#5aa8e6" d="M 6 -62 C 50 -62 72 -30 70 6 C 68 46 38 66 0 66 C -42 66 -68 40 -64 4 C -60 -32 -34 -62 6 -62 Z"><ellipse cx={20} cy={46} rx={46} ry={32} fill="#fff1d0" opacity={0.85} /></Soft>
      <path transform={`rotate(${a * 1.6} -26 0)`} d="M -20 -8 C -52 -6 -64 22 -54 42 C -30 42 -8 26 -8 4 Z" fill="#3f86c8" />
      <path d="M 4 -62 q -6 -24 -22 -22 M 10 -62 q 2 -24 -8 -32" stroke="#3f86c8" strokeWidth={8} strokeLinecap="round" fill="none" />
      <path d="M 62 -20 L 98 -8 L 62 6 Z" fill="#ffb03e" stroke="#ffb03e" strokeWidth={6} strokeLinejoin="round" />
      <g transform="translate(30 -20)"><CuteFace gap={19} r={11} blush="#ff9fb4" mood={{ ...mood, open: 0, smile: 0.1 }} mouth={0.01} /></g>
    </g>
  );
};

/** One of a very big crowd, seen from far off: her shape in two strokes, and her eyes. Feet at y 72. */
export const FarShell: React.FC<{ light: Light; dim?: number }> = ({ light, dim = 0 }) => (
  <g><path d="M -170 26 L -350 6" stroke="#6b3a3c" strokeWidth={16} strokeLinecap="round" /><path d="M -40 -66 C -110 -72 -186 -40 -196 40 L -40 56 Z" fill="#84473f" /><path d="M -100 40 C -104 -52 -44 -116 42 -118 C 130 -118 190 -54 196 38 Z" fill="#a85c49" /><path d="M -70 -46 C -40 -96 30 -112 84 -100" stroke={light.rim} strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.7} />
    <path d="M -104 22 Q 48 58 200 20 C 212 24 212 44 200 52 Q 48 84 -106 52 C -118 44 -116 26 -104 22 Z" fill="#dcb08c" /><ellipse cx={82} cy={-24} rx={15} ry={19} fill={INK} /><ellipse cx={152} cy={-24} rx={15} ry={19} fill={INK} />
    {dim > 0 ? <path d="M -196 40 C -186 -40 -110 -72 -60 -76 C -30 -106 0 -118 42 -118 C 130 -118 190 -54 206 40 Q 48 84 -196 52 Z" fill={light.shade} opacity={dim} /> : null}</g>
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

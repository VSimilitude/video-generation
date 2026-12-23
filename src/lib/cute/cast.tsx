import React from "react";

// The cast, redrawn in 2D. Cute comes from proportion: eyes low and wide apart,
// solid and dark with two soft highlights (no whites, no lids), a tiny mouth
// between them, big blush, chubby bodies, stub limbs. Volume comes from light:
// every body is lit from one direction (lx, ly) with a soft shade and a warm rim.

export type Light = { x: number; y: number; shade: string; rim: string; k?: number };
export type Mood = { look?: [number, number]; open?: number; smile?: number; shut?: boolean; brow?: number; /** An open mouth that is not a smile. */ frown?: boolean };

/** A lit shape: flat colour, soft shade away from the light, soft rim toward it. */
export const Soft: React.FC<{ id: string; d: string; fill: string; light: Light; size: number; children?: React.ReactNode }> = ({ id, d, fill, light, size, children }) => {
  const k = light.k ?? 1;
  const ox = light.x * size, oy = light.y * size;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><path d={d} /></clipPath>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={size * 0.11} /></filter>
        <filter id={`${id}r`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={size * 0.035} /></filter>
        <mask id={`${id}m`}><rect x={-size * 3} y={-size * 3} width={size * 6} height={size * 6} fill="#fff" /><path d={d} fill="#000" transform={`translate(${ox * 0.32} ${oy * 0.32})`} filter={`url(#${id}b)`} /></mask>
        <mask id={`${id}n`}><rect x={-size * 3} y={-size * 3} width={size * 6} height={size * 6} fill="#fff" /><path d={d} fill="#000" transform={`translate(${-ox * 0.09} ${-oy * 0.09})`} filter={`url(#${id}r)`} /></mask>
      </defs>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id}c)`}>
        {children}
        <rect x={-size * 3} y={-size * 3} width={size * 6} height={size * 6} fill={light.shade} opacity={0.62 * k} mask={`url(#${id}m)`} />
        <rect x={-size * 3} y={-size * 3} width={size * 6} height={size * 6} fill={light.rim} opacity={0.85 * k} mask={`url(#${id}n)`} />
      </g>
    </g>
  );
};

const INK = "#2b2440";

export const CuteFace: React.FC<{ y?: number; gap: number; r: number; ink?: string; blush: string; mood?: Mood; mouth?: number }> = ({ y = 0, gap, r, ink = INK, blush, mood = {}, mouth = 1 }) => {
  const [lx, ly] = mood.look ?? [0, 0];
  const o = mood.open ?? 0, sm = mood.smile ?? 1;
  const w = r * 0.8 * mouth;
  return (
    <g transform={`translate(${lx * r * 0.45} ${y + ly * r * 0.4})`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * gap} 0)`}>
          <ellipse cx={s * r * 1.05} cy={r * 1.35} rx={r * 0.85} ry={r * 0.52} fill={blush} opacity={0.6} />
          {mood.shut ? (
            <path d={`M ${-r * 0.8} 0 Q 0 ${r * 0.85} ${r * 0.8} 0`} fill="none" stroke={ink} strokeWidth={r * 0.3} strokeLinecap="round" />
          ) : (
            <>
              <ellipse rx={r * 0.82} ry={r} fill={ink} />
              <ellipse cx={lx * r * 0.18 - r * 0.22} cy={ly * r * 0.2 - r * 0.38} rx={r * 0.3} ry={r * 0.34} fill="#fff" />
              <circle cx={lx * r * 0.18 + r * 0.27} cy={ly * r * 0.2 + r * 0.38} r={r * 0.14} fill="#fff" opacity={0.85} />
            </>
          )}
          {mood.brow !== undefined ? <path d={`M ${-r * 0.5} ${-r * 1.55 - s * mood.brow * r * 0.3} q ${r * 0.5} ${-r * 0.28} ${r} 0`} fill="none" stroke={ink} strokeWidth={r * 0.2} strokeLinecap="round" /> : null}
        </g>
      ))}
      {o > 0.05 ? (
        <g transform={mood.frown ? `translate(0 ${r * (1.35 + o * 0.9)}) scale(.8 -.72)` : `translate(0 ${r * 0.75})`}>
          <path d={`M ${-w} 0 Q 0 ${r * 0.18} ${w} 0 Q ${w * 0.9} ${r * (0.6 + o * 1.3)} 0 ${r * (0.6 + o * 1.3)} Q ${-w * 0.9} ${r * (0.6 + o * 1.3)} ${-w} 0 Z`} fill="#7a2f45" stroke={ink} strokeWidth={r * 0.14} strokeLinejoin="round" />
          <ellipse cy={r * (0.42 + o * 1.05)} rx={w * 0.5} ry={r * 0.26 * (0.5 + o)} fill="#ff8f96" />
        </g>
      ) : (
        <path d={`M ${-w * 0.7} ${r * 0.78} Q 0 ${r * (0.78 + 0.62 * sm)} ${w * 0.7} ${r * 0.78}`} fill="none" stroke={ink} strokeWidth={r * 0.2} strokeLinecap="round" />
      )}
    </g>
  );
};

/** A drawn face on a round body that turns: it slides, narrows and goes out of sight. */
export const Turned: React.FC<React.PropsWithChildren<{ yaw: number; reach: number }>> = ({ yaw, reach, children }) => {
  const c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180);
  return c < 0.06 ? null : <g opacity={Math.min(1, (c - 0.06) * 6)} transform={`translate(${s * reach} 0) scale(${0.34 + 0.66 * c} 1)`}>{children}</g>;
};

export const DripArt: React.FC<{ id: string; light: Light; mood?: Mood; wave?: number; hat?: number; hatY?: number; belly?: React.ReactNode; /** Something held up in her right hand; `lift` 0..1 raises it. */ hold?: React.ReactNode; lift?: number; yaw?: number }> = ({ id, light, mood, wave = 0, hat = 0, hatY = 0, belly, hold, lift = 0, yaw = 0 }) => (
  <g>
    <g stroke="#35a5d8" strokeWidth={24} strokeLinecap="round" fill="none">
      <path d="M -86 34 q -30 14 -36 40" />
      <path d={lift > 0.01 ? `M 86 26 Q ${124 + lift * 8} ${40 - lift * 50} ${122 + lift * 6} ${74 - lift * 170}` : wave ? `M 86 26 q 42 -14 ${46 + Math.sin(wave) * 10} -62` : "M 86 34 q 30 14 36 40"} />
    </g>
    <ellipse cx={-36} cy={118} rx={30} ry={17} fill="#2f98cb" /><ellipse cx={36} cy={118} rx={30} ry={17} fill="#2f98cb" />
    <Soft id={id} size={110} light={light} fill="#5ccdf0" d={hat > 0.5 && hatY < 30 ? "M 4 -96 C 60 -92 112 -46 112 22 C 112 84 62 120 0 120 C -62 120 -112 84 -112 22 C -112 -46 -56 -92 4 -96 Z" : "M 22 -142 C 26 -96 112 -52 112 22 C 112 84 62 120 0 120 C -62 120 -112 84 -112 22 C -112 -40 -26 -78 22 -142 Z"}>
      <ellipse cx={0} cy={96} rx={86} ry={34} fill="#a5ebfb" opacity={0.55} />
      <ellipse cx={-52} cy={-38} rx={13} ry={26} transform="rotate(34 -52 -38)" fill="#fff" opacity={0.75} />
    </Soft>
    {belly}
    {hold && lift > 0.01 ? <g transform={`translate(${122 + lift * 6} ${74 - lift * 170})`}>{hold}<circle r={14} fill="#35a5d8" /></g> : null}
    <Turned yaw={yaw} reach={74}><CuteFace y={belly ? -26 : 20} gap={belly ? 34 : 47} r={belly ? 15 : 20} blush="#ff9fb4" ink="#173a5e" mood={mood} /></Turned>
    {hat > 0.01 ? <g transform={`translate(4 ${-66 - hatY}) rotate(${-5 + hatY * 0.05}) scale(${hat})`}><Hat /></g> : null}
  </g>
);
/** A banana, standing up in the hand, curved the way a young moon is lit. */
export const Banana: React.FC = () => (
  <g transform="translate(-34 -62) rotate(22)">
    <path d="M -22 -92 L -10 -96 C 58 -74 92 6 40 74 C 28 92 -6 98 -16 84 C -20 76 -8 70 2 60 C 34 26 26 -44 -20 -78 Z" fill="#ffd84a" />
    <path d="M -14 -82 C 50 -52 70 14 14 78" stroke="#f0b52e" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M -26 -104 L -10 -100 L -9 -82 L -21 -77 Z" fill="#8a6a3a" /><path d="M -16 84 C -20 76 -12 72 -6 67 L 8 86 C 0 92 -12 92 -16 84 Z" fill="#7a5230" />
    <path d="M 40 -34 C 54 -10 54 14 46 36" stroke="#fff3b0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);
/** A detective's cap. */
export const Hat: React.FC = () => (
  <g>
    <path d="M -84 14 Q -118 26 -108 34 Q -70 38 -46 20 Z M 84 14 Q 118 26 108 34 Q 70 38 46 20 Z" fill="#7d5138" />
    <path d="M -76 18 C -80 -34 -40 -62 0 -62 C 40 -62 80 -34 76 18 Q 0 34 -76 18 Z" fill="#a9714a" />
    <path d="M -28 -57 Q -44 -20 -38 24 M 28 -57 Q 44 -20 38 24 M -74 -8 Q 0 10 74 -8" stroke="#8a5839" strokeWidth={6} fill="none" opacity={0.8} />
    <path d="M -78 16 Q 0 36 78 16 Q 78 28 72 30 Q 0 48 -72 30 Q -78 28 -78 16 Z" fill="#7d5138" />
    <circle cy={-62} r={8} fill="#e8b04a" />
  </g>
);

/**
 * The lit part of a ball of radius R whose light goes round it: half the rim
 * plus half an ellipse. phase 0 = lit face to us, .5 = lit face away, 1 = back
 * to full; after .5 the light is on the right. Exact, never drawn by eye.
 */
export function litPath(phase: number, R: number): string {
  const p = ((phase % 1) + 1) % 1;
  const c = Math.cos(p * Math.PI * 2);
  const right = p > 0.5;
  return `M 0 ${-R} A ${R} ${R} 0 0 ${right ? 1 : 0} 0 ${R} A ${Math.max(0.01, Math.abs(c) * R)} ${R} 0 0 ${c > 0 === right ? 1 : 0} 0 ${-R} Z`;
}

/** Moon, radius 100. `phase` is the Sun's angle round her: 0 = full, .5 = new; lit side from `side`. */
export const CRATER_AT: [number, number, number][] = [[-58, -46, 17], [-32, -72, 9], [58, -56, 13], [62, 54, 16], [-73, 34, 12], [-20, 77, 10]];
/** Crater indexes by name; Doug has eyes, if you look hard. */
export const DOUG = 4;
/** Her far side has its own craters: nobody on the lawn ever sees these. */
const BACK_AT: [number, number, number][] = [[-40, -38, 22], [30, -66, 12], [52, 10, 18], [-62, 26, 10], [-8, 48, 15], [38, 66, 9], [-24, -80, 8], [72, -34, 8]];
/**
 * Craters and face never move or turn on her, in any scene; `tilt` (degrees)
 * turns only the light. Doug's face shows wherever he is lit (doug = 0 hides it).
 */
export const MoonArt: React.FC<{ id: string; phase: number; tilt?: number; mood?: Mood; darkK?: number; dark?: string; darkCrater?: string; hi?: number[]; doug?: number; face?: boolean; back?: boolean; pale?: number }> = ({ id, phase, tilt = 0, mood, darkK = 1, dark = "#4d4a86", darkCrater = "#403d76", hi = [], doug = 0.85, face = true, back = false, pale = 1 }) => {
  const s = ((phase % 1) + 1) % 1 > 0.5 ? 1 : -1;
  const at = back ? BACK_AT : CRATER_AT;
  const holes = (fill: string) => at.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * (1 + (hi[i] ?? 0) * 0.35)} fill={fill} />);
  const hidden = darkK === 0 ? `url(#${id}m)` : undefined;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><circle r={100} /></clipPath>
        <filter id={`${id}b`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={4} /></filter>
        <mask id={`${id}m`}><g transform={`rotate(${tilt})`}><path d={litPath(phase, 101)} fill="#fff" filter={`url(#${id}b)`} /></g></mask>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <g opacity={darkK}><circle r={100} fill={dark} />{holes(darkCrater)}</g>
        <g mask={`url(#${id}m)`} opacity={pale}>
          <circle r={100} fill="#fff0c4" />
          <g transform={`rotate(${tilt})`}><circle cx={-s * 26} cy={16} r={98} fill="#f7dfa2" opacity={0.65} /><circle cx={s * 14} cy={-8} r={88} fill="#fff6d8" opacity={0.8} /></g>
          {holes("#ecce8c")}
        </g>
        {hi.map((h, i) => (h > 0.01 ? <circle key={i} cx={at[i][0]} cy={at[i][1]} r={at[i][2] * 1.35 + 5} fill="none" stroke="#fff" strokeWidth={4} opacity={h} /> : null))}
      </g>
      {doug > 0.01 && !back ? <g mask={hidden}><g opacity={doug} transform={`translate(${CRATER_AT[DOUG][0]} ${CRATER_AT[DOUG][1]})`}><circle cx={-4.5} r={2.6} fill="#2d2850" /><circle cx={4.5} r={2.6} fill="#2d2850" /><path d="M -3 5 q 3 3 6 0" stroke="#2d2850" strokeWidth={1.6} fill="none" strokeLinecap="round" /></g></g> : null}
      {face && !back ? <g mask={hidden}><CuteFace y={6} gap={36} r={14} blush="#ffab8f" ink="#2d2850" mood={mood} /></g> : null}
    </g>
  );
};

/** The kid: always from behind, never speaks. `up` lifts the right arm. */
export const KidArt: React.FC<{ id: string; light: Light; wave?: number; up?: number }> = ({ id, light, wave = 0, up = 1 }) => {
  const hx = 74 + (102 - 74) * up + Math.sin(wave) * 12 * up, hy = 82 - 170 * up;
  return (
  <g>
    <g stroke="#ef7468" strokeWidth={34} strokeLinecap="round" fill="none">
      <path d="M -52 8 q -26 34 -24 66" /><path d={`M 48 12 Q ${88 - up * 4} ${34 - up * 40} ${hx} ${hy}`} />
    </g>
    <circle cx={hx} cy={hy} r={19} fill="#f3b58e" /><circle cx={-76} cy={82} r={17} fill="#f3b58e" />
    <ellipse cx={-30} cy={158} rx={30} ry={15} fill="#f3b58e" /><ellipse cx={30} cy={158} rx={30} ry={15} fill="#f3b58e" />
    <Soft id={`${id}p`} size={90} light={light} fill="#f58a7b" d="M -50 -24 C -74 40 -76 110 -66 150 Q 0 168 66 150 C 76 110 74 40 50 -24 Z">
      {[[-34, 26], [22, 8], [-6, 62], [42, 74], [-40, 104], [18, 118]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(.9)`} d="M0 -9 L2.6 -2.8 9 -2.5 4 1.8 5.6 8.4 0 4.8 -5.6 8.4 -4 1.8 -9 -2.5 -2.6 -2.8Z" fill="#ffe08f" />)}
    </Soft>
    <circle cx={-84} cy={-78} r={16} fill="#f3b58e" /><circle cx={84} cy={-78} r={16} fill="#f3b58e" />
    <Soft id={`${id}h`} size={92} light={light} fill="#7a4a35" d="M 0 -184 C 14 -204 40 -196 30 -178 C 74 -172 96 -132 92 -88 C 90 -34 50 -8 0 -8 C -50 -8 -90 -34 -92 -88 C -96 -138 -62 -178 -14 -180 C -20 -196 -8 -200 0 -184 Z">
      <path d="M -20 -150 q 22 34 6 70 M 24 -140 q 22 30 14 64 M -56 -112 q 12 24 4 50" stroke="#63392a" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.7} />
    </Soft>
  </g>
  );
};

const spike = (r0: number, r1: number, w: number) => `M ${-w} ${-r0} Q ${-w * 0.5} ${-(r0 + r1) / 2} ${-w * 0.16} ${-r1 + 5} Q 0 ${-r1 - 4} ${w * 0.16} ${-r1 + 5} Q ${w * 0.5} ${-(r0 + r1) / 2} ${w} ${-r0} Z`;
/** Sunny, disc radius 120. He is the light, so nothing shades him. */
export const SunnyArt: React.FC<{ id: string; mood?: Mood; t?: number; flare?: number }> = ({ id, mood, t = 0, flare = 0 }) => (
  <g>
    <defs>
      <radialGradient id={`${id}h`}><stop offset=".3" stopColor="#ffd76a" stopOpacity=".6" /><stop offset="1" stopColor="#ffd76a" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}g`} cx=".4" cy=".34" r=".75"><stop offset="0" stopColor="#ffee9c" /><stop offset=".6" stopColor="#ffd152" /><stop offset="1" stopColor="#ffb338" /></radialGradient>
    </defs>
    <circle r={300 + flare * 60} fill={`url(#${id}h)`} />
    <g transform={`rotate(${t * 0.25})`}>
      {Array.from({ length: 14 }, (_, i) => <path key={i} transform={`rotate(${(i * 360) / 14})`} d={spike(112, (i % 2 ? 166 : 188) + flare * 26 + Math.sin(t / 9 + i * 1.7) * 4, i % 2 ? 23 : 28)} fill={i % 2 ? "#ffb23e" : "#ff9a3a"} />)}
    </g>
    <circle r={122} fill={`url(#${id}g)`} />
    <path d="M -84 -62 q 22 -34 58 -44" stroke="#fffbe0" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.85} />
    <CuteFace y={-10} gap={47} r={19} blush="#ff8a5c" ink="#5a2a1c" mood={{ open: 0.6, brow: 0.2, ...mood }} mouth={2.5} />
  </g>
);

const CLOUD_D = "M -128 66 C -186 66 -196 -8 -140 -20 C -150 -78 -84 -104 -52 -74 C -34 -130 58 -132 72 -76 C 116 -98 164 -62 146 -14 C 194 0 184 66 132 66 Q 0 84 -128 66 Z";
export const CloudiaArt: React.FC<{ id: string; light: Light; mood?: Mood; tint?: string }> = ({ id, light, mood, tint = "#f4f1fb" }) => (
  <g>
    <Soft id={id} size={120} light={light} fill={tint} d={CLOUD_D}>
      <path d="M -112 44 q 34 26 72 4 q 40 26 78 2 q 40 22 70 -8 L 150 90 L -150 90 Z" fill="#c9c4e6" opacity={0.6} />
    </Soft>
    <g stroke="#4a3a6b" strokeWidth={5} strokeLinecap="round">
      {[-1, 1].map((s) => [0, 1, 2].map((i) => <path key={`${s}${i}`} d={`M ${s * (52 + i * 6)} ${-26 + i * 6} l ${s * (6 + i * 4)} ${-12 + i * 5}`} />))}
    </g>
    <CuteFace y={-12} gap={42} r={17} blush="#ff9fc4" ink="#4a3a6b" mood={mood} mouth={0.9} />
    <g transform="translate(0 66)"><path d="M 0 0 C -20 -26 -50 -26 -46 0 C -50 26 -20 26 0 0 C 20 -26 50 -26 46 0 C 50 26 20 26 0 0 Z" fill="#ff6fa3" /><circle r={11} fill="#e84f8a" /></g>
  </g>
);

const ROCK_D = "M -118 92 C -142 34 -118 -52 -62 -84 C -16 -110 50 -104 88 -62 C 128 -18 138 48 120 92 Q 0 110 -118 92 Z";
/** Rock. With `phase` he is lit like the moon, for the scene that explains her. */
export const RockArt: React.FC<{ id: string; light: Light; mood?: Mood; phase?: number; yaw?: number }> = ({ id, light, mood, phase, yaw = 0 }) => {
  const spots = <g opacity={0.5}><ellipse cx={-70} cy={-28} rx={17} ry={12} fill="#8d7f94" /><ellipse cx={74} cy={52} rx={21} ry={14} fill="#8d7f94" /><ellipse cx={46} cy={-64} rx={11} ry={8} fill="#8d7f94" /></g>;
  const moss = <path d="M -78 -78 C -30 -120 60 -112 92 -62 q -14 22 -30 4 q -16 24 -36 0 q -18 24 -40 2 q -20 18 -32 -6 q -18 10 -32 -16 Z" fill="#7fbf7a" />;
  if (phase === undefined)
    return <g><Soft id={id} size={118} light={light} fill="#b3a4b6" d={ROCK_D}>{spots}{moss}</Soft><CuteFace y={4} gap={46} r={15} blush="#e79aa6" mood={mood} mouth={0.8} /></g>;
  return (
    <g>
      <defs><clipPath id={`${id}c`}><path d={ROCK_D} /></clipPath><filter id={`${id}b`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter><mask id={`${id}m`}><path d={litPath(phase, 140)} fill="#fff" filter={`url(#${id}b)`} /></mask></defs>
      <g clipPath={`url(#${id}c)`}>
        <path d={ROCK_D} fill="#4c4274" /><g opacity={0.5}>{spots}</g>
        <g mask={`url(#${id}m)`}><path d={ROCK_D} fill="#ffcf9e" />{spots}{moss}</g>
      </g>
      <Turned yaw={yaw} reach={66}><CuteFace y={4} gap={46} r={15} blush="#e79aa6" mood={mood} mouth={0.8} /></Turned>
    </g>
  );
};

export const VolcanoArt: React.FC<{ id: string; light: Light; mood?: Mood; t?: number }> = ({ id, light, mood, t = 0 }) => (
  <g>
    {[0, 1, 2].map((i) => { const k = ((t / 90 + i / 3) % 1); return <circle key={i} cx={Math.sin(k * 5 + i) * 12} cy={-180 - k * 90} r={12 + k * 20} fill="#f6d9e4" opacity={0.5 * (1 - k)} />; })}
    <Soft id={id} size={150} light={light} fill="#7c65a6" d="M -190 4 C -122 -28 -78 -156 -46 -176 Q 0 -160 46 -176 C 78 -156 122 -28 190 4 Q 0 16 -190 4 Z">
      <path d="M -50 -182 Q 0 -160 50 -182 L 44 -150 Q 32 -118 20 -140 Q 8 -96 -8 -134 Q -26 -108 -36 -144 Z" fill="#ff9a5c" />
    </Soft>
    <CuteFace y={-78} gap={26} r={9.5} blush="#ff9f8f" mood={mood} />
  </g>
);

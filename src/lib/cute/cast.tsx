import React from "react";

// The cast, redrawn in 2D. Cute comes from proportion: eyes low and wide apart,
// solid and dark with two soft highlights (no whites, no lids), a tiny mouth
// between them, big blush, chubby bodies, stub limbs. Volume comes from light:
// every body is lit from one direction (lx, ly) with a soft shade and a warm rim.

export type Light = { x: number; y: number; shade: string; rim: string; k?: number };
export type Mood = { look?: [number, number]; open?: number; smile?: number; shut?: boolean; brow?: number };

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
        <g transform={`translate(0 ${r * 0.75})`}>
          <path d={`M ${-w} 0 Q 0 ${r * 0.18} ${w} 0 Q ${w * 0.9} ${r * (0.6 + o * 1.3)} 0 ${r * (0.6 + o * 1.3)} Q ${-w * 0.9} ${r * (0.6 + o * 1.3)} ${-w} 0 Z`} fill="#7a2f45" stroke={ink} strokeWidth={r * 0.14} strokeLinejoin="round" />
          <ellipse cy={r * (0.42 + o * 1.05)} rx={w * 0.5} ry={r * 0.26 * (0.5 + o)} fill="#ff8f96" />
        </g>
      ) : (
        <path d={`M ${-w * 0.7} ${r * 0.78} Q 0 ${r * (0.78 + 0.62 * sm)} ${w * 0.7} ${r * 0.78}`} fill="none" stroke={ink} strokeWidth={r * 0.2} strokeLinecap="round" />
      )}
    </g>
  );
};

export const DripArt: React.FC<{ id: string; light: Light; mood?: Mood; wave?: number }> = ({ id, light, mood, wave = 0 }) => (
  <g>
    <g stroke="#35a5d8" strokeWidth={24} strokeLinecap="round" fill="none">
      <path d="M -86 34 q -30 14 -36 40" />
      <path d={wave ? `M 86 26 q 42 -14 ${46 + Math.sin(wave) * 10} -62` : "M 86 34 q 30 14 36 40"} />
    </g>
    <ellipse cx={-36} cy={118} rx={30} ry={17} fill="#2f98cb" /><ellipse cx={36} cy={118} rx={30} ry={17} fill="#2f98cb" />
    <Soft id={id} size={110} light={light} fill="#5ccdf0" d="M 22 -142 C 26 -96 112 -52 112 22 C 112 84 62 120 0 120 C -62 120 -112 84 -112 22 C -112 -40 -26 -78 22 -142 Z">
      <ellipse cx={0} cy={96} rx={86} ry={34} fill="#a5ebfb" opacity={0.55} />
      <ellipse cx={-52} cy={-38} rx={13} ry={26} transform="rotate(34 -52 -38)" fill="#fff" opacity={0.75} />
    </Soft>
    <CuteFace y={20} gap={47} r={20} blush="#ff9fb4" ink="#173a5e" mood={mood} />
  </g>
);

/** Moon, radius 100. `phase` is the Sun's angle round her: 0 = full, .5 = new; lit side from `side`. */
export const MoonArt: React.FC<{ id: string; phase: number; mood?: Mood }> = ({ id, phase, mood }) => {
  // the lit part of a ball seen from here: half the rim plus a half ellipse. True, not decorative.
  const a = phase * Math.PI * 2;
  const right = phase > 0.5; // growing moon: lit on the right
  const c = Math.cos(a); // 1 full .. -1 new
  const R = 101;
  const s = right ? 1 : -1;
  const lit = `M 0 ${-R} A ${R} ${R} 0 0 ${right ? 1 : 0} 0 ${R} A ${Math.abs(c) * R} ${R} 0 0 ${(c > 0) === right ? 1 : 0} 0 ${-R} Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><circle r={100} /></clipPath>
        <filter id={`${id}b`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={5} /></filter>
        <mask id={`${id}m`}><path d={lit} fill="#fff" filter={`url(#${id}b)`} /></mask>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <circle r={100} fill="#4d4a86" />
        <Craters dark />
        <g mask={`url(#${id}m)`}>
          <circle r={100} fill="#fff0c4" />
          <circle cx={-s * 26} cy={16} r={98} fill="#f7dfa2" opacity={0.65} />
          <circle cx={s * 14} cy={-8} r={88} fill="#fff6d8" opacity={0.8} />
          <Craters />
        </g>
      </g>
      <CuteFace y={6} gap={36} r={14} blush="#ffab8f" ink="#2d2850" mood={mood} />
    </g>
  );
};
const Craters: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <g fill={dark ? "#403d76" : "#ecce8c"}>
    <circle cx={-58} cy={-46} r={17} /><circle cx={-32} cy={-70} r={8} /><circle cx={56} cy={-56} r={12} />
    <circle cx={64} cy={52} r={16} /><circle cx={-22} cy={76} r={11} /><circle cx={-74} cy={36} r={8} />
  </g>
);

export const KidArt: React.FC<{ id: string; light: Light; wave?: number }> = ({ id, light, wave = 0 }) => (
  <g>
    <g stroke="#ef7468" strokeWidth={34} strokeLinecap="round" fill="none">
      <path d="M -52 8 q -26 34 -24 66" /><path d={`M 52 4 q 44 -20 ${50 + Math.sin(wave) * 12} -84`} />
    </g>
    <circle cx={102 + Math.sin(wave) * 12} cy={-88} r={19} fill="#f3b58e" /><circle cx={-76} cy={82} r={17} fill="#f3b58e" />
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

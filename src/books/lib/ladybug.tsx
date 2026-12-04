import React from "react";
import { kidTheme } from "../../lib/kid/theme";

// A ladybug (SVG, page px; draw in `under` / `over`). Small, red with black
// spots, a black head with two white dot eyes, no mouth.
//
//   pose "walk"  side view on her six tiny legs; (x, y) is where her feet
//                touch the surface. `tilt` rotates her about her feet (walking
//                up Rock's curved back). `marks` adds tiny motion dashes
//                behind her (default on).
//   pose "hold"  hanging on, flat: shell pressed low, legs splayed out
//                gripping (in the wind, in a splash). (x, y) = her feet.
//   pose "open"  still standing, wing cases lifted and wings out (about to
//                fly off). (x, y) = her feet. `marks` adds flap arcs.
//   pose "fly"   wing cases lifted, two see-through wings out; (x, y) is her
//                body centre. `marks` adds little flap arcs.
//
// `s` = 1 is ~70 px nose to tail; `dir` 1 faces right, -1 left.

/**
 * Where to stand a small thing ON a character's outline: the point at `deg`
 * round its hull ellipse (-90 = the very top, 180 = the left side, -150 =
 * half-way down the upper left) and the `tilt` that stands it upright on the
 * surface there. Pass an adapter's `hull(pose)`:
 *
 *   <Ladybug {...onHull(ROCK.hull(rock.pose), -150)} s={1.2} />
 *
 * A hull is an ellipse and most bodies are not, so away from the top the
 * point can sit off the drawn outline: `inset` (0..1) pulls it in toward the
 * centre (Rock's sides want ~0.1). For "on his front, above his mouth" use
 * the adapter's `mouth(pose)` a little higher instead (a face is not on the
 * outline).
 */
export function onHull(
  h: { cx: number; cy: number; rx: number; ry: number },
  deg: number,
  inset = 0,
): { x: number; y: number; tilt: number } {
  const a = (deg * Math.PI) / 180;
  const x = h.cx + h.rx * (1 - inset) * Math.cos(a);
  const y = h.cy + h.ry * (1 - inset) * Math.sin(a);
  // the tangent, pointing clockwise round the top (left to right over it)
  const tx = -h.rx * Math.sin(a);
  const ty = h.ry * Math.cos(a);
  return { x, y, tilt: (Math.atan2(ty, tx) * 180) / Math.PI };
}

const RED = "#e5352b";
const RED_DARK = "#b3231b";
const BLACK = "#1f2430";

export const Ladybug: React.FC<{
  x: number;
  y: number;
  s?: number;
  dir?: 1 | -1;
  pose?: "walk" | "hold" | "open" | "fly";
  tilt?: number;
  marks?: boolean;
  ink?: string;
}> = ({ x, y, s = 1, dir = 1, pose = "walk", tilt = 0, marks = true, ink = kidTheme.ink }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s * dir} ${s})`}>
    {pose === "walk" ? (
      <Walk marks={marks} ink={ink} />
    ) : pose === "hold" ? (
      <Hold />
    ) : pose === "open" ? (
      <g transform="translate(0 -24)">
        <Fly marks={marks} ink={ink} legs />
      </g>
    ) : (
      <Fly marks={marks} ink={ink} />
    )}
  </g>
);

const Eyes: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g>
    <circle cx={cx} cy={cy} r={3.6} fill="#ffffff" />
    <circle cx={cx + 1} cy={cy + 0.3} r={1.7} fill={BLACK} />
    <circle cx={cx + 6.5} cy={cy + 1.8} r={3.1} fill="#ffffff" />
    <circle cx={cx + 7.4} cy={cy + 2} r={1.5} fill={BLACK} />
  </g>
);

const Antennae: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={BLACK} strokeWidth={2.2} strokeLinecap="round" fill="none">
    <path d={`M ${x} ${y} q 6 -10 14 -12`} />
    <path d={`M ${x - 3} ${y - 1} q 3 -12 9 -16`} />
    <circle cx={x + 14} cy={y - 12} r={2.2} fill={BLACK} />
    <circle cx={x + 6} cy={y - 17} r={2} fill={BLACK} />
  </g>
);

const SPOTS: [number, number, number][] = [
  [-15, -24, 6],
  [3, -31, 6.4],
  [-24, -12, 4.4],
  [13, -17, 5.2],
  [-3, -15, 4],
];

const Walk: React.FC<{ marks: boolean; ink: string }> = ({ marks, ink }) => (
  <g>
    {marks ? (
      <g stroke={ink} strokeWidth={3} strokeLinecap="round" opacity={0.55}>
        <line x1={-42} y1={-26} x2={-58} y2={-26} />
        <line x1={-40} y1={-14} x2={-62} y2={-14} />
        <line x1={-36} y1={-3} x2={-48} y2={-3} />
      </g>
    ) : null}
    {/* six legs, three showing, mid-step */}
    <g stroke={BLACK} strokeWidth={2.6} strokeLinecap="round" fill="none">
      <path d="M -16 -6 l -6 6" />
      <path d="M -2 -6 l 2 6" />
      <path d="M 14 -6 l 7 6" />
    </g>
    {/* head */}
    <circle cx={27} cy={-12} r={11} fill={BLACK} />
    <Antennae x={33} y={-20} />
    <Eyes cx={27} cy={-15} />
    {/* shell */}
    <path d="M -32 -6 C -32 -42 24 -46 26 -6 Z" fill={RED} stroke={BLACK} strokeWidth={3.4} strokeLinejoin="round" />
    <path d="M -24 -22 Q -12 -36 6 -37" stroke="#ffffff" strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.55} />
    {SPOTS.map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill={BLACK} />
    ))}
    <path d="M -32 -6 L 26 -6" stroke={BLACK} strokeWidth={3.4} strokeLinecap="round" />
  </g>
);

/** Hanging on, flat: a low wide shell, legs splayed and gripping. */
const Hold: React.FC = () => (
  <g>
    <g stroke={BLACK} strokeWidth={2.8} strokeLinecap="round" fill="none">
      <path d="M -22 -4 l -14 4" />
      <path d="M -6 -4 l -4 5" />
      <path d="M 10 -4 l 6 5" />
      <path d="M 22 -4 l 14 3" />
    </g>
    <ellipse cx={31} cy={-7} rx={9} ry={7} fill={BLACK} />
    <g stroke={BLACK} strokeWidth={2.2} strokeLinecap="round" fill="none">
      <path d="M 37 -10 q 8 -3 14 -1" />
      <path d="M 36 -12 q 6 -6 12 -6" />
    </g>
    <circle cx={33} cy={-9} r={2.6} fill="#ffffff" />
    <circle cx={33.6} cy={-9} r={1.3} fill={BLACK} />
    <path d="M -36 -3 C -34 -24 24 -26 28 -3 Z" fill={RED} stroke={BLACK} strokeWidth={3.4} strokeLinejoin="round" />
    <path d="M -24 -12 Q -10 -20 8 -21" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.55} />
    {[
      [-17, -12, 5.2],
      [2, -17, 5.6],
      [15, -9, 4.4],
      [-4, -7, 3.6],
    ].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill={BLACK} />
    ))}
    <path d="M -36 -3 L 28 -3" stroke={BLACK} strokeWidth={3.4} strokeLinecap="round" />
  </g>
);

const Fly: React.FC<{ marks: boolean; ink: string; legs?: boolean }> = ({ marks, ink, legs = false }) => (
  <g>
    {/* see-through wings, out behind and up */}
    <g stroke={ink} strokeWidth={2} opacity={0.9}>
      <ellipse cx={-26} cy={-26} rx={30} ry={11} transform="rotate(-28 -26 -26)" fill="#e9f1f7" fillOpacity={0.75} />
      <ellipse cx={-30} cy={-14} rx={28} ry={10} transform="rotate(-8 -30 -14)" fill="#e9f1f7" fillOpacity={0.75} />
    </g>
    {marks ? (
      <g stroke={ink} strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.55}>
        <path d="M -40 -58 q -12 4 -16 14" />
        <path d="M -62 -36 q -8 6 -8 16" />
      </g>
    ) : null}
    {/* body underneath: black, legs tucked */}
    <ellipse cx={-2} cy={2} rx={26} ry={13} fill={BLACK} />
    <g stroke={BLACK} strokeWidth={2.4} strokeLinecap="round" fill="none">
      {legs ? (
        // standing: legs reach down to the surface (24 below the body centre)
        <>
          <path d="M -12 12 l -6 12" />
          <path d="M 0 13 l 1 11" />
          <path d="M 12 12 l 7 12" />
        </>
      ) : (
        <>
          <path d="M -12 12 l -4 6" />
          <path d="M 0 13 l 0 7" />
          <path d="M 12 12 l 4 6" />
        </>
      )}
    </g>
    <circle cx={25} cy={0} r={11} fill={BLACK} />
    <Antennae x={31} y={-8} />
    <Eyes cx={25} cy={-3} />
    {/* the far wing case, lifted */}
    <g transform="rotate(-38 6 -6)">
      <path d="M 6 -6 C 4 -30 -40 -32 -42 -6 Z" fill={RED_DARK} stroke={BLACK} strokeWidth={3} strokeLinejoin="round" />
    </g>
    {/* the near wing case, lifted a little less */}
    <g transform="rotate(-22 10 -2)">
      <path d="M 10 -2 C 8 -30 -38 -34 -40 -2 Z" fill={RED} stroke={BLACK} strokeWidth={3.2} strokeLinejoin="round" />
      <circle cx={-12} cy={-18} r={5.5} fill={BLACK} />
      <circle cx={-28} cy={-9} r={4.2} fill={BLACK} />
      <circle cx={0} cy={-9} r={4} fill={BLACK} />
    </g>
  </g>
);

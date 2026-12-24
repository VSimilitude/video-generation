import React from "react";
import { interpolateColors } from "remotion";
import { VolcanoArt } from "../../lib/cute/cast";
import { HORIZON, SKY_DEPTH } from "../../lib/cute/lawn";
import { Layer, lightOf, rnd, type Cam, type Sky } from "../../lib/cute/stage";

/** Where the water's edge stands on the stage: 0 = far out, 1 = right up the sand. */
export const edgeY = (tide: number) => 742 + tide * 210;
/**
 * Place 1, first version: wet and dry sand, the sea, the mountain and Ember's island on the horizon.
 * The camera looks south, as on the lawn. `tide` moves the edge; small waves run up and back on it.
 */
export const Beach: React.FC<{ /** Two beaches on screen at once need two names. */ id?: string; volcano?: boolean; f: number; cam: Cam; sky: Sky; tide?: number; inSky?: React.ReactNode; children?: React.ReactNode }> = ({ id = "B", volcano = true, f, cam, sky, tide = 0.1, inSky, children }) => {
  const light = lightOf(sky), y = edgeY(tide), lap = Math.sin(f / 26) * 9;
  // sand takes the colour of the night
  const sand = (c: string, k = 0.62) => interpolateColors(sky.stars * k, [0, 1], [c, sky.seaB]);
  const line = (dy: number, k: number) => { let d = `M -900 ${y + dy}`; for (let x = -900; x < 2900; x += 190) d += ` q 95 ${k * (18 + Math.sin(f / 30 + x) * 8)} 190 0`; return d; };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2={HORIZON + 10}><stop offset="0" stopColor={sky.top} /><stop offset=".55" stopColor={sky.mid} /><stop offset="1" stopColor={sky.low} /></linearGradient>
        <linearGradient id={`${id}sea`} gradientUnits="userSpaceOnUse" x1="0" y1={HORIZON} x2="0" y2={y + 40}><stop offset="0" stopColor={sky.seaA} /><stop offset="1" stopColor={sky.seaB} /></linearGradient>
        <linearGradient id={`${id}sand`} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2="1120"><stop offset="0" stopColor={sand("#c79a78")} /><stop offset=".3" stopColor={sand("#e2ba8c")} /><stop offset="1" stopColor={sand("#f4d7a4")} /></linearGradient>
        <filter id="Lb5"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <Layer cam={cam} depth={0.12}><rect x={-800} y={-900} width={3520} height={2600} fill={`url(#${id}sky)`} /></Layer>
      <Layer cam={cam} depth={SKY_DEPTH}>{inSky}</Layer>
      <Layer cam={cam} depth={0.5}>
        <rect x={-800} y={HORIZON} width={3520} height={900} fill={`url(#${id}sea)`} />
        {volcano ? <>
        <g transform={`translate(700 ${HORIZON + 8}) scale(.92)`}><VolcanoArt id={`${id}vol`} light={light} t={f} mood={{ smile: 0.6, shut: (f + 40) % 131 < 4 }} /></g>
        <g transform={`translate(985 ${HORIZON + 8})`}><path d="M -74 2 Q -50 -46 0 -48 Q 52 -46 74 2 Z" fill="#54406e" /><path d="M -8 -48 q 0 -20 -16 -24 M -8 -48 q 4 -18 18 -18" stroke="#6fae74" strokeWidth={6} strokeLinecap="round" fill="none" /></g>
        </> : null}
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-300 + rnd(i, 21) * 2500 + Math.sin(f / 25 + i) * 14} ${HORIZON + 14 + rnd(i, 22) * 40} q 16 -9 32 0 q 16 9 32 0`} stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.25} />)}
      </Layer>
      <Layer cam={cam}>
        <path d={`${line(0, 1)} L 2900 1900 L -900 1900 Z`} fill={`url(#${id}sand)`} />
        <path d={line(lap + 26, 1)} stroke={sky.seaA} strokeWidth={34} fill="none" opacity={0.45} />
        <path d={line(lap + 8, 1)} stroke="#fffaf0" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.9} />
        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-500 + rnd(i, 31) * 2900} cy={y + 90 + rnd(i, 32) * 420} r={2 + rnd(i, 33) * 3} fill={i % 3 ? "#b98a5e" : "#fff2cf"} opacity={0.55} />)}
        {children}
      </Layer>
    </g>
  );
};

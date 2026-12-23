import React from "react";
import { AbsoluteFill } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { VolcanoArt, type Light } from "../../lib/cute/cast";
import { FONT } from "../../lib/cute/stage";
import { Boom as OldBoom } from "../storm/scenes/Boom";
import { Ember as OldEmber } from "../volcano/scenes/Ember";
import { BoomArt, EmberArt, type BoomLook } from "./castMore";

const L: Light = { x: 0.5, y: -0.85, shade: "#33286e", rim: "#efe6ff", k: 0.85 };
const Lab: React.FC<{ x: number; y: number; t: string; s?: number; a?: "start" | "middle"; c?: string }> = ({ x, y, t, s = 32, a = "middle", c = "#fff6d8" }) => <text x={x} y={y} textAnchor={a} fontFamily={FONT} fontWeight={600} fontSize={s} fill={c}>{t}</text>;
const Row: React.FC<{ y: number; n: string; name: string; shape: BoomLook["shape"] }> = ({ y, n, name, shape }) => {
  const b = (id: string, p: Partial<BoomLook>) => <BoomArt id={`${n}${id}`} light={L} shape={shape} {...p} />;
  return (
    <g transform={`translate(0 ${y})`}>
      <clipPath id={`MR${n}`}><rect x={330} width={1574} height={362} rx={24} /></clipPath>
      <rect x={330} y={0} width={1574} height={362} rx={24} fill="#3d3787" opacity={0.75} />
      <g clipPath={`url(#MR${n})`}>
      <g transform="translate(640 186) scale(.6)">{b("a", { distance: 1, t: 0.4, walking: 1, mood: { open: 0.3 } })}</g>
      <g transform="translate(1000 192) scale(.84)">{b("b", { distance: 0.38, t: 1.1, walking: 1, mood: { open: 0.55, look: [0.5, 0] } })}</g><Lab x={1000} y={346} t="three counts" />
      <g transform="translate(1262 214) scale(1)">{b("c", { distance: 0, t: 0.2, mood: { open: 0.85 } })}</g><Lab x={1262} y={346} t="at the pole" />
      <g transform="translate(1510 202) scale(1)">{b("d", { distance: 0.18, t: 0.6, hush: 1, mood: { look: [0.3, -0.7], brow: 0.8, smile: 0.6 } })}</g><Lab x={1510} y={346} t="she hears him" />
      <g transform="translate(1766 196) scale(.88)">{b("e", { newborn: 1, t: 0.3 })}</g><Lab x={1766} y={346} t="just born" /><Lab x={640} y={346} t="far away" />
      </g>
      <circle cx={376} cy={42} r={28} fill="#ffd45e" /><Lab x={376} y={54} t={n} s={36} c="#2b2440" /><Lab x={416} y={53} t={name} s={30} a="start" />
    </g>
  );
};
export const LightningMoreSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#221d55" }}>
    <BookFontGate>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
        <defs><linearGradient id="MSs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a5a9e" /><stop offset="1" stopColor="#f0a08c" /></linearGradient><clipPath id="MSc"><rect x={330} y={750} width={1574} height={314} rx={24} /></clipPath></defs>
        <rect x={16} y={12} width={298} height={728} rx={24} fill="#8b86ad" /><Lab x={165} y={62} t="The old Boom" c="#231d48" /><rect x={16} y={750} width={298} height={314} rx={24} fill="#c9694a" /><Lab x={165} y={796} t="The old Ember" c="#3a1420" />
        <Row y={12} n="A" name="a rumble round his edge" shape="rumble" /><Row y={378} n="B" name="made of rings of sound" shape="rings" />
        <g clipPath="url(#MSc)">
          <rect x={330} y={750} width={1574} height={314} fill="url(#MSs)" /><rect x={330} y={975} width={1574} height={100} fill="#6f6fb0" />
          <g transform="translate(1290 980) scale(1.02)"><VolcanoArt id="MSv" light={L} t={20} mood={{ look: [0.9, 0.2], smile: 0.7 }} /></g>
          <g transform="translate(1610 986)"><EmberIsland /></g>
        </g>
        <g transform="translate(560 916) scale(.92)"><EmberArt id="MSe1" light={L} t={0.4} mood={{ open: 0.7, look: [0.5, -0.3] }} /></g><Lab x={560} y={1052} t="new Ember" />
        <g transform="translate(860 916) scale(.92)"><EmberArt id="MSe2" light={L} t={1.6} mood={{ look: [0.9, -0.2], smile: -0.4, brow: -1 }} /></g><Lab x={860} y={1052} t="still waiting" />
        <Lab x={1450} y={1052} t="on her island, beside the volcano" />
      </svg>
      <div style={{ position: "absolute", inset: 0 }}><OldBoom x={165} y={390} scale={1.12} distance={0} emotion="happy" /><OldEmber x={165} y={925} scale={0.72} /></div>
    </BookFontGate>
  </AbsoluteFill>
);
/** Ember where she lives now: sunk to the chin in the top of her own black island. */
const EmberIsland: React.FC = () => (
  <g>
    <g transform="translate(0 -96) scale(.62)"><EmberArt id="MSe3" light={L} t={0.9} mood={{ open: 0.6, look: [-1, -0.7] }} /></g>
    <path d="M -190 4 C -150 -46 -96 -66 -62 -62 Q 0 -34 62 -62 C 100 -66 150 -44 190 4 Z" fill="#4b3560" /><path d="M -62 -62 Q 0 -34 62 -62" stroke="#ff9a4a" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M 118 -46 q -2 -22 -18 -28 M 118 -46 q 4 -20 20 -22" stroke="#6fae74" strokeWidth={7} strokeLinecap="round" fill="none" />
  </g>
);

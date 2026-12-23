import React from "react";
import { AbsoluteFill } from "remotion";
import { CuteFace, type Light, type Mood } from "../../lib/cute/cast";
import { FONT } from "../../lib/cute/stage";
import { BookFontGate } from "../../books/lib/frame";
import { Crackle, RodneyArt, SparkHand } from "./cast";

// Three steps of the touch, for Mike: Flash as a thick classic bolt. Dim while
// she feels her way down; the light starts where they touch and runs UP.
const PTS: [number, number, number][] = [[470, 96, 78], [292, 330, 70], [418, 338, 66], [262, 540, 54], [366, 548, 46], [322, 682, 0]];
const LIGHT: Light = { x: 0.4, y: -0.8, shade: "#2a2466", rim: "#e8e2ff", k: 0.9 };
const bolt = (p: [number, number, number][]) => `M ${p.map(([x, y, w]) => `${x - w} ${y}`).join(" L ")} L ${[...p].reverse().map(([x, y, w]) => `${x + w} ${y}`).join(" L ")} Z`;

const Bolt: React.FC<{ id: string; pts: [number, number, number][]; litFrom?: number; mood: Mood }> = ({ id, pts, litFrom, mood }) => {
  const d = bolt(pts);
  return (
    <g strokeLinejoin="round">
      <defs>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7fe0" /><stop offset="1" stopColor="#a99cf2" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfe6ff" /></linearGradient>
        <clipPath id={`${id}c`}><rect x={-60} y={litFrom ?? 5000} width={760} height={1200} /></clipPath>
        <filter id={`${id}g`} x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation="26" /></filter>
      </defs>
      <path d={d} fill={`url(#${id}d)`} stroke="#5c50b8" strokeWidth={9} opacity={0.82} />
      {litFrom !== undefined ? <g><path d={bolt(pts.slice(2))} fill="#9fd0ff" stroke="#9fd0ff" strokeWidth={34} filter={`url(#${id}g)`} /><g clipPath={`url(#${id}c)`}><path d={d} fill={`url(#${id}l)`} stroke="#5aa6ff" strokeWidth={12} /></g></g> : null}
      <g transform="translate(383 212)"><CuteFace gap={30} r={15} blush="#ff9fd0" ink="#2f2263" mood={mood} /></g>
    </g>
  );
};

const Panel: React.FC<{ n: number; text: string[]; children: React.ReactNode }> = ({ n, text, children }) => (
  <g transform={`translate(${(n - 1) * 640} 0)`}>
    <clipPath id={`P${n}`}><rect x={6} width={628} height={1080} rx={26} /></clipPath>
    <g clipPath={`url(#P${n})`}>
      <rect width={640} height={1080} fill="url(#Psky)" />
      <path d="M -20 -20 H 660 V 96 q -50 52 -112 14 q -60 54 -128 6 q -62 50 -130 0 q -66 50 -130 -4 q -80 40 -180 -20 Z" fill="#544b98" />
      {[70, 190, 300, 420, 540, 610].map((x, i) => <Crackle key={i} kind="minus" x={x} y={44 + (i % 2) * 26} r={13} o={0.9} />)}
      {children}
      <rect y={962} width={640} height={130} fill="#221d55" opacity={0.92} />
      <circle cx={58} cy={1020} r={32} fill="#ffd45e" /><text x={58} y={1035} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={42} fill="#2b2440">{n}</text>
      {text.map((t, i) => <text key={i} x={108} y={1012 + i * 42} fontFamily={FONT} fontWeight={600} fontSize={34} fill="#fff6d8">{t}</text>)}
    </g>
  </g>
);

const Rodney: React.FC<{ id: string; hand?: number; mood: Mood; plus?: boolean }> = ({ id, hand = 0, mood, plus }) => (
  <g>
    <path d="M 300 890 L 312 1000 H 330 L 342 890 Z" fill="#aab4d8" />
    {plus ? [0, 1, 2].map((i) => <Crackle key={i} kind="plus" x={i % 2 ? 364 : 276} y={905 + i * 22} r={13} />) : null}
    <g transform="translate(321 852) scale(.62)"><RodneyArt id={id} light={LIGHT} mood={mood} /></g>
    {hand > 0 ? <g transform={`translate(321 756) rotate(-90) scale(${hand})`}><SparkHand color="#ffd45e" core="#fffbe6" wag={0} /></g> : null}
  </g>
);

export const LightningStoryboard: React.FC = () => (
  <AbsoluteFill style={{ background: "#120f33" }}>
    <BookFontGate><svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <defs><linearGradient id="Psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2768" /><stop offset=".7" stopColor="#6f61b4" /><stop offset="1" stopColor="#8f82cc" /></linearGradient></defs>
      <Panel n={1} text={["Dim and slow. She feels her", "way down, step by step."]}>
        <Bolt id="b1" pts={[PTS[0], PTS[1], PTS[2], [300, 490, 0]]} mood={{ look: [-0.4, 1.6], open: 0.2 }} />
        <Rodney id="r1" mood={{ look: [0.6, -2], smile: 0.8, brow: 0.3 }} />
      </Panel>
      <Panel n={2} text={["Rodney's little spark", "reaches up. Nearly..."]}>
        <Bolt id="b2" pts={PTS} mood={{ look: [-0.6, 2], open: 0.35 }} />
        <Rodney id="r2" hand={0.5} plus mood={{ look: [0, -2.4], open: 0.3, brow: 0.4 }} />
      </Panel>
      <Panel n={3} text={["They touch. FLASH starts at", "Rodney and races UP."]}>
        <Bolt id="b3" pts={[...PTS.slice(0, 5), [321, 762, 0]]} litFrom={330} mood={{ look: [0, 0.8], open: 0.9, brow: 0.5 }} />
        <circle cx={321} cy={752} r={34} fill="#ffffff" opacity={0.95} />
        <Rodney id="r3" plus mood={{ look: [0, -1.6], open: 0.8, brow: 0.6 }} />
      </Panel>
    </svg></BookFontGate>
  </AbsoluteFill>
);

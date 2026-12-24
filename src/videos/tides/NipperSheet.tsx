import React from "react";
import { AbsoluteFill } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import type { Mood } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { FONT, lightOf, SKIES } from "../../lib/cute/stage";
import { NipperArt, SandBall, TINTS, type NipperLook, type Tint } from "./cast";

// Three ways to draw Nipper, for Mike: shop's open, "Righto.", asleep on it, and how small he is.
const L = lightOf(SKIES.day);
const COLS: { k: string; name: string; look: NipperLook; tint: Tint }[] = [
  { k: "A", name: "round as a sand ball", look: "pea", tint: TINTS.coral },
  { k: "B", name: "long eye stalks", look: "stalks", tint: TINTS.coral },
  { k: "C", name: "a face like the others", look: "face", tint: TINTS.coral },
];
const OPEN: Mood = { open: 0.6, look: [0.2, -0.1] }, FLAT: Mood = { smile: -0.25, look: [0, 0.5], brow: 0 }, REST: Mood = { shut: true, smile: 0.8 };
export const NipperSheet: React.FC = () => (
  <BookFontGate><AbsoluteFill style={{ background: "#efcf9c" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {COLS.map(({ k, name, look, tint }, c) => { const x = 24 + c * 630, m = x + 306; return (
        <g key={k}>
          <rect x={x} y={20} width={612} height={1040} rx={34} fill="#fbe8c4" />
          <circle cx={x + 58} cy={74} r={34} fill="#5d4bb0" /><text x={x + 58} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} fill="#fff6d8">{k}</text>
          <text x={x + 108} y={88} fontFamily={FONT} fontWeight={600} fontSize={38} fill="#2b2440">{name}</text>
          <ellipse cx={m} cy={470} rx={190} ry={18} fill="#a9784e" opacity={0.35} />
          <g transform={`translate(${m} ${look === "stalks" ? 356 : 330}) scale(${look === "stalks" ? 1.22 : 1.5})`}><NipperArt id={`${k}1`} light={L} look={look} tint={tint} mood={OPEN} arms={0.9} /></g>
          <ellipse cx={m - 146} cy={716} rx={120} ry={12} fill="#a9784e" opacity={0.35} /><ellipse cx={m + 146} cy={716} rx={120} ry={12} fill="#a9784e" opacity={0.35} />
          <g transform={`translate(${m - 146} 638) scale(.84)`}><NipperArt id={`${k}2`} light={L} look={look} tint={tint} mood={FLAT} ball droop={1} /></g>
          <g transform={`translate(${m + 146} 638) scale(.84)`}><NipperArt id={`${k}3`} light={L} look={look} tint={tint} mood={REST} ball droop={0.5} /></g>
          <text x={m - 146} y={768} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={28} fill="#6b4a34">"Righto. One."</text><text x={m + 146} y={768} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={28} fill="#6b4a34">asleep, still holding it</text>
          {[TINTS.coral, TINTS.toffee, TINTS.teal].map((tt, i) => <g key={i} transform={`translate(${m - 196 + i * 196} 880) scale(${look === "stalks" ? 0.48 : 0.56})`}><NipperArt id={`${k}t${i}`} light={L} look={look} tint={tt} mood={{ smile: 1 }} /></g>)}
          <text x={m} y={1008} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={28} fill="#6b4a34">coral, toffee, teal</text>
        </g>); })}
      <g transform="translate(-100 -100)"><SandBall id="z" light={L} /></g>
      <Grain />
    </svg>
  </AbsoluteFill></BookFontGate>
);

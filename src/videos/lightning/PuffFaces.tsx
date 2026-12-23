import React from "react";
import { AbsoluteFill } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { FONT } from "../../lib/cute/stage";
import { PuffArt } from "./cast";

// Puff's face, four ways, for Mike: how much cheek does he need?
const WAYS = [
  { name: "Cheeks", cheeks: 1, cheeky: false }, { name: "Half the cheeks", cheeks: 0.4, cheeky: false },
  { name: "No cheeks", cheeks: 0, cheeky: false }, { name: "No cheeks, cheeky", cheeks: 0, cheeky: true },
];
export const PuffFaces: React.FC = () => (
  <AbsoluteFill>
    <BookFontGate>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs><linearGradient id="PFs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4f9fdc" /><stop offset="1" stopColor="#8fcdf0" /></linearGradient></defs>
        <rect width={1920} height={1080} fill="url(#PFs)" /><rect y={720} width={1920} height={360} fill="#3a2f7c" />
        {WAYS.map((w, i) => (
          <g key={w.name} transform={`translate(${240 + i * 480} 0)`}>
            <circle cx={-190} cy={66} r={32} fill="#ffd45e" /><text x={-190} y={81} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={42} fill="#2b2440">{i + 1}</text>
            <text x={-144} y={79} fontFamily={FONT} fontWeight={600} fontSize={37} fill="#1d2f5e">{w.name}</text>
            <g transform="translate(0 280) scale(1.25)"><PuffArt id={`f${i}a`} state="air" t={1} cheeks={w.cheeks} cheeky={w.cheeky} mood={{ smile: 1 }} /></g>
            <g transform="translate(20 570) scale(.95)"><PuffArt id={`f${i}b`} state="air" t={2} rush={1} cheeks={w.cheeks} cheeky={w.cheeky} mood={{ open: 0.6, look: [0.8, 0] }} /></g>
            <g transform="translate(-112 900) scale(.72)"><PuffArt id={`f${i}c`} state="dim" t={1} cheeks={w.cheeks} cheeky={w.cheeky} mood={{ smile: 0.6 }} /></g>
            <g transform="translate(112 900) scale(.72)"><PuffArt id={`f${i}d`} state="lit" t={3} cheeks={w.cheeks} cheeky={w.cheeky} mood={{ open: 0.7 }} /></g>
          </g>
        ))}
      </svg>
    </BookFontGate>
  </AbsoluteFill>
);

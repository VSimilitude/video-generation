import React from "react";
import { FONT, pop, ramp, rnd } from "./stage";

/**
 * The way into the fun fact, the same in every episode (from ep 7): the house
 * line gets a moment of its own, on a starburst, with the "amazing" chime
 * (public/sfx/amazing.mp3 at `at`). Then the fact, one step at a time.
 */
export const AmazingPart: React.FC<{ f: number; at?: number }> = ({ f, at = 4 }) => {
  const open = ramp(f, at, at + 26), star = pop(f, at, 26);
  const word = (t: string, i: number, x: number, y: number, size: number, fill: string) => {
    const k = pop(f, at + 6 + i * 4, 18);
    return <g key={t + i} transform={`translate(${x} ${y + (1 - k) * 50}) scale(${k})`} fontFamily={FONT} fontWeight={700} fontSize={size} textAnchor="middle"><text y={size * 0.06} stroke="#2b2558" strokeWidth={size * 0.16} strokeLinejoin="round" fill="#2b2558">{t}</text><text fill={fill}>{t}</text></g>;
  };
  return (
    <g>
      <defs><radialGradient id="wowbg"><stop offset="0" stopColor="#8a6fd0" /><stop offset=".55" stopColor="#4a3f94" /><stop offset="1" stopColor="#1f1c52" /></radialGradient><radialGradient id="wowray"><stop offset="0" stopColor="#ffe9a8" stopOpacity=".75" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient></defs>
      <rect width={1920} height={1080} fill="url(#wowbg)" />
      <g transform={`translate(960 430) rotate(${f * 0.22}) scale(${0.3 + open * 0.95})`} opacity={open * 0.55}>{Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d="M -22 0 L -120 -1150 H 120 L 22 0 Z" fill="url(#wowray)" opacity={i % 2 ? 0.55 : 1} />)}</g>
      {Array.from({ length: 34 }, (_, i) => { const a = rnd(i, 61) * Math.PI * 2, d = 170 + rnd(i, 62) * 850, k = ramp(f, at + 2, at + 34), z = (0.5 + rnd(i, 63)) * (0.75 + 0.25 * Math.sin(f / 6 + i)); return <path key={i} transform={`translate(${960 + Math.cos(a) * d * k} ${430 + Math.sin(a) * d * 0.7 * k}) scale(${z * k}) rotate(${i * 20})`} d="M 0 -20 Q 3 -3 20 0 Q 3 3 0 20 Q -3 3 -20 0 Q -3 -3 0 -20 Z" fill={i % 3 ? "#fff3cf" : "#ffd45e"} />; })}
      <path transform={`translate(960 ${330 + Math.sin(f / 14) * 6}) scale(${star * 1.5}) rotate(${(1 - star) * -120 + Math.sin(f / 20) * 4})`} d="M 0 -100 Q 10 -100 16 -86 L 34 -46 L 78 -40 Q 104 -34 86 -14 L 54 18 L 62 64 Q 64 90 40 78 L 0 56 L -40 78 Q -64 90 -62 64 L -54 18 L -86 -14 Q -104 -34 -78 -40 L -34 -46 L -16 -86 Q -10 -100 0 -100 Z" fill="#ffd45e" stroke="#fff3cf" strokeWidth={7} strokeLinejoin="round" />
      {word("Now here is", 0, 960, 680, 118, "#fff6d8")}{word("the amazing part", 1, 960, 850, 172, "#ffd45e")}
    </g>
  );
};

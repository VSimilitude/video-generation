import React from "react";
import { litPath } from "../../lib/cute/cast";
import { groundY } from "../../lib/cute/lawn";
import { FONT, pop, rnd } from "../../lib/cute/stage";

/** One of the kid's crayon drawings of the moon, on paper. `null` = blank. */
export const Drawing: React.FC<{ phase: number | null; peg?: boolean; faint?: boolean }> = ({ phase, peg = true, faint }) => (
  <g>
    <path d="M -45 -4 L 46 0 L 44 92 L -47 89 Z" fill="#1f1a4a" opacity={0.18} transform="translate(4 6)" />
    <path d="M -45 -4 L 46 0 L 44 92 L -47 89 Z" fill="#fffaf0" />
    <g transform="translate(0 44) rotate(4)">
      {phase === null ? null : (
        <>
          {faint ? <circle r={32} fill="#d9d5ea" stroke="#a9a3cc" strokeWidth={3} strokeDasharray="7 5" /> : null}
          <path d={litPath(phase, 32)} fill="#ffcf4a" stroke="#d98f2b" strokeWidth={4.5} strokeLinejoin="round" />
          <clipPath id={`dr${Math.round(phase * 1000)}`}><path d={litPath(phase, 32)} /></clipPath>
          <g clipPath={`url(#dr${Math.round(phase * 1000)})`} stroke="#f0a93a" strokeWidth={4} fill="none"><path d="M -34 -20 L 34 -30 M -34 -6 L 34 -15 M -34 8 L 34 0 M -34 22 L 34 14 M -34 36 L 34 28" /></g>
        </>
      )}
    </g>
    {peg ? <rect x={-6} y={-16} width={12} height={26} rx={4} fill="#ef7468" /> : null}
  </g>
);

/** The washing line of evidence: drawings appear one by one (`n` may be fractional). */
export const EVIDENCE: (number | null)[] = [0, 0.13, 0.25, 0.33, 0.4];
export const WashingLine: React.FC<{ f: number; n: number; x0?: number; x1?: number; y?: number; list?: (number | null)[]; faintFrom?: number }> = ({ f, n, x0 = 350, x1 = 850, y = 745, list = EVIDENCE, faintFrom = 99 }) => {
  const sag = (t: number) => y + Math.sin(t * Math.PI) * 24;
  return (
    <g>
      {[x0, x1].map((x) => <g key={x}><path d={`M ${x} ${y - 14} L ${x} ${groundY(x) + 30}`} stroke="#8a5a48" strokeWidth={13} strokeLinecap="round" /><circle cx={x} cy={y - 16} r={11} fill="#a9714a" /></g>)}
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 48} ${x1} ${y}`} stroke="#fff3d8" strokeWidth={4} fill="none" />
      {list.map((p, i) => {
        const k = Math.min(1, Math.max(0, n - i));
        if (k <= 0) return null;
        const t = (i + 0.6) / (list.length + 0.2);
        return <g key={i} transform={`translate(${x0 + (x1 - x0) * t} ${sag(t) + (1 - k) * 60}) rotate(${Math.sin(f / 17 + i * 2) * 4}) scale(${Math.min(1, 5.2 / list.length) * k})`}><Drawing phase={p} faint={i >= faintFrom} /></g>;
      })}
    </g>
  );
};

/** Rubber stamp: slams at `at`. */
export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; top: string; bottom?: string; color?: string; crack?: boolean; s?: number }> = ({ f, at, x, y, top, bottom, color = "#ef5a5a", crack, s = 1 }) => {
  if (f < at) return null;
  const t = Math.min(1, (f - at) / 6);
  const w = Math.max(top.length * 62, (bottom?.length ?? 0) * 31) + 90;
  const h = bottom ? 210 : 150;
  const half = (side: 1 | -1) => (
    <g transform={crack ? `translate(${side * pop(f, at + 14) * 12} 0) rotate(${side * pop(f, at + 14) * 3})` : undefined} clipPath={crack ? `url(#st${side})` : undefined}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="#fffaf0" /><rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} rx={18} fill="none" stroke={color} strokeWidth={10} />
      <text y={bottom ? 12 : 36} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={104} fill={color}>{top}</text>
      {bottom ? <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={50} fill={color}>{bottom}</text> : null}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(-7) scale(${s * (2.4 - 1.4 * t)})`} opacity={Math.min(1, t * 2)}>
      <defs><clipPath id="st-1"><path d="M -900 -300 L 20 -300 L -20 -40 L 26 20 L -14 300 L -900 300 Z" /></clipPath><clipPath id="st1"><path d="M 900 -300 L 20 -300 L -20 -40 L 26 20 L -14 300 L 900 300 Z" /></clipPath></defs>
      {crack ? <>{half(-1)}{half(1)}</> : half(1)}
    </g>
  );
};

/** Bouncy lettering, one letter after another. */
export const Letters: React.FC<{ f: number; at: number; text: string; x: number; y: number; size: number; fill?: string; edge?: string; step?: number }> = ({ f, at, text, x, y, size, fill = "#fff6d8", edge = "#2b2558", step = 2 }) => {
  const adv = [...text].map((c) => (c === " " ? 0.34 : "ilI'.,!:".includes(c) ? 0.34 : "mMwW".includes(c) ? 0.92 : c === c.toUpperCase() ? 0.7 : 0.6) * size);
  const total = adv.reduce((a, b) => a + b, 0);
  let cx = x - total / 2;
  return (
    <g fontFamily={FONT} fontWeight={700} fontSize={size} textAnchor="middle">
      {[...text].map((c, i) => {
        const px = cx + adv[i] / 2; cx += adv[i];
        const k = pop(f, at + i * step, 18);
        return <g key={i} transform={`translate(${px} ${y + (1 - k) * 90 + Math.sin(f / 13 + i * 0.7) * 3}) rotate(${(1 - k) * 30 + (rnd(i, 3) - 0.5) * 5}) scale(${k})`}>
          <text y={size * 0.07} stroke={edge} strokeWidth={size * 0.17} strokeLinejoin="round" fill={edge}>{c}</text><text fill={fill}>{c}</text></g>;
      })}
    </g>
  );
};

export const Stars: React.FC<{ f: number; n?: number }> = ({ f, n = 150 }) => (
  <g>{Array.from({ length: n }, (_, i) => <circle key={i} cx={rnd(i, 31) * 1920} cy={rnd(i, 32) * 1080} r={1.4 + rnd(i, 33) ** 3 * 4} fill="#fff3cf" opacity={0.4 + 0.4 * Math.sin(f / 15 + i)} />)}</g>
);

/** Our world from outside: sea, the island, the house. Lit on the side `lit` degrees (0 = right, 180 = left). */
export const World: React.FC<{ id: string; f: number; r?: number; lit?: number; night?: number }> = ({ id, f, r = 130, lit = 180, night = 0.62 }) => (
  <g transform={`scale(${r / 130})`}>
    <defs><clipPath id={`${id}w`}><circle r={130} /></clipPath><filter id={`${id}wb`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter></defs>
    <circle r={148} fill="#a9e6ff" opacity={0.16} />
    <g clipPath={`url(#${id}w)`}>
      <circle r={130} fill="#54b7dd" />
      <path d="M -150 -34 Q -90 -70 -60 -30 Q -40 -6 -78 14 Q -110 34 -150 18 Z M 44 60 Q 84 30 140 52 L 140 130 L 20 130 Q 20 84 44 60 Z" fill="#7cc98a" />
      <path d="M -52 -88 Q -20 -128 34 -112 Q 74 -96 50 -66 Q 20 -44 -18 -56 Q -58 -62 -52 -88 Z" fill="#8fd481" />
      <g transform="translate(4 -92) scale(.09)"><path d="M -150 60 V -160 H 150 V 60 Z" fill="#e2ad8d" /><path d="M -204 -138 L 0 -320 L 204 -138 Z" fill="#c05a72" /></g>
      <g fill="#fff" opacity={0.75}><path d={`M ${-120 + ((f * 0.12) % 60)} 40 q 24 -22 50 -6 q 22 -20 44 4 Z`} /><path d={`M ${10 + ((f * 0.1) % 50)} -14 q 24 -22 50 -6 q 22 -20 44 4 Z`} /></g>
      <g transform={`rotate(${lit})`}><rect x={-150} y={-150} width={150} height={300} fill="#1d1c50" opacity={night} filter={`url(#${id}wb)`} /></g>
    </g>
  </g>
);

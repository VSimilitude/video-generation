import React from "react";
import { kidTheme, mixHex } from "../../lib/kid/theme";
import {
  BookBubble,
  DEFAULT_PAPER,
  DRIP,
  NIGHT_PAPER,
  PAGE_W,
  layoutBubble,
  tailTip,
  type CastEntry,
  type CloudiaPose,
  type DripPose,
} from "../lib";

// Book-only marks for "Good Night, Boom". The rigs cannot knock Cloudia's
// bow tie crooked or bend Drip's tip (BOOKS.md rig limits), so these draw an
// approximation on top of the rig, in page px, from the adapter's own pose.

/**
 * Cloudia's bow tie knocked crooked: a copy of her bow tie (same shapes as
 * Cloudia.tsx) drawn a touch larger and rotated, over the straight one.
 */
export const CrookedBow: React.FC<{ e: CastEntry; tilt?: number }> = ({ e, tilt = 24 }) => {
  const p = e.pose as CloudiaPose;
  // The startled hop moves her up (see cast/cloudia.tsx).
  const hop = p.wake === "startled" ? 260 * 0.16 * p.scale : 0;
  const cx = p.x;
  const cy = p.y + 98 * p.scale - hop;
  const s = p.scale * 1.22;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${tilt}) scale(${s})`}>
      {[-1, 1].map((k) => (
        <path
          key={k}
          d={`M ${k * 9} 0 L ${k * 52} -22 Q ${k * 60} 0 ${k * 52} 22 Z`}
          fill={kidTheme.pink}
          stroke={kidTheme.pinkDeep}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      ))}
      <circle cx={0} cy={0} r={13} fill={kidTheme.pinkDeep} />
    </g>
  );
};

/**
 * Drip's tip bent over by the blast: a small blue curl drawn over the top of
 * her head, flopping to `side`. The rig's own tip stays underneath; the curl
 * reads as the tip folded over.
 */
export const BentTip: React.FC<{ e: CastEntry; side?: 1 | -1 }> = ({ e, side = -1 }) => {
  const p = e.pose as DripPose;
  const top = DRIP.top(p);
  const s = p.scale;
  // A cap that hides the straight tip, then the flopped-over tip.
  return (
    <g transform={`translate(${top.x} ${top.y + 10 * s}) scale(${s * side} ${s})`}>
      <path
        d="M -34 52 Q -30 6 0 -4 Q 30 6 34 52 Z"
        fill={kidTheme.water}
        stroke="none"
      />
      <path
        d="M -30 40 Q -18 -6 22 -6 Q 62 -4 74 30 Q 50 18 34 26 Q 26 32 30 46"
        fill={kidTheme.water}
        stroke={kidTheme.waterDeep}
        strokeWidth={7}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
};

/**
 * A gust: long wavy wind lines starting at (x, y) and blowing toward `dir`
 * (-1 = to the left), staggered so they read as air moving, not brackets.
 */
export const Gust: React.FC<{ x: number; y: number; dir: 1 | -1; length?: number; spread?: number; color?: string }> = ({
  x,
  y,
  dir,
  length = 360,
  spread = 180,
  color = "#e9eefb",
}) => (
  <g stroke={color} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7}>
    {[
      [-0.5, 0.75, 40],
      [-0.12, 1, 0],
      [0.25, 0.85, 70],
      [0.55, 0.6, 20],
    ].map(([k, l, off]) => {
      const yy = y + k * spread;
      const x0 = x + dir * off;
      const len = length * l;
      const q = len / 4;
      return (
        <path
          key={k}
          d={`M ${x0} ${yy} q ${dir * q} -16 ${dir * 2 * q} 0 t ${dir * 2 * q} 0`}
        />
      );
    })}
  </g>
);

// --- rolling hills ---------------------------------------------------------------

/**
 * Low rolling hills along the horizon: soft overlapping humps (the kit's
 * `Hills` meet in sharp V notches, which read as spikes at night). `humps`
 * are centre x, height; `w` is how wide each hump is.
 */
export type RollingSpec = { y: number; w: number; humps: { c: number; h: number }[] };

export function rollY(s: RollingSpec, x: number): number {
  return s.y - s.humps.reduce((acc, { c, h }) => acc + h * Math.exp(-(((x - c) / s.w) ** 2)), 0);
}

export function rollTop(s: RollingSpec, i: number): { x: number; y: number } {
  const x = s.humps[i].c;
  return { x, y: rollY(s, x) };
}

export const RollingHills: React.FC<RollingSpec & { night?: boolean }> = ({ night = false, ...s }) => {
  const base = night ? NIGHT_PAPER : DEFAULT_PAPER;
  const fill = night ? mixHex(base, "#ffffff", 0.1) : mixHex(base, "#8a6a3a", 0.13);
  const line = night ? mixHex(base, "#ffffff", 0.24) : "#d9c7a1";
  const x0 = Math.min(...s.humps.map((h) => h.c)) - s.w * 2.4;
  const pts: string[] = [];
  for (let x = x0; x <= PAGE_W + 10; x += 6) pts.push(`${x.toFixed(1)} ${rollY(s, x).toFixed(1)}`);
  return (
    <g>
      <path d={`M ${pts.join(" L ")} L ${PAGE_W + 10} ${s.y + 6} L ${x0} ${s.y + 6} Z`} fill={fill} />
      <path d={`M ${pts.join(" L ")}`} fill="none" stroke={line} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

// --- a bubble smaller than the kit allows -------------------------------------------

/**
 * Boom's VERY FAR whisper: a book bubble drawn with the kit's own layout,
 * tail and outline, but at a size under the kit's 64px floor (the brief asks
 * for the smallest letters in the book, still easily read, never under
 * 44px). The kit's page checks do not see it, so the book places it clear by
 * hand; its words are added to book.json by the book (see book.tsx).
 */
export const TinyBubble: React.FC<{ text: string; x: number; y: number; size: number; speaker: CastEntry }> = ({
  text,
  x,
  y,
  size,
  speaker,
}) => {
  const layout = layoutBubble(text, x, y, size);
  const p = speaker.pose;
  const a = speaker.adapter;
  const tip = tailTip(layout, a.mouth(p), a.gap(p), a.hull(p));
  return <BookBubble layout={layout} tint={speaker.tint} tip={tip} />;
};

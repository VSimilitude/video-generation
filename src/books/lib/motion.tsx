import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { BOOK_FONT, BOOK_WEIGHT_BOLD } from "./frame";

// Motion and state marks for still pages, all SVG in page px (draw them in a
// PageSvg: `under`/`over` on a page, or inside an adapter). Place them from
// an adapter's `top(pose)` / `hull(pose)` so they follow the character.

/**
 * Speed streaks: `count` horizontal lines trailing behind something moving.
 * (x, y) is the trailing edge of the body; the lines run AWAY from `dir`
 * (dir 1 = moving right, so the streaks extend to the left). `curve` bows
 * them (wind lines for Puff). `rotate` (degrees about (x, y), default 0)
 * tips the whole wake for a diagonal or vertical swoop.
 */
export const SpeedStreaks: React.FC<{
  x: number;
  y: number;
  dir?: 1 | -1;
  length?: number;
  spread?: number;
  count?: number;
  width?: number;
  color?: string;
  opacity?: number;
  curve?: number;
  rotate?: number;
}> = ({ x, y, dir = 1, length = 180, spread = 120, count = 4, width = 8, color = kidTheme.ink, opacity = 0.55, curve = 0, rotate = 0 }) => (
  <g opacity={opacity} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
    {Array.from({ length: count }, (_, i) => {
      const k = count === 1 ? 0 : i / (count - 1) - 0.5;
      const yy = y + k * spread;
      // The outer streaks are shorter and start further back: a tapered wake.
      const inset = Math.abs(k) * length * 0.35;
      const x0 = x - dir * inset;
      const x1 = x - dir * (length * (1 - Math.abs(k) * 0.4));
      const mx = (x0 + x1) / 2;
      return <path key={i} d={`M ${x0} ${yy} Q ${mx} ${yy + curve * (k + 0.3)} ${x1} ${yy}`} />;
    })}
  </g>
);

/**
 * Shake lines: short arcs either side of a body that is vibrating or
 * straining ("(( ))"). (cx, cy) and (rx, ry) are the body's hull — pass an
 * adapter's `hull(pose)`.
 */
export const ShakeLines: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  pairs?: number;
  color?: string;
  width?: number;
  opacity?: number;
}> = ({ cx, cy, rx, ry, pairs = 2, color = kidTheme.ink, width = 7, opacity = 0.6 }) => (
  <g stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" opacity={opacity}>
    {[-1, 1].flatMap((s) =>
      Array.from({ length: pairs }, (_, i) => {
        const off = rx + 24 + i * 26;
        const h = ry * (0.55 - i * 0.12);
        const x = cx + s * off;
        return <path key={`${s}${i}`} d={`M ${x} ${cy - h} Q ${x + s * 16} ${cy} ${x} ${cy + h}`} />;
      }),
    )}
  </g>
);

/** Startle marks: short lines bursting up and out from the top of a head. */
export const ShockMarks: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  width?: number;
}> = ({ x, y, size = 60, color = kidTheme.ink, width = 8 }) => (
  <g stroke={color} strokeWidth={width} strokeLinecap="round">
    {[-55, -25, 0, 25, 55].map((a) => {
      const r = ((a - 90) * Math.PI) / 180;
      const r0 = size * 0.45;
      const r1 = size * (a === 0 ? 1.2 : 1);
      return (
        <line
          key={a}
          x1={x + Math.cos(r) * r0}
          y1={y + Math.sin(r) * r0}
          x2={x + Math.cos(r) * r1}
          y2={y + Math.sin(r) * r1}
        />
      );
    })}
  </g>
);

/**
 * "z z z": sleep marks rising up and to the right from (x, y) — pass an
 * adapter's `top(pose)`. Each z is bigger and higher than the last.
 */
export const SleepZs: React.FC<{
  x: number;
  y: number;
  size?: number;
  count?: number;
  color?: string;
  dir?: 1 | -1;
}> = ({ x, y, size = 46, count = 3, color = kidTheme.ink, dir = 1 }) => (
  <g>
    {Array.from({ length: count }, (_, i) => {
      const s = size * (0.7 + i * 0.3);
      return (
        <text
          key={i}
          x={x + dir * (20 + i * size * 0.85)}
          y={y - 10 - i * size * 0.9}
          fill={color}
          textAnchor="middle"
          style={{ fontFamily: BOOK_FONT, fontWeight: BOOK_WEIGHT_BOLD, fontSize: s }}
          transform={`rotate(${dir * -12} ${x + dir * (20 + i * size * 0.85)} ${y - 10 - i * size * 0.9})`}
        >
          z
        </text>
      );
    })}
  </g>
);

/**
 * Wisps rising off something (a cloud drying out): soft wavy lines going up
 * from a baseline. (cx, y) is the middle of the top edge, `w` its width.
 */
export const RisingWisps: React.FC<{
  cx: number;
  y: number;
  w: number;
  count?: number;
  height?: number;
  color?: string;
  width?: number;
}> = ({ cx, y, w, count = 3, height = 90, color = "#9fb4c9", width = 7 }) => (
  <g stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" opacity={0.75}>
    {Array.from({ length: count }, (_, i) => {
      const k = count === 1 ? 0 : i / (count - 1) - 0.5;
      const x = cx + k * w;
      const h = height * (1 - Math.abs(k) * 0.4);
      const y0 = y - 8;
      return (
        <path
          key={i}
          d={`M ${x} ${y0} q ${-14} ${-h * 0.25} 0 ${-h * 0.5} q ${14} ${-h * 0.25} 0 ${-h * 0.5}`}
        />
      );
    })}
  </g>
);

/**
 * Itch / tickle marks: little wiggles radiating from a spot (a ladybug's
 * feet on Rock's back). (x, y) is the spot; `size` the ring's outer radius;
 * `count` wiggles spread over `arc` degrees centred on `facing` (degrees,
 * -90 = up; default a fan above the spot).
 */
export const ItchMarks: React.FC<{
  x: number;
  y: number;
  size?: number;
  count?: number;
  arc?: number;
  facing?: number;
  color?: string;
  width?: number;
}> = ({ x, y, size = 70, count = 5, arc = 150, facing = -90, color = kidTheme.ink, width = 5 }) => (
  <g stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.75}>
    {Array.from({ length: count }, (_, i) => {
      const k = count === 1 ? 0.5 : i / (count - 1);
      const a = ((facing - arc / 2 + arc * k) * Math.PI) / 180;
      const r0 = size * 0.45;
      const r1 = size * (i % 2 ? 0.88 : 1);
      // a zigzag from r0 out to r1, wiggling across the ray
      const n = 4;
      const amp = size * 0.07;
      let d = "";
      for (let j = 0; j <= n; j++) {
        const r = r0 + ((r1 - r0) * j) / n;
        const side = j === 0 || j === n ? 0 : j % 2 ? 1 : -1;
        const px = x + Math.cos(a) * r - Math.sin(a) * amp * side;
        const py = y + Math.sin(a) * r + Math.cos(a) * amp * side;
        d += `${j === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)} `;
      }
      return <path key={i} d={d} />;
    })}
  </g>
);

/**
 * Lettered marks above a head: "?" / "!" (or any short text, e.g. "?!").
 * (x, y) is the bottom of the mark — pass an adapter's `top(pose)` with a
 * little gap. `count` repeats the mark, fanned; `tilt` degrees.
 */
export const HeadMark: React.FC<{
  text: string;
  x: number;
  y: number;
  size?: number;
  count?: number;
  tilt?: number;
  color?: string;
}> = ({ text, x, y, size = 90, count = 1, tilt = 0, color = kidTheme.ink }) => (
  <g>
    {Array.from({ length: count }, (_, i) => {
      const k = count === 1 ? 0 : i / (count - 1) - 0.5;
      const xx = x + k * size * 0.7 * count;
      const yy = y - Math.abs(k) * -size * 0.12 - (count > 1 && k === 0 ? size * 0.12 : 0);
      const s = count > 1 && Math.abs(k) > 0.01 ? size * 0.8 : size;
      return (
        <text
          key={i}
          x={xx}
          y={yy}
          fill={color}
          textAnchor="middle"
          style={{ fontFamily: BOOK_FONT, fontWeight: BOOK_WEIGHT_BOLD, fontSize: s }}
          transform={`rotate(${tilt + k * 24} ${xx} ${yy})`}
        >
          {text}
        </text>
      );
    })}
  </g>
);

/** "?" above a head (see HeadMark). */
export const QuestionMark: React.FC<Omit<React.ComponentProps<typeof HeadMark>, "text">> = (p) => (
  <HeadMark text="?" {...p} />
);

/** "!" above a head (see HeadMark). */
export const ExclaimMark: React.FC<Omit<React.ComponentProps<typeof HeadMark>, "text">> = (p) => (
  <HeadMark text="!" {...p} />
);

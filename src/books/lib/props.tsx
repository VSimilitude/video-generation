import React from "react";
import { kidInkOutline, kidTheme, mixHex } from "../../lib/kid/theme";
import { BOOK_FONT, BOOK_WEIGHT, BOOK_WEIGHT_BOLD, rectsOverlap, type Rect } from "./frame";

// Props for the picture books. All flat SVG in page pixels, in the same ink
// and water palette as the characters.

// --- puddle ----------------------------------------------------------------

/** One puddle size: half-width and half-height of a flat ellipse. */
export type PuddleSize = { rx: number; ry: number };

/**
 * Soap foam along a puddle's edge: clusters of little white bubbles sitting
 * on the rim, more at the back and the two ends than at the front. `amount`
 * scales how many (1 = the default ring).
 */
export const PuddleFoam: React.FC<{ cx: number; cy: number; size: PuddleSize; amount?: number; seed?: number }> = ({
  cx,
  cy,
  size,
  amount = 1,
  seed = 1,
}) => {
  const n = Math.round(30 * amount);
  const dots: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < n; i++) {
    const u = h01(i * 4.7 + seed);
    // angle round the rim; skip most of the front middle so the water still shows
    const a = (i / n) * Math.PI * 2 + (u - 0.5) * 0.25;
    const front = Math.sin(a) > 0.55 && Math.abs(Math.cos(a)) < 0.55;
    if (front && h01(i * 2.3 + seed) > 0.25) continue;
    const r = Math.max(4, size.rx * (0.03 + 0.04 * h01(i * 9.1 + seed)));
    const k = 0.92 + 0.12 * h01(i * 1.7 + seed);
    dots.push({ x: cx + Math.cos(a) * size.rx * k, y: cy + Math.sin(a) * size.ry * k - r * 0.3, r });
  }
  return (
    <g>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#ffffff" stroke="#9cc6e3" strokeWidth={Math.max(2, d.r * 0.22)} />
      ))}
      {dots
        .filter((_, i) => i % 3 === 0)
        .map((d, i) => (
          <circle key={`h${i}`} cx={d.x - d.r * 0.3} cy={d.y - d.r * 0.3} r={Math.max(1.5, d.r * 0.22)} fill="#cfe6f6" />
        ))}
    </g>
  );
};

/**
 * A puddle on the ground. `rings` are the dried edges of every larger size it
 * has already shrunk from — faint, but there for the reader who looks.
 * `foam` puts a little white soap foam round its edge (default off).
 */
export const Puddle: React.FC<{
  cx: number;
  cy: number;
  size: PuddleSize | null;
  rings?: PuddleSize[];
  foam?: boolean | number;
}> = ({ cx, cy, size, rings = [], foam }) => (
  <g>
    {rings.map((r, i) => (
      <ellipse
        key={i}
        cx={cx}
        cy={cy}
        rx={r.rx}
        ry={r.ry}
        fill="none"
        stroke="#bfa57a"
        strokeWidth={3.5}
        strokeDasharray="9 24"
        strokeLinecap="round"
        opacity={0.42}
      />
    ))}
    {size ? (
      <>
        <ellipse
          cx={cx}
          cy={cy}
          rx={size.rx}
          ry={size.ry}
          fill={mixHex(kidTheme.water, kidTheme.waterLight, 0.35)}
          stroke={kidTheme.waterDeep}
          strokeWidth={size.rx > 40 ? 6 : 4}
        />
        {size.rx > 40 ? (
          <ellipse
            cx={cx - size.rx * 0.3}
            cy={cy - size.ry * 0.3}
            rx={Math.min(size.rx * 0.22, 70)}
            ry={Math.max(4, size.ry * 0.18)}
            fill="#ffffff"
            opacity={0.75}
          />
        ) : (
          <ellipse cx={cx - size.rx * 0.25} cy={cy - size.ry * 0.25} rx={size.rx * 0.3} ry={2} fill="#ffffff" opacity={0.8} />
        )}
        {foam ? <PuddleFoam cx={cx} cy={cy} size={size} amount={typeof foam === "number" ? foam : 1} /> : null}
      </>
    ) : null}
  </g>
);

/**
 * The front lip of water over a character's base — drawn *after* the
 * character, so it reads as sitting in the puddle rather than on top of it.
 */
export const WaterLip: React.FC<{ cx: number; cy: number; rx: number; ry: number }> = ({ cx, cy, rx, ry }) => (
  <g>
    <path
      d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} Q ${cx} ${cy - ry * 0.55} ${cx - rx} ${cy} Z`}
      fill={mixHex(kidTheme.water, kidTheme.waterLight, 0.35)}
      opacity={0.92}
    />
    <path
      d={`M ${cx - rx * 0.92} ${cy + ry * 0.1} Q ${cx} ${cy - ry * 0.48} ${cx + rx * 0.92} ${cy + ry * 0.1}`}
      stroke="#ffffff"
      strokeWidth={5}
      strokeLinecap="round"
      fill="none"
      opacity={0.8}
    />
  </g>
);

// --- sun rays ----------------------------------------------------------------

/**
 * Warm beams from Sunny down to a target. Each beam is a tapered band that
 * widens as it travels, ending a little above the target.
 */
export const SunRays: React.FC<{
  from: { x: number; y: number };
  to: { x: number; y: number };
  count?: number;
  spread?: number;
}> = ({ from, to, count = 3, spread = 150 }) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  return (
    <g opacity={0.62}>
      {Array.from({ length: count }, (_, i) => {
        const k = count === 1 ? 0 : i / (count - 1) - 0.5;
        const sx = from.x + nx * k * 40;
        const sy = from.y + ny * k * 40;
        const ex = to.x + nx * k * spread;
        const ey = to.y + ny * k * spread;
        const w0 = 9;
        const w1 = 26;
        return (
          <path
            key={i}
            d={
              `M ${sx + nx * w0} ${sy + ny * w0} L ${ex + nx * w1} ${ey + ny * w1}` +
              ` Q ${ex + ux * 14} ${ey + uy * 14} ${ex - nx * w1} ${ey - ny * w1}` +
              ` L ${sx - nx * w0} ${sy - ny * w0} Z`
            }
            fill={kidTheme.sunLight}
            stroke={kidTheme.sunDark}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};

// --- raindrops ---------------------------------------------------------------

/** A plain blue raindrop with two dot eyes (not a copy of Drip). */
export const Raindrop: React.FC<{ x: number; y: number; s?: number; tilt?: number; streak?: boolean }> = ({
  x,
  y,
  s = 1,
  tilt = 0,
  streak = true,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    {streak ? (
      <path d="M 0 -64 L 0 -40" stroke={kidTheme.waterDark} strokeWidth={4} strokeLinecap="round" opacity={0.45} />
    ) : null}
    <path
      d="M 0 -30 C 7 -16 20 -6 20 8 A 20 20 0 0 1 -20 8 C -20 -6 -7 -16 0 -30 Z"
      fill={kidTheme.water}
      stroke={kidTheme.waterDeep}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    <circle cx={-6.5} cy={6} r={3.4} fill={kidTheme.ink} />
    <circle cx={6.5} cy={6} r={3.4} fill={kidTheme.ink} />
  </g>
);

/** Deterministic 0..1 hash. */
function h01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * A field of raindrops inside `area`, staggered in a jittered grid, skipping
 * any that would touch an `avoid` rectangle (bubbles, faces).
 */
export const Rain: React.FC<{
  area: Rect;
  step: number;
  avoid: Rect[];
  seed?: number;
  s?: number;
}> = ({ area, step, avoid, seed = 1, s = 1 }) => {
  const drops: { x: number; y: number; k: number }[] = [];
  let k = 0;
  for (let row = 0, y = area.y0; y <= area.y1; row++, y += step * 0.8) {
    for (let x = area.x0 + (row % 2 ? step / 2 : 0); x <= area.x1; x += step) {
      k++;
      const jx = x + (h01(k * 3.1 + seed) - 0.5) * step * 0.5;
      const jy = y + (h01(k * 7.7 + seed) - 0.5) * step * 0.4;
      if (jx < area.x0 || jx > area.x1) continue;
      const box = { x0: jx - 22 * s, y0: jy - 66 * s, x1: jx + 22 * s, y1: jy + 30 * s };
      if (avoid.some((a) => rectsOverlap(box, a, 10))) continue;
      drops.push({ x: jx, y: jy, k });
    }
  }
  return (
    <g>
      {drops.map((d) => (
        <Raindrop key={d.k} x={d.x} y={d.y} s={s * (0.85 + h01(d.k * 1.9 + seed) * 0.3)} />
      ))}
    </g>
  );
};

// --- lettering ---------------------------------------------------------------

/**
 * Open counters (opt-in, `openCounters` = a radius in px, default 0 = off).
 * The plain ring is a text-shadow, so it also rings every counter from the
 * inside. Fredoka Bold's "B" has one small counter with the middle bar
 * reaching into it from the right, and that ring draws the bar as a dark
 * shape inside the letter. With `openCounters`, each "B" (only) gets its
 * ring from an SVG filter instead: the glyph is closed (dilate then erode by
 * the radius, which fills its counter), the ink is a band just outside that
 * closed shape, and the letter is drawn on top, so its counter shows plain
 * paper. Every other letter keeps the text-shadow ring. Per letter, so the
 * closing never bridges the gap to a neighbour.
 */
const OPEN_LETTERS = /B/;
function withOpenCounters(text: string, id: string, ring: number, ringColor: string, open: number): React.ReactNode {
  if (!OPEN_LETTERS.test(text)) return text;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter id={id} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius={open} result="d" />
          <feMorphology in="d" operator="erode" radius={open} result="closed" />
          <feMorphology in="closed" operator="dilate" radius={ring} result="outer" />
          <feComposite in="outer" in2="closed" operator="out" result="band" />
          <feFlood floodColor={ringColor} />
          <feComposite in2="band" operator="in" result="ink" />
          <feMerge>
            <feMergeNode in="ink" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      {[...text].map((c, i) =>
        OPEN_LETTERS.test(c) ? (
          <span key={i} style={{ filter: `url(#${id})`, textShadow: "none" }}>
            {c}
          </span>
        ) : (
          <React.Fragment key={i}>{c}</React.Fragment>
        ),
      )}
    </>
  );
}

const ringId = (text: string, x: number, y: number, size: number) =>
  `ring-${Math.round(x)}-${Math.round(y)}-${Math.round(size)}-${text.replace(/[^A-Za-z0-9]/g, "").slice(0, 16)}`;

/**
 * A sound word drawn in the picture (not a bubble): any text, size, tilt
 * (`rotate`, degrees) and colour; water blue with an ink ring by default.
 * On a page, prefer `sounds: SoundSpec[]` — it also keeps bubbles off it.
 */
export const SoundWord: React.FC<{
  text: string;
  x: number;
  y: number;
  size: number;
  rotate?: number;
  color?: string;
  /** Ring width; 0 for none. */
  ring?: number;
  ringColor?: string;
  /** Leave the Bold "B"'s counter free of ink: see `withOpenCounters`. Radius in px, default 0 = off. */
  openCounters?: number;
}> = ({ text, x, y, size, rotate = 0, color = kidTheme.water, ring = 7, ringColor = kidTheme.ink, openCounters = 0 }) => {
  const style: React.CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
    fontFamily: BOOK_FONT,
    fontWeight: BOOK_WEIGHT_BOLD,
    fontSize: size,
    letterSpacing: 4,
    color,
    textShadow: ring > 0 ? kidInkOutline(ring, ringColor) : undefined,
    whiteSpace: "nowrap",
    lineHeight: 1,
  };
  const open = openCounters > 0 && ring > 0;
  return <div style={style}>{open ? withOpenCounters(text, ringId(text, x, y, size), ring, ringColor, openCounters) : text}</div>;
};

/** Book title / end lettering, centred on x. */
export const Lettering: React.FC<{
  lines: string[];
  x: number;
  y: number;
  size: number;
  color?: string;
  ring?: number;
  /** See `SoundWord` (default 0 = off). */
  openCounters?: number;
}> = ({ lines, x, y, size, color = kidTheme.water, ring = 4.5, openCounters = 0 }) => {
  const style: React.CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    transform: "translate(-50%, 0)",
    fontFamily: BOOK_FONT,
    fontWeight: BOOK_WEIGHT_BOLD,
    fontSize: size,
    lineHeight: 1.08,
    letterSpacing: size * 0.02,
    color,
    textShadow: ring > 0 ? kidInkOutline(ring) : undefined,
    textAlign: "center",
    whiteSpace: "nowrap",
  };
  const open = openCounters > 0 && ring > 0;
  const body = lines.map((l, i) => <div key={i}>{open ? withOpenCounters(l, ringId(l, x, y + i, size), ring, kidTheme.ink, openCounters) : l}</div>);
  return <div style={style}>{body}</div>;
};

/** Plain small ink text (subtitle, "The End"). Use NIGHT_INK at night. */
export const SmallText: React.FC<{ text: string; x: number; y: number; size: number; color?: string }> = ({
  text,
  x,
  y,
  size,
  color = kidTheme.ink,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: "translate(-50%, -50%)",
      fontFamily: BOOK_FONT,
      fontWeight: BOOK_WEIGHT,
      fontSize: size,
      color,
      whiteSpace: "nowrap",
      lineHeight: 1,
    }}
  >
    {text}
  </div>
);

// --- leaf umbrella -----------------------------------------------------------

/**
 * A big leaf held up by its stem like an umbrella. (hx, hy) is the hand
 * holding the stem; the leaf blade sits above and out to `side`.
 */
export const LeafUmbrella: React.FC<{ hx: number; hy: number; s?: number; side?: 1 | -1 }> = ({
  hx,
  hy,
  s = 1,
  side = 1,
}) => (
  <g transform={`translate(${hx} ${hy}) scale(${s * side} ${s})`}>
    {/* stem from the hand up into the leaf's middle */}
    <path d="M 0 0 Q 18 -110 60 -200" stroke="#3f8a3a" strokeWidth={14} strokeLinecap="round" fill="none" />
    {/* blade: a wide drooping leaf, tilted out over the puddle */}
    <g transform="translate(130 -220) rotate(8)">
      <path
        d="M -250 20 Q -170 -110 10 -112 Q 190 -108 270 10 Q 200 -18 150 8 Q 100 -14 50 12 Q 0 -14 -50 12 Q -100 -14 -150 10 Q -200 -12 -250 20 Z"
        fill={kidTheme.grass}
        stroke={kidTheme.grassDark}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <path d="M -230 10 Q 0 -70 250 2" stroke={kidTheme.grassDark} strokeWidth={7} fill="none" strokeLinecap="round" />
      {[-150, -60, 40, 140].map((x) => (
        <path
          key={x}
          d={`M ${x} ${-22 - Math.abs(x) * 0.02} Q ${x + 18} -60 ${x + 30} -88`}
          stroke={kidTheme.grassDark}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          opacity={0.8}
        />
      ))}
    </g>
  </g>
);

/** Soft shade on the ground. */
export const Shade: React.FC<{ cx: number; cy: number; rx: number; ry: number }> = ({ cx, cy, rx, ry }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={kidTheme.ink} opacity={0.16} />
);

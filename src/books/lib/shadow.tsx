import React from "react";
import type { CastAdapter, CastEntry, Place, Pt } from "./cast/core";

// Shadows and light on the ground, for still pages.
//
//   Shadow      a soft blob lying on the ground from a character's feet, any
//               length and direction (SVG: draw it in `under`).
//   shadowOf    the character's OWN silhouette laid on the ground as its cast
//               shadow (a cast entry: put it in `cast` BEFORE the character).
//               Its pose follows the character's (arms up = shadow arms up).
//   shadowAway  length + angle + squash for a shadow pointing away from a
//               light (Sunny, Ray, a lamp): physically honest — the lower the
//               light, the longer the shadow; straight overhead, a small
//               pool right under the feet.
//   LightPool   a soft warm patch of light on the ground or on a surface.
//
// Shadows are a soft cool grey-blue (SHADOW_COLOR), never black.
// Only ground characters cast a silhouette shadow (Drip, Rock, Pip, the
// shards, Boom, a drop, the Volcano); for floaters (Sunny, Cloudia, Puff,
// Ray) draw a `Shadow` blob on the ground under them if they need one.

/** Soft cool grey-blue. */
export const SHADOW_COLOR = "#4f6286";

/**
 * Where a shadow points, how long it is and how far it lies down the ground
 * band, from a light at `light` and a character `height` px tall standing at
 * `feet`. Similar triangles: length = height · |dx| / dy (a high light gives
 * a short shadow, a low one a long one), clamped to 0.03–6 heights; the
 * angle is 0 (right) when the light is to the left, 180 (left) when it is to
 * the right; `squash` grows a little with the length (0.15 overhead → 0.4).
 * Spread the result into `shadowOf(entry, …)`.
 */
export function shadowAway(light: Pt, feet: Pt, height: number): { length: number; angle: number; squash: number } {
  const dx = feet.x - light.x;
  const dy = Math.max(1, feet.y - light.y);
  const length = Math.max(0.03 * height, Math.min(6 * height, (height * Math.abs(dx)) / dy));
  const squash = Math.min(0.4, 0.15 + 0.08 * (length / height));
  return { length, angle: dx >= 0 ? 0 : 180, squash };
}

/**
 * A soft cast-shadow blob from the feet at (x, y): `w` wide at the feet
 * (pass a hull's 2·rx, or the body width), `length` px along `angle` degrees
 * (0 = right, 180 = left, small ± tips it back/forward on the ground),
 * thinning towards its far end. `thick` is its height at the feet (default
 * 0.16 w). Draw it in `under`.
 */
export const Shadow: React.FC<{
  x: number;
  y: number;
  w: number;
  length: number;
  angle?: number;
  thick?: number;
  opacity?: number;
  color?: string;
}> = ({ x, y, w, length, angle = 0, thick, opacity = 0.45, color = SHADOW_COLOR }) => {
  const th = thick ?? w * 0.16;
  const a = (angle * Math.PI) / 180;
  const n = 14;
  const blobs = (grow: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n;
      // from the feet (centred on them) out to the tip
      const cx = x + Math.cos(a) * length * u;
      const cy = y + Math.sin(a) * length * u;
      const rx = (w / 2) * (1 - 0.35 * u) * grow;
      const ry = th * (1 - 0.3 * u) * grow;
      return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} />;
    });
  return (
    <g fill={color}>
      <g opacity={opacity * 0.4}>{blobs(1.14)}</g>
      <g opacity={opacity * 0.75}>{blobs(1)}</g>
    </g>
  );
};

type ShadowPose = Place & {
  of: CastEntry;
  length: number;
  angle: number;
  squash: number;
  opacity: number;
  blur: number;
  color: string;
  giant?: number;
};

const NOWHERE = { x0: -20, y0: -20, x1: -19, y1: -19 };

/** An SVG filter that turns anything into a soft flat `color` silhouette. */
const TintFilter: React.FC<{ id: string; color: string; blur: number }> = ({ id, color, blur }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feFlood floodColor={color} result="c" />
        <feComposite in="c" in2="SourceAlpha" operator="in" result="s" />
        <feGaussianBlur in="s" stdDeviation={blur} />
      </filter>
    </defs>
  </svg>
);

/** The silhouette shadow, as a cast adapter (see `shadowOf`). */
export const SHADOW: CastAdapter<ShadowPose> = {
  name: "Shadow",
  tint: "#d8dde8",
  mouth: (p) => ({ x: p.x, y: p.y }),
  hull: (p) => ({ cx: p.x, cy: p.y, rx: 1, ry: 1 }),
  // Never in the way of a bubble: it lies flat on the ground.
  body: () => NOWHERE,
  top: (p) => ({ x: p.x, y: p.y }),
  gap: () => 0,
  Draw: ({ pose: p }) => {
    const feet = { x: p.of.pose.x, y: p.of.pose.y };
    const H = Math.max(1, feet.y - p.of.adapter.top(p.of.pose).y);
    const a = (p.angle * Math.PI) / 180;
    const vx = Math.cos(a) * p.length;
    const vy = Math.sin(a) * p.length;
    let transform: string;
    if (p.giant) {
      // A giant upright shadow on the paper behind (a light low and close):
      // the silhouette scaled up from the feet and shifted away from the light.
      transform = `translate(${(vx * 0.5).toFixed(1)}px, 0px) scale(${p.giant})`;
    } else {
      // About the feet: x' = x - (vx/H)·y, y' = -(squash + vy/H)·y. The figure
      // is flipped and flattened onto the ground band in FRONT of the feet
      // line (a shadow raised up behind the feet read as standing in the
      // air), and skewed so the head lands at feet + (vx, squash·H + vy).
      const c = -vx / H;
      const d = -(p.squash + vy / H);
      transform = `matrix(1, 0, ${c.toFixed(4)}, ${d.toFixed(4)}, 0, 0)`;
    }
    const id = `book-shadow-${p.color.replace("#", "")}-${String(p.blur).replace(".", "_")}`;
    const Draw = p.of.adapter.Draw;
    return (
      <>
        <TintFilter id={id} color={p.color} blur={p.blur} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformOrigin: `${feet.x}px ${feet.y}px`,
            transform,
            filter: `url(#${id})`,
            opacity: p.opacity,
          }}
        >
          <Draw pose={p.of.pose} speaking={false} />
        </div>
      </>
    );
  },
  sheet: () => [],
};

/**
 * A ground character's own silhouette as its cast shadow. Put the result in
 * `cast` before the character:
 *
 *   const drip = on(DRIP, { x: 500, y: G, scale: 0.6, emotion: "happy" });
 *   const h = drip.pose.y - DRIP.top(drip.pose).y;
 *   cast: [shadowOf(drip, shadowAway(RAY_AT, drip.pose, h)), drip]
 *
 * `length` (px along the ground; default the character's height) and `angle`
 * (0 = right, 180 = left; a few degrees either way tips it) set where it
 * lies; `squash` (default 0.25) is how far down the ground band (in front of
 * the feet line) its far end reaches, as a fraction of its height;
 * `opacity` (0.5), `blur` (2 px) and `color` (SHADOW_COLOR, cool grey-blue)
 * soften it. `giant: 2.5` instead stands the silhouette up on the paper
 * behind, that many times bigger and shifted half of `length` away (a light
 * low and close: "a giant Drip right across the page"). It never triggers
 * bubble warnings. Its id is "<character id> shadow". A hopping character's
 * shadow stays on the ground (its origin is the pose's own y).
 */
export function shadowOf(
  of: CastEntry,
  opts: { length?: number; angle?: number; squash?: number; opacity?: number; blur?: number; color?: string; giant?: number } = {},
): CastEntry {
  const H = Math.max(1, of.pose.y - of.adapter.top(of.pose).y);
  return {
    id: `${of.id} shadow`,
    name: `${of.name} shadow`,
    tint: SHADOW.tint,
    adapter: SHADOW,
    pose: {
      x: of.pose.x,
      y: of.pose.y,
      scale: of.pose.scale,
      of,
      length: opts.length ?? H,
      angle: opts.angle ?? 0,
      squash: opts.squash ?? 0.25,
      opacity: opts.opacity ?? 0.5,
      blur: opts.blur ?? 2,
      color: opts.color ?? SHADOW_COLOR,
      giant: opts.giant,
    } as ShadowPose,
  };
}

/**
 * A soft warm patch of light (on the ground, a wall, a character): a stack
 * of feathered ellipses, brightest in the middle. `strength` 0..1, `color`
 * (default warm gold). Draw it in `under` (on the ground) or `over`.
 */
export const LightPool: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  strength?: number;
  color?: string;
  core?: string;
}> = ({ cx, cy, rx, ry, strength = 1, color = "#ffd36e", core = "#fff3c4" }) => {
  const steps: [number, number][] = [
    [1, 0.12],
    [0.84, 0.16],
    [0.68, 0.2],
    [0.52, 0.24],
  ];
  return (
    <g opacity={Math.max(0, Math.min(1, strength))}>
      {steps.map(([k, a]) => (
        <ellipse key={k} cx={cx} cy={cy} rx={rx * k} ry={ry * k} fill={color} opacity={a} />
      ))}
      <ellipse cx={cx} cy={cy} rx={rx * 0.34} ry={ry * 0.34} fill={core} opacity={0.5} />
    </g>
  );
};

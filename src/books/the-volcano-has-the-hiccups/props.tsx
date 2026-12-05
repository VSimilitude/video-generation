import React from "react";
import { DropRing, PageSvg, SmokePuff, SmokeRing, VOLCANO, type CastAdapter, type CastEntry, type Ellipse, type VolcanoPose } from "../lib";
import { VOLCANO_BODY, VOLCANO_SHAPE as V } from "../../lib/kid/props";
import { EMOTIONS } from "../../lib/kid/rig";
import { kidTheme, mixHex } from "../../lib/kid/theme";

// Book-only props for "The Volcano Has the Hiccups".
//
// THE RINGS ARE THE CLOCK. Every HIC sends up one smoke ring and it stays in
// the sky for the rest of the book. `skyRings(page, count, ...)` is the ONE
// place rings are drawn: it always draws exactly `count` rings (ring i in
// its own slot, drifting a little each page since it was born), so the count
// on a page can never be wrong. A page can only move a ring (rising from the
// crater on its birth page, worn as a hoop, drifted low), never add or drop
// one.

/** The page each ring is born on (index = ring number). */
export const RING_BORN = [3, 6, 11, 17, 27, 32];

type Slot = { x: number; y: number; r: number; tilt: number };
/** Where each ring settles in the sky (top band, clear of bubbles). */
const SLOTS: Slot[] = [
  { x: 180, y: 115, r: 78, tilt: -6 },
  { x: 1400, y: 110, r: 78, tilt: 5 },
  { x: 600, y: 132, r: 148, tilt: -3 }, // the big one (page 11)
  { x: 1150, y: 225, r: 76, tilt: 7 }, // clear of Cloudia, resting top right
  { x: 930, y: 105, r: 78, tilt: -5 },
  { x: 1000, y: 300, r: 74, tilt: 4 },
];

export const RING_R = SLOTS.map((s) => s.r);

/** Where ring i sits on `page` in the sky (drifting right a little, bobbing). */
export function ringAt(i: number, page: number): Slot {
  const s = SLOTS[i];
  const age = Math.max(0, page - RING_BORN[i]);
  return {
    ...s,
    x: s.x + age * 2.2,
    y: s.y + Math.sin(page * 0.9 + i * 1.7) * 5,
    tilt: s.tilt + Math.sin(page * 0.6 + i) * 3,
  };
}

/** A ring that is somewhere else on this page. */
export type RingMove =
  | { at: "rise"; x: number; y: number; r?: number; puff?: { x: number; y: number; r: number } } // just puffed out of the crater
  | { at: "hoop"; hull: Ellipse; k?: number; dy?: number; tilt?: number; flat?: number } // worn round a middle
  | { at: "free"; x: number; y: number; r?: number; tilt?: number };

export type RingPlan = { page: number; count: number; moves?: Record<number, RingMove> };

type Drawn = { cx: number; cy: number; r: number; tilt: number; seed: number; hoop: boolean; flat?: number };

function plan(p: RingPlan): Drawn[] {
  const out: Drawn[] = [];
  for (let i = 0; i < p.count; i++) {
    const m = p.moves?.[i];
    const seed = 20 + i * 3;
    if (!m) {
      const s = ringAt(i, p.page);
      out.push({ cx: s.x, cy: s.y, r: s.r, tilt: s.tilt, seed, hoop: false });
    } else if (m.at === "hoop") {
      const k = m.k ?? 1.15;
      out.push({ cx: m.hull.cx, cy: m.hull.cy + (m.dy ?? 0), r: m.hull.rx * k, tilt: m.tilt ?? 0, seed, hoop: true, flat: m.flat });
    } else {
      out.push({ cx: m.x, cy: m.y, r: m.r ?? RING_R[i], tilt: m.at === "free" ? (m.tilt ?? 0) : 0, seed, hoop: false });
    }
  }
  return out;
}

/** The sky rings behind the cast (and the back halves of any hoops). */
export const RingsUnder: React.FC<RingPlan> = (p) => (
  <>
    {plan(p).map((d, i) =>
      d.hoop ? (
        <SmokeRing key={i} cx={d.cx} cy={d.cy} r={d.r} tilt={d.tilt} part="back" seed={d.seed} flat={d.flat} thick={d.flat ? 0.22 : undefined} />
      ) : (
        <SmokeRing key={i} cx={d.cx} cy={d.cy} r={d.r} tilt={d.tilt} seed={d.seed} />
      ),
    )}
  </>
);

/** The front halves of the hoops, over the cast. */
export const RingsOver: React.FC<RingPlan> = (p) => (
  <>
    {Object.values(p.moves ?? {}).map((m, i) =>
      m.at === "rise" && m.puff ? <SmokePuff key={`p${i}`} cx={m.puff.x} cy={m.puff.y} r={m.puff.r} seed={5} /> : null,
    )}
    {plan(p).map((d, i) =>
      d.hoop ? <SmokeRing key={i} cx={d.cx} cy={d.cy} r={d.r} tilt={d.tilt} part="front" seed={d.seed} flat={d.flat} thick={d.flat ? 0.22 : undefined} /> : null,
    )}
  </>
);

/** How many rings a plan draws (asserted against the manuscript column). */
export const ringCount = (p: RingPlan) => plan(p).length;

/**
 * A small flat stone for Drip to sit on (the rig cannot sit, and squashing
 * her is not allowed): her feet rest on it, so she reads as sitting down.
 */
export const Pebble: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <ellipse cx={x} cy={y + 4} rx={w * 0.55} ry={h * 0.18} fill="#2a3346" opacity={0.12} />
    <path
      d={`M ${x - w / 2} ${y} C ${x - w / 2} ${y - h * 1.05} ${x + w / 2} ${y - h * 1.05} ${x + w / 2} ${y} Z`}
      fill="#b9aea6"
      stroke="#6f6560"
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path
      d={`M ${x - w * 0.28} ${y - h * 0.6} Q ${x - w * 0.05} ${y - h * 0.8} ${x + w * 0.18} ${y - h * 0.66}`}
      stroke="#ffffff"
      strokeWidth={5}
      strokeLinecap="round"
      fill="none"
      opacity={0.5}
    />
  </g>
);

/** Drip's own tiny hiccup: one clear ring of water drops over her head (dx/dy: a drifting older one). */
export const DripHic: React.FC<{ e: CastEntry; r?: number; dx?: number; dy?: number }> = ({ e, r = 80, dx = 0, dy = 0 }) => {
  const t = e.adapter.top(e.pose);
  return <DropRing cx={t.x + dx} cy={t.y - 56 + dy} r={r} count={10} drop={Math.max(7, r * 0.17)} />;
};

/** Where a hopping Drip was standing: her contact shadow left on the ground, and gap dashes. */
export const HopShadow: React.FC<{ x: number; y?: number; w?: number }> = ({ x, y = 1000, w = 62 }) => (
  <g>
    <ellipse cx={x} cy={y + 2} rx={w} ry={10} fill={kidTheme.ink} opacity={0.16} />
    <g stroke={kidTheme.ink} strokeWidth={5} strokeLinecap="round" opacity={0.5}>
      {[-0.5, 0, 0.5].map((k) => (
        <line key={k} x1={x + k * w} y1={y - 12} x2={x + k * w} y2={y - 26} />
      ))}
    </g>
  </g>
);

/**
 * Creeping: a trail of little tiptoe prints behind a sneaking character and
 * a few soft "creep" ticks over its back. `hull` is the sneaker's outline;
 * it moves to the right (the prints trail off to the left).
 */
export const SneakMarks: React.FC<{ hull: Ellipse; ground: number }> = ({ hull, ground }) => {
  const prints = [0, 1, 2, 3].map((i) => ({ x: hull.cx - hull.rx * 0.9 - 40 - i * 62, y: ground + 14 + (i % 2) * 14 }));
  const back = hull.cx - hull.rx * 0.9;
  return (
    <g>
      <g fill={kidTheme.ink} opacity={0.32}>
        {prints.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <ellipse cx={0} cy={0} rx={13} ry={7} />
            <circle cx={11} cy={-8} r={3.4} />
            <circle cx={2} cy={-10} r={3.4} />
            <circle cx={-7} cy={-9} r={3.4} />
          </g>
        ))}
      </g>
      <g stroke={kidTheme.ink} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.55}>
        {[-0.55, -0.15, 0.25].map((k, i) => {
          const y = hull.cy + k * hull.ry;
          const x = back - 26 - i * 6;
          return <path key={i} d={`M ${x} ${y} q -22 -8 -44 0`} />;
        })}
      </g>
    </g>
  );
};

// --- the volcano's open mouths ----------------------------------------------------
//
// The rig seats his face low (FACE_SEAT 0.4) and clips it to his silhouette, so
// his big "O" and his open grin run off the bottom of the mountain: raising
// him on the page does not help (the clip is in his own units). Book-local fix:
// the rig draws as usual, then a patch repaints the stone round the mouth
// (the same body, lit flank and face panel, clipped to his profile) and a
// smaller open mouth is drawn in it, wholly inside the mountain.

export type VolcanoMouthPose = VolcanoPose & {
  /** "o" = a small amazed O, "grin" = a small open smile, "small" = a little open (waiting). */
  mouthAs?: "o" | "grin" | "small";
};

const FACE_Y = -V.h * 0.4; // the rig's FACE_SEAT
const PANEL_R = 34; // the rig's panel radius awake (18 + 16)
const PANEL = mixHex(VOLCANO_BODY, kidTheme.paper, 0.24);
const LIT = mixHex(VOLCANO_BODY, kidTheme.sunLight, 0.16);
const HIC_HOP = 0.09;
const profile = () =>
  `M ${-V.halfW} 0` +
  ` C ${-V.halfW * 0.66} ${-V.h * 0.32} ${-V.halfW * 0.39} ${-V.h * 0.7} ${-V.crater} ${-V.h}` +
  ` Q 0 ${-V.h * 0.87} ${V.crater} ${-V.h}` +
  ` C ${V.halfW * 0.39} ${-V.h * 0.7} ${V.halfW * 0.66} ${-V.h * 0.32} ${V.halfW} 0 Z`;
const litFlank =
  `M ${-V.halfW} 0` +
  ` C ${-V.halfW * 0.66} ${-V.h * 0.32} ${-V.halfW * 0.39} ${-V.h * 0.7} ${-V.crater} ${-V.h}` +
  ` L ${-V.crater * 0.2} ${-V.h * 0.9} L ${-V.halfW * 0.42} 0 Z`;

/** Where the new mouth sits (his units): centre x, and its top/bottom. */
export const MOUTH_BOX = { x: 2, top: -30, bottom: -6 };

const NewMouth: React.FC<{ as: "o" | "grin" | "small" }> = ({ as }) => {
  const ink = kidTheme.ink;
  const x = MOUTH_BOX.x;
  if (as === "o") {
    const cy = -18.5;
    const rx = 9.5;
    const ry = 11.5;
    return (
      <g>
        <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill={kidTheme.mouthDark} stroke={ink} strokeWidth={4.7} />
        <ellipse cx={x} cy={cy + ry * 0.45} rx={rx * 0.58} ry={ry * 0.3} fill={kidTheme.tongue} />
      </g>
    );
  }
  if (as === "small") {
    const cy = -18;
    return (
      <g>
        <ellipse cx={x} cy={cy} rx={10} ry={6} fill={kidTheme.mouthDark} stroke={ink} strokeWidth={4.7} />
        <ellipse cx={x} cy={cy + 2.6} rx={5} ry={2} fill={kidTheme.tongue} />
      </g>
    );
  }
  // grin: the rig's own open-smile construction, smaller and higher.
  const w = 42;
  const y = -25;
  const up = 3;
  const low = 34; // bottom of the curve at y + low / 2 ≈ -8
  const d = `M ${x - w / 2} ${y} Q ${x} ${y + up} ${x + w / 2} ${y} Q ${x} ${y + low} ${x - w / 2} ${y} Z`;
  const teeth = 4.2;
  return (
    <g>
      <clipPath id="vm-grin">
        <path d={d} />
      </clipPath>
      <path d={d} fill={kidTheme.mouthDark} />
      <g clipPath="url(#vm-grin)">
        <ellipse cx={x} cy={y + low / 2 - 1.5} rx={9} ry={5} fill={kidTheme.tongue} />
        <path
          d={`M ${x - w / 2} ${y} Q ${x} ${y + up} ${x + w / 2} ${y} L ${x + w / 2} ${y + teeth} Q ${x} ${y + up + teeth} ${x - w / 2} ${y + teeth} Z`}
          fill={kidTheme.teeth}
        />
      </g>
      <path d={d} fill="none" stroke={ink} strokeWidth={5.1} strokeLinejoin="round" />
    </g>
  );
};

/** The patch: his stone round the mouth, repainted exactly, then the new mouth. */
const MouthPatch: React.FC<{ p: VolcanoMouthPose }> = ({ p }) => {
  if (!p.mouthAs) return null;
  const hop = Math.max(0, Math.min(2, p.hic ?? 0)) * HIC_HOP * V.h * p.scale;
  const base = p.y - hop;
  const emo = EMOTIONS[p.emotion ?? "neutral"];
  // The rig's face group: translate(2, FACE_Y) scale(0.85) (these emotions have no tilt).
  const k = 0.85;
  const eyes = ([-1, 1] as const).map((side) => ({
    cx: 2 + side * 23 * 1.12 * k,
    cy: FACE_Y - 8 * k,
    rx: (17 * emo.eyeScaleX + 4) * k,
    ry: (19 * emo.eyeScaleY + 4) * k,
  }));
  const blush = Math.min(1, emo.blush * 0.4) * 0.85;
  return (
    <PageSvg>
      <g transform={`translate(${p.x} ${base}) scale(${p.scale})`}>
        <defs>
          <clipPath id="vm-prof">
            <path d={profile()} />
          </clipPath>
          {/* Round the old mouth, never over his eyes. */}
          <mask id="vm-area" maskUnits="userSpaceOnUse" x={-60} y={-80} width={120} height={90}>
            <ellipse cx={2} cy={-14} rx={37} ry={25} fill="#fff" />
            {eyes.map((e, i) => (
              <ellipse key={i} {...e} fill="#000" />
            ))}
          </mask>
        </defs>
        <g clipPath="url(#vm-prof)">
          <g mask="url(#vm-area)">
            <rect x={-60} y={-60} width={120} height={70} fill={VOLCANO_BODY} />
            <path d={litFlank} fill={LIT} opacity={0.7} />
            <g opacity={0.84}>
              <ellipse cx={2} cy={FACE_Y + PANEL_R * 0.1} rx={PANEL_R * 1.42} ry={PANEL_R} fill={PANEL} />
              <ellipse cx={-PANEL_R * 0.5} cy={FACE_Y - PANEL_R * 0.34} rx={PANEL_R * 0.7} ry={PANEL_R * 0.46} fill={PANEL} opacity={0.7} />
            </g>
            {blush > 0 ? (
              <g opacity={blush}>
                {[-1, 1].map((side) => (
                  <ellipse key={side} cx={2 + side * 45 * k} cy={FACE_Y + 20 * k} rx={16 * k} ry={10 * k} fill="#e0705a" />
                ))}
              </g>
            ) : null}
          </g>
        </g>
        <NewMouth as={p.mouthAs} />
      </g>
    </PageSvg>
  );
};

/** The volcano, with an optional smaller open mouth (`mouthAs`). Same name, tint and geometry. */
export const VOLCANO_M: CastAdapter<VolcanoMouthPose> = {
  ...(VOLCANO as unknown as CastAdapter<VolcanoMouthPose>),
  Draw: ({ pose, speaking }) => (
    <>
      <VOLCANO.Draw pose={pose} speaking={speaking} />
      <MouthPatch p={pose} />
    </>
  ),
};

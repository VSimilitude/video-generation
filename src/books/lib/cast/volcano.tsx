import React from "react";
import { Freeze } from "remotion";
import type { ShutShape } from "../../../lib/kid/Character";
import { makeVolcano, volcanoFace } from "../../../lib/kid/characters/Volcano";
import { VOLCANO_BODY, VOLCANO_SHAPE } from "../../../lib/kid/props";
import type { Emotion, LookDirection } from "../../../lib/kid/rig";
import { makeWideLayer } from "../../../lib/kid/staging";
import { kidTheme, mixHex } from "../../../lib/kid/theme";
import { stillFrame } from "../cast";
import { PageSvg } from "../frame";
import { SHUT_FACE_UNITS, SHUT_MIN_PX, type CastAdapter, type Pt } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// The Volcano (stands; (x, y) is the middle of his base on the ground). The
// episode-5 mountain, always awake, summit gently lit, drawn crisp (opacity
// 1) and with his breath stopped so a page is exact.
//
// Size: `scale` is the episode's (local units: 176 wide, 108 tall at 1). At
// scale 6 he is ~1060 px wide and ~650 tall — the right two-thirds of a page
// with small characters at his foot (Drip ~0.35, Rock ~0.3). For a close-up
// of the face use `volcanoCloseUp({ x, y }, scale)`: the face centre lands on
// (x, y) and the base goes off the bottom of the page (scale 14–20).
//
// Options: emotion (default neutral; he is a butler), look, quiet, shut (+
// shutShape: bold arcs), hic (0..2: a hiccup — the whole mountain hops up,
// no squash, with jolt marks at his flanks and a gap at his base; 1 ≈ 9% of
// his height, 2 = the big one), talk (mouth open with no bubble: "waiting,
// mouth a little open"), strain (0..1: holding it in — a little rounder
// (wider), a pink flush through his stone, strain ticks by his face; pair
// with cheeks), cheeks (0..1: cheeks puffed, holding his breath — round
// cheeks either side of a pressed-shut mouth that replaces the emotion's
// mouth; pair with emotion `neutral`/`grumpy`/`scared`), plume (0..1: the
// rig's own thin curl off the summit; for drawn smoke use the SmokeRing /
// SmokePuff props at `volcanoCrater(pose)`), rim (0..1: warm rim light for
// the night page), lit (0..1, default 1: the warm glow in his crater — "awake,
// summit gently lit"; 0 = the bare episode mountain).
// puff (0..1, book kit, default off): holding his breath drawn as two FILLED
// cheeks low on his face, bulging either side of a pressed mouth (the rig's
// `cheeks` outlines read as goggles on a phone); more puff = rounder, pinker
// cheeks. Pair with strain for "more so". Replaces `cheeks`.
// Bubble tails go to his MOUTH: the hull is a small ellipse round the mouth
// (never the eye), and the body box is his FACE only — a bubble may sit on
// his empty flank, it must not sit on his face.
// Cannot: lean, slump, gesture or move (no limbs — "the mountain moved
// slightly and that is enormous"), flip (he is symmetric), open his mouth
// while `cheeks` is on, sleep-face (the books' volcano is always awake).

export type VolcanoPose = {
  x: number;
  y: number;
  scale: number;
  quiet?: boolean;
  emotion?: Emotion;
  look?: LookDirection;
  shut?: boolean;
  shutShape?: ShutShape;
  hic?: number;
  cheeks?: number;
  plume?: number;
  rim?: number;
  lit?: number;
  strain?: number;
  talk?: boolean;
  /** Book-drawn puffed cheeks (0..1), see the header. */
  puff?: number;
};

const V = VOLCANO_SHAPE;
const PHASE = 0.6;
const FACE_SIZE = 0.85;
/** Hop at hic 1, as a fraction of his height. */
const HIC_HOP = 0.09;

/** Generous: a close-up at scale 20 is still inside it. */
const BookWide = makeWideLayer({ x: -2400, y: -2400, w: 6400, h: 6000 });
const BookVolcano = makeVolcano(BookWide);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const hopOf = (p: VolcanoPose) => Math.max(0, Math.min(2, p.hic ?? 0)) * HIC_HOP * V.h * p.scale;
/** Where his base is drawn (hopped up by a hiccup). */
const baseOf = (p: VolcanoPose) => p.y - hopOf(p);
const faceOf = (p: VolcanoPose) => volcanoFace({ x: p.x, base: baseOf(p), scale: p.scale, awake: 1 });

/** The top of his crater (page px): where smoke comes from. */
export function volcanoCrater(p: VolcanoPose): Pt {
  return { x: p.x, y: baseOf(p) - V.h * p.scale * 0.93 };
}

/** A face close-up: the pose that puts his face centre on `face` at `scale`. */
export function volcanoCloseUp(face: Pt, scale: number): { x: number; y: number; scale: number } {
  return { x: face.x - 2 * scale, y: face.y + V.h * 0.4 * scale, scale };
}

/** Hiccup jolt marks: short arcs out from both upper flanks, dashes under the base. */
const HicMarks: React.FC<{ p: VolcanoPose }> = ({ p }) => {
  const hic = Math.min(2, p.hic ?? 0);
  if (hic <= 0.01) return null;
  const s = p.scale;
  const base = baseOf(p);
  const w = Math.max(5, 1.4 * s);
  const marks: React.ReactNode[] = [];
  // Flank at height fraction f is about ±(88 − 70f) wide.
  [0.62, 0.8].forEach((f, i) => {
    const half = (V.halfW - 70 * f) * s;
    const y = base - f * V.h * s;
    const off = 14 * s + i * 7 * s;
    const h = (11 - i * 3) * s * (hic > 1 ? 1.3 : 1);
    [-1, 1].forEach((side) => {
      const x = p.x + side * (half + off);
      marks.push(<path key={`${f}${side}`} d={`M ${x} ${y - h} Q ${x + side * 6 * s} ${y} ${x} ${y + h}`} />);
    });
  });
  // The gap under him: three little dashes falling away from the ground.
  const hop = hopOf(p);
  [-0.55, 0, 0.55].forEach((k) => {
    const x = p.x + k * V.halfW * s;
    marks.push(<line key={`g${k}`} x1={x} y1={p.y - hop * 0.15} x2={x} y2={p.y - hop * 0.15 - Math.max(10, hop * 0.5)} />);
  });
  return (
    <PageSvg>
      {/* Where he was: his contact shadow stays on the ground. */}
      <ellipse cx={p.x} cy={p.y} rx={V.halfW * 1.02 * s} ry={Math.max(6, 3 * s)} fill={kidTheme.ink} opacity={0.14} />
      <g stroke={kidTheme.ink} strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.65}>
        {marks}
      </g>
    </PageSvg>
  );
};

/** Strain ticks: three short lines fanned out from each side of his face. */
const StrainMarks: React.FC<{ p: VolcanoPose }> = ({ p }) => {
  const k = clamp01(p.strain ?? 0);
  if (k <= 0.01) return null;
  const f = faceOf(p);
  const s = p.scale;
  const w = Math.max(4, 1.3 * s);
  return (
    <PageSvg>
      <g stroke={kidTheme.ink} strokeWidth={w} strokeLinecap="round" opacity={0.6 * Math.max(0.5, k)}>
        {[-1, 1].flatMap((side) =>
          [-30, 0, 30].map((a) => {
            const r = ((side === 1 ? a : 180 - a) * Math.PI) / 180;
            const cx = f.x + side * 68 * s;
            const cy = f.eyeY - 4 * s;
            return (
              <line
                key={`${side}${a}`}
                x1={cx + Math.cos(r) * 4 * s}
                y1={cy + Math.sin(r) * 4 * s}
                x2={cx + Math.cos(r) * 14 * s}
                y2={cy + Math.sin(r) * 14 * s}
              />
            );
          }),
        )}
      </g>
    </PageSvg>
  );
};

/** Puffed cheeks: filled, low beside the mouth, with a pressed mouth between them. */
const PuffCheeks: React.FC<{ p: VolcanoPose }> = ({ p }) => {
  const k = clamp01(p.puff ?? 0);
  if (k <= 0.01) return null;
  const f = faceOf(p);
  const u = (f.mouthY - f.eyeY) / 38; // one face unit, page px
  const grow = 1 + 0.28 * k;
  const rx = 21 * u * grow;
  const ry = 17 * u * grow;
  const dx = 31 * u + rx * 0.55;
  const cy = f.mouthY - 1 * u;
  const fill = mixHex(VOLCANO_BODY, "#e98a7c", 0.3 + 0.35 * k);
  const lit = mixHex(fill, "#ffffff", 0.35);
  const ink = kidTheme.ink;
  const w = Math.max(4, 3.2 * u);
  const panel = mixHex(VOLCANO_BODY, kidTheme.paper, 0.2);
  return (
    <PageSvg>
      {/* the rig's own mouth, painted out */}
      <ellipse cx={f.mouthX} cy={f.mouthY} rx={24 * u} ry={9 * u} fill={panel} />
      {[-1, 1].map((side) => {
        const cx = f.mouthX + side * dx;
        // outline on the outer, lower side only: a bulge, not a ring
        const a0 = side === 1 ? -50 : 230;
        const a1 = side === 1 ? 110 : 70;
        const pt = (deg: number) => {
          const r = (deg * Math.PI) / 180;
          return `${cx + Math.cos(r) * rx} ${cy + Math.sin(r) * ry}`;
        };
        return (
          <g key={side}>
            <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} />
            <ellipse cx={cx - side * rx * 0.15} cy={cy - ry * 0.38} rx={rx * 0.42} ry={ry * 0.26} fill={lit} opacity={0.75} />
            <path d={`M ${pt(a0)} A ${rx} ${ry} 0 0 ${side === 1 ? 1 : 0} ${pt(a1)}`} stroke={ink} strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.85} />
          </g>
        );
      })}
      {/* the pressed mouth: short, tight, with creased corners */}
      <path d={`M ${f.mouthX - 9 * u} ${f.mouthY} L ${f.mouthX + 9 * u} ${f.mouthY}`} stroke={ink} strokeWidth={w * 1.1} strokeLinecap="round" />
      {[-1, 1].map((side) => (
        <path
          key={side}
          d={`M ${f.mouthX + side * 11 * u} ${f.mouthY - 3 * u} Q ${f.mouthX + side * 13 * u} ${f.mouthY} ${f.mouthX + side * 11 * u} ${f.mouthY + 3 * u}`}
          stroke={ink}
          strokeWidth={w * 0.7}
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </PageSvg>
  );
};

/** The warm glow sitting in his crater (book-side; the rig has none at rest). */
const SummitGlow: React.FC<{ p: VolcanoPose }> = ({ p }) => {
  const lit = clamp01(p.lit ?? 1);
  if (lit <= 0.01) return null;
  const s = p.scale;
  const base = baseOf(p);
  const cy = base - V.h * s;
  // The crater lip: the profile's own dip between ±crater (Q 0 −0.87h).
  const lip = `M ${p.x - V.crater * s} ${cy} Q ${p.x} ${base - V.h * 0.87 * s} ${p.x + V.crater * s} ${cy}`;
  return (
    <PageSvg>
      <g opacity={lit}>
        {/* a low glow sitting in the crater mouth, not a halo above it */}
        {[
          [1.25, 0.14],
          [0.95, 0.22],
        ].map(([k, a]) => (
          <ellipse key={k} cx={p.x} cy={cy + 3 * s} rx={V.crater * k * s} ry={V.crater * 0.42 * k * s} fill="#ffb347" opacity={a} />
        ))}
        <path d={lip} stroke="#ff9a3c" strokeWidth={Math.max(4, 3.2 * s)} strokeLinecap="round" fill="none" opacity={0.9} />
        <path d={lip} stroke="#ffd36e" strokeWidth={Math.max(2, 1.4 * s)} strokeLinecap="round" fill="none" />
      </g>
    </PageSvg>
  );
};

export const VOLCANO: CastAdapter<VolcanoPose> = {
  name: "Volcano",
  // Pale ash-rose: his stone is a warm red-brown. Distinct from Rock's warm
  // grey (#ebe6df), Boom's lilac-grey (#e5e0ec) and Cloudia's lilac.
  tint: "#eedcd6",
  mouth: (p) => {
    const f = faceOf(p);
    return { x: f.mouthX, y: f.mouthY };
  },
  face: (p) => {
    const f = faceOf(p);
    const s = (f.mouthY - f.eyeY) / 38;
    return { c: { x: f.x, y: f.eyeY + 8 * s }, s, spread: (f.eyeX[1] - f.eyeX[0]) / 2 / 23 / s };
  },
  hull: (p) => {
    const f = faceOf(p);
    return { cx: f.mouthX, cy: f.mouthY + 1 * p.scale, rx: 30 * p.scale, ry: 13 * p.scale };
  },
  body: (p) => {
    const b = baseOf(p);
    const s = p.scale;
    return { x0: p.x - 52 * s, y0: b - 84 * s, x1: p.x + 56 * s, y1: b - 4 * s };
  },
  top: (p) => ({ x: p.x, y: baseOf(p) - V.h * p.scale }),
  gap: (p) => 10 * p.scale,
  Draw: ({ pose, speaking: talk }) => {
    const speaking = (talk || !!pose.talk) && !pose.quiet && !pose.cheeks && !pose.puff;
    const strain = clamp01(pose.strain ?? 0);
    const f = stillFrame(PHASE, speaking);
    const shut = pose.shut
      ? { shutArcs: Math.max(SHUT_FACE_UNITS, SHUT_MIN_PX / (pose.scale * FACE_SIZE)), shutShape: pose.shutShape ?? (pose.emotion === "scared" ? "squeeze" : "happy") as ShutShape }
      : {};
    return (
      <>
        <HicMarks p={pose} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformOrigin: `${pose.x}px ${baseOf(pose)}px`,
            transform: strain > 0 ? `scale(${1 + 0.07 * strain}, ${1 - 0.015 * strain})` : undefined,
          }}
        >
        <Freeze frame={f}>
          <BookVolcano
            x={pose.x}
            base={baseOf(pose)}
            scale={pose.scale}
            phase={PHASE}
            awake={1}
            speaking={speaking}
            look={pose.look ?? "camera"}
            emotion={pose.emotion ?? "neutral"}
            smoke={pose.plume ?? 0}
            rim={pose.rim ?? 0}
            breath={0}
            opacity={1}
            cheeks={pose.cheeks}
            capLids
            flush={strain}
            {...shut}
          />
        </Freeze>
        <SummitGlow p={pose} />
        <PuffCheeks p={pose} />
        </div>
        <StrainMarks p={pose} />
      </>
    );
  },
  sheet: ({ x, ground }) => {
    const at = { x, y: ground, scale: 2.3 };
    const close = volcanoCloseUp({ x, y: 180 }, 6.5);
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "neutral, talking", pose: { ...at }, speaking: true },
      { label: "shut", pose: { ...at, shut: true } },
      { label: "shut, scared", pose: { ...at, emotion: "scared" as Emotion, shut: true } },
      { label: "look up-right", pose: { ...at, look: { x: 0.7, y: -0.6 } } },
      { label: "hic 1 (amazed)", pose: { ...at, emotion: "amazed" as Emotion, hic: 1 } },
      { label: "hic 2 (the big one)", pose: { ...at, emotion: "amazed" as Emotion, hic: 2 } },
      { label: "cheeks 1, strain 1", pose: { ...at, cheeks: 1, strain: 1 } },
      { label: "talk (no bubble)", pose: { ...at, emotion: "neutral" as Emotion, talk: true } },
      { label: "cheeks 1 (hold)", pose: { ...at, cheeks: 1 } },
      { label: "puff 1, strain 0.8 (book)", pose: { ...at, puff: 1, strain: 0.8 } },
      { label: "plume 0.6", pose: { ...at, emotion: "happy" as Emotion, plume: 0.6 } },
      { label: "lit 0 (bare)", pose: { ...at, lit: 0 } },
      { label: "close-up 6.5, talking", pose: { ...close, emotion: "happy" as Emotion }, speaking: true },
      { label: "close-up, cheeks 1", pose: { ...close, cheeks: 1 } },
      { label: "close-up, shut", pose: { ...close, emotion: "proud" as Emotion, shut: true } },
      { label: "scale 1 (episode wide)", pose: { ...at, scale: 1 } },
    ];
  },
};

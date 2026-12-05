import React from "react";
import { Freeze } from "remotion";
import { CharacterFrame, Face, useRig } from "../../../lib/kid/Character";
import { Puff, type PuffPose as PuffArms } from "../../../lib/kid/characters/Puff";
import type { Emotion, LookDirection } from "../../../lib/kid/rig";
import { kidTheme } from "../../../lib/kid/theme";
import { stillFrame } from "../cast";
import { PAGE_W, PageSvg } from "../frame";
import { SpeedStreaks } from "../motion";
import { Posture, mouthBelow, rigGeometry, rigY, type CastAdapter, type Place } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Puff, the invisible air (floats; (x, y) is his body centre).
//
// Options: emotion, look, arms (rest | wave | brace | cheer | point | hug;
// `point` is both arms out sideways, not one), opacity (his visibility ramp,
// default 0.85 on paper), swell (puffed cheeks), bank (degrees, in flight),
// wisps (trailing wisps 0..3), flip (face the other way — his wing trails
// left by default, i.e. he faces right), shut (eyes shut), lean, quiet,
// motion (0..1 speed streaks behind him), and HIDDEN:
//   hidden: "dotted"  only a faint dotted outline of him, plus `hiddenFace`
//                     ("eyes" default: his mouth plus two happy shut-eye
//                     arcs, dark enough to read as a face on a phone while
//                     he still looks invisible; "face": the full rig face,
//                     brows and lids too — solid; "none": outline only).
//                     There is no mouth-only option: a hidden Puff with a
//                     mouth and no eyes reads as eyeless.
//   hidden: "gone"    nothing at all — pair with `motion` so the reader
//                     still sees where the air is.
// Cannot: turn his back (no back view; use `flip` + `shut`), point with one
// arm, be seen by other characters (that is the book's business).

export type PuffPose = Place & {
  emotion: Emotion;
  look?: LookDirection;
  arms?: PuffArms;
  opacity?: number;
  swell?: number;
  bank?: number;
  wisps?: number;
  flip?: boolean;
  shut?: boolean;
  hidden?: "dotted" | "gone";
  hiddenFace?: "eyes" | "face" | "none";
  /**
   * Hidden Puff's shut-eye arcs at his grin's weight and colour (solid ink,
   * thicker) instead of the default lighter arcs. Default off.
   */
  boldEyes?: boolean;
  /** Speed streaks behind him, 0..1 (on the side away from where he faces). */
  motion?: number;
  /**
   * A solid outline under the rig's broken vapour edge, 0..1 (its opacity;
   * default 0 = none). Holds his shape on pale paper; the rig's own dashed
   * edge still draws on top.
   */
  outline?: number;
  /** Cut him off below this page y (in a puddle: only what is above the water shows). */
  clipBelow?: number;
};

const PHASE = 3.3;
/**
 * Shut eyes are bold arcs (the rig's lidded close is a hairline that reads as
 * "no eyes" on a phone): ~7px at scale 1, never under ~5px on the page.
 * Returned in face units (the face is drawn at FACE_SIZE).
 */
const shutStroke = (scale: number) => Math.max(7, 5 / scale) / FACE_SIZE;
const BOX = { halfH: 170, ground: 0 } as const;
const FACE = { x: 10, y: -6 };
const FACE_SIZE = 1.24;

const geom = rigGeometry<PuffPose>(
  BOX,
  (p) => ({
    mouth: mouthBelow(FACE, FACE_SIZE),
    hull: { cx: -8, cy: 0, rx: 118, ry: 92 },
    body: { x0: -132, y0: -150, x1: 112, y1: 96 },
    top: { x: 0, y: -112 },
    flip: p.flip,
  }),
  50,
  FACE_SIZE,
);

/** The streaks go behind him: he faces right unless flipped. */
const Streaks: React.FC<{ p: PuffPose }> = ({ p }) =>
  p.motion ? (
    <PageSvg>
      <SpeedStreaks
        x={p.x + (p.flip ? 1 : -1) * 120 * p.scale}
        y={p.y}
        dir={p.flip ? -1 : 1}
        length={170 * p.scale * p.motion}
        spread={150 * p.scale}
        count={4}
        width={Math.max(5, 9 * p.scale)}
        color={kidTheme.airEdge}
        curve={22 * p.scale}
      />
    </PageSvg>
  ) : null;

export const PUFF: CastAdapter<PuffPose> = {
  name: "Puff",
  tint: "#e6f6f1",
  ...geom,
  Draw: ({ pose, speaking: talk }) => {
    const speaking = talk && !pose.quiet;
    const y = rigY(BOX, pose);
    return (
      <ClipBelow y={pose.clipBelow}>
        <Streaks p={pose} />
        <Posture p={pose}>
          <Freeze frame={stillFrame(PHASE, speaking)}>
            {pose.outline && !pose.hidden ? <Outline pose={pose} y={y} speaking={speaking} /> : null}
          </Freeze>
          <Freeze frame={stillFrame(PHASE, speaking)}>
            {pose.hidden ? (
              <HiddenPuff pose={pose} y={y} speaking={speaking} />
            ) : (
              <Puff
                x={pose.x}
                y={y}
                scale={pose.scale}
                emotion={pose.emotion}
                look={pose.look ?? "camera"}
                speaking={speaking}
                pose={pose.arms}
                opacity={pose.opacity ?? 0.85}
                swell={pose.swell}
                bank={pose.bank}
                wisps={pose.wisps ?? 0}
                flip={pose.flip}
                shutArcs={pose.shut ? shutStroke(pose.scale) : undefined}
                phase={PHASE}
                idle={0}
                eyeLife={0}
              />
            )}
          </Freeze>
        </Posture>
      </ClipBelow>
    );
  },
  sheet: ({ x, mid }) => {
    const at = { x, y: mid, scale: 0.95 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "happy, talking", pose: { ...at, emotion: "happy" }, speaking: true },
      ...(["wave", "brace", "cheer", "point", "hug"] as const).map((a) => ({
        label: `arms: ${a}`,
        pose: { ...at, emotion: "happy" as Emotion, arms: a },
      })),
      { label: "swell 1", pose: { ...at, emotion: "proud", swell: 1 } },
      { label: "opacity 0.4, wisps 3", pose: { ...at, emotion: "neutral", opacity: 0.4, wisps: 3 } },
      { label: "flip, shut (counting)", pose: { ...at, emotion: "happy", flip: true, shut: true } },
      { label: "motion 1 (rushing in)", pose: { ...at, emotion: "excited", motion: 1, bank: 8 } },
      { label: "hidden dotted (eyes)", pose: { ...at, emotion: "happy", hidden: "dotted" } },
      { label: "hidden dotted, face", pose: { ...at, emotion: "proud", hidden: "dotted", hiddenFace: "face" } },
      { label: "hidden dotted, small (0.5)", pose: { ...at, scale: 0.5, emotion: "happy", hidden: "dotted" } },
      { label: "hidden gone + motion", pose: { ...at, emotion: "happy", hidden: "gone", motion: 0.8 } },
      { label: "outline 1 (pale paper)", pose: { ...at, emotion: "happy", outline: 1 } },
    ];
  },
};

/**
 * Hidden Puff: his outline as a faint dotted line (the same vapour shape the
 * rig draws), and his grin with two happy shut-eye arcs (or his full face),
 * placed exactly where the rig would put them.
 */
const HiddenPuff: React.FC<{ pose: PuffPose; y: number; speaking: boolean }> = ({ pose, y, speaking }) => {
  const rig = useRig({
    x: pose.x,
    y,
    emotion: pose.emotion,
    look: pose.look ?? "camera",
    speaking,
    phase: PHASE,
    idle: 0,
    eyeLife: 0,
    lids: pose.shut ? 1 : undefined,
  });
  const show = pose.hiddenFace ?? (pose.hidden === "dotted" ? "eyes" : "none");
  const clip = `puff-grin-${Math.round(pose.x)}-${Math.round(pose.y)}`;
  return (
    <CharacterFrame
      rig={rig}
      x={pose.x}
      y={y}
      width={340}
      height={340}
      viewBox="-170 -170 340 340"
      scale={pose.scale}
      flip={pose.flip}
    >
      <g transform={`rotate(${pose.bank ?? 0})`}>
        {pose.hidden === "dotted" ? (
          <path
            d={puffBlob(96, 0.9)}
            fill="none"
            stroke={kidTheme.airEdge}
            strokeWidth={11}
            strokeLinecap="round"
            strokeDasharray="0.1 20"
            opacity={0.95}
          />
        ) : null}
        {show === "none" ? null : (
          <>
            {show === "eyes" ? (
              <defs>
                <clipPath id={clip}>
                  <rect x={-80} y={FACE.y + 22} width={180} height={72} />
                </clipPath>
              </defs>
            ) : null}
            <g clipPath={show === "eyes" ? `url(#${clip})` : undefined} opacity={0.9}>
              <Face rig={rig} x={FACE.x} y={FACE.y} size={FACE_SIZE} eyeScale={1.04} skin={kidTheme.airLight} blushStrength={0} />
            </g>
            {show === "eyes" ? <HiddenEyeArcs scale={pose.scale} bold={pose.boldEyes} /> : null}
          </>
        )}
      </g>
    </CharacterFrame>
  );
};

/**
 * Hidden Puff's eyes: two happy shut-eye arcs above his grin, in ink. Strong
 * enough to read as a face at a glance on a phone (opacity, not colour, keeps
 * them "invisible"-light); the stroke has a floor so they survive small scales.
 */
const HiddenEyeArcs: React.FC<{ scale: number; bold?: boolean }> = ({ scale, bold }) => {
  const m = mouthBelow(FACE, FACE_SIZE);
  const ey = m.y - 32;
  const w = bold ? 18 : 16;
  return (
    <g
      stroke={kidTheme.ink}
      strokeWidth={bold ? Math.max(10, 8 / scale) : Math.max(7.5, 5 / scale)}
      strokeLinecap="round"
      fill="none"
      opacity={bold ? 1 : 0.82}
    >
      {[-30, 30].map((dx) => (
        <path key={dx} d={`M ${m.x + dx - w} ${ey + 5} Q ${m.x + dx} ${ey - 12} ${m.x + dx + w} ${ey + 5}`} />
      ))}
    </g>
  );
};

/** Cuts everything below page y away (no-op when y is unset). */
const ClipBelow: React.FC<{ y?: number; children: React.ReactNode }> = ({ y, children }) =>
  y === undefined ? (
    <>{children}</>
  ) : (
    <div style={{ position: "absolute", inset: 0, clipPath: `polygon(0px 0px, ${PAGE_W}px 0px, ${PAGE_W}px ${y}px, 0px ${y}px)` }}>
      {children}
    </div>
  );

/**
 * `outline`: his body silhouette at the frozen frame (the rig's own clock and
 * swell, so it lies exactly under the rig's dashed edge), stroked solid in
 * his edge colour. Drawn before the rig, so the rig paints over it.
 */
const Outline: React.FC<{ pose: PuffPose; y: number; speaking: boolean }> = ({ pose, y, speaking }) => {
  const rig = useRig({ x: pose.x, y, emotion: pose.emotion, look: "camera", speaking, phase: PHASE, idle: 0, eyeLife: 0 });
  const st = rig.frame / rig.fps + rig.phase * 1.7;
  const sw = Math.max(0, Math.min(1, pose.swell ?? 0));
  return (
    <CharacterFrame rig={rig} x={pose.x} y={y} width={340} height={340} viewBox="-170 -170 340 340" scale={pose.scale} flip={pose.flip}>
      <g transform={`rotate(${pose.bank ?? 0}) scale(${1 + 0.3 * sw} ${1 + 0.22 * sw})`}>
        <path d={puffBlob(96, 0.9, st)} fill="none" stroke={kidTheme.airEdge} strokeWidth={7} strokeLinejoin="round" opacity={pose.outline} />
      </g>
    </CharacterFrame>
  );
};

/** Puff's vapour outline, frozen (Puff.tsx `puffBlob`; t = his silhouette clock, default 0). */
function puffBlob(r: number, squash: number, t = 0): string {
  const N = 44;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const wob = 0.15 * Math.sin(3 * a + t * 0.9) + 0.075 * Math.sin(5 * a - t * 0.62) + 0.04 * Math.sin(7 * a + t * 1.31);
    const back = (0.5 - 0.5 * Math.cos(a)) ** 1.7;
    const rr = r * (1 + wob) * (1 + 0.22 * back);
    const sy = squash * (1 - 0.26 * back);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * sy]);
  }
  const n = pts.length;
  const at = (i: number) => pts[((i % n) + n) % n];
  const f = (v: number) => v.toFixed(1);
  let d = `M ${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d} Z`;
}

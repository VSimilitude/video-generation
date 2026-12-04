import React from "react";
import { Freeze } from "remotion";
import { Cloudia } from "../../lib/kid/characters/Cloudia";
import { Drip } from "../../lib/kid/characters/Drip";
import { Rock } from "../../lib/kid/characters/Rock";
import { Sunny } from "../../lib/kid/characters/Sunny";
import { blinkAmount, mouthAmplitude, type Emotion, type LookDirection } from "../../lib/kid/rig";
import type { Rect } from "./frame";
import type { ShutShape } from "../../lib/kid/Character";
import { shutEyes, type Place, type Wake } from "./cast/core";

// The series' characters, posed as stills. Each character is drawn exactly as
// in the videos (flat kit, no `paint`); the book only decides *which frame* of
// the rig to freeze it on, and where it stands.
//
// The rig is frame-driven (blink, mouth, breath, ray spin), so every character
// gets its own <Freeze>: a frame where its eyes are fully open and, for a
// speaker, the mouth is well open. Listeners show the emotion's resting mouth.
// Breathing is off (`idle={0}`) and eye saccades are off (`eyeLife={0}`) so a
// staged look is exact and a character is the same size on every page.

const FPS = 30;

/**
 * A frame whose eyes are fully open for a few frames either side and — when
 * speaking — whose talking mouth is well open.
 *
 * It must lie inside the composition: Remotion clamps a frozen frame to the
 * composition's last frame, so a book composition (one frame per page) only
 * has its own page count to choose from. Books are 20+ pages (BOOKS.md), and
 * the first blink of any phase is after 1.2s, so 4..19 is always blink-free.
 */
export const STILL_RANGE = 20;
export function stillFrame(phase: number, speaking: boolean): number {
  let best = 4;
  let bestScore = -Infinity;
  for (let f = 4; f < STILL_RANGE; f++) {
    let open = true;
    for (let k = -3; k <= 3; k++) if (blinkAmount(f + k, FPS, phase) > 0) open = false;
    if (!open) continue;
    if (!speaking) return f;
    // Well open but not the widest gape: closest to 0.75.
    const score = -Math.abs(mouthAmplitude(f, FPS, phase) - 0.75);
    if (score > bestScore) {
      bestScore = score;
      best = f;
    }
  }
  return best;
}

export const PHASE = { Drip: 0.4, Rock: 6.8, Sunny: 2.3, Cloudia: 4.1 } as const;

/** Each rig's own Face `size` (Drip.tsx, Sunny.tsx, Cloudia.tsx), for the shut-eye stroke floor. */
const FACE_SIZE = { Drip: 1.5, Sunny: 1.62, Cloudia: 1.34 } as const;

type P = { x: number; y: number };

/**
 * Geometry of each character's own SVG box, in its local units: the box half
 * height (the frame scales about the box's bottom-centre), the local y that
 * should sit on the ground, the mouth, a body rectangle for overlap checks,
 * and how far short of the mouth a bubble tail should stop.
 */
const GEOM = {
  Drip: { halfH: 190, ground: 178, mouth: { x: 2, y: 65 }, body: { x0: -112, y0: -142, x1: 112, y1: 182 }, gap: 70 },
  Rock: { halfH: 170, ground: 124, mouth: { x: 0, y: 24 }, body: { x0: -275, y0: -96, x1: 275, y1: 128 }, gap: 108 },
  Sunny: { halfH: 230, ground: 0, mouth: { x: 0, y: 59 }, body: { x0: -190, y0: -190, x1: 190, y1: 190 }, gap: 52 },
  Cloudia: { halfH: 190, ground: 0, mouth: { x: 0, y: 30 }, body: { x0: -242, y0: -130, x1: 242, y1: 104 }, gap: 60 },
} as const;

export type Who = keyof typeof GEOM;

/** Placement — see `Place` in ./cast/core. */
export type { Place } from "./cast/core";

function frameY(who: Who, p: Place): number {
  const g = GEOM[who];
  // CharacterFrame centres its box on y and scales about the box bottom.
  return p.y - g.halfH - (g.ground - g.halfH) * p.scale;
}

/** Local point -> page point, including lean and slump about the feet. */
export function toPage(who: Who, p: Place, local: P): P {
  const g = GEOM[who];
  const cy = frameY(who, p);
  const bottom = cy + g.halfH;
  const slump = p.slump ?? 1;
  let x = p.x + local.x * p.scale * (2 - slump);
  let y = bottom + (local.y - g.halfH) * p.scale;
  // slump is applied about the ground point
  y = p.y + (y - p.y) * slump;
  if (p.lean) {
    const a = (p.lean * Math.PI) / 180;
    const dx = x - p.x;
    const dy = y - p.y;
    x = p.x + dx * Math.cos(a) - dy * Math.sin(a);
    y = p.y + dx * Math.sin(a) + dy * Math.cos(a);
  }
  return { x, y };
}

export function mouthOf(who: Who, p: Place, extraY = 0): P {
  const m = GEOM[who].mouth;
  return toPage(who, p, { x: m.x, y: m.y + extraY });
}

export function tailGap(who: Who, p: Place): number {
  return GEOM[who].gap * p.scale;
}

/**
 * An ellipse hugging each body (local units). A bubble tail stops where its
 * line to the mouth first meets this outline, so it ends at the speaker's
 * edge rather than across the face.
 */
const HULL: Record<Who, { cx: number; cy: number; rx: number; ry: number }> = {
  Drip: { cx: 0, cy: 22, rx: 112, ry: 158 },
  Rock: { cx: 0, cy: 18, rx: 282, ry: 112 },
  Sunny: { cx: 0, cy: 0, rx: 158, ry: 158 },
  Cloudia: { cx: 0, cy: -10, rx: 236, ry: 118 },
};

export function hullOf(who: Who, p: Place): { cx: number; cy: number; rx: number; ry: number } {
  const h = HULL[who];
  const c = toPage(who, p, { x: h.cx, y: h.cy });
  const slump = p.slump ?? 1;
  return { cx: c.x, cy: c.y, rx: h.rx * p.scale * (2 - slump), ry: h.ry * p.scale * slump };
}

/** Axis-aligned page box of the body (loose; lean ignored beyond corners). */
export function bodyRect(who: Who, p: Place): Rect {
  const b = GEOM[who].body;
  const pts = [
    toPage(who, p, { x: b.x0, y: b.y0 }),
    toPage(who, p, { x: b.x1, y: b.y0 }),
    toPage(who, p, { x: b.x0, y: b.y1 }),
    toPage(who, p, { x: b.x1, y: b.y1 }),
  ];
  return {
    x0: Math.min(...pts.map((q) => q.x)),
    y0: Math.min(...pts.map((q) => q.y)),
    x1: Math.max(...pts.map((q) => q.x)),
    y1: Math.max(...pts.map((q) => q.y)),
  };
}

/** Lean / slump wrapper about the feet. */
const Posture: React.FC<{ p: Place; children: React.ReactNode }> = ({ p, children }) => {
  if (!p.lean && !p.slump) return <>{children}</>;
  const slump = p.slump ?? 1;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${p.x}px ${p.y}px`,
        transform: `rotate(${p.lean ?? 0}deg) scale(${2 - slump}, ${slump})`,
      }}
    >
      {children}
    </div>
  );
};

export type DripPose = Place & {
  emotion: Emotion;
  look?: LookDirection;
  arms?: "rest" | "hips" | "cheer" | "clutch";
  /** Eyes shut (squeezed shut, or asleep). */
  shut?: boolean;
  /** Override the shut-eye shape (default: asleep = sleep, shut = happy; see cast/core shutEyes). */
  shutShape?: ShutShape;
  /** asleep = eyes shut; startled = a hop with arms flung up (see cast/core). */
  wake?: Wake;
};

export const BookDrip: React.FC<{ pose: DripPose; speaking: boolean }> = ({ pose, speaking: talk }) => {
  const speaking = talk && !pose.quiet;
  return (
  <Posture p={pose}>
    <Freeze frame={stillFrame(PHASE.Drip, speaking)}>
      <Drip
        x={pose.x}
        y={frameY("Drip", pose)}
        scale={pose.scale}
        emotion={pose.emotion}
        look={pose.look ?? "camera"}
        speaking={speaking}
        pose={pose.arms ?? (pose.wake === "startled" ? "cheer" : undefined)}
        lids={pose.shut || pose.wake === "asleep" ? 1 : undefined}
        {...shutEyes(pose, FACE_SIZE.Drip)}
        phase={PHASE.Drip}
        idle={0}
        eyeLife={0}
      />
    </Freeze>
  </Posture>
  );
};

/** Rock's eyes are always shut (drawn arcs), so `asleep` changes nothing on him. */
export type RockPose = Place & { emotion: Emotion; wake?: Wake };

export const BookRock: React.FC<{ pose: RockPose; speaking: boolean }> = ({ pose, speaking: talk }) => {
  const speaking = talk && !pose.quiet;
  return (
  <Posture p={pose}>
    <Freeze frame={stillFrame(PHASE.Rock, speaking)}>
      <Rock
        x={pose.x}
        y={frameY("Rock", pose)}
        scale={pose.scale}
        speaking={speaking}
        phase={PHASE.Rock}
        emotion={pose.emotion}
      />
    </Freeze>
  </Posture>
  );
};

export type SunnyPose = Place & { emotion: Emotion; look?: LookDirection; shut?: boolean; shutShape?: ShutShape };

export const BookSunny: React.FC<{ pose: SunnyPose; speaking: boolean }> = ({ pose, speaking: talk }) => {
  const speaking = talk && !pose.quiet;
  return (
  <Freeze frame={stillFrame(PHASE.Sunny, speaking)}>
    <Sunny
      x={pose.x}
      y={frameY("Sunny", pose)}
      scale={pose.scale}
      emotion={pose.emotion}
      look={pose.look ?? "camera"}
      speaking={speaking}
      lids={pose.shut ? 1 : undefined}
      {...shutEyes(pose, FACE_SIZE.Sunny)}
      phase={PHASE.Sunny}
      idle={0}
      eyeLife={0}
    />
  </Freeze>
  );
};

export type CloudiaPose = Place & {
  emotion: Emotion;
  look?: LookDirection;
  fill?: number;
  shut?: boolean;
  shutShape?: ShutShape;
  wake?: Wake;
};

/** Cloudia's face rides down with her sag (`fill * 16` local units). */
export function cloudiaMouth(pose: CloudiaPose): P {
  return mouthOf("Cloudia", pose, (pose.fill ?? 0) * 16);
}

export const BookCloudia: React.FC<{ pose: CloudiaPose; speaking: boolean }> = ({ pose, speaking: talk }) => {
  const speaking = talk && !pose.quiet;
  return (
  <Freeze frame={stillFrame(PHASE.Cloudia, speaking)}>
    <Cloudia
      x={pose.x}
      y={frameY("Cloudia", pose)}
      scale={pose.scale}
      emotion={pose.emotion}
      look={pose.look ?? "camera"}
      speaking={speaking}
      phase={PHASE.Cloudia}
      fill={pose.fill ?? 0}
      lids={pose.shut || pose.wake === "asleep" ? 1 : undefined}
      {...shutEyes(pose, FACE_SIZE.Cloudia)}
      idle={0}
      eyeLife={0}
    />
  </Freeze>
  );
};

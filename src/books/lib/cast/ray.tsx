import React from "react";
import { Freeze } from "remotion";
import type { ShutShape } from "../../../lib/kid/Character";
import { RAY_BOX, Ray } from "../../../lib/kid/characters/Ray";
import type { Emotion, LookDirection } from "../../../lib/kid/rig";
import { stillFrame } from "../cast";
import { PageSvg } from "../frame";
import { Posture, localToPage, rigGeometry, rigY, shutEyes, type CastAdapter, type Place, type Pt } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Ray, the sunbeam from episode 3 (floats; (x, y) is the centre of his box —
// the face sits a little above it, the wave ribbon below). A Cheshire face in
// a feathered wash of light over a wave ribbon; no arms in the books.
//
// Options: emotion (default happy), look, lean, quiet, shut (+ shutShape;
// bold arcs, cast/core shutEyes), brightness (0..1, default 1: the episode's
// arc — lower is cooler, paler and a flatter wave), spectrum (0..1, default
// 0: the seven colours faintly along his ribbon edge; ~0.5 is "findable"),
// flip, scale (at 1 his ribbon is ~360 px across), glow (0..1, default 1:
// the book's soft warm backing glow behind his face so a near-white face
// reads on light paper; 0 = the bare rig, fine on the night page).
// Cannot: arms or gestures (no point/wave/hold), slump, move his face off
// his wave, stand on the ground (he is light: he floats), turn his back.

export type RayPose = Place & {
  emotion?: Emotion;
  look?: LookDirection;
  shut?: boolean;
  shutShape?: ShutShape;
  brightness?: number;
  spectrum?: number;
  flip?: boolean;
  glow?: number;
};

const PHASE = 1.3;
const BOX = { halfH: RAY_BOX / 2, ground: 0 } as const;
const FACE_SIZE = 1.34;
const FIT = 0.78;
const FIT_Y = 20;
/** The book's ribbon outline: a shade deeper than the rig's sunDeep so he holds on cream paper. */
const BOOK_EDGE = "#c45f08";

/** Ray.tsx's face height and sway at a frozen frame (same arithmetic). */
function faceAt(frame: number, brightness: number): { y: number; rock: number; size: number } {
  const b = Math.max(0, Math.min(1, brightness));
  const st = frame / 30 + PHASE * 1.7;
  const swing = 0.72 + 0.28 * b;
  // fY(0, t) = fAmp(0) * cos(-2π·F_HZ·t), fAmp(0) = 18, F_HZ = 0.5.
  const y = -96 + 0.55 * 18 * Math.cos(-Math.PI * (st - 0.2)) * swing;
  return { y, rock: 2.2 * Math.sin(st * 0.58), size: 0.9 + 0.18 * b };
}

/** A point drawn at (px, py) inside the rig's rotate(rock) scale(size), in box units. */
function rigLocal(frame: number, brightness: number, px: number, py: number): Pt {
  const f = faceAt(frame, brightness);
  const a = (f.rock * Math.PI) / 180;
  const x = (px * Math.cos(a) - py * Math.sin(a)) * f.size;
  const y = (px * Math.sin(a) + py * Math.cos(a)) * f.size;
  return { x: x * FIT, y: FIT_Y + y * FIT };
}

const geom = rigGeometry<RayPose>(
  BOX,
  (p) => {
    const fr = stillFrame(PHASE, false);
    const b = p.brightness ?? 1;
    const f = faceAt(fr, b);
    const face = rigLocal(fr, b, 0, f.y);
    const mouth = rigLocal(fr, b, 0, f.y + 30 * FACE_SIZE);
    const k = FIT * f.size;
    return {
      mouth,
      // Tails stop at the edge of the solid face field (92 × 70 rig units).
      hull: { cx: face.x, cy: face.y + 4 * k, rx: 98 * k, ry: 80 * k },
      body: { x0: -186 * k, y0: face.y - 80 * k, x1: 186 * k, y1: FIT_Y + 150 * k },
      top: { x: face.x, y: face.y - 84 * k },
      flip: p.flip,
      faceSize: FACE_SIZE * k,
    };
  },
  40,
);

/** Soft warm backing behind his face and along his wave (page px). */
const Backing: React.FC<{ pose: RayPose; frame: number }> = ({ pose, frame }) => {
  const g = Math.max(0, Math.min(1, pose.glow ?? 1));
  if (g <= 0.01) return null;
  const b = pose.brightness ?? 1;
  const f = faceAt(frame, b);
  const face = localToPage(BOX, pose, rigLocal(frame, b, 0, f.y), pose.flip);
  const wave = localToPage(BOX, pose, rigLocal(frame, b, 0, 66), pose.flip);
  const k = pose.scale * FIT * f.size;
  const steps: [number, number][] = [
    [1.55, 0.1],
    [1.38, 0.14],
    [1.24, 0.2],
    [1.12, 0.26],
  ];
  return (
    <PageSvg>
      <g opacity={g}>
        <ellipse cx={wave.x} cy={wave.y} rx={230 * k} ry={70 * k} fill="#ffd27a" opacity={0.18} />
        {steps.map(([m, a]) => (
          <ellipse key={m} cx={face.x} cy={face.y} rx={96 * k * m} ry={76 * k * m} fill="#ffcf6b" opacity={a} />
        ))}
        {/* A thin warm rim where the solid face field ends: the outline he
            does not have, drawn soft so it reads as light, not as a head. */}
        <ellipse
          cx={face.x}
          cy={face.y}
          rx={100 * k}
          ry={79 * k}
          fill="none"
          stroke="#f5b443"
          strokeWidth={Math.max(3, 7 * k)}
          opacity={0.55}
        />
      </g>
    </PageSvg>
  );
};

export const RAY: CastAdapter<RayPose> = {
  name: "Ray",
  // Pale warm gold: deeper and more orange than Sunny's pale lemon (#fff0b8).
  tint: "#fbdca0",
  ...geom,
  Draw: ({ pose, speaking: talk }) => {
    const speaking = talk && !pose.quiet;
    const f = stillFrame(PHASE, speaking);
    return (
      <Posture p={pose}>
        <Backing pose={pose} frame={f} />
        <Freeze frame={f}>
          <Ray
            x={pose.x}
            y={rigY(BOX, pose)}
            scale={pose.scale}
            phase={PHASE}
            emotion={pose.emotion ?? "happy"}
            look={pose.look ?? "camera"}
            speaking={speaking}
            brightness={pose.brightness ?? 1}
            spectrum={pose.spectrum ?? 0}
            streak={0}
            arms={false}
            edge={BOOK_EDGE}
            flip={pose.flip}
            lids={pose.shut ? 1 : undefined}
            {...shutEyes(pose, FACE_SIZE)}
            idle={0}
            eyeLife={0}
          />
        </Freeze>
      </Posture>
    );
  },
  sheet: ({ x, mid }) => {
    const at = { x, y: mid, scale: 0.95 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "happy, talking", pose: { ...at, emotion: "happy" as Emotion }, speaking: true },
      { label: "sad, talking, quiet", pose: { ...at, emotion: "sad" as Emotion, quiet: true }, speaking: true },
      { label: "shut", pose: { ...at, emotion: "happy" as Emotion, shut: true } },
      { label: "shut, scared", pose: { ...at, emotion: "scared" as Emotion, shut: true } },
      { label: "look down-left", pose: { ...at, emotion: "neutral" as Emotion, look: { x: -0.75, y: 0.55 } } },
      { label: "lean -12", pose: { ...at, emotion: "happy" as Emotion, lean: -12 } },
      { label: "brightness 0.5", pose: { ...at, emotion: "sad" as Emotion, brightness: 0.5 } },
      { label: "spectrum 0.5", pose: { ...at, emotion: "proud" as Emotion, spectrum: 0.5 } },
      { label: "spectrum 1", pose: { ...at, emotion: "excited" as Emotion, spectrum: 1 } },
      { label: "glow 0 (bare rig)", pose: { ...at, emotion: "happy" as Emotion, glow: 0 } },
      { label: "flip, look right", pose: { ...at, emotion: "skeptical" as Emotion, flip: true, look: "right" as LookDirection } },
      { label: "scale 0.5", pose: { ...at, scale: 0.5, emotion: "happy" as Emotion } },
    ];
  },
};

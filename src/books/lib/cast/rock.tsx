import { BUBBLE_TINT } from "../bubble";
import { BookRock, bodyRect, hullOf, mouthOf, tailGap, toPage, type RockPose } from "../cast";
import { STARTLE_HOP, faceAbove, type CastAdapter } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Rock. Options: emotion (brows + mouth only), wake (startled = a hop),
// lean, slump, quiet, closeUp (book kit, default off).
// `closeUp: true` (Rock alone and large): his body box is his FACE only (brows
// to chin, eye arc to eye arc), like the Volcano's, so a bubble may sit on the
// empty dome up and to one side of his face with a short tail to his mouth
// side; his hull (where tails aim) is an ellipse round his face, so that tail
// ends on the dome beside his cheek (~60-80px). Mouth and drawing unchanged.
// Cannot: open his eyes (they are drawn shut, always — `asleep` looks the
// same as awake; add SleepZs), look anywhere, move a limb (he has none).

/** A Rock pose that may also take the book-only `closeUp`. */
export type RockBookPose = RockPose & { closeUp?: boolean };

const hop = <T extends RockPose>(p: T): T => (p.wake === "startled" ? { ...p, y: p.y - 220 * STARTLE_HOP * p.scale } : p);

const face = (p: RockPose) => faceAbove(mouthOf("Rock", hop(p)), 1.28 * p.scale, 2.24);

export const ROCK: CastAdapter<RockBookPose> = {
  name: "Rock",
  tint: BUBBLE_TINT.Rock,
  mouth: (p) => mouthOf("Rock", hop(p)),
  // His shut-eye arcs sit wider than a Face's (Rock.tsx: x ±66 local = 2.24 face spreads).
  face,
  hull: (p) => {
    if (!p.closeUp) return hullOf("Rock", hop(p));
    // Close-up: the tail aims at a hull round his FACE (eye arcs, cheeks, chin),
    // not his whole dome, so a bubble up and to one side gets a short tail that
    // ends on the dome a cheek's width beside the face instead of being pulled
    // round to his shoulder or along his flank.
    const { c, s } = face(p);
    return { cx: c.x, cy: c.y + 20 * s, rx: 80 * s, ry: 40 * s };
  },
  body: (p) => {
    if (!p.closeUp) return bodyRect("Rock", hop(p));
    // The face only: brows (c - 40 face units) to chin (c + 44), eye arc to eye arc (+ a margin).
    const { c, s } = face(p);
    const half = (23 * 2.24 + 34) * s;
    return { x0: c.x - half, y0: c.y - 40 * s, x1: c.x + half, y1: c.y + 44 * s };
  },
  top: (p) => toPage("Rock", hop(p), { x: 0, y: -92 }),
  gap: (p) => tailGap("Rock", p),
  Draw: ({ pose, speaking }) => <BookRock pose={hop(pose)} speaking={speaking} />,
  sheet: ({ x, ground }) => {
    const at = { x, y: ground, scale: 0.62 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "neutral, talking", pose: { ...at, emotion: "neutral" }, speaking: true },
      { label: "wake: asleep (= neutral)", pose: { ...at, emotion: "neutral", wake: "asleep" } },
      { label: "wake: startled (amazed)", pose: { ...at, emotion: "amazed", wake: "startled" } },
      { label: "lean 8", pose: { ...at, emotion: "neutral", lean: 8 } },
      { label: "closeUp (body box = face)", pose: { ...at, emotion: "neutral", closeUp: true } },
    ];
  },
};

import { BUBBLE_TINT } from "../bubble";
import { BookRock, bodyRect, hullOf, mouthOf, tailGap, toPage, type RockPose } from "../cast";
import { STARTLE_HOP, faceAbove, type CastAdapter } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Rock. Options: emotion (brows + mouth only), wake (startled = a hop),
// lean, slump, quiet.
// Cannot: open his eyes (they are drawn shut, always — `asleep` looks the
// same as awake; add SleepZs), look anywhere, move a limb (he has none).

const hop = (p: RockPose): RockPose => (p.wake === "startled" ? { ...p, y: p.y - 220 * STARTLE_HOP * p.scale } : p);

export const ROCK: CastAdapter<RockPose> = {
  name: "Rock",
  tint: BUBBLE_TINT.Rock,
  mouth: (p) => mouthOf("Rock", hop(p)),
  // His shut-eye arcs sit wider than a Face's (Rock.tsx: x ±66 local = 2.24 face spreads).
  face: (p) => faceAbove(mouthOf("Rock", hop(p)), 1.28 * p.scale, 2.24),
  hull: (p) => hullOf("Rock", hop(p)),
  body: (p) => bodyRect("Rock", hop(p)),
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
    ];
  },
};

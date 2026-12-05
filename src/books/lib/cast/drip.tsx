import { BUBBLE_TINT } from "../bubble";
import { BookDrip, bodyRect, hullOf, mouthOf, tailGap, toPage, type DripPose } from "../cast";
import { STARTLE_HOP, faceAbove, type CastAdapter } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Drip. Options: emotion, look, arms (rest | hips | cheer | clutch), shut
// (shutShape: happy "^ ^" default, sleep "u u" = asleep's), wake (asleep | startled), lean, slump, quiet.
// Cannot: point (arms are symmetric pairs), turn around, bend her tip.

/** A startled Drip hops: her height (local 330) x STARTLE_HOP. */
const hop = (p: DripPose): DripPose => (p.wake === "startled" ? { ...p, y: p.y - 330 * STARTLE_HOP * p.scale } : p);

export const DRIP: CastAdapter<DripPose> = {
  name: "Drip",
  tint: BUBBLE_TINT.Drip,
  mouth: (p) => mouthOf("Drip", hop(p)),
  face: (p) => faceAbove(mouthOf("Drip", hop(p)), 1.5 * p.scale),
  hull: (p) => hullOf("Drip", hop(p)),
  body: (p) => bodyRect("Drip", hop(p)),
  top: (p) => toPage("Drip", hop(p), { x: 0, y: -150 }),
  gap: (p) => tailGap("Drip", p),
  Draw: ({ pose, speaking }) => <BookDrip pose={hop(pose)} speaking={speaking} />,
  sheet: ({ x, ground }) => {
    const at = { x, y: ground, scale: 0.72 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "happy, talking", pose: { ...at, emotion: "happy" }, speaking: true },
      { label: "arms: hips", pose: { ...at, emotion: "grumpy", arms: "hips" } },
      { label: "arms: cheer", pose: { ...at, emotion: "happy", arms: "cheer" } },
      { label: "arms: clutch", pose: { ...at, emotion: "neutral", arms: "clutch" } },
      { label: "wake: asleep", pose: { ...at, emotion: "neutral", wake: "asleep" } },
      { label: "wake: startled (amazed)", pose: { ...at, emotion: "amazed", wake: "startled" } },
      { label: "shut (happy)", pose: { ...at, emotion: "happy", shut: true } },
      { label: "shut, scared (squeeze)", pose: { ...at, emotion: "scared", shut: true } },
      { label: "shut, shutShape sleep (drowsy)", pose: { ...at, emotion: "happy", shut: true, shutShape: "sleep" } },
      { label: "look upRight, lean 12", pose: { ...at, emotion: "skeptical", look: "upRight", lean: 12 } },
      { label: "slump 0.9 (sad)", pose: { ...at, emotion: "sad", slump: 0.9 } },
      { label: "lean -18 (blown back)", pose: { ...at, emotion: "scared", lean: -18 } },
    ];
  },
};

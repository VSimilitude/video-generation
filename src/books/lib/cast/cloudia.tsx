import { BUBBLE_TINT } from "../bubble";
import { BookCloudia, bodyRect, cloudiaMouth, hullOf, tailGap, toPage, type CloudiaPose } from "../cast";
import { STARTLE_HOP, faceAbove, type CastAdapter } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Cloudia (floats; (x, y) is her centre). Options: emotion, look, fill
// (0 white .. 1 storm grey, sagging; drips show above 0.55), shut,
// wake (asleep | startled = a jump up), quiet. Always wears her bow tie.
// Cannot: knock her bow tie crooked, shrink except by `scale` (wisps for
// evaporating are the RisingWisps prop), lean or slump (not wired).

const hop = (p: CloudiaPose): CloudiaPose =>
  p.wake === "startled" ? { ...p, y: p.y - 260 * STARTLE_HOP * p.scale } : p;

export const CLOUDIA: CastAdapter<CloudiaPose> = {
  name: "Cloudia",
  tint: BUBBLE_TINT.Cloudia,
  mouth: (p) => cloudiaMouth(hop(p)),
  face: (p) => faceAbove(cloudiaMouth(hop(p)), 1.34 * p.scale),
  hull: (p) => hullOf("Cloudia", hop(p)),
  body: (p) => bodyRect("Cloudia", hop(p)),
  top: (p) => toPage("Cloudia", hop(p), { x: -46, y: -124 }),
  gap: (p) => tailGap("Cloudia", p),
  Draw: ({ pose, speaking }) => <BookCloudia pose={hop(pose)} speaking={speaking} />,
  sheet: ({ x, mid }) => {
    const at = { x, y: mid, scale: 0.62 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "happy, talking", pose: { ...at, emotion: "happy" }, speaking: true },
      { label: "fill 0.5", pose: { ...at, emotion: "grumpy", fill: 0.5 } },
      { label: "fill 1 (raining)", pose: { ...at, emotion: "happy", fill: 1 } },
      { label: "wake: asleep", pose: { ...at, emotion: "neutral", wake: "asleep" } },
      { label: "shut (blissful)", pose: { ...at, emotion: "happy", shut: true } },
      { label: "shut, scared (squeeze)", pose: { ...at, emotion: "scared", shut: true } },
      { label: "wake: startled (scared)", pose: { ...at, emotion: "scared", wake: "startled" } },
      { label: "look down", pose: { ...at, emotion: "proud", look: "down" } },
    ];
  },
};

import { BUBBLE_TINT } from "../bubble";
import { BookSunny, bodyRect, hullOf, mouthOf, tailGap, toPage, type SunnyPose } from "../cast";
import { faceAbove, type CastAdapter } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Sunny (floats; (x, y) is his centre). Options: emotion, look, shut, quiet.
// Always smug (lopsided brow + grin on every emotion). Cannot: change ray
// length (draw SunRays beams instead), lean or slump (not wired).

export const SUNNY: CastAdapter<SunnyPose> = {
  name: "Sunny",
  tint: BUBBLE_TINT.Sunny,
  mouth: (p) => mouthOf("Sunny", p),
  face: (p) => faceAbove(mouthOf("Sunny", p), 1.62 * p.scale),
  hull: (p) => hullOf("Sunny", p),
  body: (p) => bodyRect("Sunny", p),
  top: (p) => toPage("Sunny", p, { x: 0, y: -170 }),
  gap: (p) => tailGap("Sunny", p),
  Draw: ({ pose, speaking }) => <BookSunny pose={pose} speaking={speaking} />,
  sheet: ({ x, mid }) => {
    const at = { x, y: mid, scale: 0.7 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "proud, talking", pose: { ...at, emotion: "proud" }, speaking: true },
      { label: "shut", pose: { ...at, emotion: "happy", shut: true } },
      { label: "look down-left", pose: { ...at, emotion: "proud", look: { x: -0.75, y: 0.55 } } },
    ];
  },
};

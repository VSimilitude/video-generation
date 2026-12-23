import { voiceOf } from "../../lib/cute/engine";
import { NARRATION } from "./narrationManifest";
import { MOUTHS, WORDS } from "./mouths";

export { Film, FPS, Says, useS } from "../../lib/cute/engine";
export type { Anchor, Item, Placed, S, SceneDef } from "../../lib/cute/engine";
export const { place, textOf } = voiceOf({
  name: "lightning", narration: NARRATION, mouths: MOUTHS, words: WORDS,
  /** Measured 2026-12-23 (LUFS): everyone near -24, Sunny and Boom a little over. */
  levels: { narrator: 0.87, sunny: 0.62, flash: 0.49, lefty: 0.42, rodney: 0.44, boom: 0.55, rock: 0.82, drip: 0.74, puff: 0.9, ember: 0.76, volcano: 1, a3_44_boom: 0.22 },
});

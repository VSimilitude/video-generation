import { voiceOf } from "../../lib/cute/engine";
import { NARRATION } from "./narrationManifest";
import { MOUTHS, WORDS } from "./mouths";

// The engine lives in src/lib/cute/engine.tsx; this binds it to this episode's recording.
export { Film, FPS, Says, useS } from "../../lib/cute/engine";
export type { Anchor, Item, Placed, S, SceneDef } from "../../lib/cute/engine";
export const { place, textOf } = voiceOf({
  name: "moon", narration: NARRATION, mouths: MOUTHS, words: WORDS,
  /** Evens out the engines (measured, LUFS): everyone near -24, Sunny a little over. The publish step sets the final level. */
  levels: { narrator: 0.87, sunny: 0.62, moon: 1, drip: 0.8, cloudia: 0.95, rock: 0.78 },
});

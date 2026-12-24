import { voiceOf } from "../../lib/cute/engine";
import { NARRATION } from "./narrationManifest";
import { MOUTHS, WORDS } from "./mouths";

export { Film, FPS, Says, useS } from "../../lib/cute/engine";
export type { Anchor, Bed, Item, Placed, S, SceneDef } from "../../lib/cute/engine";
export const { place, textOf } = voiceOf({
  name: "tides", narration: NARRATION, mouths: MOUTHS, words: WORDS,
  /** Measured 2026-12-23 (LUFS): everyone near -24, Sunny a little over. */
  levels: { narrator: 0.87, sunny: 0.62, moon: 1, drip: 0.78, nipper: 0.8, rock: 0.8, ember: 0.79 },
});
/** A silence the script gives in seconds, exactly: a line already leaves 0.3 s behind it. A plain [n] is n more. */
export const hold = (seconds: number): [number] => [seconds - 0.3];

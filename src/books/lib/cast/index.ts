// Every cast adapter. A new character is a new file in this folder plus one
// line here (the line only matters for the cast sheet, `npm run book:cast`).
import { BOOM } from "./boom";
import { CLOUDIA } from "./cloudia";
import type { CastAdapter } from "./core";
import { DRIP } from "./drip";
import { DROP } from "./drop";
import { FLASH } from "./flash";
import { PIP } from "./pip";
import { PUFF } from "./puff";
import { RAY } from "./ray";
import { ROCK } from "./rock";
import { BLUE, GREEN, INDIGO, ORANGE, RED, VIOLET, YELLOW } from "./shards";
import { SUNNY } from "./sunny";
import { VOLCANO } from "./volcano";

export * from "./core";
export { ALL_EMOTIONS } from "./sheets";
export { BOOM, type BoomPose } from "./boom";
export { CLOUDIA } from "./cloudia";
export { DRIP } from "./drip";
export { DROP, type DropPose } from "./drop";
export { FLASH, type FlashPose } from "./flash";
export { PIP, type PipPose } from "./pip";
export { PUFF, type PuffPose } from "./puff";
export { RAY, type RayPose } from "./ray";
export { ROCK } from "./rock";
export { BLUE, GREEN, INDIGO, ORANGE, RED, VIOLET, YELLOW, type ShardPose } from "./shards";
export { SUNNY } from "./sunny";
export { VOLCANO, volcanoCloseUp, volcanoCrater, type VolcanoPose } from "./volcano";

/** For the cast sheet: file-safe key -> adapter. */
export const CAST_ADAPTERS: [string, CastAdapter<any>][] = [
  ["drip", DRIP],
  ["rock", ROCK],
  ["sunny", SUNNY],
  ["cloudia", CLOUDIA],
  ["puff", PUFF],
  ["pip", PIP],
  ["boom", BOOM],
  ["flash", FLASH],
  ["red", RED],
  ["orange", ORANGE],
  ["yellow", YELLOW],
  ["green", GREEN],
  ["blue", BLUE],
  ["indigo", INDIGO],
  ["violet", VIOLET],
  ["drop", DROP],
  ["ray", RAY],
  ["volcano", VOLCANO],
];

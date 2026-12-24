import type { Bed, Placed } from "./engine";
/** The sea under everything on the beach. The rest is added when the acts are in. */
export const soundOf = (scenes: Placed[]): Bed[] => scenes.filter((s) => !["s06", "day2"].includes(s.id)).map((s) => ({ src: "beds/waves", from: s.from, to: s.from + s.dur, level: 0.8, loop: 720, in: 12, out: 12 }));

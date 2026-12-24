import type { Bed, Placed } from "./engine";
import { SECONDS as OLD, type SoundName as OldName } from "../lightning/sounds";
import { SECONDS, type SoundName } from "./sounds";

// Every sound of the film but the voices and the hits that sit in the act files. The sea is one real wave, recorded
// (scripts/make-tides-sound.py). Everything hangs on lines, beats and cuts. A level is about 1: files are made as
// loud as they should be.

/** For the end card and the description. */
export const SOUND_CREDIT = "Waves: National Park Service";
const FPS = 30, seconds = (n: string) => ({ ...OLD, ...SECONDS } as Record<string, number>)[n];
type Hit = SoundName | OldName | "splash" | "squeak" | "step-1" | "step-2";

export const soundOf = (scenes: Placed[]): Bed[] => {
  const beds: Bed[] = [];
  const scene = (id: string) => {
    const s = scenes.find((x) => x.id === id); if (!s) throw new Error(`tides sound: no scene ${id}`);
    const line = (k: string) => { const l = s.lines.find((x) => x.key.startsWith(k)); if (!l) throw new Error(`tides sound: no line ${k} in ${id}`); return l; };
    return {
      from: s.from, to: s.from + s.dur, at: (k: string) => s.from + line(k).from, end: (k: string) => s.from + line(k).from + line(k).dur,
      beat: (k: string) => { if (s.beats[k] === undefined) throw new Error(`tides sound: no beat ${k} in ${id}`); return s.from + s.beats[k]; },
      cut: (i: number) => { if (s.cuts[i] === undefined) throw new Error(`tides sound: no cut ${i} in ${id}`); return s.from + s.cuts[i]; },
    };
  };
  const bed = (name: string, from: number, to: number, level: Bed["level"], o: Partial<Bed> = {}) => { beds.push({ src: `beds/${name}`, from: Math.round(from), to: Math.round(to), level, loop: seconds(`beds/${name}`) * FPS, in: 18, out: 18, ...o }); };
  /** Something that happens once. Under a voice it is 8 dB down. `len` cuts it short, in frames. */
  const hit = (at: number, name: Hit, level = 1, o: Partial<Bed> & { len?: number } = {}) => {
    const { len, ...rest } = o, from = Math.round(at), dur = Math.ceil((seconds(name) ?? 1) * FPS);
    beds.push({ src: name, from, to: from + Math.min(len ?? dur, dur), level, duck: 8, ...(len ? { out: 8 } : {}), ...rest });
  };
  const [s01, s02, title, s03, s04, s05, s06, day2, s07a, s07, s08, s09, s10, card4, s11, s12, end] =
    ["s01", "s02", "title", "s03", "s04", "s05", "s06", "day2", "s07a", "s07", "s08", "s09", "s10", "card4", "s11", "s12", "end"].map(scene);

  // --- the sea, wherever we are beside it ------------------------------------------------------------------
  const dive = s05.beat("dive"), there = s05.beat("there"), quiet = s09.beat("peek");
  bed("waves", s01.from, dive + 20, [[s01.from, 0.7], [s01.to, 0.7], [s02.at("co_08"), 0.95], [title.to, 0.8], [s03.to, 0.95], [s04.to, 0.75], [s05.from, 0.7], [dive, 0.8]], { in: 30, out: 24 });
  bed("waves", s06.beat("card") - 10, day2.from + 10, 0.75);
  bed("waves", s07a.from - 8, s07.beat("space") + 10, 0.8);
  // from the moment he waits for it, the sea is far away; it comes back with Drip
  bed("waves", s07.beat("tight") - 10, card4.from + 12, [[s07.beat("tight"), 0.75], [s09.from, 0.8], [s09.beat("ride"), 0.95], [s09.beat("last"), 0.6], [quiet, 0.3], [s09.at("a3_25"), 0.3], [s10.from, 0.45], [s10.beat("near") + 30, 0.7], [s10.beat("high"), 0.95], [s10.to, 0.85]]);
  bed("waves", s11.from - 8, s12.to + 14, [[s11.from, 0.6], [s11.to, 0.65], [s12.cut(0), 0.7], [s12.to, 0.5]]);
  // crickets on the nights by the house, birds in the mornings
  bed("crickets", s03.from, s04.to + 10, 0.55); bed("birds", s05.from, s05.beat("busy") + 60, 0.7);
  // --- out in space: next to nothing, and a few far bells ----------------------------------------------------
  bed("tings", there, s06.beat("card") + 6, 0.55); bed("tings", s07.beat("space") - 6, s07.beat("tight") + 8, 0.5);

  // --- scenes 1 to 4 ---------------------------------------------------------------------------------------
  hit(s01.at("co_04") + 26, "tides/scuttle", 0.7); hit(s01.at("co_04") + 86, "tides/scuttle", 0.7); hit(s02.from + 20, "tides/scuttle", 0.8); hit(s02.from + 52, "tides/scuttle", 0.7);
  // Mike's favourite: she says who she is, and the sea slides up over the whole line, politely
  hit(s02.beat("turn") - 10, "tides/slide", 1); hit(s02.beat("turn") + 82, "tides/slide", 0.8, { len: 100 });
  hit(s03.beat("big") - 2, "tides/over", 1, { duck: 0 });
  hit(s03.beat("search") + 100, "tides/scuttle", 0.6); hit(s03.beat("search") + 136, "tides/scuttle", 0.6);
  hit(s03.at("a1_09") + 146, "tides/slide", 0.7, { len: 154 }); // the small tides on their way along the coast
  hit(s04.at("a1_23") + 40, "tides/slide", 0.8);

  // --- scene 5 ---------------------------------------------------------------------------------------------
  for (const k of [12, 15, 19, 22, 26, 29, 44, 58]) hit(s05.beat("busy") + k, "lightning/twig-1", 0.35, { duck: 10 }); // the balls going down
  hit(s05.beat("busy") + 132, "tides/roll", 1); hit(s05.at("a2_06") - 20, "tides/slide", 0.9);
  hit(dive, "lightning/dive", 0.9); bed("deep", dive + 14, there, 1, { in: 14, out: 14 }); bed("crickets", there - 44, there - 8, 0.9, { in: 8, out: 8 });
  // --- scene 6: the walk, three pulls each smaller than the last, the sea in the window ----------------------
  for (let k = s06.at("a2_11") + 10, i = 0; k < s06.at("a2_12") - 8; k += 13, i++) hit(k, i % 2 ? "step-1" : "step-2", 0.22);
  hit(s06.at("a2_13") + 58, "lightning/slide-up", 0.8); hit(s06.at("a2_14") + 46, "lightning/slide-up", 0.45); hit(s06.at("a2_15") + 84, "lightning/slide-up", 0.22);
  for (const [k, v] of [["in1", 0.7], ["in2", 0.7]] as const) hit(s06.beat(k) - 62, "tides/slide", v, { len: 120 });
  for (const [k, v] of [["out1", 0.7], ["out2", 0.7]] as const) hit(s06.beat(k) - 70, "tides/slide-out", v, { len: 110 });
  hit(s06.beat("wash1") - 8, "tides/slide", 1, { len: 90 }); hit(s06.beat("wash2") - 8, "tides/slide", 1, { len: 100 });
  // --- scenes 7 to 10 --------------------------------------------------------------------------------------
  hit(s07.at("a3_10") + 46, "lightning/ting", 0.7);
  hit(s08.end("a3_13") + 52, "tides/lap", 1); hit(s08.end("a3_13") + 154, "tides/lap", 1); hit(s08.end("a3_13") + 232, "tides/lap", 1);
  hit(s09.at("a3_16") + 60, "tides/slide-out", 1); hit(s09.at("a3_16") + 116, "tides/slide-out", 0.9);
  hit(s09.beat("splash") - 5, "tides/over", 1, { duck: 0 });
  hit(s10.beat("near") - 30, "tides/slide", 0.6, { len: 150 }); hit(s10.at("a3_29"), "tides/roll", 0.8);
  for (let i = 0; i < 4; i++) hit(s10.end("a3_29") + 16 + i * 27, "tides/roll", 0.9);
  hit(s10.beat("grab"), "tides/scuttle", 0.9); hit(s10.beat("grab") + 26, "tides/scuttle", 0.6);
  hit(s10.beat("high") - 104, "tides/scuttle", 0.8);
  for (let k = s10.beat("grab") + 6; k < s10.beat("high") - 60; k += 105) hit(k, "tides/slide", 0.9);
  // --- the recap -------------------------------------------------------------------------------------------
  hit(s11.from + 44, "tides/scuttle", 0.35); hit(s11.from + 480, "tides/scuttle", 0.8); hit(s11.from + 512, "tides/scuttle", 0.8);
  hit(s12.at("rc_11") + 108, "tides/slide-out", 0.9, { len: 150 }); hit(s12.at("rc_13") + 14, "tides/scuttle", 0.6);
  bed("deep", end.from, end.to, [[end.from, 0.5], [end.beat("blink"), 1], [end.to, 1]], { in: 24, out: 30 });
  for (const k of [0, 50, 122]) hit(end.beat("blink") + k, "tides/lamp", k ? 0.7 : 0.9);
  return beds;
};

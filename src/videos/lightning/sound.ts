import type { Bed, Placed } from "../../lib/cute/engine";
import { SECONDS, type SoundName } from "./sounds";

// Every sound of the film but the voices and the hits that sit in Video.tsx (crack, stamp, plink, squeak, clicks).
// All of it hangs on lines, beats and cuts. Where a picture moves so many frames after a line, the same number
// stands here with the name it has in the act file: change them together.
// The files are made by scripts/make-lightning-sound.py, already as loud as they should be: a level is about 1.

/** For the end card and the description. */
export const SOUND_CREDIT = "Rain and thunder: National Park Service";

type Short<T> = T extends `lightning/${infer N}` ? N : T extends `beds/${string}` ? never : T;
type HitName = Short<SoundName>;
type BedName = SoundName extends infer T ? (T extends `beds/${infer N}` ? N : never) : never;

const FPS = 30, seconds = (n: string) => SECONDS[n as SoundName];

export const soundOf = (scenes: Placed[]): Bed[] => {
  const beds: Bed[] = [];
  /** A scene's lines, beats and cuts, in film frames. */
  const scene = (id: string) => {
    const s = scenes.find((x) => x.id === id); if (!s) throw new Error(`lightning sound: no scene ${id}`);
    const line = (k: string) => { const l = s.lines.find((x) => x.key.startsWith(k)); if (!l) throw new Error(`lightning sound: no line ${k} in ${id}`); return s.from + l.from; };
    return {
      from: s.from, to: s.from + s.dur, at: line, end: (k: string) => line(k) + s.lines.find((x) => x.key.startsWith(k))!.dur,
      beat: (k: string) => { if (s.beats[k] === undefined) throw new Error(`lightning sound: no beat ${k} in ${id}`); return s.from + s.beats[k]; },
      /** For a frame that is not in every version of the cut: undefined where it is missing, and then its sounds are too. */
      maybe: (k: string): number | undefined => (k in s.beats ? s.from + s.beats[k] : s.lines.some((x) => x.key.startsWith(k)) ? line(k) : undefined),
      cut: (i: number) => { if (s.cuts[i] === undefined) throw new Error(`lightning sound: no cut ${i} in ${id}`); return s.from + s.cuts[i]; },
    };
  };
  /** Something that goes on for a while. */
  const bed = (name: BedName, from: number, to: number, level: Bed["level"], o: Partial<Bed> = {}) => { beds.push({ src: `beds/${name}`, from, to, level, loop: seconds(`beds/${name}`) * FPS, ...o }); };
  /** Something that happens once. Under a voice it is 10 dB down. */
  const hit = (at: number, name: HitName, level = 1, o: Partial<Bed> = {}) => {
    const own = `lightning/${name}` in SECONDS ? `lightning/${name}` : name, from = Math.round(at);
    beds.push({ src: own, from, to: from + Math.ceil(seconds(own) * FPS), level, duck: 10, ...o });
  };

  const [bay, title, morning, shed, storm, slower, step, both, ground, touch, real, film, twice, answer, glass, dark, card] =
    ["s01", "title", "morning", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s09b", "s10", "s11", "s12", "s13", "end"].map(scene);

  // --- the weather, once for the whole film ------------------------------------
  /** "Slower. And slower.": for 78 frames everything runs down like a record, and at `still` the drops hang (SlowDown, act2). */
  const still = slower.maybe("still") ?? slower.at("a2_01") + 176, slowing = still - 78;
  const rewind = touch.beat("rewind"), sheet = film.cut(0) + 4;
  /** "She hears you." ends here, and so does everything else, until Flash calls from very far off. */
  const hush = answer.at("a3_43") + 28, calls = answer.beat("flash");

  bed("rain", bay.from, morning.from + 30, [[bay.from, 0.8], [title.from, 0.8], [title.to, 0.5]], { in: 30, out: 40 });
  bed("rain", storm.from + 40, slowing + 6, [[storm.from + 40, 0], [storm.from + 150, 0.9]], { out: 6 });
  hit(slowing, "slowdown", 1, { in: 6, duck: 9, ramp: 12 });
  hit(still + 34, "ting", 0.9);
  // the rewind ends on `stop`, in the next scene; then nothing but one drop that rings; and at `go` it all winds up again
  const stopped = real.beat("stop"), go = real.beat("go"), upTo = real.beat("full");
  hit(rewind, "rain-back", 1, { in: 3, duck: 6, to: stopped, skip: Math.max(0, Math.round(seconds("lightning/rain-back") * FPS) - (stopped - rewind)) });
  hit(rewind + 6, "run-down", 0.7);
  hit(stopped + 9, "ting", 1);
  hit(go, "spin-up");
  bed("rain", go + 6, hush, [[go + 6, 0], [upTo, 0.75], [upTo + 10, 1], [real.to, 1], [sheet, 1], [sheet + 30, 0.4], [film.to - 20, 0.4], [twice.from + 10, 0.9], [twice.to, 0.8], [answer.beat("still") + 26, 0.3]], { out: 8 });

  bed("wind", morning.from, slowing + 10, [[morning.from, 0.4], [storm.from - 20, 0.4], [storm.from + 60, 1], [slowing, 1]], { in: 40, out: 10 });
  bed("leaves", storm.from, slowing + 10, 1, { in: 40, out: 10 });
  bed("wind", go + 6, hush, [[go + 6, 0], [upTo + 6, 0.9], [sheet, 0.8], [sheet + 30, 0.4], [film.to, 0.4], [twice.from + 20, 0.8], [answer.from, 0.6]], { out: 8 });
  // birds say good morning, then keep out of the way of the talking (Mike: "lots of chirps while there's dialog")
  bed("birds", morning.from, storm.from + 100, [[morning.from, 0.85], [shed.at("a1_03"), 0.85], [shed.at("a1_04"), 0.3], [storm.from, 0.3], [storm.from + 100, 0]], { in: 40, duck: 20 });
  bed("birds", answer.from, hush, 0.35, { in: 40, out: 8 });

  // slow time is a breath held, with now and then a drop that rings
  const reach = ground.beat("left") + 96, meet = touch.beat("touch"), seen = [touch.at("a3_12"), touch.end("a3_12")];
  // "Then who is following?" Nobody moves, nobody says anything; then, from below, somebody small
  const who = both.maybe("a2_21d"), left = both.maybe("a2_21e"), hushed: [number, number][] = who !== undefined && left !== undefined ? [[both.end("a2_21d") - 12, 1], [both.end("a2_21d") + 6, 0.6], [left, 0.6], [left + 40, 1]] : [];
  if (left !== undefined) hit(left - 34, "creak");
  // where Boom begins (below); the breath makes room for his note, which sits on the same strings
  const born = touch.maybe("jump") ?? touch.beat("full") + 18, named = touch.maybe("face") ?? born + 60, moveOn = touch.at("a3_14");
  bed("held", still + 20, rewind + 6, [...hushed, [seen[0] - 50, 1], [seen[0] - 20, 0.75], [seen[1] + 10, 0.75], [seen[1] + 40, 1], [born - 10, 1], [born + 10, 0.4], [moveOn, 0.4], [moveOn + 40, 1]], { in: 40, out: 10, duck: 5, ramp: 20 });
  bed("tings", still + 90, rewind, [...hushed.map(([f, k], i): [number, number] => [f, k === 1 || i === 3 ? 1 : 0]), [reach - 10, 1], [reach, 0], [seen[1] + 30, 0], [seen[1] + 60, 1]], { in: 10, out: 10, ramp: 14 });
  // a finger apart: the two sparks sing, closer and closer to one note, until they touch
  hit(reach, "voices", 1, { to: meet, skip: Math.max(0, Math.round(seconds("lightning/voices") * FPS) - (meet - reach)), in: 30, out: 1, ramp: 20 });

  // after the rain
  // scene 12 goes to a beach, up into a morning, home to Rodney, to a museum, and home again
  const [toSea, dig, lifted, toRoom, back2] = [0, 1, 2, 3, 4].map(glass.cut), back = glass.beat("small"), slice = glass.beat("slice"), gather = dark.beat("gather"), big = dark.beat("flashBig"), out13 = dark.beat("dark"), dusk = gather + 60;
  const ashore: [number, number][] = [[calls, 1], [toSea, 1], [toSea + 20, 0], [back, 0], [back + 26, 1], [toRoom, 1], [toRoom + 20, 0], [back2, 0], [back2 + 20, 1]];
  bed("wind", calls, card.to, [...ashore.map(([f, k]): [number, number] => [f, f >= toRoom + 20 && f <= back2 ? 0 : 0.35 + 0.25 * k]), [gather, 0.6], [big - 20, 1], [out13, 1], [out13 + 80, 0.5]], { in: 20, out: 40 });
  bed("dripping", calls + 10, dusk, ashore, { in: 12, out: 90 });
  bed("birds", calls + 10, dark.from + 70, ashore.map(([f, k]): [number, number] => [f, 0.6 * k]), { in: 30, out: 90 });
  // the sea, heard through the sand while we are under it
  bed("sea", toSea, back + 26, [[slice, 1], [slice + 40, 0.3], [dig, 0.3], [dig + 20, 0.8]], { in: 20, out: 26 });
  bed("hush", toRoom, back2 + 20, 1, { in: 20, out: 20 });
  const [inside, outside] = [dark.cut(0), dark.cut(1)], door = dark.beat("door");
  // one more storm: wind in the leaves, and rain that comes across the hill; we hear the end of it from indoors
  bed("leaves", gather, inside + 20, [[gather, 0], [big - 20, 1], [out13, 1], [out13 + 60, 0.4]], { out: 30 });
  bed("rain", gather + 34, door, [[gather + 34, 0], [big - 10, 1], [out13, 0.9], [inside, 0.6], [inside + 20, 0.25], [door, 0]]);
  bed("crickets", dark.from + 20, card.to, [[gather, 0.9], [gather + 40, 0], [inside + 60, 0], [inside + 160, 0.5], [door, 0.5], [door + 24, 0.8], [outside + 20, 1], [card.from, 1], [card.from + 40, 0.75]], { in: 60, out: 40 });

  // --- Boom ----------------------------------------------------------------------
  // his two falling notes come just ahead of him, wherever he comes from
  hit(bay.at("co_03") - 32, "boom-far", 1, { duck: 9 });
  hit(bay.end("co_11") + 6, "boom-walk", 0.9, { to: morning.from + 40, out: 30 });
  hit(storm.at("a1_12") - 32, "boom-far", 1, { duck: 9 });
  // five Puffs boil over and jump, and what they push ahead of them is him: his very first instant, bitten off, and one
  // tiny held note of it. It hangs there under "That jump makes a sound", and opens a little on "Boom".
  hit(born - 60, "boil", 1, { in: 8, to: born });
  hit(born, "jump", 0.9); hit(born, "boom-birth", 1, { duck: 7 });
  bed("instant", born + 3, moveOn + 40, [[born + 12, 0.6], [born + 40, 0.42], [named - 4, 0.42], [named + 12, 1], [named + 40, 0.76], [moveOn, 0.36]], { in: 3, out: 60, duck: 5, ramp: 16 });
  // and once more, faintly, when she runs into him
  hit(touch.beat("ring") - 2, "boom-held", 1);
  // at the pole: the crack with her, and the whole of it when he has said his word
  hit(real.beat("flash"), "boom-crack", 0.75, { duck: 0 });
  hit(real.end("a3_26") - 3, "boom-roll", 1);
  hit(twice.beat("flash"), "boom-crack", 0.75, { duck: 0 });
  hit(twice.end("a3_41") - 3, "boom-roll", 1, { to: answer.beat("still"), out: 25 });
  hit(answer.end("a3_45") - 6, "boom-walk", 1);
  hit(glass.beat("bow") + 2, "boom-pea");
  hit(dark.from + 6, "boom-walk", 0.7, { duck: 5, to: gather + 40, out: 40 });
  // and his biggest, in the same instant as she is
  hit(big, "boom-crack", 0.9, { duck: 0 }); hit(big, "boom-big", 1);

  // --- act one -------------------------------------------------------------------
  const climb = shed.beat("climb"), handshake = shed.end("a1_06"), noHands = shed.end("a1_07");
  hit(climb, "climb");
  hit(climb + 50, "peep");
  hit(shed.cut(0) + 22, "glint");
  hit(shed.at("a1_05") + 94, "run-down", 0.8);
  hit(handshake + 10, "slide-down"); hit(handshake + 30, "peep-small");
  hit(noHands + 16, "slide-up"); hit(noHands + 40, "peep-small");

  // Rodney practises, and they go to sleep, one on each line: a breath starts where the picture's does (Speech, act1)
  const wake = shed.at("a1_11") + 5;
  const sleeps = (line: string, name: HitName, offset: number, period: number, first: number, last = wake) => {
    const f = shed.maybe(line); if (f === undefined) return;
    for (let at = f + offset + first * period; at < last - 12; at += period) hit(at, name, 1, { to: Math.min(last, Math.round(at) + Math.ceil(seconds(`lightning/${name}`) * FPS)), out: 3 });
  };
  const dozes = shed.maybe("a1_09d");
  sleeps("a1_09b", "snore-bird", 0, 46, 2);
  sleeps("a1_09c", "snore-rock", 0, 84, 1);
  if (dozes !== undefined) sleeps("a1_09d", "snore-sunny", 0, 66, 1, dozes + 97);
  sleeps("a1_09d", "snore-sunny", 0, 66, 3);
  sleeps("a1_09e", "snore-volcano", -40, 104, 1);
  if (dozes !== undefined) { hit(wake, "pop-up", 0.35); hit(wake + 3, "pop-down", 0.3); hit(wake + 6, "pop-up", 0.3); }

  const over = storm.beat("flash0"), ask = storm.at("a1_14"), stops = storm.beat("flash"), home = storm.end("a1_13");
  bed("flutter", storm.from, stops - 35, [[over, 1], [over + 34, 0.3], [ask - 24, 0.3], [ask - 4, 0.55]], { in: 20, out: 9 }); // until he straightens it
  const again = storm.maybe("a1_16b");
  hit(stops, "blown"); if (again !== undefined) hit(again - 14, "pop-down", 0.2);
  hit(home + 3, "door-shut");
  hit(storm.end("a1_15") + 14, "pop-down", 0.3);

  // --- act two ---------------------------------------------------------------------
  hit(slower.beat("up"), "rise");
  const kinds = slower.at("a2_03"), pairs = slower.at("a2_04");
  bed("rubbing", slower.cut(0), pairs - 4, 1, { in: 20, out: 20 });
  hit(kinds + 24, "pop-up", 0.28); hit(kinds + 27, "pop-down", 0.28);
  [0, 9, 17].forEach((d) => { hit(kinds + 106 + d, "pop-up", 0.28); hit(kinds + 142 + d, "pop-down", 0.28); });
  hit(pairs + 13, "boing", 0.35); hit(pairs + 33, "boing", 0.3);
  hit(pairs + 92, "hug"); hit(pairs + 126, "fall");
  // the minuses set off downwards, under "And here she comes."
  [0, 8, 15, 21, 26, 31].forEach((d) => hit(pairs + 240 + d, "pop-down", 0.22));
  hit(slower.beat("out") + 34, "poke");

  const steps = [1, 2, 3].map((i) => step.beat(`step${i}`)), pool = step.at("a2_12"), poolGoes = step.end("a2_12") + 88;
  steps.forEach((f) => hit(f, "zip", 0.4));
  steps.slice(1).forEach((f) => hit(f - 28, "wrong", 0.3));
  hit(pool + 26, "splash", 0.45);
  hit(poolGoes, "splash", 0.25); hit(poolGoes + 6, "squeak", 0.22);
  // STEPPED, LEADER: two flights of stairs, a block every 3 frames (FLIGHTS in Scene5); then each of her steps lights, from the top
  Array.from({ length: 13 }, (_, i) => hit(step.beat("card") + (i < 7 ? 3 + i * 3 : 24 + (i - 7) * 3), `block-${i + 1}` as HitName, 0.6, { duck: 9 }));
  const because = step.maybe("because");
  if (because !== undefined) [9, 7, 5, 3].forEach((n, i) => hit(because + i * 9, `bell-${n}` as HitName, 0.8, { duck: 9 }));
  hit(step.end("a2_19") + 6, "waggle", 0.8);

  const fork = both.beat("fork"), leave = both.beat("leave");
  hit(fork, "zip", 0.4);
  [18, 23, 28, 33].forEach((d, i) => hit(fork + d, `twig-${i + 1}` as HitName));
  if (left !== undefined) { hit(left - 10, "zip", 0.15); hit(left + 24, "zip", 0.13); hit(left + 40, "zip", 0.13); }
  hit(leave, "zip", 0.25); hit(leave + 26, "zip", 0.15);
  hit(both.beat("chorus") + 7, "zip", 0.45);

  // --- act three -------------------------------------------------------------------
  const line = ground.beat("line"), cock = ground.beat("cock"), grow = ground.beat("grow"), down = ground.beat("down"), right = ground.beat("right");
  hit(ground.at("a3_02") - 2, "splash", 0.35);
  bed("wriggle", ground.cut(1) - 10, ground.beat("pan") + 10, 0.7, { in: 12, out: 24 });
  hit(line, "strain"); hit(line + 34, "spark-1");
  hit(cock - 20, "strain", 0.9); hit(cock + 14, "spark-2");
  hit(ground.beat("rock") + 6, "daisy");
  bed("wriggle", ground.at("a3_05") - 10, grow + 10, [[ground.end("a3_05"), 0.7], [grow, 1]], { in: 20, out: 10 });
  hit(grow, "growing"); hit(grow + 98, "waggle"); hit(grow + 130, "waggle", 0.8);
  hit(down, "zip", 0.35); hit(down + 9, "wrong", 0.3);
  hit(right, "zip", 0.35); hit(right + 11, "wrong", 0.3);
  hit(ground.beat("left") + 6, "along");

  const up = touch.beat("litUp"), wave = touch.beat("wave"), out = touch.beat("out"), full = touch.beat("full");
  hit(meet + 1, "bloom"); hit(meet + 8, "dive");
  hit(up, "glow"); hit(up + 26, "bell-puff");
  // Puff after Puff, all the way up; then out, and on to the cloud
  Array.from({ length: 10 }, (_, i) => hit(wave + ((out + 24 - wave) * i) / 9, `bell-${i + 1}` as HitName, 1, { duck: 8 }));
  hit(full - 100, "runup");
  const says = touch.at("a3_14"), bye = touch.end("a3_14") + 33;
  hit(says + 2, "run-down"); hit(says + 49, "run-up");
  [30, 47, 64, 81].forEach((d, i) => hit(bye + d, `dim-${i + 1}` as HitName));
  [touch.beat("again1"), touch.beat("again2"), touch.beat("last") + 14, touch.beat("more1"), touch.beat("more2")].forEach((f, i) => hit(f - 11, "again", i < 2 ? 1 : 0.7));

  hit(real.beat("safe"), "run-down", 0.8);
  hit(sheet, "sheet");
  bed("projector", sheet + 14, film.to + 10, 1, { in: 16, out: 16 });

  // --- act four ---------------------------------------------------------------------
  hit(twice.beat("card"), "paper", 0.5); hit(twice.at("a3_40") - 16, "paper", 0.4);
  const tally = twice.at("a3_37") + 148;
  Array.from({ length: 20 }, (_, i) => hit(tally + i * 3.5, "pencil", i % 2 ? 0.3 : 0.4));

  // she goes into the sand a long way off; under it the light runs down, hissing, and glows; and cools, ticking like a lamp
  hit(glass.beat("flash") + 22, "thunder-sea", 1);
  hit(slice + 10, "melt", 1);
  hit(glass.at("rc_03") - 34, "cooling", 1);
  Array.from({ length: 5 }, (_, i) => hit(glass.beat("brush") + i * 19, i % 2 ? "brush-2" : "brush-1")); // STROKE in act4props
  hit(glass.beat("brushed") - 6, "glint", 0.7, { to: lifted + 20, out: 16 });
  // her zip, slowed down and turned to glass; and then the light through it
  hit(glass.beat("lift") - 2, "glass", 1);
  hit(glass.beat("run"), "glass-run", 1);
  hit(back + 2, "paper", 0.4);
  // FULGURITE, a block every 3 frames, upwards
  [10, 9, 8, 6, 5, 4, 3, 2, 1].forEach((n, i) => hit(glass.beat("name") + i * 3, `block-${n}` as HitName, 0.6, { duck: 9 }));
  const me = glass.at("rc_12");
  hit(me - 14, "pop-up", 0.4); hit(me + 16, "chink"); hit(glass.beat("shine") + 6, "chink", 0.8); hit(glass.end("rc_13") + 2, "chink", 0.6);
  hit(glass.beat("knob") + 6, "socks");

  // the whole house trips twice (`dip` in Scene13), and then it all runs out at once
  hit(big + 4, "dip"); hit(big + 34, "dip"); hit(out13, "droop");
  // in the dark: a step, a stop, a feel. They are her steps, and her sound for a way that is no way
  const walk = dark.beat("walk"), second = dark.beat("second"), each = dark.beat("each") - dark.from;
  [walk, ...[0, 1, 2, 3, 4].map((i) => second + i * each)].forEach((f, i) => { hit(f, "zip", 0.32); hit(f + 7, "step-1", 0.5); hit(f + 11, "step-2", 0.5); if (i === 1 || i === 3 || i === 4) hit(f + 19, "wrong", 0.25); });
  hit(door - 2, "door-open");
  return beds.sort((a, b) => a.from - b.from);
};

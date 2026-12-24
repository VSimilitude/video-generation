import React from "react";
import { AbsoluteFill, getRemotionEnvironment, staticFile, Video } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { Morning, Scene1, Scene2, Scene3, Title } from "./act1";
import { Scene4, Scene5, Scene6 } from "./act2";
import { Scene7, Scene8, Scene9, Scene9b } from "./act3";
import { EndCard, Scene10, Scene11, Scene12, Scene13 } from "./act4";
import { Film, FPS, place, type Item } from "./engine";
import { FOOTAGE } from "./footage";
import { soundOf } from "./sound";

export { FPS };
export const WIDTH = 1920, HEIGHT = 1080;
/** A silence the script gives in seconds, exactly: a line already leaves 0.3 s behind it. A plain [n] is n more. */
const hold = (seconds: number): Item => [seconds - 0.3];
/** The next line starts the instant this one stops. */
const CUT: Item = [-0.3];

/**
 * The cut: every line in order, every silence (seconds), and the named frames (`beats`)
 * that picture and sound share. Staging in script.md. Every real-speed flash is a beat
 * whose name starts with "flash"; they must stay a second apart (FLASHES below).
 */
const PLACED = place([
  // Boom comes three counts after her, so his line sits 90 frames after the flash.
  { id: "s01", Comp: Scene1, beats: (at) => ({ flash: at("co_03") - 90, flash2: at("co_05") + 36 }), items: [[1.4], "co_01_narrator", [2.2], "co_02_narrator", [1.05], "co_03_boom", [0.2], "co_04_narrator", [0.5], "co_05_boom", hold(1.5), "co_06_narrator", [0.3], "co_07_boom", hold(1.5), "co_08_boom", [0.4], "co_09_narrator", [0.2], "co_10_boom", [0.2], "co_11_narrator", [0.8]] },
  { id: "title", Comp: Title, items: [[0.6], "co_12_narrator", [1.6]] },
  { id: "morning", Comp: Morning, items: [[2.2]] },
  { id: "s02", Comp: Scene2, beats: (_, end) => ({ climb: end("a1_03") + 6 }), cuts: (at, end) => [end("a1_04") + 8, at("a1_05") - 4, at("a1_09a") - 12, at("a1_11") + 40],
    // the speech: one of them goes on each line, with room after it to see who
    items: [[0.9], "a1_01_sunny", "a1_02_sunny", [0.5], "a1_03_narrator", [7.1], "a1_04_rodney", hold(2.4), "a1_05_narrator", [0.3], "a1_06_rodney", [2], "a1_07_rock", [4.6], "a1_08_rodney", [0.7], "a1_09a_rodney", [0.3], "a1_09b_rodney", [0.7], "a1_09c_rodney", [1], "a1_09d_rodney", [1.1], "a1_09e_rodney", hold(2.5), "a1_10_rodney", [2.2], "a1_11_rodney", [1.1]] },
  { id: "s03", Comp: Scene3, beats: (at, end) => ({ flash0: at("a1_12") - 90, flash: end("a1_16") - 3 }), items: [[5.3], "a1_12_boom", [1.1], "a1_13_narrator", [2.9], "a1_14_rodney", [0.2], "a1_15_narrator", [1.6], "a1_16_rodney", hold(1.4), "a1_16b_rodney", [0.7], "a1_17_rodney", [0.9]] },
  { id: "s04", Comp: Scene4, beats: (at, end) => ({ still: end("a2_01") + 12, rock: end("a2_01c") + 40, up: at("a2_02") + 58, out: at("a2_04") + 284 }),
    // "And here she comes." starts 276 frames into a2_04
    cuts: (at, end) => [end("a2_02") + 4, at("a2_04") + 266],
    items: [[1], "a2_01_narrator", [2], "a2_01b_drip", [0.4], "a2_01c_drip", [2], "a2_02_narrator", [2.9], "a2_03_narrator", [1], "a2_04_narrator", [2.8], "a2_05_flash", [0.2], "a2_06_narrator", "a2_07_flash", [0.5], "a2_08_flash", [1.2], "a2_09_narrator", "a2_10_flash", [0.8]] },
  { id: "s05", Comp: Scene5, beats: (at, end) => ({ step1: end("a2_11") + 10, step2: end("a2_12") + 188, step3: end("a2_12") + 250, card: at("a2_14") + 56, because: at("a2_14") + 89 }),
    items: [[0.6], "a2_11_flash", [1.6], "a2_12_narrator", [8.5], hold(1), "a2_13_narrator", [0.3], "a2_14_narrator", [2], "a2_15_flash", "a2_16_narrator", [0.2], "a2_17_flash", "a2_18_narrator", hold(1.2), "a2_19_flash", [1.5]] },
  { id: "s06", Comp: Scene6, beats: (at, end) => ({ fork: end("a2_20") - 6, leave: end("a2_24") + 8, chorus: at("a2_26") }),
    items: [[0.6], "a2_20_flash", [1.5], "a2_21_flash", [0.5], "a2_21b_flash", [0.4], "a2_21c_flash", [0.9], "a2_21d_flash", hold(2.1), "a2_21e_lefty", [1], "a2_22_flash", [1.2], "a2_23_narrator", [0.4], "a2_24_flash", [3.9], "a2_25_narrator", [0.3], "a2_26_flash", [2]] },
  { id: "s07", Comp: Scene7, cuts: (at) => [at("a3_02") + 112, at("a3_05") - 12],
    // pole strains on "So things on the ground reach up"; then the slide: over to the weathercock, back down to Rock
    beats: (at, end) => ({ line: at("a3_03") + 6, pan: end("a3_03") + 34, cock: end("a3_03") + 80, on: end("a3_03") + 128, rock: end("a3_03") + 164, grow: end("a3_05") + 2, down: end("a3_09") + 14, right: end("a3_09") + 62, left: end("a3_09") + 112 }),
    // after "Thank you very much!": down (wrong), right (wrong), left and along the arm, then 2.5 s of nothing
    items: [[1.35], "a3_02_narrator", [0.4], "a3_03_narrator", [6.9], "a3_04_rock", [0.9], "a3_05_narrator", [3.6], hold(1.5), "a3_06_rodney", [0.3], "a3_07_rodney", "a3_08_flash", "a3_09_rodney", [7.7], [2.6]] },
  // "And where they touch, flash.": the comma is 20 frames before the end of the voice. The dive into the
  // fingertip and the climb back out are camera moves inside the scene, so it has no cuts.
  { id: "s08", Comp: Scene8,
    beats: (at, end) => ({ touch: end("a3_10") - 20, litUp: end("a3_11") + 10, wave: at("a3_13") + 40, out: end("a3_13") + 40, full: end("a3_13") + 150, jump: at("a3_13b") + 72, face: at("a3_13c") + 72, again1: at("a3_17") + 10, again2: at("a3_18") + 10, ring: at("a3_20") - 34, last: end("a3_24") + 30, more1: at("a3_25") + 34, more2: at("a3_25") + 72, rewind: end("a3_25") + 8 }),
    sfx: (_, __, beat) => [[beat("touch"), "crack", 0.8]],
    // time runs backwards for REWIND frames: the end of this scene, and the first `stop` frames of the next
    items: [[0.5], "a3_10_narrator", [2.6], "a3_11_puff", [2.3], "a3_12_puff", [1.1], "a3_13_narrator", [6.4], "a3_13b_narrator", [1.2], "a3_13c_narrator", [2.2], "a3_14_narrator", [0.8], "a3_15_flash", [1.3], "a3_16_flash", [1], "a3_17_flash", [1.3], "a3_18_flash", [1.3], "a3_19_rodney", hold(2), [2], "a3_20_flash", [0.2], "a3_21_narrator", "a3_22_flash", "a3_23_narrator", hold(2.6), "a3_24_flash", [2.3], "a3_25_narrator", [1.5]] },
  // still backwards; at `stop` everything stands dead still, for two seconds; at `go` time gets going, and is up to
  // speed at `full`; then a breath, and the flash
  { id: "s09", Comp: Scene9, beats: (at, end) => ({ stop: 22, go: 84, full: 108, flash: at("a3_26"), plink: at("a3_27") - 10, safe: at("a3_29") + 92, bucket: at("a3_29") + 130, up: end("a3_27") + 6 }), sfx: (_, __, beat) => [[beat("plink"), "plink", 0.55]], items: [[4.4], "a3_26_boom", [1.8], "a3_27_drip", [1.3], "a3_28_rodney", [0.3], "a3_29_narrator", [0.9]] },
  // the footage follows the voice: the bolt as "see" ends, the roofs answer after "watch the roofs", one wins after Rodney
  { id: "s09b", Comp: Scene9b, cuts: (_, end) => [end("a3_31") + 8 - FOOTAGE.bolt], beats: (at, end) => ({ eyes: end("a3_31") + 8 - FOOTAGE.bolt, slowed: at("a3_32") - 6, roofs: at("a3_33") + 74, win: end("a3_34") + 10 }),
    items: [[0.7], "a3_30_rodney", [0.4], "a3_31_narrator", [1.5], "a3_32_narrator", hold(2), "a3_33_narrator", "a3_34_rodney", [1.8], [2]] },
  // "Big myth. Busted." is the first 46 frames of a3_37; then New York comes in on a postcard, over the same picture
  { id: "s10", Comp: Scene10, beats: (at, end) => ({ stamp: end("a3_36") + 10, card: at("a3_37") + 44, flash: at("a3_41") }),
    sfx: (_, __, beat) => [[beat("stamp") + 5, "stamp-big", 0.85], [beat("stamp") + 14, "crack", 0.7]],
    items: [[0.7], "a3_35_rodney", [2.2], "a3_36_rock", [0.9], "a3_37_narrator", [1.3], "a3_38_rodney", [0.3], "a3_39_narrator", [1], "a3_40_rodney", CUT, "a3_41_boom", [1.5]] },
  // he stops on "asked her"; after "She heard me." 1.2 s of nothing before she calls
  { id: "s11", Comp: Scene11, beats: (at, end) => ({ still: at("a3_42") + 32, flash: end("a3_44") + 34 }), items: [[1.4], "a3_42_narrator", hold(2), "a3_43_narrator", hold(3), "a3_44_boom", [2.3], "a3_45_boom", [1.9]] },
  // "When lightning goes into sand": she does, on "into"; the slice slides away, the light runs down to the last fingertip.
  // The brush works through "you can dig this up" and on into the silence; the glass comes up a second before "Glass." and, when that is
  // said, one light goes through it; then it shrinks onto a card beside Rodney (`small`).
  // In rc_06 the word is 23 frames in, "Some museums" 60, "it stays" 183; she goes by outside after "look at lightning".
  // In rc_14 "On a dry day" is 80 frames in, "reach" 160, "That little snap" 211; the snap is in the silence before it.
  { id: "s12", Comp: Scene12, cuts: (at) => [at("rc_02") + 24, at("rc_03") + 40, at("rc_04") - 32, at("rc_06") - 14, at("rc_12") - 34, at("rc_14") - 10],
    beats: (at, end) => ({ flash: at("rc_02") + 70, slice: at("rc_02") + 82, reached: at("rc_02") + 190, brush: at("rc_03") + 56, brushed: at("rc_03") + 56 + 95, lift: at("rc_04") - 30, run: end("rc_04") + 8, small: end("rc_04") + 72, name: at("rc_06") + 25, room: at("rc_06") + 60, flash2: at("rc_06") + 150, stays: at("rc_06") + 161, shine: at("rc_13") + 74, knob: at("rc_14") + 60, reach: at("rc_14") + 150, snap: at("rc_14") + 199, bow: end("rc_14") + 2 }),
    sfx: (_, __, beat) => [[beat("snap"), "crack", 0.3]],
    items: [[0.9], "rc_01_rodney", [1.3], "rc_02_narrator", [3.4], "rc_03_narrator", [3.9], "rc_04_narrator", [3.1], "rc_05_rodney", [0.9], "rc_06_narrator", [2.4], "rc_12_ember", [0.8], "rc_13_narrator", [0.6], "rc_14_narrator", [1.7]] },
  // The storm piles up again (`gather`) and lets go of one more; the windows flicker twice, hold, and are all dark at
  // the same instant (`dark`). Then the kid: a first step on "One step.", a look on "Then a look.", and five more of
  // `each` frames; the duck is where the third one lands.
  { id: "s13", Comp: Scene13, cuts: (at, end) => [end("rc_15b") + 34, at("rc_16") - 90],
    beats: (at, end) => { const big = end("rc_15") + 30, walk = at("rc_15c") + 57, second = walk + 54, each = 34, door = second + 5 * each - 4; return { gather: at("rc_15") + 44, flashBig: big, dark: big + 72, walk, second, each, squeak: second + each + 8, door, flash: door + 14 }; },
    sfx: (_, __, beat) => [[beat("squeak"), "squeak", 0.55]],
    items: [[1.4], "rc_15_narrator", [4.05], "rc_15b_narrator", [2], "rc_15c_narrator", [10.4], "rc_16_narrator", [1.8]] },
  { id: "end", Comp: EndCard, items: [[0.6], "rc_17_narrator", [0.3], "rc_18_sunny", [0.3], "rc_19_narrator", [2.6]] },
]);
export const SCENES = PLACED.scenes;
const BEDS = soundOf(SCENES);
/** Film frames of every real-speed flash, in order. */
export const FLASHES = SCENES.flatMap((s) => Object.entries(s.beats).filter(([k]) => k.startsWith("flash")).map(([, f]) => s.from + f)).sort((a, b) => a - b);
if (FLASHES.some((f, i) => i > 0 && f - FLASHES[i - 1] < FPS)) throw new Error("lightning: two flashes within a second");
export const timeline = () => ({ durationInFrames: PLACED.total });
/**
 * Rendering draws the film. The gallery's player shows the finished film instead
 * (see moon/Video.tsx). After any change: render, then scripts/publish-film.sh FlashQuestion.
 */
export const FlashQuestionVideo: React.FC = () =>
  getRemotionEnvironment().isPlayer ? (
    <AbsoluteFill style={{ background: "#1b1a45" }}><Video src={staticFile("films/FlashQuestion.mp4")} pauseWhenBuffering style={{ width: "100%", height: "100%" }} /></AbsoluteFill>
  ) : (
    <BookFontGate><Film scenes={PLACED.scenes} beds={BEDS} /></BookFontGate>
  );

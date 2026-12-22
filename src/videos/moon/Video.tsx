import React from "react";
import { AbsoluteFill, getRemotionEnvironment, staticFile, Video } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene6b, Title } from "./act1";
import { Scene10, Later1, Later2, Later3, Wow, Scene11, Scene12, Scene13, Scene14, Scene15, Scene7, Scene8, Scene9, Scene9b } from "./act2";
import { Film, FPS, place } from "./engine";

export { FPS };
export const WIDTH = 1920, HEIGHT = 1080;
/** The cut: every line in order, and every silence (seconds). Staging in script.md. */
const PLACED = place([
  { id: "s01", Comp: Scene1, items: [[1.6], "co_01_narrator", [0.7], "co_02_moon", [0.9], "co_03_drip", [0.2], "co_03b_drip", "co_04_moon", [0.2], "co_05_moon", [0.7], "co_06_narrator", [1.3], "co_07_drip", [0.8], "co_08_drip", [0.5], "co_09_narrator", [2]] },
  { id: "later1", Comp: Later1, items: [[0.8], "co_11_narrator", [1.1]] },
  { id: "s02", Comp: Scene2, items: [[2.2], "co_12_drip", [0.4], "co_13_moon", [0.7], "co_14_drip", [0.3], "co_15_moon", [1.6], "co_17_drip", [0.7]] },
  { id: "title", Comp: Title, items: [[0.5], "co_18_narrator", [1.8]] },
  { id: "s03", Comp: Scene3, items: [[0.6], "a1_01_drip", [0.3], "a1_02_narrator", [1.4]] },
  { id: "s04", Comp: Scene4, items: [[1.1], "a1_03_drip", "a1_04_cloudia", "a1_05_drip", [0.4], "a1_06_cloudia", [1.1], "a1_07_drip", [0.5], "a1_08_rock", "a1_09_drip", [0.5], "a1_10_rock", "a1_11_drip", [1.6], "a1_12_rock", [1.5], "a1_12b_drip", [0.5], "a1_13_sunny", "a1_14_drip", [0.8]] },
  { id: "s05", Comp: Scene5, sfx: () => [[196, "trap", 0.8]], items: [[8.4]] },
  { id: "later2", Comp: Later2, items: [[0.8], "a1_15_narrator", [0.9]] },
  { id: "s06", Comp: Scene6, items: [[0.9], "a1_15c_narrator", "a1_15a_sunny", "a1_15b_sunny", [0.5], "a1_16_drip", [0.4], "a1_17_moon", [0.3], "a1_18_drip", "a1_19_moon", [0.9], "a1_20_drip", [0.3]] },
  { id: "s06b", Comp: Scene6b, sfx: (_, end) => [[end("a1_22b") + 12 + 5, "stamp-big", 0.85], [end("a1_22b") + 12 + 14, "crack", 0.7]], cuts: (at) => [at("a1_24") - 10], items: [[0.4], "a1_21_narrator", [0.3], "a1_22_narrator", [0.2], "a1_22b_sunny", [1.9], "a1_23_narrator", [0.8], "a1_24_drip", [0.8], "a1_25_sunny", [0.6], "a1_26_drip", [0.8]] },
  { id: "s07", Comp: Scene7, cuts: (_, end) => [end("a2_01") + 26], items: [[0.6], "a2_01_narrator", [1.7], "a2_02_drip", [0.5], "a2_03_moon", [0.8], "a2_04_drip", [0.8], "a2_05_moon", [1.1]] },
  { id: "s08", Comp: Scene8, items: [[0.8], "a2_06_narrator", [2.2], "a2_07_drip", [2.6], "a2_08_moon", [1.4], "a2_09_drip", [0.4], "a2_10_moon", [0.9], "a2_11_drip", [0.8]] },
  { id: "s09", Comp: Scene9, cuts: (at) => [at("a2_15") - 8], items: [[1.4], "a2_12_drip", [0.9], "a2_13_rock", [1.2], "a2_14_drip", [0.4], "a2_15_narrator", [0.9], "a2_16_drip", [1.3], "a2_17_drip", [1.3], "a2_18_drip", [1.3], "a2_19_drip", [1.3], "a2_20_drip", [0.8], "a2_21_rock", [0.4], "a2_22_drip", [0.9], "a2_23_narrator", [0.5]] },
  { id: "s09b", Comp: Scene9b, items: [[0.4], "a2_24_drip", [1.2], "a2_25_sunny", [0.5], "a2_26_drip", [0.3], "a2_27_sunny", "a2_27b_sunny", [0.4], "a2_28_narrator", [0.8], "a2_29_sunny", "a2_30_narrator", [0.8], "a2_31_sunny", [1.1]] },
  { id: "s10", Comp: Scene10, cuts: (at) => [at("a2_37") - 6, at("a2_40") - 6], items: [[0.5], "a2_32_narrator", [0.5], "a2_33_narrator", [0.9], "a2_34_narrator", [1.1], "a2_35_narrator", [1.1], "a2_36_narrator", [0.7], "a2_37_moon", [0.3], "a2_38_sunny", [0.5], "a2_39_moon", [1.2], "a2_40_narrator", [0.5], "a2_41_narrator", [1.3], "a2_42_narrator", [0.8]] },
  { id: "s11", Comp: Scene11, items: [[0.6], "a2_42b_narrator", [0.5], "a2_43_drip", [4.6], "a2_44_moon", [1.9], "a2_45_rock", [1.3]] },
  { id: "later3", Comp: Later3, items: [[0.8], "a3_01_narrator", [1.1]] },
  { id: "s12", Comp: Scene12, items: [[1.4], "a3_02_drip", [0.4], "a3_03_narrator", [0.8], "a3_04_drip", [1], "a3_05_drip", [1.6], "a3_06_drip", [0.8], "a3_07_moon", [1.3], "a3_08_drip", [0.5], "a3_09_narrator", [1.1]] },
  { id: "s13", Comp: Scene13, sfx: (_, end) => [[end("a3_13") + 16 + 5, "stamp", 0.85]], cuts: (_, end) => { const g = (end("a3_10") - 50) / 3; return [50 + g, 50 + 2 * g, end("a3_10") + 18]; }, items: [[0.4], "a3_10_narrator", [1.4], "a3_11_moon", [0.4], "a3_12_moon", [0.6], "a3_13_drip", [2.4]] },
  { id: "wow", Comp: Wow, sfx: () => [[4, "amazing", 0.75]], items: [[1.1], "rc_01_narrator", [1.1]] },
  { id: "s14", Comp: Scene14, items: [[1], "rc_01b_narrator", [1.5], "rc_02_narrator", [0.8], "rc_02b_narrator", [0.9], "rc_02c_narrator", [2.8], "rc_03_moon", [1], "rc_04_narrator", [1.6], "rc_04b_narrator", [1], "rc_05_drip", [1.2]] },
  { id: "s15", Comp: Scene15, cuts: (at) => [at("rc_06_") - 6, at("rc_06b") - 14, at("rc_06c") - 10, at("rc_08") - 16], items: [[0.5], "rc_05b_narrator", [1], "rc_06_narrator", [1], "rc_06b_narrator", [3.1], "rc_06c_narrator", [0.7], "rc_07_moon", [1.5], "rc_08_narrator", [0.5], "rc_09_sunny", [0.8], "rc_10_narrator", [0.8], "rc_11_moon", [2.8]] },
]);
export const SCENES = PLACED.scenes;
export const timeline = () => ({ durationInFrames: PLACED.total });
/**
 * Rendering draws the film. The gallery's player shows the finished film
 * instead: these lit drawings take about 0.2 s a frame, far too slow to draw
 * live on a phone. After any change: render, then copy the 720p cut to
 * public/films/MissingMoon.mp4 (scripts/publish-film.sh).
 */
export const MissingMoonVideo: React.FC = () =>
  getRemotionEnvironment().isPlayer ? (
    <AbsoluteFill style={{ background: "#1b1a45" }}><Video src={staticFile("films/MissingMoon.mp4")} pauseWhenBuffering style={{ width: "100%", height: "100%" }} /></AbsoluteFill>
  ) : (
    <BookFontGate><Film scenes={PLACED.scenes} /></BookFontGate>
  );

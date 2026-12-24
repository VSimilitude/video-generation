import React from "react";
import { AbsoluteFill, getRemotionEnvironment, staticFile, Video } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { ACT1 } from "./act1";
import { ACT2 } from "./act2";
import { ACT3 } from "./act3";
import { ACT4 } from "./act4";
import { Film, FPS, place } from "./engine";
import { soundOf } from "./sound";

export { FPS };
export const WIDTH = 1920, HEIGHT = 1080;
/** The cut. Each act file holds its own scenes: every line in order, every silence in seconds, and the named frames picture and sound share. */
const PLACED = place([...ACT1, ...ACT2, ...ACT3, ...ACT4]);
export const SCENES = PLACED.scenes;
const BEDS = soundOf(SCENES);
export const timeline = () => ({ durationInFrames: PLACED.total });
/** Rendering draws the film; the gallery's player shows the finished film (see moon/Video.tsx). */
export const HundredthBallVideo: React.FC = () =>
  getRemotionEnvironment().isPlayer ? (
    <AbsoluteFill style={{ background: "#1b1a45" }}><Video src={staticFile("films/HundredthBall.mp4")} pauseWhenBuffering style={{ width: "100%", height: "100%" }} /></AbsoluteFill>
  ) : (
    <BookFontGate><Film scenes={PLACED.scenes} beds={BEDS} /></BookFontGate>
  );

import React from "react";
import { Freeze } from "remotion";
import { Drip } from "../../../lib/kid/characters/Drip";
import { kidTheme } from "../../../lib/kid/theme";
import { BUBBLE_TINT } from "../bubble";
import { BookDrip, PHASE, bodyRect, hullOf, mouthOf, stillFrame, tailGap, toPage, type DripPose } from "../cast";
import { PageSvg } from "../frame";
import { STARTLE_HOP, faceAbove, shutEyes, type CastAdapter } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Drip. Options: emotion, look, arms (rest | hips | cheer | clutch | wide), shut
// (shutShape: happy "^ ^" default, sleep "u u" = asleep's), wake (asleep | startled), lean, slump, quiet.
// `arms: "wide"` (book kit only): both arms stretched straight out to the
// sides at shoulder height, hands open — guarding, blocking ("Nobody will get
// past me"). Drawn by the book (the rig has no such pose): the rig with its
// arms off, the two wide arms behind it in the rig's own arm style.
// Cannot: point (arms are symmetric pairs), turn around, bend her tip.

/** A Drip pose that may also take the book-only `arms: "wide"`. */
export type DripBookPose = Omit<DripPose, "arms"> & { arms?: DripPose["arms"] | "wide" };

/** A startled Drip hops: her height (local 330) x STARTLE_HOP. */
const hop = <T extends DripBookPose>(p: T): T => (p.wake === "startled" ? { ...p, y: p.y - 330 * STARTLE_HOP * p.scale } : p);

// The wide arm, in the rig's local units (left arm; the right is its mirror):
// from inside the shoulder out and a little up to an open hand (raised clear
// of the cheeks, where her bubble tails land).
const WIDE_ARM = "M -70 22 Q -132 4 -180 -38";
const WIDE_HAND: [number, number] = [-182, -40];

/** Drip with her arms flung out wide (see `arms: "wide"`). */
const WideDrip: React.FC<{ pose: DripBookPose; speaking: boolean }> = ({ pose, speaking: talk }) => {
  const speaking = talk && !pose.quiet;
  const s = pose.scale;
  // The rig's frame scales about its box bottom; local (0,0) on the page:
  const ox = pose.x;
  const oy = pose.y - 178 * s;
  const frameY = pose.y - 190 + 12 * s;
  const slump = pose.slump ?? 1;
  const posture: React.CSSProperties | undefined =
    pose.lean || pose.slump
      ? {
          position: "absolute",
          inset: 0,
          transformOrigin: `${pose.x}px ${pose.y}px`,
          transform: `rotate(${pose.lean ?? 0}deg) scale(${2 - slump}, ${slump})`,
        }
      : { position: "absolute", inset: 0 };
  return (
    <div style={posture}>
      <PageSvg>
        <g transform={`translate(${ox} ${oy}) scale(${s})`}>
          {[-1, 1].map((k) => (
            <g key={k} transform={k === 1 ? "scale(-1 1)" : undefined}>
              <path d={WIDE_ARM} stroke={kidTheme.waterDeep} strokeWidth={40} strokeLinecap="round" fill="none" />
              <path d={WIDE_ARM} stroke={kidTheme.waterDark} strokeWidth={28} strokeLinecap="round" fill="none" />
              <circle cx={WIDE_HAND[0]} cy={WIDE_HAND[1]} r={22} fill={kidTheme.waterDark} stroke={kidTheme.waterDeep} strokeWidth={7} />
            </g>
          ))}
        </g>
      </PageSvg>
      <Freeze frame={stillFrame(PHASE.Drip, speaking)}>
        <Drip
          x={pose.x}
          y={frameY}
          scale={s}
          emotion={pose.emotion}
          look={pose.look ?? "camera"}
          speaking={speaking}
          arms={false}
          lids={pose.shut || pose.wake === "asleep" ? 1 : undefined}
          {...shutEyes(pose, 1.5)}
          phase={PHASE.Drip}
          idle={0}
          eyeLife={0}
        />
      </Freeze>
    </div>
  );
};

const plain = (p: DripBookPose): DripPose => p as DripPose;

export const DRIP: CastAdapter<DripBookPose> = {
  name: "Drip",
  tint: BUBBLE_TINT.Drip,
  mouth: (p) => mouthOf("Drip", hop(p)),
  face: (p) => faceAbove(mouthOf("Drip", hop(p)), 1.5 * p.scale),
  hull: (p) => hullOf("Drip", hop(p)),
  body: (p) => bodyRect("Drip", hop(p)),
  top: (p) => toPage("Drip", hop(p), { x: 0, y: -150 }),
  gap: (p) => tailGap("Drip", p),
  Draw: ({ pose, speaking }) =>
    pose.arms === "wide" ? <WideDrip pose={hop(pose)} speaking={speaking} /> : <BookDrip pose={plain(hop(pose))} speaking={speaking} />,
  sheet: ({ x, ground }) => {
    const at = { x, y: ground, scale: 0.72 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "happy, talking", pose: { ...at, emotion: "happy" }, speaking: true },
      { label: "arms: hips", pose: { ...at, emotion: "grumpy", arms: "hips" } },
      { label: "arms: cheer", pose: { ...at, emotion: "happy", arms: "cheer" } },
      { label: "arms: clutch", pose: { ...at, emotion: "neutral", arms: "clutch" } },
      { label: "arms: wide (book)", pose: { ...at, emotion: "grumpy", arms: "wide" } },
      { label: "wake: asleep", pose: { ...at, emotion: "neutral", wake: "asleep" } },
      { label: "wake: startled (amazed)", pose: { ...at, emotion: "amazed", wake: "startled" } },
      { label: "shut (happy)", pose: { ...at, emotion: "happy", shut: true } },
      { label: "shut, scared (squeeze)", pose: { ...at, emotion: "scared", shut: true } },
      { label: "shut, shutShape sleep (drowsy)", pose: { ...at, emotion: "happy", shut: true, shutShape: "sleep" } },
      { label: "look upRight, lean 12", pose: { ...at, emotion: "skeptical", look: "upRight", lean: 12 } },
      { label: "slump 0.9 (sad)", pose: { ...at, emotion: "sad", slump: 0.9 } },
      { label: "lean -18 (blown back)", pose: { ...at, emotion: "scared", lean: -18 } },
    ];
  },
};

// Back 15 s / play-pause / forward 15 s, laid over the middle of the picture.
//
// Remotion's own bar has a small play button in the corner and a thin seek
// bar, which is a poor way to say "I missed that bit" on a phone. These sit
// over the picture instead, and come and go with the bar: up while paused, and
// for a few seconds after a tap or a mouse move while playing.
//
// Like the choice card, this is a SIBLING of the Player inside the
// FullscreenStage — so it goes fullscreen (and rotates) with the picture, and
// its typography cannot cascade into the composition.

import React from "react";
import type { PlayerRef } from "@remotion/player";
import { site } from "./siteTheme";

export const SKIP_SECONDS = 15;

/** Same linger as Remotion's bar (its default is 3000 ms). */
const LINGER_MS = 3000;
/** Over the Player's bar; under the choice/end cards and the fullscreen button. */
const CONTROLS_Z = 5000;

/**
 * Whether the player is running, and whether its controls should be up. Pass
 * `visible` to the Player's `alwaysShowControls` too: a mouse over these
 * buttons has left the Player, and its bar would otherwise fade under them.
 */
export function useControlsVisible(player: PlayerRef | null): {
  playing: boolean;
  visible: boolean;
} {
  const [playing, setPlaying] = React.useState(false);
  const [active, setActive] = React.useState(false);

  React.useEffect(() => {
    if (!player) return undefined;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    setPlaying(player.isPlaying());
    player.addEventListener("play", onPlay);
    player.addEventListener("pause", onPause);

    // The Player's parent is the stage, which holds the overlays as well.
    const stage = player.getContainerNode()?.parentElement;
    let timer: number | undefined;
    const poke = () => {
      setActive(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setActive(false), LINGER_MS);
    };
    const leave = (event: PointerEvent) => {
      // A finger "leaves" every time it lifts; only a mouse really goes away.
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer);
      setActive(false);
    };
    stage?.addEventListener("pointerdown", poke);
    stage?.addEventListener("pointermove", poke);
    stage?.addEventListener("pointerleave", leave);
    return () => {
      window.clearTimeout(timer);
      player.removeEventListener("play", onPlay);
      player.removeEventListener("pause", onPause);
      stage?.removeEventListener("pointerdown", poke);
      stage?.removeEventListener("pointermove", poke);
      stage?.removeEventListener("pointerleave", leave);
    };
  }, [player]);

  return { playing, visible: !playing || active };
}

const SkipIcon: React.FC<{ back?: boolean }> = ({ back }) => (
  <svg viewBox="0 0 48 48" width="72%" height="72%" aria-hidden focusable="false">
    {/* Drawn as "forward"; mirrored for back, with the number left alone. */}
    <g
      transform={back ? "translate(48 0) scale(-1 1)" : undefined}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M24 8a17 17 0 1 0 17 17" />
      <path d="M24 2l7 6-7 6" />
    </g>
    <text
      x={24}
      y={31}
      textAnchor="middle"
      fontFamily={site.fontFamily}
      fontSize={16}
      fontWeight={800}
      fill="currentColor"
    >
      {SKIP_SECONDS}
    </text>
  </svg>
);

const PlayIcon: React.FC<{ playing: boolean }> = ({ playing }) => (
  <svg viewBox="0 0 24 24" width="56%" height="56%" aria-hidden focusable="false">
    {playing ? (
      <path d="M7 4h3.6v16H7zM13.4 4H17v16h-3.6z" fill="currentColor" />
    ) : (
      <path d="M8 4.5v15a.8.8 0 0 0 1.2.7l12-7.5a.8.8 0 0 0 0-1.4l-12-7.5A.8.8 0 0 0 8 4.5z" fill="currentColor" />
    )}
  </svg>
);

const RoundButton: React.FC<{
  label: string;
  /** A CSS width; the button is as tall as it is wide. */
  size: string;
  visible: boolean;
  onPress: (event: React.SyntheticEvent) => void;
  children: React.ReactNode;
}> = ({ label, size, visible, onPress, children }) => {
  // The tap that brings the controls up lands on the picture (these ignore
  // pointers while hidden), but the button is under the finger by the time it
  // lifts, and a browser may hand it the click. So a click only counts when
  // the press began here too. Keyboard clicks have detail 0 and no press.
  const pressed = React.useRef(false);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      tabIndex={visible ? 0 : -1}
      onPointerDown={() => {
        pressed.current = true;
      }}
      // Leave focus on Remotion's play button, so space still plays/pauses.
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        const began = pressed.current;
        pressed.current = false;
        if (began || event.detail === 0) onPress(event);
      }}
      style={{
        width: size,
        aspectRatio: "1",
        boxSizing: "border-box",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        color: "#fff",
        background: "rgba(10, 14, 24, 0.55)",
        border: "1px solid rgba(255, 255, 255, 0.28)",
        borderRadius: "50%",
        cursor: "pointer",
        pointerEvents: visible ? "auto" : "none",
        // No double-tap zoom: tapping skip twice quickly is the normal use.
        touchAction: "manipulation",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      {children}
    </button>
  );
};

export const SkipControls: React.FC<{
  player: PlayerRef | null;
  playing: boolean;
  visible: boolean;
  /** Fullscreen has the room for bigger targets. */
  large: boolean;
  /** Move by this many seconds; the two players differ on what that means. */
  onSkip: (seconds: number) => void;
}> = ({ player, playing, visible, large, onSkip }) => {
  // The percentages bite on narrow phones (320 px above all), where three
  // full-size buttons would run into the fullscreen button.
  const skipSize = large ? "68px" : "min(52px, 14%)";
  const playSize = large ? "76px" : "min(60px, 16%)";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: CONTROLS_Z,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: large ? 40 : "4%",
        pointerEvents: "none",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.3s",
      }}
    >
      <RoundButton
        label={`Back ${SKIP_SECONDS} seconds`}
        size={skipSize}
        visible={visible}
        onPress={() => onSkip(-SKIP_SECONDS)}
      >
        <SkipIcon back />
      </RoundButton>
      <RoundButton
        label={playing ? "Pause" : "Play"}
        size={playSize}
        visible={visible}
        // The event goes along: Remotion unlocks iOS audio from it.
        onPress={(event) => player?.toggle(event)}
      >
        <PlayIcon playing={playing} />
      </RoundButton>
      <RoundButton
        label={`Forward ${SKIP_SECONDS} seconds`}
        size={skipSize}
        visible={visible}
        onPress={() => onSkip(SKIP_SECONDS)}
      >
        <SkipIcon />
      </RoundButton>
    </div>
  );
};

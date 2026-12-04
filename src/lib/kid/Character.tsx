import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { kidTheme } from "./theme";
import {
  blinkAmount,
  combine,
  entranceTransform,
  exitTransform,
  eyeLife,
  idleSquash,
  lookOffset,
  mouthAmplitude,
  resolveEmotion,
  type Emotion,
  type EmotionInput,
  type EmotionSpec,
  type Entrance,
  type Exit,
  type LookDirection,
  type MouthShape,
  type Placement,
  type Squash,
} from "./rig";

// The shared half of every kid character: the rig hook that turns the current
// frame into a pose, the frame that positions and squashes a body, and the
// face that all three characters wear.
//
// A character component is then only its *silhouette* — Drip's teardrop,
// Sunny's disc and rays, Cloudia's cloud puffs — plus one <Face>. That split
// is what keeps them looking like the same show: the eyes, brows and mouth are
// literally the same code at three sizes.

// --- props shared by every character ---------------------------------------

export type CharacterProps = {
  /** Composition-space centre of the character, in px. */
  x: number;
  y: number;
  /** Size multiplier on the character's natural size. */
  scale?: number;
  /**
   * A plain emotion name snaps to that face, exactly as it always has. Pass an
   * `EmotionCue` (`{ emotion, from, at }`) instead and the face *morphs* over
   * ~8 frames and settles — which is what you want every time, because a face
   * that changes between two frames reads as a cut, not as a reaction. Scene
   * helpers that know when a line starts should always emit the cue form.
   */
  emotion?: EmotionInput;
  /** True while this character's narration turn is playing (drives the mouth). */
  speaking?: boolean;
  look?: LookDirection;
  /**
   * Per-character offset for every cyclic behaviour (breath, blink, mouth).
   * Give each character on screen a different one — that's the only thing
   * stopping a group from bouncing and blinking in lockstep.
   */
  phase?: number;
  /** Mirror horizontally, to turn a character towards the other side. */
  flip?: boolean;
  /** 0 turns breathing off; 1 default; >1 for a bouncier beat. */
  idle?: number;
  /**
   * Micro-saccades and (when no `look` is staged) occasional glances away.
   * 0 turns the eyes to stone; 1 is the default. Raise it for a character who
   * is meant to look shifty, drop it for one holding a stare.
   */
  eyeLife?: number;
  enter?: Entrance;
  exit?: Exit;
  /**
   * Hold the lids at least this shut, 0..1 (1 = eyes closed: asleep, eyes
   * squeezed shut). For the picture books' stills, which cannot wait for a
   * blink. Unset = blinking only, exactly as before.
   */
  lids?: number;
  /**
   * Picture books: draw the eyes shut as bold arcs, stroke in face units
   * (see Face `shutArcs` / `shutShape`). Unset = the normal eyes, so no video
   * changes.
   */
  shutArcs?: number;
  shutShape?: ShutShape;
  /** Stacking against other characters. */
  zIndex?: number;
};

export type Rig = {
  frame: number;
  fps: number;
  phase: number;
  emo: EmotionSpec;
  /** 0 open .. 1 shut, blinking plus any constant lid from the emotion. */
  lid: number;
  /** Final mouth opening 0..1 (emotion at rest, sine mix while speaking). */
  mouth: number;
  mouthShape: MouthShape;
  look: { x: number; y: number };
  squash: Squash;
  /**
   * The same breath a few frames in the past. Anything hanging off the body —
   * arms, a bow tie, a hat — should ride this instead of `squash`, so it
   * arrives late and reads as being *carried* rather than welded on. That lag
   * is the whole of the follow-through principle.
   */
  trail: Squash;
  placement: Placement;
  speaking: boolean;
  /** 1 normally; dips to 0 mid-morph between two different mouth shapes. */
  shapeFade: number;
  /** Degrees of damped head follow-through after an emotion change. */
  headSettle: number;
};

/** How far behind the body accessories trail, in frames. */
const TRAIL_FRAMES = 4;

/**
 * Read the current frame into a pose. Pure apart from Remotion's frame/fps —
 * a still at frame N always draws the same character.
 */
export function useRig(props: CharacterProps): Rig {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phase = props.phase ?? 0;
  const speaking = props.speaking ?? false;
  const pose = resolveEmotion(props.emotion, frame, fps);
  const emo = pose.spec;

  const blink = blinkAmount(frame, fps, phase);
  const blinkLid = emo.lidBase + (1 - emo.lidBase) * blink;
  const lid = props.lids === undefined ? blinkLid : Math.max(blinkLid, Math.min(1, props.lids));

  // While a mouth *shape* is morphing, the opening closes to nothing at the
  // crossover: both shapes pass through a flat line rather than swapping.
  // Not while speaking — there the shape is the talking curve either way.
  const shapeFade = speaking ? 1 : pose.shapeFade;
  const mouth =
    (speaking
      ? Math.max(emo.mouthOpen * 0.35, mouthAmplitude(frame, fps, phase))
      : emo.mouthOpen) * shapeFade;
  // A talking mouth has to be able to close, so the "round" (amazed) and
  // "wobble" (scared) shapes give way to the parametric curve while speaking.
  const mouthShape: MouthShape = speaking ? "curve" : emo.mouthShape;

  const enter = entranceTransform(frame, fps, props.enter, (t, damping, mass) =>
    spring({ frame: t, fps, config: { damping, mass } }),
  );
  const leave = exitTransform(frame, fps, props.exit);

  // Staged looks win; eye life is a small offset on top of wherever the scene
  // pointed them. A character with no staged look is the only one allowed to
  // glance away on its own.
  const aim = lookOffset(props.look);
  const life = eyeLife(frame, fps, phase, props.eyeLife ?? 1, props.look === undefined);
  const idle = props.idle ?? 1;

  return {
    frame,
    fps,
    phase,
    emo,
    lid,
    mouth,
    mouthShape,
    look: {
      x: Math.max(-1, Math.min(1, aim.x + life.x)),
      y: Math.max(-1, Math.min(1, aim.y + life.y)),
    },
    squash: idleSquash(frame, fps, phase, idle),
    trail: idleSquash(frame - TRAIL_FRAMES, fps, phase, idle),
    placement: combine(enter, leave),
    speaking,
    shapeFade,
    headSettle: pose.settle,
  };
}

// --- the positioned, squashing frame ---------------------------------------

export const CharacterFrame: React.FC<{
  rig: Rig;
  x: number;
  y: number;
  /** Natural pixel size of the SVG box at scale 1. */
  width: number;
  height: number;
  viewBox: string;
  scale?: number;
  flip?: boolean;
  zIndex?: number;
  children: React.ReactNode;
}> = ({
  rig,
  x,
  y,
  width,
  height,
  viewBox,
  scale = 1,
  flip = false,
  zIndex,
  children,
}) => {
  const p = rig.placement;
  const sx = scale * rig.squash.sx * p.scaleX * (flip ? -1 : 1);
  const sy = scale * rig.squash.sy * p.scaleY;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        marginLeft: -width / 2,
        marginTop: -height / 2,
        // Bottom-centre origin: squash-and-stretch has to keep the feet
        // planted, or breathing turns into the whole character floating.
        transformOrigin: "50% 100%",
        transform: [
          `translate(${p.dx}px, ${p.dy + rig.squash.dy}px)`,
          `rotate(${p.rotate}deg)`,
          `scale(${sx}, ${sy})`,
        ].join(" "),
        opacity: p.opacity,
        zIndex,
      }}
    >
      <svg width={width} height={height} viewBox={viewBox} overflow="visible">
        {children}
      </svg>
    </div>
  );
};

// --- the face --------------------------------------------------------------

/**
 * Face geometry, in "face units". The face is drawn in a ~100-wide box centred
 * on (0,0) and scaled by the character; every number below is therefore a
 * proportion, not a pixel size.
 */
const FACE = {
  eyeX: 23,
  eyeY: -8,
  eyeRx: 17,
  eyeRy: 19,
  pupilR: 9.4,
  browY: -37,
  browW: 32,
  mouthY: 30,
  blushX: 45,
  blushY: 20,
} as const;

export type FaceProps = {
  rig: Rig;
  /** Face centre inside the character's own SVG coordinates. */
  x?: number;
  y?: number;
  /** Face size multiplier (1 == the 100-unit box above). */
  size?: number;
  /**
   * Paint the eyelids use — i.e. whatever the face sits on. The lid is drawn
   * *over* the eye in body colour rather than clipped, which is why it has to
   * match the surrounding skin exactly.
   *
   * This is why character bodies are **flat-filled**. A gradient body cannot
   * be matched here: `objectBoundingBox` units give the lid its own copy of
   * the whole ramp, and `userSpaceOnUse` is still resolved in the *Face's*
   * transformed space, so the ramp lands scaled and offset. Both leave two
   * flat rectangles sitting on the character's face — invisible at 1×, glaring
   * on the first 2× portrait. Where a body does keep a gradient, it must be
   * vertical-only and `skin` must be its colour sampled at eye height.
   */
  skin: string;
  ink?: string;
  /** Hide the eyes (Sunny behind sunglasses draws its own). */
  eyes?: boolean;
  /**
   * Draw the eyes shut as two bold happy arcs instead of lidded eyes, with
   * this stroke width in face units. The lidded close (`lids: 1`) leaves only
   * a 3-unit lash line under the brows, which reads as "no eyes" at picture-
   * book phone sizes. Unset = the normal eyes.
   */
  shutArcs?: number;
  /**
   * Which closed eye `shutArcs` draws: `happy` (default) = "^ ^", arcs bowing
   * up: eyes squeezed shut, counting, blissful; `sleep` = "u u", gentle arcs
   * bowing down: peacefully asleep or drowsy; `squeeze` = "> <", chevrons
   * pointing at the nose: screwed shut in fright (a "^" under worried brows
   * reads as a second pair of brows).
   */
  shutShape?: ShutShape;
  /**
   * Draw the mouth (default true). Books only: a character drawing its own
   * mouth over the face (the volcano holding his breath) turns it off. Unset,
   * nothing changes.
   */
  mouth?: boolean;
  /** Extra spread of the two eyes, for wide faces. */
  eyeSpread?: number;
  /** Per-character eye size. Drip's are deliberately the biggest. */
  eyeScale?: number;
  /**
   * Cheek colour. The default pink turns muddy grey over a blue body, so a
   * character picks a blush that survives its own skin.
   */
  blushColor?: string;
  /** Multiplier on blush opacity. Dark/saturated skins need more. */
  blushStrength?: number;
};

export const Face: React.FC<FaceProps> = ({
  rig,
  x = 0,
  y = 0,
  size = 1,
  skin,
  ink = kidTheme.ink,
  eyes = true,
  shutArcs,
  shutShape = "happy",
  mouth = true,
  eyeSpread = 1,
  eyeScale = 1,
  blushColor = kidTheme.blush,
  blushStrength = 1,
}) => {
  const { emo } = rig;
  return (
    <g
      // The head keeps moving for a few frames after the expression lands
      // (`headSettle`) — a face that stops dead on the new pose reads as a
      // swapped sprite.
      transform={`translate(${x} ${y}) scale(${size}) rotate(${emo.tilt + rig.headSettle})`}
      style={{ transformBox: "view-box" }}
    >
      <Blush rig={rig} color={blushColor} strength={blushStrength} />
      {eyes && shutArcs ? (
        <ShutArcs stroke={shutArcs} ink={ink} spread={eyeSpread} shape={shutShape} />
      ) : eyes ? (
        <>
          <Eye rig={rig} side={-1} skin={skin} ink={ink} spread={eyeSpread} eyeScale={eyeScale} />
          <Eye rig={rig} side={1} skin={skin} ink={ink} spread={eyeSpread} eyeScale={eyeScale} />
        </>
      ) : null}
      <Brow rig={rig} side={-1} ink={ink} spread={eyeSpread} eyeScale={eyeScale} />
      <Brow rig={rig} side={1} ink={ink} spread={eyeSpread} eyeScale={eyeScale} />
      {mouth ? <Mouth rig={rig} ink={ink} /> : null}
    </g>
  );
};

const Blush: React.FC<{ rig: Rig; color: string; strength: number }> = ({
  rig,
  color,
  strength,
}) => {
  const o = Math.min(1, rig.emo.blush * strength);
  if (o <= 0) return null;
  return (
    <g opacity={o * 0.85}>
      <ellipse cx={-FACE.blushX} cy={FACE.blushY} rx={16} ry={10} fill={color} />
      <ellipse cx={FACE.blushX} cy={FACE.blushY} rx={16} ry={10} fill={color} />
    </g>
  );
};

const Eye: React.FC<{
  rig: Rig;
  side: -1 | 1;
  skin: string;
  ink: string;
  spread: number;
  eyeScale: number;
}> = ({ rig, side, skin, ink, spread, eyeScale }) => {
  const { emo, look, lid } = rig;
  const ex = side * FACE.eyeX * spread;
  const ey = FACE.eyeY;
  const rx = FACE.eyeRx * emo.eyeScaleX * eyeScale;
  const ry = FACE.eyeRy * emo.eyeScaleY * eyeScale;
  const pr = FACE.pupilR * emo.pupilScale * eyeScale;
  const px = ex + look.x * (rx - pr - 1.5);
  // The pupil rides down with the lid. Without this the eye finishes a blink
  // as a white crescent with no pupil in it, which reads as eyes rolling back
  // rather than as a blink.
  const py = ey + look.y * (ry - pr - 1.5) + lid * ry * 0.55;

  // Lid: a skin-coloured shutter that comes down over the eye, plus a lash
  // line at its edge. Painting over in body colour (rather than clipping) is
  // deliberate — it needs no per-instance clipPath id, so any number of
  // characters can share the document.
  const lidY = ey - ry + lid * 2 * ry;
  const lidTop = ey - ry - 4;

  return (
    <g>
      <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#ffffff" stroke={ink} strokeWidth={2.6} />
      <circle cx={px} cy={py} r={pr} fill={ink} />
      <circle cx={px - pr * 0.36} cy={py - pr * 0.44} r={pr * 0.36} fill="#ffffff" />
      <circle
        cx={px + pr * 0.36}
        cy={py + pr * 0.42}
        r={pr * 0.18}
        fill="#ffffff"
        opacity={0.75}
      />
      {lid > 0.02 ? (
        <>
          <rect
            x={ex - rx - 4}
            y={lidTop}
            width={rx * 2 + 8}
            height={Math.max(0, lidY - lidTop)}
            fill={skin}
          />
          <path
            d={`M ${ex - rx - 1} ${lidY} Q ${ex} ${lidY + 5 * lid} ${ex + rx + 1} ${lidY}`}
            stroke={ink}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : null}
    </g>
  );
};

/** Bold closed eyes (see FaceProps.shutArcs / shutShape). */
const ShutArcs: React.FC<{ stroke: number; ink: string; spread: number; shape: ShutShape }> = ({
  stroke,
  ink,
  spread,
  shape,
}) => {
  const w = 16;
  const y = FACE.eyeY + 4;
  return (
    <g stroke={ink} strokeWidth={stroke} strokeLinecap="round" fill="none">
      {[-1, 1].map((side) => {
        const x = side * FACE.eyeX * spread;
        if (shape === "squeeze") {
          const tip = x - side * 0.55 * w;
          const back = x + side * 0.65 * w;
          return <path key={side} d={`M ${back} ${y - 10} L ${tip} ${y} L ${back} ${y + 10}`} strokeLinejoin="round" />;
        }
        return shape === "sleep" ? (
          // "u": ends level with the top of a happy arc, dipping to its feet,
          // so it sits well clear of the brows.
          <path key={side} d={`M ${x - w} ${y - 6} Q ${x} ${y + SLEEP_ARC_DIP} ${x + w} ${y - 6}`} />
        ) : (
          <path key={side} d={`M ${x - w} ${y + 5} Q ${x} ${y - SHUT_ARC_LIFT} ${x + w} ${y + 5}`} />
        );
      })}
    </g>
  );
};
const SHUT_ARC_LIFT = 15;
const SLEEP_ARC_DIP = 14;
/** The two closed-eye shapes `shutArcs` can draw. */
export type ShutShape = "happy" | "sleep" | "squeeze";

const Brow: React.FC<{
  rig: Rig;
  side: -1 | 1;
  ink: string;
  spread: number;
  eyeScale: number;
}> = ({ rig, side, ink, spread, eyeScale }) => {
  const { emo } = rig;
  const bx = side * FACE.eyeX * spread;
  // Brows ride above the eye, so a bigger eye pushes them up with it.
  const by = FACE.browY * (0.55 + 0.45 * eyeScale) + emo.browRaise;
  // Mirrored rotation: positive lowers the inner ends (angry), negative
  // raises them (worried). `browAsym` tilts only the character's left brow.
  const angle = -side * emo.browAngle + (side === -1 ? emo.browAsym : 0);
  const w = FACE.browW * eyeScale;
  return (
    <path
      d={`M ${-w / 2} 3 Q 0 -5 ${w / 2} 3`}
      transform={`translate(${bx} ${by}) rotate(${angle})`}
      stroke={ink}
      strokeWidth={8.5 * eyeScale}
      strokeLinecap="round"
      fill="none"
    />
  );
};

const Mouth: React.FC<{ rig: Rig; ink: string }> = ({ rig, ink }) => {
  const { emo, mouth, mouthShape, shapeFade } = rig;
  const w = emo.mouthWidth;
  const curve = emo.mouthCurve;
  const tilt = emo.mouthTilt;
  const y = FACE.mouthY;
  const depth = mouth * 30;

  if (mouthShape === "round") {
    const rx = w * 0.4;
    // `shapeFade` collapses the O towards a line while an emotion is morphing
    // into or out of it, so the swap at the midpoint has nothing to see.
    const ry = w * 0.4 * (0.55 + 0.8 * mouth) * (0.12 + 0.88 * shapeFade);
    return (
      <g transform={`translate(0 ${y + ry * 0.25})`}>
        <ellipse rx={rx} ry={ry} fill={kidTheme.mouthDark} stroke={ink} strokeWidth={5.5} />
        <ellipse
          cy={ry * 0.42}
          rx={rx * 0.6}
          ry={ry * 0.32}
          fill={kidTheme.tongue}
        />
      </g>
    );
  }

  if (mouthShape === "wobble") {
    // A squiggle mouth reads as "nervous" instantly — no other cue needed.
    const n = 4;
    const step = w / n;
    // The squiggle flattens to a straight line as an emotion morphs away from
    // it — that line is the shape both a curve and an O can grow out of.
    const bump = 8 * shapeFade;
    let d = `M ${-w / 2} ${y}`;
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 + step * i;
      d += ` Q ${x0 + step * 0.5} ${y + (i % 2 === 0 ? -bump : bump)} ${x0 + step} ${y}`;
    }
    return <path d={d} stroke={ink} strokeWidth={6} strokeLinecap="round" fill="none" />;
  }

  const upperCtrl = curve * 0.62;
  const lowerCtrl = upperCtrl + depth * 1.45;
  const left = `${-w / 2} ${y + tilt}`;
  const right = `${w / 2} ${y - tilt}`;
  const d =
    `M ${left} Q 0 ${y + upperCtrl} ${right}` +
    ` Q 0 ${y + lowerCtrl} ${left.split(" ")[0]} ${y + tilt} Z`;

  const teethDepth = Math.min(depth * 0.4, 12);
  const showTeeth = mouth > emo.teethAt && teethDepth > 3;
  const tongueR = Math.min(w * 0.26, depth * 0.5);

  return (
    <g>
      <path d={d} fill={kidTheme.mouthDark} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      {mouth > 0.5 && tongueR > 4 ? (
        <ellipse
          cx={0}
          cy={y + upperCtrl * 0.4 + depth * 0.78}
          rx={tongueR}
          ry={tongueR * 0.55}
          fill={kidTheme.tongue}
        />
      ) : null}
      {showTeeth ? (
        <path
          d={
            `M ${-w / 2 + 4} ${y + tilt} Q 0 ${y + upperCtrl} ${w / 2 - 4} ${y - tilt}` +
            ` L ${w / 2 - 4} ${y - tilt + teethDepth}` +
            ` Q 0 ${y + upperCtrl + teethDepth} ${-w / 2 + 4} ${y + tilt + teethDepth} Z`
          }
          fill={kidTheme.teeth}
        />
      ) : null}
    </g>
  );
};

/** Re-exported so a character file needs one import for its types. */
export type { Emotion, EmotionInput, LookDirection, Entrance, Exit };

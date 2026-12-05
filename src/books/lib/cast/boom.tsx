import { Freeze } from "remotion";
import type { ShutShape } from "../../../lib/kid/Character";
import type { Emotion, LookDirection } from "../../../lib/kid/rig";
import { BOOM_NEAR, BOOM_R, Boom } from "../../../videos/storm/scenes/Boom";
import { stillFrame } from "../cast";
import { Posture, rigGeometry, rigY, shutEyes, type CastAdapter, type Place } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Boom, the thunder (stands; (x, y) is under his feet).
//
// In the episode his size AND softness both follow `distance`. In a book the
// two are separate: `scale` is his size on the page (any number; at scale 1
// his body is ~150 px across), `soft` is 0 (near: crisp ink outline, rings
// close) .. 1 (far: no outline, feathered edge, wide pale rings).
//
// Options: emotion, look, soft, rings (0.25..1 ring strength — never none),
// burst (0..1: the "Present!" ring burst, 0 = none, small = just fired;
// the burst rings are white, so they show on the night page only),
// heading (degrees his rings trail away from; default 180 = he faces left,
// rings behind on the right), puff (proud swell 0..1), face (false = rumble
// with no face), shut, lean, slump, quiet.
// Cannot: point, wave or hold anything (no arms), turn his back, walk
// faster (no speed), drop his rings entirely.

export type BoomPose = Place & {
  emotion: Emotion;
  look?: LookDirection;
  soft?: number;
  rings?: number;
  burst?: number;
  heading?: number;
  puff?: number;
  face?: boolean;
  shut?: boolean;
  shutShape?: ShutShape;
};

const PHASE = 1.9;
/** Body radius at distance 0 (books always draw him at the source size). */
const R = BOOM_R * BOOM_NEAR;
/** 900 box, centred on the body; feet at 0.9R + foot radius. */
const BOX = { halfH: 450, ground: R * 1.02 } as const;
const FACE_SIZE = 1.55 * BOOM_NEAR;

const geom = rigGeometry<BoomPose>(
  BOX,
  (p) => ({
    mouth: { x: 0, y: R * 0.02 + 30 * FACE_SIZE },
    hull: { cx: 0, cy: 0, rx: R * 1.08, ry: R * 1.02 },
    body: { x0: -R * 1.16, y0: -R * 1.1, x1: R * 1.16, y1: R * 1.02 },
    top: { x: 0, y: -R },
  }),
  30,
  FACE_SIZE,
);

export const BOOM: CastAdapter<BoomPose> = {
  name: "Boom",
  tint: "#e5e0ec",
  ...geom,
  Draw: ({ pose, speaking: talk }) => {
    const speaking = talk && !pose.quiet;
    const f = stillFrame(PHASE, speaking);
    return (
      <Posture p={pose}>
        <Freeze frame={f}>
          <Boom
            x={pose.x}
            y={rigY(BOX, pose)}
            scale={pose.scale}
            emotion={pose.emotion}
            look={pose.look ?? "camera"}
            speaking={speaking}
            distance={0}
            softness={pose.soft ?? 0}
            rings={pose.rings}
            heading={pose.heading}
            puff={pose.puff}
            face={pose.face}
            burstAt={pose.burst ? f - Math.round(Math.min(1, pose.burst) * 20) : undefined}
            lids={pose.shut ? 1 : undefined}
            {...shutEyes(pose, FACE_SIZE)}
            phase={PHASE}
            idle={0}
            eyeLife={0}
          />
        </Freeze>
      </Posture>
    );
  },
  sheet: ({ x, ground }) => {
    const at = { x, y: ground, scale: 1.15 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "happy, talking", pose: { ...at, emotion: "happy" }, speaking: true },
      { label: "soft 0.5", pose: { ...at, emotion: "happy", soft: 0.5 } },
      { label: "soft 1 (far)", pose: { ...at, emotion: "happy", soft: 1 } },
      { label: "burst 0.1 (PRESENT!)", pose: { ...at, emotion: "excited", burst: 0.1 } },
      { label: "rings 0.25, heading 0", pose: { ...at, emotion: "proud", rings: 0.25, heading: 0 } },
      { label: "puff 1", pose: { ...at, emotion: "proud", puff: 1 } },
      { label: "shut", pose: { ...at, emotion: "happy", shut: true } },
      { label: "lean 15 (leans in)", pose: { ...at, emotion: "happy", lean: 15 } },
      { label: "scale 0.5, soft 1", pose: { ...at, scale: 0.5, emotion: "happy", soft: 1 } },
    ];
  },
};

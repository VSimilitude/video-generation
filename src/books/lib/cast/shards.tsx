import { Freeze } from "remotion";
import { RayShard, SPECTRUM } from "../../../lib/kid/characters/Ray";
import type { Emotion, LookDirection } from "../../../lib/kid/rig";
import { SEVEN, VIOLET_AMP, YELLOW_WAVE, type ShardName } from "../../../lib/kid/shards";
import { stillFrame } from "../cast";
import { PageSvg } from "../frame";
import { ShakeLines, SpeedStreaks } from "../motion";
import { Posture, ellipseToPage, localToPage, rigGeometry, rigY, type CastAdapter, type Place } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// The seven colour shards from episode 3 — one adapter each (RED … VIOLET),
// all from this one file because they are one body in seven colours. Each
// stands with the bottom of its wave ribbon on (x, y).
//
// Options (all seven): emotion (default happy), look, arms (tiny arms; on
// for Yellow, off for the rest), wave (raise and flap both arms, 0..1),
// shake (0..1: shake lines round him, the "going slow is hard" look),
// lean, slump, shut, quiet, flip.
// Per colour, from the episode's identity table:
//   Yellow  arms up waving by default (his signature).
//   Green   sit (0..1): sits down — squashed onto the ground, face lower.
//           (The episode sinks him 52 units into the grass; on a book's
//           ground line that read as a hole, so the book squashes instead.)
//   Blue    speed (0..1) with dir (1 = moving right): leans into the move
//           and trails speed streaks; `streak: true` adds a blue smear
//           behind him (the "blue streak" look).
//   Violet  vibrates in place: his ghost copies are always on (vibrate
//           0..1; 0 turns them off). Canon: Violet never speaks.
// Cannot: walk (no legs — a "walking" shard is a still shard), point,
// turn their backs, sit except Green (anyone can be given `sit`, but only
// Green's is canon).

export type ShardPose = Place & {
  emotion?: Emotion;
  look?: LookDirection;
  arms?: boolean;
  wave?: number;
  sit?: number;
  speed?: number;
  dir?: 1 | -1;
  streak?: boolean;
  vibrate?: number;
  shake?: number;
  shut?: boolean;
  flip?: boolean;
};

const BOX = { halfH: 100, ground: 92 } as const;
/** How much a full sit squashes the body (book only; see Green above). */
const SIT_SQUASH = 0.3;
const FACE_SIZE = 0.9;
const CYCLES = [1, 1.5, 2.1, 2.9, 4, 5.4, 7.2];

/** The face's height in the frozen frame (RayShard: faceY = -70 + 0.5·yAt(0, t)). */
function faceY(i: number, frame: number): number {
  const lam = (2 * 94) / CYCLES[i];
  const hz = 46 / lam;
  const amp = Math.min(28, lam * 0.75);
  const t = frame / 30 + SEVEN[i].phase * 1.7;
  return -70 + 0.5 * amp * 0.55 * Math.sin(-2 * Math.PI * hz * t);
}

/** Sitting and speed fold into the plain placement. */
function placed(who: ShardName, p: ShardPose): ShardPose {
  const sit = p.sit ?? 0;
  const speed = who === "blue" || p.speed ? p.speed ?? 0 : 0;
  return {
    ...p,
    slump: sit ? (p.slump ?? 1) * (1 - SIT_SQUASH * sit) : p.slump,
    lean: (p.lean ?? 0) + speed * 14 * (p.dir ?? 1),
  };
}

function makeShardAdapter(who: ShardName, tint: string): CastAdapter<ShardPose> {
  const id = SEVEN.find((s) => s.who === who)!;
  const i = id.i;
  const frameOf = (speaking: boolean) => stillFrame(id.phase, speaking);
  const geom = rigGeometry<ShardPose>(
    BOX,
    (p) => {
      const fy = faceY(i, frameOf(false));
      return {
        mouth: { x: 0, y: fy + 30 * FACE_SIZE },
        hull: { cx: 0, cy: fy + 30, rx: 98, ry: 100 },
        body: { x0: -104, y0: fy - 62, x1: 104, y1: 92 },
        top: { x: 0, y: fy - 56 },
        flip: p.flip,
      };
    },
    40,
  );
  const wrap = <T,>(f: (p: ShardPose) => T) => (p: ShardPose) => f(placed(who, p));
  return {
    name: SPECTRUM[i].name,
    tint,
    mouth: wrap(geom.mouth),
    hull: wrap(geom.hull),
    body: wrap(geom.body),
    top: wrap(geom.top),
    gap: geom.gap,
    Draw: ({ pose: raw, speaking: talk }) => {
      const pose = placed(who, raw);
      const speaking = talk && !pose.quiet;
      const speed = pose.speed ?? 0;
      const dir = pose.dir ?? 1;
      const hull = ellipseToPage(BOX, pose, { cx: 0, cy: -20, rx: 100, ry: 90 });
      const face = localToPage(BOX, pose, { x: 0, y: faceY(i, frameOf(speaking)) });
      const tail = 430 * pose.scale * Math.max(speed, 0.6);
      const fr = 50 * pose.scale;
      const vib = who === "violet" ? pose.vibrate ?? 1 : pose.vibrate ?? 0;
      const yellow = who === "yellow";
      return (
        <>
          {speed > 0 || pose.streak ? (
            <PageSvg>
              {pose.streak ? (
                // The streak: his colour tapering away behind him from the
                // face to a point, the face at its front.
                <path
                  d={`M ${face.x} ${face.y - fr} Q ${face.x - dir * tail * 0.5} ${face.y - fr * 0.7} ${face.x - dir * tail} ${face.y + fr * 0.6} Q ${face.x - dir * tail * 0.5} ${face.y + fr * 1.9} ${face.x} ${face.y + fr * 1.6} Z`}
                  fill={SPECTRUM[i].light}
                  opacity={0.55}
                />
              ) : null}
              {speed > 0 ? (
                <SpeedStreaks
                  x={hull.cx - dir * (hull.rx + 20)}
                  y={hull.cy}
                  dir={dir}
                  length={260 * pose.scale * speed + 60}
                  spread={hull.ry * 1.5}
                  count={4}
                  width={Math.max(5, 10 * pose.scale)}
                  color={SPECTRUM[i].deep}
                />
              ) : null}
            </PageSvg>
          ) : null}
          {pose.shake ? (
            <PageSvg>
              <ShakeLines {...hull} pairs={pose.shake > 0.5 ? 3 : 2} width={Math.max(5, 8 * pose.scale)} />
            </PageSvg>
          ) : null}
          <Posture p={pose}>
            <Freeze frame={frameOf(speaking)}>
              <RayShard
                color={i}
                x={pose.x}
                y={rigY(BOX, pose)}
                scale={pose.scale}
                phase={id.phase}
                emotion={pose.emotion ?? "happy"}
                look={pose.look ?? "camera"}
                speaking={speaking}
                arms={pose.arms ?? (yellow || pose.wave !== undefined)}
                pose={yellow || pose.wave ? "wave" : "rest"}
                wave={pose.wave ?? YELLOW_WAVE}
                smear={vib > 0 ? { dx: VIOLET_AMP * 0.85 * vib, dy: VIOLET_AMP * 0.24 * vib } : undefined}
                flip={pose.flip}
                lids={pose.shut ? 1 : undefined}
                idle={0}
                eyeLife={0}
              />
            </Freeze>
          </Posture>
        </>
      );
    },
    sheet: ({ x, ground }) => {
      const at = { x, y: ground, scale: 1.25 };
      const base = [
        ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } as ShardPose })),
        { label: "happy, talking", pose: { ...at } as ShardPose, speaking: true },
        { label: "arms (rest)", pose: { ...at, arms: true } as ShardPose },
        { label: "wave 1", pose: { ...at, wave: 1 } as ShardPose },
        { label: "shake 1 (scared)", pose: { ...at, emotion: "scared", shake: 1 } as ShardPose },
        { label: "shut", pose: { ...at, shut: true } as ShardPose },
        { label: "look left", pose: { ...at, emotion: "neutral", look: "left" } as ShardPose },
      ];
      const own: { label: string; pose: ShardPose; speaking?: boolean }[] =
        who === "green"
          ? [
              { label: "sit 1", pose: { ...at, sit: 1 } },
              { label: "sit 1, happy talking", pose: { ...at, sit: 1 }, speaking: true },
            ]
          : who === "blue"
            ? [
                { label: "speed 0.5 dir 1", pose: { ...at, emotion: "excited", speed: 0.5 } },
                { label: "speed 1 + streak", pose: { ...at, emotion: "excited", speed: 1, streak: true } },
                { label: "speed 1 dir -1", pose: { ...at, emotion: "excited", speed: 1, dir: -1 } },
              ]
            : who === "violet"
              ? [{ label: "vibrate 0 (still)", pose: { ...at, vibrate: 0 } }]
              : who === "yellow"
                ? [{ label: "arms false", pose: { ...at, arms: false } }]
                : [];
      return [...base, ...own];
    },
  };
}

export const RED = makeShardAdapter("red", "#ffe1dd");
export const ORANGE = makeShardAdapter("orange", "#ffe9d1");
export const YELLOW = makeShardAdapter("yellow", "#fff6c9");
export const GREEN = makeShardAdapter("green", "#ddf3de");
export const BLUE = makeShardAdapter("blue", "#d9ecfb");
export const INDIGO = makeShardAdapter("indigo", "#e2e3f8");
export const VIOLET = makeShardAdapter("violet", "#efe3ff");

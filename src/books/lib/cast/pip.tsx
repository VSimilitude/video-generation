import { Freeze } from "remotion";
import { Pip, pipCrownLocal, pipFaceLocal, type PipState } from "../../../lib/kid/characters/Pip";
import type { ShutShape } from "../../../lib/kid/Character";
import type { Emotion, LookDirection } from "../../../lib/kid/rig";
import { stillFrame } from "../cast";
import { mouthBelow, rigGeometry, rigY, shutEyes, type CastAdapter, type Place } from "./core";
import { ALL_EMOTIONS } from "./sheets";

// Pip, the dandelion (stands; (x, y) is where her root meets the ground).
//
// Options: state (seed | planted | sprout | leaf | young — default young),
// emotion (default skeptical: her resting face), look, lean (degrees about
// her root, + toward camera-right: her ONLY gesture), point (the top leaf
// raised, degrees above horizontal; leaf and young states only) with
// pointSide, tremble (0..1, a frozen shiver), fluff (override the ruff),
// shut, quiet.
// Cannot: move along the ground, have arms, point except with the leaf (and
// not at all before `leaf`), bend her fluff away from something separately
// from the lean (lean her instead).

export type PipPose = Omit<Place, "slump"> & {
  state?: PipState;
  emotion?: Emotion;
  look?: LookDirection;
  point?: number;
  pointSide?: "left" | "right";
  tremble?: number;
  fluff?: number;
  shut?: boolean;
  /** Override the shut-eye shape (default happy "^ ^"; see core shutEyes). */
  shutShape?: ShutShape;
  /**
   * Ink round her white fluff, 0..1 (default 0 = none, the rig as drawn).
   * Her strands are paper-white and vanish on cream paper; this rings every
   * shape of her with a thin warm-brown edge (a CSS drop-shadow at zero
   * offset), which reads as an outline on the strands and is lost under the
   * ink everywhere else. Values above 1 (up to 2) ring her stronger: a
   * darker edge, wider, three passes (reads on a phone at book scale).
   */
  fluffInk?: number;
};

const PHASE = 5.1;
/** Box 460, root at the box floor. */
const BOX = { halfH: 230, ground: 230 } as const;
const FACE_SIZE = 1.32;
const POD = { rx: 104, ry: 84 };

const geom = rigGeometry<PipPose>(
  BOX,
  (p) => {
    const state = p.state ?? "young";
    const face = pipFaceLocal(state);
    const pod = face + 12;
    const crown = pipCrownLocal(state);
    const wide = state === "seed" ? 160 : state === "young" ? 175 : 125;
    return {
      mouth: mouthBelow({ x: 0, y: face }, FACE_SIZE),
      // The tail stops at the pod (and the fluff when it is open).
      hull:
        state === "seed"
          ? { cx: 0, cy: (crown + pod + POD.ry) / 2, rx: 150, ry: (pod + POD.ry - crown) / 2 + 6 }
          : { cx: 0, cy: pod - 6, rx: POD.rx + 8, ry: POD.ry + 16 },
      body: { x0: -wide, y0: crown, x1: wide, y1: 230 },
      top: { x: 0, y: crown },
    };
  },
  50,
  FACE_SIZE,
);

export const PIP: CastAdapter<PipPose> = {
  name: "Pip",
  tint: "#f8ecd0",
  ...geom,
  Draw: ({ pose, speaking: talk }) => {
    const speaking = talk && !pose.quiet;
    const ink = Math.max(0, Math.min(2, pose.fluffInk ?? 0));
    const rig = (
      <Freeze frame={stillFrame(PHASE, speaking)}>
        <Pip
          x={pose.x}
          y={rigY(BOX, pose)}
          scale={pose.scale}
          state={pose.state ?? "young"}
          emotion={pose.emotion ?? "skeptical"}
          look={pose.look ?? "camera"}
          speaking={speaking}
          lean={pose.lean}
          point={pose.point}
          pointSide={pose.pointSide}
          tremble={pose.tremble}
          fluff={pose.fluff}
          lids={pose.shut ? 1 : undefined}
          {...shutEyes(pose, FACE_SIZE)}
          phase={PHASE}
          idle={0}
          eyeLife={0}
        />
      </Freeze>
    );
    if (!ink) return rig;
    const strong = Math.max(0, ink - 1);
    const edge = strong
      ? `rgba(${Math.round(150 - 30 * strong)}, ${Math.round(112 - 26 * strong)}, ${Math.round(52 - 14 * strong)}, 0.95)`
      : `rgba(150, 112, 52, ${(0.95 * ink).toFixed(2)})`;
    const w = Math.max(1.2, 1.6 * pose.scale) * (1 + 0.5 * strong);
    const extra = strong ? ` drop-shadow(0 0 ${(w * 0.35).toFixed(2)}px ${edge})` : "";
    return (
      <div style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 ${w}px ${edge}) drop-shadow(0 0 ${w * 0.5}px ${edge})${extra}` }}>
        {rig}
      </div>
    );
  },
  sheet: ({ x, ground }) => {
    const at = { x, y: ground, scale: 0.62 };
    return [
      ...ALL_EMOTIONS.map((e) => ({ label: e, pose: { ...at, emotion: e } })),
      { label: "skeptical, talking", pose: { ...at }, speaking: true },
      ...(["seed", "planted", "sprout", "leaf"] as const).map((s) => ({ label: `state: ${s}`, pose: { ...at, state: s } })),
      { label: "lean -15 (look left)", pose: { ...at, lean: -15, look: "left" as const } },
      { label: "lean 15", pose: { ...at, lean: 15, look: "right" as const } },
      { label: "point 40 right", pose: { ...at, emotion: "proud" as const, point: 40 } },
      { label: "point 10 left", pose: { ...at, point: 10, pointSide: "left" as const } },
      { label: "shut (counting)", pose: { ...at, emotion: "neutral" as const, shut: true } },
      { label: "shut, skeptical", pose: { ...at, shut: true } },
      { label: "look up", pose: { ...at, emotion: "neutral" as const, look: "up" as const } },
    ];
  },
};

import { Freeze } from "remotion";
import { FLASH_FRAMES, Flash } from "../../../videos/storm/scenes/Flash";
import type { Rect } from "../frame";
import type { CastAdapter, Ellipse, Place, Pt } from "./core";

// Flash, the lightning: one fixed zig-zag with two tiny eyes at its first
// kink. (x, y) is where the bolt starts (the cloud end), `to` where it ends;
// `scale` is the stroke weight (1 = a far bolt; 0.4 is a small zig).
//
// Options: to, mirror (the zig the other way round), flicker (0..5, which of
// her six frames: 0 brightest, 2 and 5 dim).
// Cannot: speak (no mouth: canon, she never talks — a bubble's tail aims at
// her eyes if a book insists), show any emotion (eyes only), hit anything
// (end her in the sky or the sea), change shape (only length and angle).

export type FlashPose = Place & { to: Pt; mirror?: boolean; flicker?: number };

const ZIG: Array<[number, number]> = [
  [0, 0],
  [0.14, 0.085],
  [0.27, -0.045],
  [0.43, 0.1],
  [0.58, -0.035],
  [0.76, 0.085],
  [0.9, -0.02],
  [1, 0.01],
];

/** The same arithmetic as Flash.tsx: bolt points and the eyes' centre. */
function shape(p: FlashPose) {
  const dx = p.to.x - p.x;
  const dy = p.to.y - p.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy * (p.mirror ? -1 : 1);
  const ny = ux * (p.mirror ? -1 : 1);
  const pts = ZIG.map(([t, n]) => ({ x: p.x + dx * t + nx * n * len, y: p.y + dy * t + ny * n * len }));
  const eyeR = Math.max(9, Math.min(15, len * 0.022)) * p.scale;
  const eyes = { x: pts[1].x + nx * eyeR * 1.6, y: pts[1].y + ny * eyeR * 1.6 };
  return { pts, eyeR, eyes };
}

const hull = (p: FlashPose): Ellipse => {
  const { eyes, eyeR } = shape(p);
  return { cx: eyes.x, cy: eyes.y, rx: eyeR * 3.2, ry: eyeR * 3.2 };
};

const body = (p: FlashPose): Rect => {
  const { pts } = shape(p);
  const pad = 26 * p.scale;
  return {
    x0: Math.min(...pts.map((q) => q.x)) - pad,
    y0: Math.min(...pts.map((q) => q.y)) - pad,
    x1: Math.max(...pts.map((q) => q.x)) + pad,
    y1: Math.max(...pts.map((q) => q.y)) + pad,
  };
};

const AT = 4;

export const FLASH: CastAdapter<FlashPose> = {
  name: "Flash",
  tint: "#eef5ff",
  mouth: (p) => shape(p).eyes,
  hull,
  body,
  top: (p) => ({ x: p.x, y: p.y }),
  gap: (p) => 30 * p.scale,
  Draw: ({ pose }) => (
    <Freeze frame={AT + Math.max(0, Math.min(FLASH_FRAMES - 1, Math.round(pose.flicker ?? 0)))}>
      <Flash at={AT} from={{ x: pose.x, y: pose.y }} to={pose.to} weight={pose.scale} mirror={pose.mirror} />
    </Freeze>
  ),
  sheet: ({ x, mid }) => [
    { label: "down, weight 1", pose: { x: x - 60, y: mid - 150, scale: 1, to: { x: x + 40, y: mid + 150 } } },
    { label: "mirror", pose: { x: x - 60, y: mid - 150, scale: 1, to: { x: x + 40, y: mid + 150 }, mirror: true } },
    { label: "sideways, weight 0.6", pose: { x: x - 160, y: mid - 40, scale: 0.6, to: { x: x + 160, y: mid + 20 } } },
    { label: "small zig 0.4", pose: { x: x - 30, y: mid - 70, scale: 0.4, to: { x: x + 20, y: mid + 60 } } },
    { label: "flicker 2 (dim)", pose: { x: x - 60, y: mid - 150, scale: 1, to: { x: x + 40, y: mid + 150 }, flicker: 2 } },
  ],
};

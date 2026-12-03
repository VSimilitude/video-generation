import { PageSvg } from "../frame";
import { Raindrop } from "../props";
import type { CastAdapter, Place } from "./core";

// A plain raindrop with two dot eyes — an extra, not Drip. Put as many on a
// page as you like; give each its own id: on(DROP, pose, { id: "Drop 2" }).
// (x, y) is the bottom of the drop. Options: tilt (degrees), streak (a fall
// line above it), lean (= tilt).
// Cannot: show any emotion, open a mouth, have arms. A bubble tail aims at
// the middle of its face.

export type DropPose = Place & { tilt?: number; streak?: boolean };

/** Raindrop local units: tip -30, bottom 28, eyes at 6. */
const local = (p: DropPose, lx: number, ly: number) => {
  const a = (((p.tilt ?? 0) + (p.lean ?? 0)) * Math.PI) / 180;
  const y = ly - 28;
  return {
    x: p.x + (lx * Math.cos(a) - y * Math.sin(a)) * p.scale,
    y: p.y + (lx * Math.sin(a) + y * Math.cos(a)) * p.scale,
  };
};

export const DROP: CastAdapter<DropPose> = {
  name: "Drop",
  tint: "#e4f5fc",
  mouth: (p) => local(p, 0, 12),
  hull: (p) => {
    const c = local(p, 0, 4);
    return { cx: c.x, cy: c.y, rx: 24 * p.scale, ry: 30 * p.scale };
  },
  body: (p) => {
    const c = local(p, 0, 0);
    const r = 34 * p.scale;
    return { x0: c.x - r, y0: c.y - r, x1: c.x + r, y1: c.y + r };
  },
  top: (p) => local(p, 0, -32),
  gap: (p) => 14 * p.scale,
  Draw: ({ pose }) => {
    const c = local(pose, 0, 0);
    return (
      <PageSvg>
        <Raindrop x={c.x} y={c.y} s={pose.scale} tilt={(pose.tilt ?? 0) + (pose.lean ?? 0)} streak={pose.streak ?? false} />
      </PageSvg>
    );
  },
  sheet: ({ x, ground }) => [
    { label: "scale 2.5", pose: { x, y: ground, scale: 2.5 } },
    { label: "scale 2.5, talking (no mouth)", pose: { x, y: ground, scale: 2.5 }, speaking: true },
    { label: "tilt 20, streak", pose: { x, y: ground - 60, scale: 2.5, tilt: 20, streak: true } },
  ],
};

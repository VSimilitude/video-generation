import React from "react";
import type { ShutShape } from "../../../lib/kid/Character";
import type { Rect } from "../frame";

// The open cast: what a page needs to know about any character it draws.
//
// A page takes a list of `CastEntry`s, each one a character kind (an
// `CastAdapter`) in one pose. The adapter supplies everything the page and its
// bubbles need — the frozen drawing, the mouth (where a bubble tail aims), a
// hull (the outline a tail stops at), a body box (overlap warnings), the top
// of the head (for z marks and shock marks), and the speaker's bubble tint —
// so the page itself never names a character. Adding a character is a new
// file in this folder (and one line in ./index.ts for the cast sheet).

export type Pt = { x: number; y: number };
export type Ellipse = { cx: number; cy: number; rx: number; ry: number };

/**
 * Placement shared by every adapter. A ground character (Drip, Rock, Pip, a
 * shard, Boom, a drop) stands with its feet at (x, y); a floating one (Sunny,
 * Cloudia, Puff) has its centre at (x, y). `lean` tips the whole body about
 * that point (degrees, + leans right); `slump` squashes it (sy, sx = 2 - sy).
 */
export type Place = {
  x: number;
  y: number;
  scale: number;
  lean?: number;
  slump?: number;
  /**
   * Keep the mouth shut even on this character's own line, so the emotion's
   * own mouth shows (a talking mouth reads as a smile on most faces). The
   * bubble tail still names the speaker.
   */
  quiet?: boolean;
};

/**
 * Where a character's face is, in the rig's own face units (Character.tsx
 * FACE): `c` is the face centre on the page and `s` the page px of one face
 * unit. Eyes sit at c + (±23·spread·s, −8·s) with radius ~19·s, the mouth at
 * c + (0, 30·s), the cheeks (blush) at c + (±45·s, 20·s). Bubble tails aim
 * beside the mouth from this (bubble.tsx `tailTip`), and the page warns when
 * a tail lands above the eyes or crosses them.
 */
export type FaceSpot = { c: Pt; s: number; spread?: number };

/** A face whose mouth (page px) is 30 face units below its centre. */
export function faceAbove(mouth: Pt, s: number, spread?: number): FaceSpot {
  return { c: { x: mouth.x, y: mouth.y - 30 * s }, s, spread };
}

export type CastAdapter<P extends Place = Place> = {
  /** Default speaker name (book.json `who`, bubble `who`). */
  name: string;
  /** Pale bubble fill for this speaker. */
  tint: string;
  mouth: (p: P) => Pt;
  /**
   * The face, for aiming tails beside the mouth. Omit for a speaker with no
   * face (a drop, Flash, a shadow): its tail stops where the line to `mouth`
   * meets `hull`, as before.
   */
  face?: (p: P) => FaceSpot | undefined;
  hull: (p: P) => Ellipse;
  body: (p: P) => Rect;
  /** Top of the head, for z marks / shock marks (page px). */
  top: (p: P) => Pt;
  /** Fallback distance a tail stops short of the mouth (no hull crossing). */
  gap: (p: P) => number;
  Draw: React.FC<{ pose: P; speaking: boolean }>;
  /** The cast sheet: every option, labelled. `cell` is the cell's anchor. */
  sheet: (cell: SheetCell) => SheetVariant<P>[];
};

/** Cast sheet cell: x centre, ground line, middle of the cell. */
export type SheetCell = { x: number; ground: number; mid: number };
export type SheetVariant<P> = { label: string; pose: P; speaking?: boolean };

/** One character on one page. */
export type CastEntry = {
  /** What bubbles call this character (`BubbleSpec.who`). Unique on a page. */
  id: string;
  /** Speaker name for book.json. */
  name: string;
  tint: string;
  adapter: CastAdapter<any>;
  pose: Place;
};

/**
 * Put a character on the page:
 *
 *   on(DRIP, { x: 190, y: GROUND_Y, scale: 0.72, emotion: "happy" })
 *   on(DROP, { x: 600, y: 700, scale: 1.4 }, { id: "Drop 2", name: "Droppy" })
 *
 * `id` defaults to the adapter's name — give each one its own when the same
 * kind is on a page more than once. `tint` overrides the bubble colour.
 */
export function on<P extends Place>(
  adapter: CastAdapter<P>,
  pose: P,
  opts: { id?: string; name?: string; tint?: string } = {},
): CastEntry {
  const id = opts.id ?? adapter.name;
  return { id, name: opts.name ?? opts.id ?? adapter.name, tint: opts.tint ?? adapter.tint, adapter, pose };
}

// --- geometry for CharacterFrame rigs ---------------------------------------

/**
 * A rig's SVG box: its half height (CharacterFrame scales about the box's
 * bottom-centre) and the local y that sits on (x, y) — the feet for a ground
 * character, 0 (the centre) for a floating one.
 */
export type RigBox = { halfH: number; ground: number };

/** The `y` to hand the rig so local `ground` lands on the page's y. */
export function rigY(box: RigBox, p: Place): number {
  return p.y - box.halfH - (box.ground - box.halfH) * p.scale;
}

/** Local point -> page point, including lean and slump about (x, y). */
export function localToPage(box: RigBox, p: Place, local: Pt, flip = false): Pt {
  const cy = rigY(box, p);
  const bottom = cy + box.halfH;
  const slump = p.slump ?? 1;
  let x = p.x + (flip ? -local.x : local.x) * p.scale * (2 - slump);
  let y = bottom + (local.y - box.halfH) * p.scale;
  y = p.y + (y - p.y) * slump;
  if (p.lean) {
    const a = (p.lean * Math.PI) / 180;
    const dx = x - p.x;
    const dy = y - p.y;
    x = p.x + dx * Math.cos(a) - dy * Math.sin(a);
    y = p.y + dx * Math.sin(a) + dy * Math.cos(a);
  }
  return { x, y };
}

export function ellipseToPage(box: RigBox, p: Place, e: Ellipse, flip = false): Ellipse {
  const c = localToPage(box, p, { x: e.cx, y: e.cy }, flip);
  const slump = p.slump ?? 1;
  return { cx: c.x, cy: c.y, rx: e.rx * p.scale * (2 - slump), ry: e.ry * p.scale * slump };
}

export function rectToPage(box: RigBox, p: Place, r: Rect, flip = false): Rect {
  const pts = [
    localToPage(box, p, { x: r.x0, y: r.y0 }, flip),
    localToPage(box, p, { x: r.x1, y: r.y0 }, flip),
    localToPage(box, p, { x: r.x0, y: r.y1 }, flip),
    localToPage(box, p, { x: r.x1, y: r.y1 }, flip),
  ];
  return {
    x0: Math.min(...pts.map((q) => q.x)),
    y0: Math.min(...pts.map((q) => q.y)),
    x1: Math.max(...pts.map((q) => q.x)),
    y1: Math.max(...pts.map((q) => q.y)),
  };
}

/** Lean / slump wrapper about (x, y), for rigs that have no lean of their own. */
export const Posture: React.FC<{ p: Place; children: React.ReactNode }> = ({ p, children }) => {
  if (!p.lean && !p.slump) return <>{children}</>;
  const slump = p.slump ?? 1;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${p.x}px ${p.y}px`,
        transform: `rotate(${p.lean ?? 0}deg) scale(${2 - slump}, ${slump})`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * The usual five geometry functions from a box and local shapes. `face` is
 * the face centre and `faceSize` the Face `size`: the mouth is 30 face units
 * below the centre (Character.tsx FACE.mouthY).
 */
export function rigGeometry<P extends Place>(
  box: RigBox,
  local: (p: P) => { mouth: Pt; hull: Ellipse; body: Rect; top: Pt; flip?: boolean; faceSize?: number },
  gap = 60,
  /** The rig's Face `size` in local units (or `faceSize` from `local`): adds `face`. */
  faceSize?: number,
) {
  return {
    mouth: (p: P) => {
      const l = local(p);
      return localToPage(box, p, l.mouth, l.flip);
    },
    face: (p: P): FaceSpot | undefined => {
      const l = local(p);
      const size = l.faceSize ?? faceSize;
      if (size === undefined) return undefined;
      return faceAbove(localToPage(box, p, l.mouth, l.flip), size * p.scale);
    },
    hull: (p: P) => {
      const l = local(p);
      return ellipseToPage(box, p, l.hull, l.flip);
    },
    body: (p: P) => {
      const l = local(p);
      return rectToPage(box, p, l.body, l.flip);
    },
    top: (p: P) => {
      const l = local(p);
      return localToPage(box, p, l.top, l.flip);
    },
    gap: (p: P) => gap * p.scale,
  };
}

/** Face mouth in local units, from the Face centre and size. */
export const mouthBelow = (face: Pt, size: number): Pt => ({ x: face.x, y: face.y + 30 * size });

/**
 * Wake states the sleepers share (Drip, Rock, Cloudia):
 *   asleep    eyes shut (Rock's always are); pair with SleepZs at `top`.
 *   startled  a hop off the ground (or up, floating) — pair with emotion
 *             `amazed` or `scared` and ShockMarks at `top`.
 */
export type Wake = "asleep" | "startled";

/**
 * Shut eyes in the books are bold arcs, never the rig's lidded close (a
 * hairline lash under the brows that reads as "no eyes" on a phone).
 *
 * `shutEyes(p, faceSize)` gives the rig props: `shutArcs` (stroke in face
 * units: SHUT_FACE_UNITS — close to the brows' weight, so the arcs read as
 * eyes and not as a second, fainter pair of brows — and never under
 * SHUT_MIN_PX on the page) and `shutShape`. The shape follows the meaning:
 * `asleep` (or `shutShape: "sleep"`) = "u u", peaceful; shut and `scared` =
 * "> <", screwed shut in fright (a "^" under raised worried brows reads as a
 * second pair of brows); any other shut = "^ ^", counting / blissful /
 * squeezed with glee. Not shut = undefined (open eyes).
 * Puff keeps his own, slightly thinner stroke (cast/puff.tsx).
 */
export type ShutPose = { scale: number; emotion?: string; shut?: boolean; wake?: Wake; shutShape?: ShutShape };
export const SHUT_FACE_UNITS = 8;
export const SHUT_MIN_PX = 5;
export function shutEyes(
  p: ShutPose,
  faceSize: number,
): { shutArcs?: number; shutShape?: ShutShape } {
  const asleep = p.wake === "asleep";
  if (!p.shut && !asleep) return {};
  return {
    shutArcs: Math.max(SHUT_FACE_UNITS, SHUT_MIN_PX / (p.scale * faceSize)),
    shutShape: p.shutShape ?? (asleep ? "sleep" : p.emotion === "scared" ? "squeeze" : "happy"),
  };
}

/** How far a startled character hops, as a fraction of its local height. */
export const STARTLE_HOP = 0.16;

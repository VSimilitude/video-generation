import React from "react";
import { BOOK_WEIGHT_BOLD } from "./frame";
import { BookBubble, TAIL_WARN_PX, chooseSide, faceEyes, layoutBubble, measure, tailHitsEyes, tailLength, tailShape, tailTip, type BubbleLayout } from "./bubble";
import type { CloudiaPose, DripPose, RockPose, SunnyPose } from "./cast";
import { on, type CastEntry, type Ellipse, type FaceSpot, type Pt } from "./cast/core";
import { CLOUDIA } from "./cast/cloudia";
import { DRIP } from "./cast/drip";
import { ROCK } from "./cast/rock";
import { SUNNY } from "./cast/sunny";
import { BookFontGate, MIN_TEXT, PAGE_H, PAGE_W, PageFrame, PageSvg, SAFE, rectsOverlap, type Rect } from "./frame";
import { SoundWord } from "./props";

// One book page: paper, whatever props the book draws, the cast, then the
// bubbles on top. Bubble rectangles are worked out first so props (rain,
// rays) can stay out of them, and the page warns in the browser console when
// a bubble overlaps a body, another bubble or the safe margin — the render
// script prints those warnings.
//
// The cast is a list of `CastEntry`s (`on(ADAPTER, pose)`, see cast/core.tsx):
// any characters, any number of each. Book 1's `{ drip, rock, sunny,
// cloudia }` object still works and draws exactly as before.

export type BubbleSpec = {
  /** The speaker's cast id (its adapter name unless `on(…, { id })` set one). */
  who: string;
  /** Exact words, with "\n" for the line breaks. */
  text: string;
  /** Bubble centre. */
  x: number;
  y: number;
  /** Text size in px (body >= 64). */
  size: number;
  /** A dotted outline (e.g. hidden Puff). */
  dashed?: boolean;
  /** Aim the tail here instead of at the speaker (an off-page speaker). */
  tailTo?: Pt;
  /** No tail at all. */
  noTail?: boolean;
};

/** A sound word drawn in the picture (not a bubble). */
export type SoundSpec = {
  sound: string;
  x: number;
  y: number;
  size: number;
  /** Degrees. */
  tilt?: number;
  /** Fill; default water blue. */
  color?: string;
  /** Outline width (0 = none) and colour. */
  ring?: number;
  ringColor?: string;
};

/** Book 1's fixed cast (still accepted). */
export type Cast = {
  drip?: DripPose;
  rock?: RockPose;
  sunny?: SunnyPose;
  cloudia?: CloudiaPose;
};

export type LaidBubble = { spec: BubbleSpec; layout: BubbleLayout };

export type BookPageProps = {
  id: string;
  paper?: string;
  /** Night paper and ground (see PageFrame). */
  night?: boolean;
  dawn?: number;
  /** Ground band on (default) or off. */
  ground?: boolean;
  /** The characters, drawn in list order (later = in front). */
  cast: Cast | CastEntry[];
  bubbles: BubbleSpec[];
  /** Sound words, drawn over everything and kept clear of bubbles. */
  sounds?: SoundSpec[];
  /** Drawn under the cast (puddles, rays, shade). */
  under?: (bubbles: LaidBubble[]) => React.ReactNode;
  /** Drawn over the cast but under the bubbles (water lip, rain, leaf). */
  over?: (bubbles: LaidBubble[]) => React.ReactNode;
  /** HTML on top of everything (lettering, sound words). */
  html?: React.ReactNode;
  /** Extra boxes that bubbles must not touch (sound words, props). */
  keepOut?: Rect[];
};

/** Book 1's object cast as entries, in its draw order. */
export function castEntries(cast: Cast | CastEntry[]): CastEntry[] {
  if (Array.isArray(cast)) return cast;
  const list: CastEntry[] = [];
  if (cast.rock) list.push(on(ROCK, cast.rock));
  if (cast.cloudia) list.push(on(CLOUDIA, cast.cloudia));
  if (cast.drip) list.push(on(DRIP, cast.drip));
  if (cast.sunny) list.push(on(SUNNY, cast.sunny));
  return list;
}

type Target = { x: number; y: number; gap: number; hull?: Ellipse; face: FaceSpot | null };
function targetFor(entries: CastEntry[], spec: BubbleSpec): Target | null {
  if (spec.tailTo) return { ...spec.tailTo, gap: 0, face: null };
  const e = entries.find((c) => c.id === spec.who);
  if (!e) return null;
  return {
    ...e.adapter.mouth(e.pose),
    gap: e.adapter.gap(e.pose),
    hull: e.adapter.hull(e.pose),
    face: e.adapter.face?.(e.pose) ?? null,
  };
}

/** Where a bubble's tail ends (null: no tail, or no speaker on the page). */
function tipFor(entries: CastEntry[], spec: BubbleSpec, layout: BubbleLayout): Pt | null {
  if (spec.noTail) return null;
  const m = targetFor(entries, spec);
  return m ? tailTip(layout, m, m.gap, m.hull, { face: m.face }) : null;
}

/**
 * Reading order of two bubbles: a reader goes top to bottom, then left to
 * right. Two bubbles whose heights overlap by at least half the shorter one
 * are on one row and read left to right (left edges, 40px tolerance);
 * otherwise the higher top edge reads first (40px tolerance).
 * True when `a` reads before `b` (or the two are too close to call).
 */
export function readsBefore(a: Rect, b: Rect): boolean {
  const TOL = 40;
  const overlap = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  const shorter = Math.min(a.y1 - a.y0, b.y1 - b.y0);
  if (overlap >= shorter * 0.5) return a.x0 <= b.x0 + TOL;
  return a.y0 <= b.y0 + TOL;
}

const inEll = (e: Ellipse, p: Pt, k = 1) => ((p.x - e.cx) / (e.rx * k)) ** 2 + ((p.y - e.cy) / (e.ry * k)) ** 2 <= 1;

/** The box a sound word covers (rotation ignored; padded). */
export function soundRect(s: SoundSpec): Rect {
  const w = measure(s.sound, s.size, BOOK_WEIGHT_BOLD) + s.sound.length * 4;
  const pad = 16;
  return { x0: s.x - w / 2 - pad, y0: s.y - s.size * 0.55 - pad, x1: s.x + w / 2 + pad, y1: s.y + s.size * 0.55 + pad };
}

/** A book page, drawn (and its bubbles measured) only once the book face is loaded. */
export const BookPage: React.FC<BookPageProps> = (props) => (
  <BookFontGate>
    <BookPageInner {...props} />
  </BookFontGate>
);

const BookPageInner: React.FC<BookPageProps> = ({
  id,
  paper,
  night,
  dawn,
  ground,
  cast,
  bubbles,
  sounds = [],
  under,
  over,
  html,
  keepOut: keepOutIn = [],
}) => {
  const entries = castEntries(cast);
  const laid: LaidBubble[] = bubbles.map((spec) => ({
    spec,
    layout: layoutBubble(spec.text, spec.x, spec.y, spec.size),
  }));
  const speaking = new Set(bubbles.map((b) => b.who));
  const keepOut = [...keepOutIn, ...sounds.map(soundRect)];

  // --- layout checks (console warnings; the render script prints them) ---
  const warn = (msg: string) => {
    // eslint-disable-next-line no-console
    console.warn(`[book ${id}] ${msg}`);
  };
  const ids = new Set<string>();
  for (const e of entries) {
    if (ids.has(e.id)) warn(`two cast members are both "${e.id}" — give one an id: on(…, { id })`);
    ids.add(e.id);
  }
  const bodies: [string, Rect][] = entries.map((e) => [e.id, e.adapter.body(e.pose)]);
  laid.forEach(({ spec, layout }, i) => {
    const r = layout.rect;
    if (spec.size < MIN_TEXT) warn(`bubble ${i} text ${spec.size}px < ${MIN_TEXT}`);
    if (r.x0 < SAFE || r.y0 < SAFE || r.x1 > PAGE_W - SAFE || r.y1 > PAGE_H - SAFE)
      warn(`bubble ${i} "${spec.text.replace(/\n/g, " ")}" leaves the safe area ${JSON.stringify(round(r))}`);
    for (const [name, b] of bodies) if (rectsOverlap(r, b)) warn(`bubble ${i} overlaps ${name}`);
    for (const k of keepOut) if (rectsOverlap(r, k)) warn(`bubble ${i} overlaps a prop`);
    laid.slice(i + 1).forEach((o, j) => {
      if (rectsOverlap(r, o.layout.rect, 16)) warn(`bubble ${i} overlaps bubble ${i + j + 1}`);
    });
    for (const line of spec.text.split("\n"))
      if (line.split(/\s+/).length > 4) warn(`bubble ${i} line "${line}" has more than 4 words`);
    if (spec.noTail) return;
    const m = targetFor(entries, spec);
    if (!m) {
      warn(`bubble ${i} speaker ${spec.who} is not on the page`);
      return;
    }
    const tip = tailTip(layout, m, m.gap, m.hull, { face: m.face });
    const at = `(bubble ${JSON.stringify(round(layout.rect))}, tip ${Math.round(tip.x)},${Math.round(tip.y)})`;
    const len = tailLength(layout, tip);
    if (len > TAIL_WARN_PX) warn(`bubble ${i} LONG TAIL ${Math.round(len)}px > ${TAIL_WARN_PX}: move the bubble nearer ${spec.who}'s mouth ${at}`);
    // A tail should leave its edge steeply, not skim along it.
    const { cos } = chooseSide(layout, tip);
    if (cos < 0.5) warn(`bubble ${i} tail leaves the outline at ${Math.round((Math.acos(cos) * 180) / Math.PI)}deg off square ${at}`);
    // The speaker, when on the page (a `tailTo` may point at an off-page one).
    const self = entries.find((c) => c.id === spec.who);
    if (!self) return;
    const face = self.adapter.face?.(self.pose) ?? null;
    // Hand-aimed tails get the same checks, flagged so the builder knows the kit did not aim it.
    const by = spec.tailTo ? " [tailTo set by the book: drop it to let the kit aim]" : "";
    // The tail as drawn: its middle line, sampled.
    const sh = tailShape(layout, tip);
    const mid = { x: (sh.a.x + sh.z.x) / 2, y: (sh.a.y + sh.z.y) / 2 };
    const samples: { p: Pt; t: number }[] = [];
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      samples.push({ p: { x: mid.x + (tip.x - mid.x) * t, y: mid.y + (tip.y - mid.y) * t }, t });
    }
    if (face) {
      const fe = faceEyes(face);
      if (tip.y < fe.lineY)
        warn(`bubble ${i} TAIL ABOVE EYES: the tip lands above ${spec.who}'s eye line (lower the bubble or move it to the side)${by} ${at}`);
      if (tailHitsEyes(layout, tip, face)) warn(`bubble ${i} TAIL CROSSES FACE: the tail runs over ${spec.who}'s eyes${by} ${at}`);
      // A tip on the mouth line itself reads as a tusk growing out of the mouth.
      const mx = face.c.x;
      const my = face.c.y + 30 * face.s;
      if (Math.abs(tip.y - my) < 9 * face.s && Math.abs(tip.x - mx) < 46 * face.s)
        warn(`bubble ${i} TAIL INTO MOUTH: the tip sits on ${spec.who}'s mouth line (reads as a tusk; end it beside the cheek)${by} ${at}`);
    }
    // Its own speaker: a tail that ends at the outline must not run over the body first.
    const own = self.adapter.hull(self.pose);
    if (!inEll(own, tip) && samples.some(({ p, t }) => t < 0.8 && inEll(own, p, 0.92)))
      warn(`bubble ${i} TAIL CROSSES SPEAKER: it runs over ${spec.who}'s body before reaching the mouth side${by} ${at}`);
    for (const e of entries) {
      if (e === self || e.adapter.name === "Shadow" || e.name.endsWith(" shadow")) continue;
      const h = e.adapter.hull(e.pose);
      if (h.rx < 4 || h.ry < 4) continue;
      if (samples.some(({ p }) => inEll(h, p, 0.92))) warn(`bubble ${i} TAIL CROSSES ${e.id}: the tail runs over another character${by} ${at}`);
    }
  });
  // Reading order: each bubble (words order) must read before every later one.
  laid.forEach((a, i) =>
    laid.slice(i + 1).forEach((b, j) => {
      if (!readsBefore(a.layout.rect, b.layout.rect))
        warn(
          `READING ORDER: bubble ${i + j + 1} "${b.spec.text.replace(/\n/g, " ")}" reads before bubble ${i} "${a.spec.text.replace(/\n/g, " ")}" (top to bottom, then left to right): swap them or put bubble ${i} higher / further left`,
        );
    }),
  );

  return (
    <PageFrame paper={paper} night={night} dawn={dawn} ground={ground}>
      {under ? <PageSvg>{under(laid)}</PageSvg> : null}
      {entries.map((e) => (
        <e.adapter.Draw key={e.id} pose={e.pose} speaking={speaking.has(e.id)} />
      ))}
      {over ? <PageSvg>{over(laid)}</PageSvg> : null}
      <PageSvg>
        {laid.map(({ spec, layout }, i) => {
          const tip = tipFor(entries, spec, layout);
          const tint = entries.find((c) => c.id === spec.who)?.tint;
          return <BookBubble key={i} layout={layout} tint={tint} tip={tip} dashed={spec.dashed} />;
        })}
      </PageSvg>
      {html}
      {sounds.map((s, i) => (
        <SoundWord key={i} text={s.sound} x={s.x} y={s.y} size={s.size} rotate={s.tilt} color={s.color} ring={s.ring} ringColor={s.ringColor} />
      ))}
    </PageFrame>
  );
};

const round = (r: Rect) => ({ x0: Math.round(r.x0), y0: Math.round(r.y0), x1: Math.round(r.x1), y1: Math.round(r.y1) });

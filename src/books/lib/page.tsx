import React from "react";
import { BOOK_WEIGHT_BOLD } from "./frame";
import { BookBubble, TAIL_MAX_RATIO, chooseSide, layoutBubble, measure, tailBase, tailLength, tailTip, type BubbleLayout } from "./bubble";
import type { CloudiaPose, DripPose, RockPose, SunnyPose } from "./cast";
import { on, type CastEntry, type Ellipse, type Pt } from "./cast/core";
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

type Target = { x: number; y: number; gap: number; hull?: Ellipse };
function targetFor(entries: CastEntry[], spec: BubbleSpec): Target | null {
  if (spec.tailTo) return { ...spec.tailTo, gap: 0 };
  const e = entries.find((c) => c.id === spec.who);
  if (!e) return null;
  return { ...e.adapter.mouth(e.pose), gap: e.adapter.gap(e.pose), hull: e.adapter.hull(e.pose) };
}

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
    if (!m) warn(`bubble ${i} speaker ${spec.who} is not on the page`);
    else {
      const tip = tailTip(layout, m, m.gap, m.hull);
      const len = tailLength(layout, tip);
      const base = tailBase(layout);
      if (len > base * TAIL_MAX_RATIO) warn(`bubble ${i} tail ${Math.round(len)}px > ${TAIL_MAX_RATIO}x base ${Math.round(base)} (bubble ${JSON.stringify(round(layout.rect))}, tip ${Math.round(tip.x)},${Math.round(tip.y)})`);
      // A tail should leave its edge steeply, not skim along it.
      const { cos } = chooseSide(layout, tip);
      if (cos < 0.5) warn(`bubble ${i} tail leaves the outline at ${Math.round((Math.acos(cos) * 180) / Math.PI)}deg off square (bubble ${JSON.stringify(round(layout.rect))}, tip ${Math.round(tip.x)},${Math.round(tip.y)})`);
    }
  });

  return (
    <PageFrame paper={paper} night={night} dawn={dawn} ground={ground}>
      {under ? <PageSvg>{under(laid)}</PageSvg> : null}
      {entries.map((e) => (
        <e.adapter.Draw key={e.id} pose={e.pose} speaking={speaking.has(e.id)} />
      ))}
      {over ? <PageSvg>{over(laid)}</PageSvg> : null}
      <PageSvg>
        {laid.map(({ spec, layout }, i) => {
          const m = spec.noTail ? null : targetFor(entries, spec);
          const tip = m ? tailTip(layout, m, m.gap, m.hull) : null;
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

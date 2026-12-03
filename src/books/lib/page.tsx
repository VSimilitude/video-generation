import React from "react";
import { BookBubble, TAIL_MAX_RATIO, chooseSide, layoutBubble, tailBase, tailLength, tailTip, type BubbleLayout, type Speaker } from "./bubble";
import {
  BookCloudia,
  BookDrip,
  BookRock,
  BookSunny,
  bodyRect,
  cloudiaMouth,
  hullOf,
  mouthOf,
  tailGap,
  type CloudiaPose,
  type DripPose,
  type RockPose,
  type SunnyPose,
} from "./cast";
import { BookFontGate, MIN_TEXT, PAGE_H, PAGE_W, PageFrame, PageSvg, SAFE, rectsOverlap, type Rect } from "./frame";

// One book page: paper, whatever props the book draws, the cast, then the
// bubbles on top. Bubble rectangles are worked out first so props (rain,
// rays) can stay out of them, and the page warns in the browser console when
// a bubble overlaps a body, another bubble or the safe margin — the render
// script prints those warnings.

export type BubbleSpec = {
  who: Speaker;
  /** Exact words, with "\n" for the line breaks. */
  text: string;
  /** Bubble centre. */
  x: number;
  y: number;
  /** Text size in px (body >= 64). */
  size: number;
};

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
  cast: Cast;
  bubbles: BubbleSpec[];
  /** Drawn under the cast (puddles, rays, shade). */
  under?: (bubbles: LaidBubble[]) => React.ReactNode;
  /** Drawn over the cast but under the bubbles (water lip, rain, leaf). */
  over?: (bubbles: LaidBubble[]) => React.ReactNode;
  /** HTML on top of everything (lettering, sound words). */
  html?: React.ReactNode;
  /** Extra boxes that bubbles must not touch (sound words, props). */
  keepOut?: Rect[];
};

type Hull = ReturnType<typeof hullOf>;
function mouthFor(cast: Cast, who: Speaker): { x: number; y: number; gap: number; hull: Hull } | null {
  if (who === "Drip" && cast.drip)
    return { ...mouthOf("Drip", cast.drip), gap: tailGap("Drip", cast.drip), hull: hullOf("Drip", cast.drip) };
  if (who === "Rock" && cast.rock)
    return { ...mouthOf("Rock", cast.rock), gap: tailGap("Rock", cast.rock), hull: hullOf("Rock", cast.rock) };
  if (who === "Sunny" && cast.sunny)
    return { ...mouthOf("Sunny", cast.sunny), gap: tailGap("Sunny", cast.sunny), hull: hullOf("Sunny", cast.sunny) };
  if (who === "Cloudia" && cast.cloudia)
    return {
      ...cloudiaMouth(cast.cloudia),
      gap: tailGap("Cloudia", cast.cloudia),
      hull: hullOf("Cloudia", cast.cloudia),
    };
  return null;
}

/** A book page, drawn (and its bubbles measured) only once the book face is loaded. */
export const BookPage: React.FC<BookPageProps> = (props) => (
  <BookFontGate>
    <BookPageInner {...props} />
  </BookFontGate>
);

const BookPageInner: React.FC<BookPageProps> = ({ id, paper, cast, bubbles, under, over, html, keepOut = [] }) => {
  const laid: LaidBubble[] = bubbles.map((spec) => ({
    spec,
    layout: layoutBubble(spec.text, spec.x, spec.y, spec.size),
  }));
  const speaking = new Set(bubbles.map((b) => b.who));

  // --- layout checks (console warnings; the render script prints them) ---
  const warn = (msg: string) => {
    // eslint-disable-next-line no-console
    console.warn(`[book ${id}] ${msg}`);
  };
  const bodies: [string, Rect][] = [];
  if (cast.drip) bodies.push(["Drip", bodyRect("Drip", cast.drip)]);
  if (cast.rock) bodies.push(["Rock", bodyRect("Rock", cast.rock)]);
  if (cast.sunny) bodies.push(["Sunny", bodyRect("Sunny", cast.sunny)]);
  if (cast.cloudia) bodies.push(["Cloudia", bodyRect("Cloudia", cast.cloudia)]);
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
    const m = mouthFor(cast, spec.who);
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
    <PageFrame paper={paper}>
      {under ? <PageSvg>{under(laid)}</PageSvg> : null}
      {cast.rock ? <BookRock pose={cast.rock} speaking={speaking.has("Rock")} /> : null}
      {cast.cloudia ? <BookCloudia pose={cast.cloudia} speaking={speaking.has("Cloudia")} /> : null}
      {cast.drip ? <BookDrip pose={cast.drip} speaking={speaking.has("Drip")} /> : null}
      {cast.sunny ? <BookSunny pose={cast.sunny} speaking={speaking.has("Sunny")} /> : null}
      {over ? <PageSvg>{over(laid)}</PageSvg> : null}
      <PageSvg>
        {laid.map(({ spec, layout }, i) => {
          const m = mouthFor(cast, spec.who);
          const tip = m ? tailTip(layout, m, m.gap, m.hull) : null;
          return <BookBubble key={i} layout={layout} who={spec.who} tip={tip} />;
        })}
      </PageSvg>
      {html}
    </PageFrame>
  );
};

const round = (r: Rect) => ({ x0: Math.round(r.x0), y0: Math.round(r.y0), x1: Math.round(r.x1), y1: Math.round(r.y1) });

import React from "react";
import { useCurrentFrame } from "remotion";
import type { CastEntry } from "./cast/core";
import { DEFAULT_PAPER, PAGE_H, PAGE_W, type Rect } from "./frame";
import { BookPage, type BubbleSpec, type LaidBubble, type SoundSpec } from "./page";
import type { BookJson, BookJsonPage } from "./index";

// A whole book from page data — the shortest way to stage a new one:
//
//   export const BOOK = makeBook({ slug: "first", title: "First!", pages: PAGES });
//
// then one line in src/books/registry.ts. Each page lists its cast and its
// words in reading order (bubbles and sound words mixed); book.json is made
// from the same data, so the words check against the manuscript just works.
// A book that needs a hand-drawn page component can still write its own and
// fill in a BookDef by hand (see who-took-my-puddle/book.tsx).

/** What the registry, Root.tsx and render-book.mjs need from a book. */
export type BookDef = {
  slug: string;
  title: string;
  /** Number of pages (the composition is one frame per page). */
  pages: number;
  component: React.FC<{ page?: number }>;
  bookJson: () => BookJson;
};

/** A word on the page: a bubble, or a sound word drawn in the picture. */
export type Word = BubbleSpec | SoundSpec;
export const isSound = (w: Word): w is SoundSpec => "sound" in w;

export type PageSpec = {
  /** Default "page". */
  kind?: "cover" | "page" | "end";
  cast?: CastEntry[];
  /** In reading order. */
  words?: Word[];
  paper?: string;
  night?: boolean;
  dawn?: number;
  ground?: boolean;
  under?: (bubbles: LaidBubble[]) => React.ReactNode;
  over?: (bubbles: LaidBubble[]) => React.ReactNode;
  html?: React.ReactNode;
  keepOut?: Rect[];
  /** book.json text for a cover/end page (default: the title / "The End"). */
  text?: string;
};

const oneLine = (t: string) => t.replace(/\n/g, " ");
export const pageFile = (i: number) => `p${String(i).padStart(2, "0")}.webp`;

/** book.json from page specs: speakers by their cast `name`, sounds as "Sound". */
export function bookJsonOf(o: { slug: string; title: string; paper?: string; pages: PageSpec[] }): BookJson {
  return {
    slug: o.slug,
    title: o.title,
    series: "Little Big World",
    width: PAGE_W,
    height: PAGE_H,
    paper: o.paper ?? DEFAULT_PAPER,
    pages: o.pages.map((p, i): BookJsonPage => {
      const file = pageFile(i);
      const kind = p.kind ?? "page";
      if (kind === "cover") return { file, kind, text: p.text ?? o.title };
      if (kind === "end") return { file, kind, text: p.text ?? "The End" };
      const lines = (p.words ?? []).map((w) =>
        isSound(w)
          ? { who: "Sound", text: oneLine(w.sound) }
          : { who: p.cast?.find((c) => c.id === w.who)?.name ?? w.who, text: oneLine(w.text) },
      );
      return {
        file,
        kind: "page",
        lines,
        text: lines.map((l) => (l.who === "Sound" ? l.text : `${l.who}: ${l.text}`)).join(" "),
      };
    }),
  };
}

export function makeBook(o: { slug: string; title: string; paper?: string; pages: PageSpec[] }): BookDef {
  const Page: React.FC<{ index: number }> = ({ index }) => {
    const p = o.pages[index];
    if (!p) return null;
    const words = p.words ?? [];
    return (
      <BookPage
        id={`${o.slug} p${String(index).padStart(2, "0")}`}
        paper={p.paper ?? (p.night ? undefined : o.paper)}
        night={p.night}
        dawn={p.dawn}
        ground={p.ground}
        cast={p.cast ?? []}
        bubbles={words.filter((w): w is BubbleSpec => !isSound(w))}
        sounds={words.filter(isSound)}
        under={p.under}
        over={p.over}
        html={p.html}
        keepOut={p.keepOut}
      />
    );
  };
  const component: React.FC<{ page?: number }> = ({ page }) => {
    const frame = useCurrentFrame();
    return <Page index={page ?? frame} />;
  };
  return {
    slug: o.slug,
    title: o.title,
    pages: o.pages.length,
    component,
    bookJson: () => bookJsonOf(o),
  };
}

/** Composition id for a slug: "who-took-my-puddle" -> "BookWhoTookMyPuddle". */
export const bookCompId = (slug: string) =>
  "Book" + slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");

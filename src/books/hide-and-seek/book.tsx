import React from "react";
import {
  GROUND_Y as G,
  GrassBlade,
  Lettering,
  PIP,
  PUFF,
  ShockMarks,
  SmallText,
  makeBook,
  on,
  type BubbleSpec,
  type CastEntry,
  type PageSpec,
  type PipPose,
  type PuffPose,
} from "../lib";
import { FluffTufts, PIP_PEEK, PUFF_HIDDEN_EYES, WindLines } from "./props";

// "Hide and Seek" — Little Big World book 3. Words and staging: manuscript.md
// beside this file (the source of truth). Page N of the composition is page N.
//
// The set: a meadow. Pip's root is at PIP_X on every page — she never moves
// along the ground, only leans (a "large" or "small" Pip is a different
// scale about the same root). The one thin blade of grass stands just to her
// left and scales with her. Hidden Puff is the rig's dotted outline with his
// grin; when he speaks hidden, his bubble is dotted too.

const PIP_X = 900;
const PIP_S = 1.2;
const PIP_BIG = 1.55;
const PIP_SMALL = 0.7;
const PUFF_S = 1.1;

const pip = (o: Partial<PipPose> = {}): CastEntry =>
  on(PIP, { x: PIP_X, y: G, scale: PIP_S, emotion: "skeptical", ...o });
const puff = (o: Partial<PuffPose> & Pick<PuffPose, "x" | "y">): CastEntry =>
  on(PUFF, { scale: PUFF_S, emotion: "happy" as const, ...o });
const hidden = (o: Partial<PuffPose> & Pick<PuffPose, "x" | "y">): CastEntry =>
  puff({ hidden: "dotted", hiddenFace: "grin", ...o });
/** Hidden Puff with faint shut, happy eye arcs over his grin (a character, not just a smile). */
const hiddenEyes = (o: Partial<PuffPose> & Pick<PuffPose, "x" | "y">): CastEntry =>
  on(PUFF_HIDDEN_EYES, { scale: PUFF_S, emotion: "happy" as const, hidden: "dotted", ...o });

/**
 * Where a Pip tail ends: a point just outside her pod, `deg` round from
 * page-right (4 = the right side of her head, near mouth height, 140 = upper left). Tails come in
 * from the side toward her mouth instead of landing on top of her head, and
 * an upper-left tip stays clear of her blade of grass.
 */
const pipTip = (e: CastEntry, deg: number) => {
  const h = e.adapter.hull(e.pose);
  const a = (deg * Math.PI) / 180;
  return { x: h.cx + (h.rx + 8) * Math.cos(a), y: h.cy - (h.ry + 8) * Math.sin(a) };
};
/** A Pip-speaking page: Pip's entry, her bubble, and the tail aimed by `deg`. */
const pipSays = (
  cast: CastEntry[],
  bubble: Omit<BubbleSpec, "who">,
  deg: number,
  o: Partial<PageSpec> = {},
  scale = PIP_S,
): PageSpec => {
  const me = cast.find((c) => c.id === "Pip")!;
  return page(cast, { words: [{ who: "Pip", ...bubble, tailTo: pipTip(me, deg) }], ...o }, scale);
};

/** Where Puff floats (centres). */
const LEFT = { x: 420, y: 640 }; // the counting spot, out to her left
const NEAR = { x: 610, y: 650 }; // right beside / in front of her
const RIGHT = { x: 1200, y: 650 }; // her right (page 16); page 17 mirrors it
const OVER = { x: PIP_X, y: 330 }; // just above her head
/** The counting spot (5–8, 34, 35): far enough from her to read as turned away. */
const COUNT_SPOT = { x: 300, y: 640 };

/** Pip leaning "behind" the blade (pages 7, 8, 9, 35, 36). */
const HIDE_LEAN = -12;

/** A few far blades of grass (the meadow). */
const meadow = () => (
  <>
    {[150, 190, 1450, 1490].map((x, i) => (
      <GrassBlade key={x} x={x} y={G + 4} h={80 + (i % 2) * 26} lean={i % 2 ? 9 : -7} w={10} />
    ))}
  </>
);
/** Her one thin blade, just to her left, scaled with her; drawn in front of her. */
const pipBlade = (scale: number) => {
  const k = scale / PIP_S;
  return <GrassBlade x={PIP_X - 220 * k} y={G + 4} h={400 * k} lean={8} w={14 * k} />;
};

/** A meadow page; `scale` is Pip's (the blade follows it). */
const page = (cast: CastEntry[], o: Partial<PageSpec> = {}, scale = PIP_S): PageSpec => ({
  cast,
  under: meadow,
  over: () => pipBlade(scale),
  ...o,
});

// Pages 5 and 34: the same staging (Puff turned away, counting).
const TURNED: CastEntry = puff({ ...COUNT_SPOT, flip: true, shut: true, look: "left" });
const COUNTING: CastEntry[] = [TURNED, pip({ emotion: "neutral" })];
const COUNT_AT = { x: 380, y: 268, size: 92 };
// Pages 7 and 35: the same drawing.
const HIDING: CastEntry[] = [TURNED, pip({ lean: HIDE_LEAN, emotion: "neutral", shut: true })];
// Pages 16 and 17 mirror each other.
const notThere = (side: 1 | -1): PageSpec =>
  page([hiddenEyes({ x: PIP_X + side * (RIGHT.x - PIP_X), y: RIGHT.y }), pip({ lean: -side * 13, look: side > 0 ? "left" : "right", quiet: true })], {
    words: [{ who: "Pip", text: "Not there.", x: PIP_X - side * 340, y: 270, size: 96 }],
  });

const bubble = (o: BubbleSpec): BubbleSpec => o;

const PAGES: PageSpec[] = [
  // 0 — cover: dotted Puff behind Pip
  {
    kind: "cover",
    cast: [hidden({ x: PIP_X + 170, y: 440, emotion: "happy" }), pip({ look: "camera" })],
    under: meadow,
    over: () => pipBlade(PIP_S),
    html: (
      <>
        <Lettering lines={["Hide and Seek"]} x={800} y={70} size={150} color="#4f9ec4" />
        <SmallText text="A Little Big World book" x={800} y={280} size={52} />
      </>
    ),
  },
  // 1 — Puff rushes in
  page([puff({ ...LEFT, emotion: "excited", motion: 1, bank: 8, look: "right" }), pip({ look: "left" })], {
    words: [{ who: "Puff", text: "Pip! Pip!\nLet's play!", x: 470, y: 250, size: 96 }],
  }),
  // 2 — Pip alone, large
  pipSays([pip({ scale: PIP_BIG, quiet: true })], { text: "I am busy.\nI am\ngrowing.", x: 360, y: 265, size: 92 }, 135, {}, PIP_BIG),
  // 3
  page([puff({ ...LEFT, emotion: "excited", look: "right" }), pip({ look: "left" })], {
    words: [{ who: "Puff", text: "Hide and seek!\nYou hide.\nI count!", x: 440, y: 252, size: 84 }],
  }),
  // 4
  pipSays([puff({ ...LEFT, emotion: "happy", look: "right" }), pip({ look: "left", quiet: true })], { text: "I do not move.\nNot one step.", x: 1180, y: 300, size: 84 }, 4),
  // 5 — Puff turned away, counting
  page(COUNTING, { words: [{ who: "Puff", text: "Just try!\nOne. Two.\nThree.", ...COUNT_AT }] }),
  // 6 — (no words) still counting; Pip looks at the reader
  page([TURNED, pip({ look: "camera" })]),
  // 7 — (no words) Pip leans, a very little, behind the blade
  page(HIDING),
  // 8 — Puff spins round
  page([puff({ ...COUNT_SPOT, emotion: "excited", look: "right", bank: -6 }), pip({ lean: HIDE_LEAN, emotion: "neutral", shut: true })], {
    words: [{ who: "Puff", text: "Nine. Ten!\nHere I come!", ...COUNT_AT }],
  }),
  // 9 — right in front of her
  page([puff({ x: 520, y: NEAR.y, emotion: "happy", look: "right" }), pip({ lean: HIDE_LEAN, emotion: "neutral", look: "left" })], {
    words: [{ who: "Puff", text: "Found you.", x: 400, y: 330, size: 96 }],
  }),
  // 10 — upright again
  pipSays([puff({ ...NEAR, emotion: "happy", look: "right" }), pip({ quiet: true, look: "left" })], { text: "I was hiding.", x: 1200, y: 350, size: 96 }, 4),
  // 11
  (() => {
    const me = pip({ emotion: "proud", look: "left" });
    return page([puff({ ...NEAR, emotion: "skeptical", look: "right", quiet: true }), me], {
      words: [
        { who: "Puff", text: "You were\nstanding.", x: 400, y: 260, size: 96 },
        { who: "Pip", text: "I was hiding\nvery still.", x: 1200, y: 330, size: 84, tailTo: pipTip(me, 4) },
      ],
    });
  })(),
  // 12
  page([puff({ ...NEAR, emotion: "excited", look: "right", arms: "cheer" }), pip({ look: "left" })], {
    words: [{ who: "Puff", text: "My turn!\nYou count!", x: 420, y: 280, size: 96 }],
  }),
  // 13 — Pip counts; Puff beside her, about to hide
  pipSays([puff({ ...NEAR, emotion: "happy", look: "right" }), pip({ emotion: "neutral", shut: true, quiet: true })], { text: "One. Two.\nThree.", x: 1170, y: 290, size: 96 }, 4),
  // 14 — (no words) Puff has not gone anywhere
  page([hiddenEyes({ ...NEAR }), pip({ emotion: "neutral", shut: true })]),
  // 15 — Pip opens her eyes
  pipSays([hiddenEyes({ ...NEAR }), pip({ emotion: "neutral", look: "right", quiet: true })], { text: "Ten.\nI will look\nfrom here.", x: 1170, y: 270, size: 88 }, 4),
  // 16 — Pip leans left; Puff on her right
  notThere(1),
  // 17 — the mirror: Pip leans right; Puff has hopped to her left
  notThere(-1),
  // 18 — (no words) Pip small; Puff right above her head
  page([hiddenEyes({ x: PIP_X, y: 590, scale: 0.75 }), pip({ scale: PIP_SMALL, look: "camera" })], {}, PIP_SMALL),
  // 19 — Pip looks up, not quite at him
  pipSays([hiddenEyes({ ...OVER }), pip({ emotion: "neutral", look: { x: -0.6, y: -0.85 }, quiet: true })], { text: "Air?\nWhere are\nyou?", x: 390, y: 340, size: 96 }, 140),
  // 20 — hidden Puff speaks (dotted bubble); Pip looks the wrong way
  page([hidden({ ...OVER, emotion: "happy" }), pip({ emotion: "neutral", look: "right" })], {
    words: [{ who: "Puff", text: "Hee hee.", x: 430, y: 280, size: 96, dashed: true }],
  }),
  // 21
  pipSays([hiddenEyes({ ...OVER }), pip({ emotion: "grumpy", look: "left", quiet: true })], { text: "I can\nhear you.\nI can not\nsee you.", x: 420, y: 400, size: 84 }, 140),
  // 22 — dotted Puff, large
  {
    cast: [hidden({ x: 1140, y: 640, scale: 2.0, emotion: "proud" })],
    words: [bubble({ who: "Puff", text: "Nobody can\nsee me.\nI am the BEST\nat this!", x: 470, y: 380, size: 84, dashed: true })],
    under: meadow,
  },
  // 23 — Pip alone, large
  pipSays([pip({ scale: PIP_BIG, emotion: "grumpy", quiet: true })], { text: "It will\nnot do.", x: 420, y: 260, size: 96 }, 135, {}, PIP_BIG),
  // 24 — (no words) Pip thinking, small; dotted Puff waiting, pleased
  page([hiddenEyes({ x: 560, y: 760, scale: 0.75 }), pip({ scale: PIP_SMALL, look: "upRight" })], {}, PIP_SMALL),
  // 25
  pipSays([hiddenEyes({ ...LEFT }), pip({ emotion: "neutral", look: "camera" })], { text: "Air.\nCome closer.\nI have a secret.", x: 1150, y: 250, size: 84 }, 4),
  // 26 — (no words) he drifts right up to her; her fluff and leaf bend away
  // He is right up close: his breeze visibly blows her fluff (bolder, more
  // lines, tufts lifting off), and she has noticed (amazed).
  page([hiddenEyes({ ...NEAR }), pip({ emotion: "amazed", lean: 12, look: "left", fluff: 1 })], {
    over: () => (
      <>
        {pipBlade(PIP_S)}
        <WindLines lines={[[790, 400, 6], [745, 470, 6], [735, 560, 2], [745, 640, 2]]} />
        <FluffTufts x={1120} y={500} />
      </>
    ),
  }),
  // 27 — found you (leaning straight at him)
  // He is still hidden and not yet surprised: dotted, grinning, ~150px
  // clear of her; she leans less so the blade clears her eye.
  pipSays([hidden({ x: NEAR.x - 150, y: NEAR.y }), pip({ emotion: "proud", lean: -6, look: "left" })], { text: "Found you.", x: 1190, y: 340, size: 96 }, 4),
  // 28 — Puff pops back into view
  page([puff({ ...NEAR, emotion: "amazed", look: "right", quiet: true, arms: "cheer" }), pip({ emotion: "proud", look: "left" })], {
    words: [{ who: "Puff", text: "How?\nYou can't\nsee me!", x: 370, y: 270, size: 96 }],
    over: () => (
      <>
        {pipBlade(PIP_S)}
        <ShockMarks x={NEAR.x} y={NEAR.y - 150} size={70} />
      </>
    ),
  }),
  // 29 — Pip, large: the biggest letters in the book
  pipSays([pip({ scale: 1.35, emotion: "proud" })], { text: "I can't\nsee you.\nBut I can\nFEEL you.", x: 360, y: 340, size: 100 }, 140, {}, 1.35),
  // 30 — delighted, not cross
  page([puff({ ...NEAR, emotion: "excited", look: "right", arms: "cheer" }), pip({ look: "left" })], {
    words: [{ who: "Puff", text: "That is\nMY line!", x: 420, y: 280, size: 96 }],
  }),
  // 31 — her highest praise
  pipSays([puff({ ...NEAR, emotion: "happy", look: "right" }), pip({ quiet: true, look: "left" })], { text: "It will do.", x: 1180, y: 350, size: 96 }, 4),
  // 32 — bouncing
  page([puff({ x: NEAR.x, y: NEAR.y - 60, emotion: "excited", look: "right", arms: "cheer", bank: 6, motion: 0.4 }), pip({ look: "left" })], {
    words: [{ who: "Puff", text: "Again! Again!\nYou hide!", x: 470, y: 230, size: 92 }],
  }),
  // 33
  pipSays([puff({ ...NEAR, emotion: "happy", look: "right" }), pip({ quiet: true, look: "left" })], { text: "Fine.\nCount.", x: 1150, y: 290, size: 96 }, 4),
  // 34 — the same staging as page 5
  page(COUNTING, { words: [{ who: "Puff", text: "One. Two.\nThree.", ...COUNT_AT }] }),
  // 35 — (no words) the same picture as page 7
  page(HIDING),
  // 36 — end page: Puff looking right at her; Pip still behind the blade
  page([puff({ x: 520, y: NEAR.y, emotion: "happy", look: "right" }), on(PIP_PEEK, { x: PIP_X, y: G, scale: PIP_S, lean: HIDE_LEAN, emotion: "neutral", look: "left" })], {
    kind: "end",
    html: <SmallText text="The End" x={800} y={1100} size={100} />,
  }),
];

export const BOOK = makeBook({ slug: "hide-and-seek", title: "Hide and Seek", pages: PAGES });

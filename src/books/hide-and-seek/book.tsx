import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import {
  BOOK_FONT,
  BOOK_WEIGHT,
  BOOK_WEIGHT_BOLD,
  BookBubble,
  GROUND_Y as G,
  GrassBlade,
  Lettering,
  PIP,
  PUFF,
  ShockMarks,
  SmallText,
  bookJsonOf,
  makeBook,
  measure,
  tailTip,
  type BookDef,
  type BubbleLayout,
  on,
  type BubbleSpec,
  type CastEntry,
  type PageSpec,
  type PipPose,
  type PuffPose,
} from "../lib";
import { FluffTufts, PIP_PEEK, WindLines } from "./props";

// "Hide and Seek" — Little Big World book 3. Words and staging: manuscript.md
// beside this file (the source of truth). Page N of the composition is page N.
//
// The set: a meadow. Pip never moves along the ground, only leans; the
// CAMERA moves instead: a page puts her root where the shot wants it (wide,
// close-up, mirrored), and her one thin blade of grass always stands just to
// her left at her scale. Puff never overlaps the blade. Hidden Puff is the
// rig's dotted outline with his grin and bold shut-eye arcs (`boldEyes`);
// when he speaks hidden, his bubble is dotted too. Pip's white fluff gets a
// thin warm edge (`fluffInk`) so it holds on cream paper.
//
// Tails: the kit aims every one beside the speaker's mouth; each bubble sits
// BESIDE its speaker (just outside her or his body box, on the side with
// room), never over the head, so tails are short and land on the cheek.

const PIP_S = 1.2;
const FLUFF_INK = 1.7;
const PUFF_S = 1.1;

const pipAt = (x: number, o: Partial<PipPose> = {}): CastEntry =>
  on(PIP, { x, y: G, scale: PIP_S, emotion: "skeptical", fluffInk: FLUFF_INK, ...o });
const puff = (o: Partial<PuffPose> & Pick<PuffPose, "x" | "y">): CastEntry =>
  on(PUFF, { scale: PUFF_S, emotion: "happy" as const, ...o });
/** Hidden Puff: the dotted outline with his grin and bold happy shut-eye arcs. */
const hidden = (o: Partial<PuffPose> & Pick<PuffPose, "x" | "y">): CastEntry =>
  puff({ hidden: "dotted", boldEyes: true, ...o });

// --- bubbles -------------------------------------------------------------------

const SAFE = { x0: 64, x1: 1536 };
/** Bubble size estimate (bubble.tsx layout; Fredoka SemiBold ~0.56 em a letter). */
const bubbleW = (text: string, size: number) =>
  Math.max(...text.split("\n").map((l) => l.length)) * size * 0.56 + size * 1.24;
const bubbleH = (text: string, size: number) => text.split("\n").length * size * 1.14 + size * 0.92;

/**
 * A bubble beside `e`, just outside its body box on `side` (1 right, -1 left),
 * its bottom edge `dy` px below the face centre (scaled with the speaker).
 */
function beside(e: CastEntry, side: 1 | -1, text: string, size: number, dy: number, o: Partial<BubbleSpec> = {}): BubbleSpec {
  const c = e.adapter.face!(e.pose)!.c;
  const b = e.adapter.body(e.pose);
  const w = bubbleW(text, size);
  const edge = side > 0 ? b.x1 + 6 : b.x0 - 6;
  let x = edge + (side * w) / 2;
  x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, x));
  return { who: e.id, text, x, y: c.y + dy - bubbleH(text, size) / 2, size, ...o };
}

// --- the camera ---------------------------------------------------------------
//
// Pip's root is ONE spot in the meadow (ROOT, just right of centre) and never
// moves. A wide shot is the world as is. A close-up or a pulled-back shot is
// a camera move: `k` = zoom, `ax` = where her root lands on the page; the far
// grass tufts and her blade go through the same transform, so the meadow moves
// with her and she never seems to walk.

const ROOT = 1000;
/** Her crown (fluff stalk top) in a wide shot: bubbles above it clear her. */
const CROWN = 458;
type Cam = { k: number; ax: number };
const WIDE: Cam = { k: 1, ax: ROOT };
const camX = (c: Cam, wx: number) => c.ax + (wx - ROOT) * c.k;

/** Pip through a camera (wide by default). */
const pip = (o: Partial<PipPose> = {}, c: Cam = WIDE): CastEntry => pipAt(c.ax, { scale: PIP_S * c.k, ...o });

/** The far grass tufts (the meadow) as this camera sees them. */
const meadowOf = (c: Cam) => () => (
  <>
    {[150, 190, 1450, 1490].map((x, i) => (
      <GrassBlade
        key={x}
        x={camX(c, x)}
        y={G + 4}
        h={(80 + (i % 2) * 26) * c.k}
        lean={i % 2 ? 9 : -7}
        w={10 * c.k}
      />
    ))}
  </>
);
const meadow = meadowOf(WIDE);
/** Her one thin blade, just to her left, at her scale. */
const bladeOf = (e: CastEntry) => {
  const k = e.pose.scale / PIP_S;
  return <GrassBlade x={e.pose.x - 220 * k} y={G + 4} h={400 * k} lean={8} w={14 * k} />;
};

/** A meadow page through camera `c`; her blade stands wherever the shot puts her. */
const page = (cast: CastEntry[], o: Partial<PageSpec> = {}, c: Cam = WIDE): PageSpec => {
  const me = cast.find((e) => e.adapter === PIP || e.adapter === PIP_PEEK);
  return {
    cast,
    under: meadowOf(c),
    over: () => (me ? bladeOf(me) : null),
    ...o,
  };
};

/** A bubble with its centre at x and its bottom edge at `bottom`. */
const at = (who: string, text: string, size: number, x: number, bottom: number, o: Partial<BubbleSpec> = {}): BubbleSpec => ({
  who,
  text,
  x,
  y: bottom - bubbleH(text, size) / 2,
  size,
  ...o,
});
/** A bubble whose right edge is at x1 (left of something), bottom edge at `bottom`. */
const leftOf = (who: string, text: string, size: number, x1: number, bottom: number, o: Partial<BubbleSpec> = {}): BubbleSpec => {
  // a tighter width estimate than bubbleW (measured: ~0.44 em a letter), so
  // the bubble is not pushed right into the speaker by the safe-area clamp
  const w = Math.max(...text.split("\n").map((l) => l.length)) * size * 0.53 + size * 1.24;
  return at(who, text, size, Math.max(SAFE.x0 + w / 2, x1 - w / 2), bottom, o);
};

// Close-ups and pulled-back shots.
const CU_L: Cam = { k: 1.75 / PIP_S, ax: 560 }; // close, her root at the left of frame
const CU_R: Cam = { k: 1.75 / PIP_S, ax: 1150 }; // close, right of frame
const FAR: Cam = { k: 0.7 / PIP_S, ax: ROOT }; // pulled back: small on the page

/** Pip leaning "behind" the blade (pages 7, 8, 35, 36). */
const HIDE_LEAN = -12;

// Puff's spot: floating high at the left, his bubble on his right (above
// the blade's tip), so hers can sit lower on her left, past the blade.
const HIGH_L = { x: 200, y: 320 };
const highSays = (p: CastEntry, text: string, size: number, bottom = CROWN - 12) => {
  // his bubble sits above the line of her crown, so it may run over her
  // side of the page; its left edge just clear of him (tight width estimate)
  const x0 = p.adapter.body(p.pose).x1 + 18;
  const w = Math.max(...text.split("\n").map((l) => l.length)) * size * 0.44 + size * 1.24;
  return at("Puff", text, size, x0 + w / 2, bottom);
};

// Pages 5, 6, 7, 8, 34, 35: Puff at his counting spot (his back to her).
const TURNED: CastEntry = puff({ ...HIGH_L, flip: true, shut: true, look: "left" });
const COUNTING: CastEntry[] = [TURNED, pip({ emotion: "neutral" })];
const countSays = (text: string): PageSpec => page(COUNTING, { words: [highSays(TURNED, text, 80)] });
// Pages 7 and 35: the same drawing.
const HIDING: CastEntry[] = [TURNED, pip({ lean: HIDE_LEAN, emotion: "neutral", shut: true })];

// Pages 13–16: Puff on her right, about to hide / hidden.
const BESIDE_PUFF = { x: 1395, y: 640 };
// Page 17: he has hopped to her left.
const LEFT_PUFF = { x: 260, y: 300 };

// Over her head (19–20).
const OVER = { x: 1000, y: 300 };

/** Pip's bubble out to her left, past the blade (bottom at her face + dy). */
const pipLeft = (me: CastEntry, text: string, size: number, dy = 40) =>
  leftOf("Pip", text, size, me.adapter.body(me.pose).x0 - 8, me.adapter.face!(me.pose)!.c.y + dy);
// --- page 29: the FEEL page, a hand-laid bubble (FEEL the biggest letters in the book) ---
const P29_CAM: Cam = { k: 1.3 / PIP_S, ax: 1100 };
const P29_PIP = pip({ emotion: "proud" }, P29_CAM);
const BODY = 92;
const BIG = 190;
const FeelBubble: React.FC = () => {
  const lines: { parts: { t: string; size: number; bold?: boolean }[] }[] = [
    { parts: [{ t: "I can't", size: BODY }] },
    { parts: [{ t: "see you.", size: BODY }] },
    { parts: [{ t: "But I can", size: BODY }] },
    { parts: [{ t: "FEEL", size: BIG, bold: true }, { t: " you.", size: BODY }] },
  ];
  const widthOf = (l: (typeof lines)[number]) =>
    l.parts.reduce((w, p) => w + measure(p.t, p.size, p.bold ? BOOK_WEIGHT_BOLD : BOOK_WEIGHT), 0);
  const heights = lines.map((l) => Math.max(...l.parts.map((p) => p.size)) * 1.1);
  const textW = Math.max(...lines.map(widthOf));
  const padX = BODY * 0.62;
  const padY = BODY * 0.46;
  const w = textW + padX * 2;
  const h = heights.reduce((a, b) => a + b, 0) + padY * 2;
  const b = P29_PIP.adapter.body(P29_PIP.pose);
  const c = P29_PIP.adapter.face!(P29_PIP.pose)!.c;
  const x1 = b.x0 - 10;
  const cx = Math.max(SAFE.x0 + w / 2, x1 - w / 2);
  const y1 = c.y + 150;
  const cy = Math.max(70 + h / 2, y1 - h / 2);
  const layout: BubbleLayout = {
    rect: { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 },
    lines: [],
    size: BODY,
    radius: BODY * 0.9,
  };
  const tip = tailTip(layout, PIP.mouth(P29_PIP.pose), PIP.gap(P29_PIP.pose), PIP.hull(P29_PIP.pose));
  let y = layout.rect.y0 + padY;
  return (
    <g>
      <BookBubble layout={layout} tint={P29_PIP.tint} tip={tip} />
      {lines.map((l, i) => {
        const lh = heights[i];
        const big = Math.max(...l.parts.map((p) => p.size));
        const base = y + lh * 0.5 + big * 0.36;
        y += lh;
        const x0 = cx - widthOf(l) / 2;
        return (
          <text key={i} x={x0} y={base} dominantBaseline="alphabetic" fill={kidTheme.ink} style={{ fontFamily: BOOK_FONT, letterSpacing: -0.5 }}>
            {l.parts.map((p, j) => (
              <tspan key={j} fontSize={p.size} fontWeight={p.bold ? BOOK_WEIGHT_BOLD : BOOK_WEIGHT}>
                {p.t.replace(/ /g, " ")}
              </tspan>
            ))}
          </text>
        );
      })}
    </g>
  );
};

const PAGES: PageSpec[] = [
  // 0 — cover: dotted Puff behind Pip
  {
    kind: "cover",
    cast: [hidden({ x: 1190, y: 470, emotion: "happy" }), pip({ look: "camera" })],
    under: meadow,
    over: () => bladeOf(pip()),
    html: (
      <>
        <Lettering lines={["Hide and Seek"]} x={800} y={70} size={150} color="#4f9ec4" />
        <SmallText text="A Little Big World book" x={800} y={280} size={52} />
      </>
    ),
  },
  // 1 — Puff rushes in from the left
  (() => {
    const p = puff({ ...HIGH_L, emotion: "excited", motion: 1, bank: 8, look: "right" });
    return page([p, pip({ look: "upLeft" })], { words: [highSays(p, "Pip! Pip!\nLet's play!", 84)] });
  })(),
  // 2 — Pip alone, large (close-up, left of frame)
  (() => {
    const me = pip({ quiet: true }, CU_L);
    return page([me], { words: [beside(me, 1, "I am busy.\nI am\ngrowing.", 92, 110)] }, CU_L);
  })(),
  // 3
  (() => {
    const p = puff({ ...HIGH_L, emotion: "excited", look: "right" });
    return page([p, pip({ look: "upLeft" })], { words: [highSays(p, "Hide and seek!\nYou hide.\nI count!", 80)] });
  })(),
  // 4 — Pip looks at Puff
  (() => {
    const me = pip({ look: "upLeft", quiet: true });
    return page([puff({ ...HIGH_L, emotion: "happy", look: "right" }), me], {
      words: [pipLeft(me, "I do not\nmove.\nNot one\nstep.", 80, 60)],
    });
  })(),
  // 5 — Puff turned away, counting
  countSays("Just try!\nOne. Two.\nThree."),
  // 6 — (no words) still counting; Pip looks at the reader
  page([TURNED, pip({ look: "camera" })]),
  // 7 — (no words) Pip leans, a very little, behind the blade
  page(HIDING),
  // 8 — Puff spins round
  (() => {
    const p = puff({ ...HIGH_L, emotion: "excited", look: "right", bank: -6, motion: 0.4 });
    return page([p, pip({ lean: HIDE_LEAN, emotion: "neutral", shut: true })], {
      words: [highSays(p, "Nine. Ten!\nHere I\ncome!", 80, CROWN - 40)],
    });
  })(),
  // 9 — right in front of her
  (() => {
    const p = puff({ x: 620, y: 520, emotion: "happy", look: "right" });
    return page([p, pip({ lean: HIDE_LEAN, emotion: "neutral", look: "left" })], {
      words: [leftOf("Puff", "Found\nyou.", 92, p.adapter.body(p.pose).x0 - 14, p.adapter.face!(p.pose)!.c.y + 60)],
    });
  })(),
  // 10 — upright again (close-up on her deadpan)
  (() => {
    const me = pip({ quiet: true, look: "left" }, CU_L);
    return page([me], { words: [beside(me, 1, "I was\nhiding.", 96, 40)] }, CU_L);
  })(),
  // 11 — Puff high at the left; both bubbles in the middle, his first
  (() => {
    const p = puff({ ...HIGH_L, emotion: "skeptical", look: "right", quiet: true });
    const me = pip({ emotion: "skeptical", look: "upLeft", quiet: true });
    return page([p, me], {
      words: [highSays(p, "You were\nstanding.", 84, 390), pipLeft(me, "I was hiding\nvery still.", 80, 125)],
    });
  })(),
  // 12
  (() => {
    const p = puff({ ...HIGH_L, emotion: "excited", look: "right", arms: "cheer" });
    return page([p, pip({ look: "upLeft" })], { words: [highSays(p, "My turn!\nYou count!", 84)] });
  })(),
  // 13 — Pip counts; Puff has zipped round to her right, about to hide
  (() => {
    const me = pip({ emotion: "neutral", shut: true, quiet: true });
    return page([puff({ ...BESIDE_PUFF, emotion: "happy", look: "left", motion: 0.45 }), me], {
      words: [pipLeft(me, "One. Two.\nThree.", 96, 20)],
    });
  })(),
  // 14 — (no words) Puff has not gone anywhere
  page([hidden({ ...BESIDE_PUFF }), pip({ emotion: "neutral", shut: true })]),
  // 15 — Pip opens her eyes
  (() => {
    const me = pip({ emotion: "neutral", look: "camera", quiet: true });
    return page([hidden({ ...BESIDE_PUFF }), me], { words: [pipLeft(me, "Ten.\nI will look\nfrom here.", 88)] });
  })(),
  // 16 — Pip leans left; Puff on her right
  (() => {
    const me = pip({ lean: -10, look: "left", quiet: true });
    return page([hidden({ ...BESIDE_PUFF }), me], { words: [pipLeft(me, "Not\nthere.", 96, 60)] });
  })(),
  // 17 — the mirror: Pip leans right; Puff has hopped to her left
  (() => {
    const me = pip({ lean: 10, look: "right", quiet: true });
    return page([hidden({ ...LEFT_PUFF }), me], { words: [pipLeft(me, "Not\nthere.", 96, 60)] });
  })(),
  // 18 — (no words) pulled back: Pip small; Puff right above her head
  page([hidden({ x: ROOT, y: 600, scale: 0.75 }), pip({ look: "camera" }, FAR)], {}, FAR),
  // 19 — Pip looks up, not quite at him
  (() => {
    const me = pip({ emotion: "neutral", look: { x: -0.6, y: -0.85 }, quiet: true });
    return page([hidden({ ...OVER }), me], { words: [pipLeft(me, "Air?\nWhere are\nyou?", 96)] });
  })(),
  // 20 — hidden Puff speaks (dotted bubble); Pip looks the wrong way
  (() => {
    const p = hidden({ ...OVER, emotion: "happy" });
    return page([p, pip({ emotion: "neutral", look: "right" })], {
      words: [beside(p, -1, "Hee hee.", 96, 20, { dashed: true })],
    });
  })(),
  // 21 — closer on her; he hangs up at the right
  (() => {
    const c: Cam = { k: 1.5 / PIP_S, ax: 1150 };
    const me = pip({ emotion: "grumpy", look: "upRight", quiet: true }, c);
    return page([hidden({ x: 1400, y: 210 }), me], {
      words: [beside(me, -1, "I can\nhear you.\nI can not\nsee you.", 84, 100)],
    }, c);
  })(),
  // 22 — dotted Puff, large (the camera close on him; she is off to the right)
  (() => {
    const p = hidden({ x: 1140, y: 640, scale: 2.0, emotion: "proud" });
    return {
      cast: [p],
      words: [beside(p, -1, "Nobody can\nsee me.\nI am the BEST\nat this!", 84, 40, { dashed: true })],
      under: meadowOf({ k: 1.8, ax: 2000 }),
    };
  })(),
  // 23 — Pip alone, large (close-up, right of frame)
  (() => {
    const me = pip({ emotion: "grumpy", quiet: true }, CU_R);
    return page([me], { words: [beside(me, -1, "It will\nnot do.", 96, 40)] }, CU_R);
  })(),
  // 24 — (no words) pulled back: Pip thinking, small; dotted Puff waiting, pleased
  page([hidden({ x: camX(FAR, 420), y: 700, scale: 0.8 }), pip({ look: "upRight" }, FAR)], {}, FAR),
  // 25 — deadpan, close: the trick does not show on her face
  (() => {
    const me = pip({ emotion: "neutral", look: "camera", quiet: true }, CU_L);
    return page([hidden({ x: 210, y: 250 }), me], {
      words: [beside(me, 1, "Air.\nCome closer.\nI have a\nsecret.", 80, 120)],
    }, CU_L);
  })(),
  // 26 — (no words) he drifts right up to her; her fluff and leaf bend away
  page([hidden({ x: 650, y: 650 }), pip({ emotion: "amazed", lean: 12, look: "left", fluff: 1 })], {
    over: () => (
      <>
        {bladeOf(pip())}
        <WindLines lines={[[880, 400, 6], [835, 470, 6], [825, 560, 2], [835, 640, 2]]} />
        <FluffTufts x={1220} y={500} />
      </>
    ),
  }),
  // 27 — found you: close on Pip, proud, leaning at him; he is touching her
  // fluff, caught (startled dotted face)
  (() => {
    const c: Cam = { k: 1.5 / PIP_S, ax: 900 };
    const me = pip({ emotion: "proud", lean: -9, look: "left" }, c);
    return page([hidden({ x: 545, y: 470, scale: 1.3, emotion: "amazed", hiddenFace: "face" }), me], {
      words: [beside(me, 1, "Found\nyou.", 84, 60)],
      // the blade behind them both here (he is in front of its tip)
      under: () => (
        <>
          {meadowOf(c)()}
          {bladeOf(me)}
        </>
      ),
      over: () => null,
    }, c);
  })(),
  // 28 — Puff pops back into view
  (() => {
    const p = puff({ ...HIGH_L, emotion: "amazed", look: "right", quiet: true, arms: "cheer" });
    const t = p.adapter.top(p.pose);
    return page([p, pip({ emotion: "proud", look: "upLeft" })], {
      words: [highSays(p, "How?\nYou can't\nsee me!", 84)],
      over: () => (
        <>
          {bladeOf(pip())}
          <ShockMarks x={t.x + 40} y={t.y - 10} size={70} />
        </>
      ),
    });
  })(),
  // 29 — Pip, large: the biggest letters in the book (FeelBubble, drawn by hand)
  page([P29_PIP], { words: [{ who: "Pip", text: "I can't\nsee you.\nBut I can\nFEEL you.", x: 0, y: 0, size: BODY }] }, P29_CAM),
  // 30 — delighted, not cross (closer on both; she is whole at the right)
  (() => {
    const c: Cam = { k: 1.45 / PIP_S, ax: 1240 };
    const p = puff({ x: 740, y: 520, scale: 1.7, emotion: "excited", look: "right", arms: "cheer" });
    return page([p, pip({ look: "left" }, c)], { words: [leftOf("Puff", "That is\nMY line!", 80, p.adapter.body(p.pose).x0 - 8, p.adapter.face!(p.pose)!.c.y + 60)] }, c);
  })(),
  // 31 — her highest praise (wide two-shot)
  (() => {
    const me = pip({ quiet: true, look: "upLeft" });
    return page([puff({ ...HIGH_L, emotion: "happy", look: "right" }), me], {
      words: [pipLeft(me, "It will\ndo.", 96)],
    });
  })(),
  // 32 — bouncing
  (() => {
    const p = puff({ x: HIGH_L.x, y: HIGH_L.y - 20, emotion: "excited", look: "right", arms: "cheer", bank: 6, motion: 0.4 });
    return page([p, pip({ look: "upLeft" })], { words: [highSays(p, "Again!\nAgain!\nYou hide!", 84)] });
  })(),
  // 33 — close on her, right of frame
  (() => {
    const me = pip({ quiet: true, look: "left" }, CU_R);
    return page([me], { words: [beside(me, -1, "Fine.\nCount.", 96, 40)] }, CU_R);
  })(),
  // 34 — the same staging as page 5
  countSays("One. Two.\nThree."),
  // 35 — (no words) the same picture as page 7
  page(HIDING),
  // 36 — end page: Puff looking right at her; Pip still behind the blade
  page(
    [
      puff({ x: 640, y: 520, emotion: "happy", look: "right" }),
      on(PIP_PEEK, { x: ROOT, y: G, scale: PIP_S, lean: HIDE_LEAN, emotion: "neutral", look: "left", fluffInk: FLUFF_INK }),
    ],
    {
      kind: "end",
      html: <SmallText text="The End" x={800} y={1100} size={100} />,
    },
  ),
];

// Drawing pages: page 29's bubble is laid out by hand (FeelBubble), so its
// words are dropped from the drawn page; book.json still comes from PAGES.
const DRAWN = PAGES.map((p, i) => (i === 29 ? { ...p, words: [], over: () => (<>{bladeOf(P29_PIP)}<FeelBubble /></>) } : p));
const META = { slug: "hide-and-seek", title: "Hide and Seek" };

export const BOOK: BookDef = {
  ...makeBook({ ...META, pages: DRAWN }),
  bookJson: () => bookJsonOf({ ...META, pages: PAGES }),
};

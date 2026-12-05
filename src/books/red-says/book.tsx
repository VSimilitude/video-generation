import React from "react";
import {
  GREEN,
  GROUND_Y as G,
  Lettering,
  ORANGE,
  RED,
  SmallText,
  YELLOW,
  makeBook,
  on,
  type BubbleSpec,
  type CastAdapter,
  type CastEntry,
  type PageSpec,
  type ShardPose,
} from "../lib";
import { DizzyCurl, DropMarks, DustPuffs, FlipArc, GroundShadow, HopMarks, SwirlMarks, WobbleMarks } from "./props";

// "Red Says" — Little Big World book 9. Words and staging: manuscript.md
// beside this file (the source of truth). Page N of the composition is page N.
//
// The set: Red stands right of centre facing us, the same spot, size and pose
// on every wide page until 35. Orange one body-length to his right, a little
// behind (higher on the page, drawn first), looking at the reader, never at
// Red. The players (Green, Yellow) have the left half.
//
// Two repeated drawings carry the beat:
//   SILENCE    Red alone, large (RED_BIG) — 2, 5, 9, 12, 15, 19, 28; 29 and 34
//              add only a bubble (same right edge, same bottom edge).
//   "Red says" Orange alone, large (ORANGE_BIG) with the bubble in one place
//              (same right edge, same bottom edge) — 3, 6, 10, 13, 16, 20, 21,
//              23, 26, 31. 33 is the same framing, scared.
//
// Nobody is squashed: a hop raises the whole normal body, a spin is a tilt
// plus swirl marks, upside down is the whole character turned 180° (face and
// all) on the top of its head with wobble marks and a flip arc, and sitting
// is the kit's `sit`, sunk deep behind its grassy mound.
//
// Tails: the kit aims them beside the mouth; bubbles sit beside and a little
// above the speaker's head so the tails stay short.

const S = 1.35; // everyone's size on a wide page
const RED_X = 1010;
const ORANGE_AT = { x: 1310, y: G - 26, scale: 1.28 }; // a little behind Red
const GREEN_X = 250;
const YELLOW_X = 590;

type Pose = Partial<ShardPose>;

/** Red never changes: neutral, looking at us, mouth shut even on his own lines. */
const red = (o: Pose = {}): CastEntry =>
  on(RED, { x: RED_X, y: G, scale: S, ...o, emotion: "neutral", look: "camera", quiet: true });
/** Orange: neutral, looking at the reader, deadpan (mouth shut) — every page but 33. */
const orange = (o: Pose = {}): CastEntry =>
  on(ORANGE, { ...ORANGE_AT, emotion: "neutral", look: "camera", quiet: true, ...o });
const yellow = (o: Pose = {}): CastEntry => on(YELLOW, { x: YELLOW_X, y: G, scale: S, emotion: "happy", ...o });
const green = (o: Pose = {}): CastEntry => on(GREEN, { x: GREEN_X, y: G, scale: S, emotion: "neutral", ...o });

/** Red and Orange as always (Orange first: he is behind). */
const RED_W = red();
const ORANGE_W = orange();
const PAIR: CastEntry[] = [ORANGE_W, RED_W];

// --- bubbles -----------------------------------------------------------------

const SAFE = { x0: 64, x1: 1536 };
/** Bubble size estimate (bubble.tsx layout; Fredoka SemiBold ~0.56 em a letter). */
const bubbleW = (text: string, size: number) =>
  Math.max(...text.split("\n").map((l) => l.length)) * size * 0.56 + size * 1.24;
const bubbleH = (text: string, size: number) => text.split("\n").length * size * 1.14 + size * 0.92;
const faceC = (e: CastEntry) => e.adapter.face!(e.pose)!.c;

/**
 * A bubble beside `e`'s face on `side` (1 right, -1 left): its inner edge
 * `dx` px out from the face centre (negative overhangs the face), its bottom
 * `dy` px from the face centre (negative = above).
 */
function near(e: CastEntry, side: 1 | -1, text: string, size: number, dx?: number, dy?: number): BubbleSpec {
  const c = faceC(e);
  const k = e.pose.scale / S;
  dx ??= -30 * k;
  dy ??= -89 * k;
  const w = bubbleW(text, size);
  const h = bubbleH(text, size);
  let x = c.x + side * (dx + w / 2);
  x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, x));
  return { who: e.id, text, x: Math.round(x), y: c.y + dy - h / 2, size };
}
/** A bubble by its right edge and bottom edge (the repeated close-ups). */
function byRight(e: CastEntry, text: string, size: number, right: number, bottom: number): BubbleSpec {
  const w = bubbleW(text, size);
  return { who: e.id, text, x: Math.round(right - w / 2), y: Math.round(bottom - bubbleH(text, size) / 2), size };
}

/** Orange's line on a wide page: the bubble over HIM (centred on him as far as the page allows), never over Red. */
function overOrange(text: string, size: number): BubbleSpec {
  const c = faceC(ORANGE_W);
  const w = Math.max(...text.split("\n").map((l) => l.length)) * size * 0.5 + size * 1.24;
  const x = Math.min(c.x + 20, SAFE.x1 - w / 2);
  // Red's head is right beside him, so the bubble cannot come down to his
  // cheek from the side; it sits over him and its tail is hand-aimed down
  // his near (left) side to the cheek, outside his head and clear of Red.
  const f = ORANGE_W.adapter.face!(ORANGE_W.pose)!;
  return {
    who: ORANGE_W.id,
    text,
    x: Math.round(x),
    y: Math.round(c.y - 95 - bubbleH(text, size) / 2),
    size,
    tailTo: { x: Math.round(c.x - 82 * f.s), y: Math.round(c.y + 14 * f.s) },
  };
}

// --- the two repeated drawings -------------------------------------------------

// SILENCE: Red alone, large. One cast array, nothing else on the page.
const RED_BIG_E = red({ x: 1150, scale: 2.6 });
const RED_BIG: CastEntry[] = [RED_BIG_E];
const RED_FACE = faceC(RED_BIG_E);

const silence = (): PageSpec => ({ cast: RED_BIG });
const redSpeaks = (text: string): PageSpec => ({
  cast: RED_BIG,
  words: [byRight(RED_BIG_E, text, 100, RED_FACE.x - 274, RED_FACE.y + 60)],
});

// "Red says": Orange alone, large, looking at us; the bubble's right and
// bottom edges in one place every time.
const ORANGE_BIG_AT = { x: 1180, y: G, scale: 2.3 };
const ORANGE_BIG_E = orange(ORANGE_BIG_AT);
const ORANGE_BIG: CastEntry[] = [ORANGE_BIG_E];
const ORANGE_FACE = faceC(ORANGE_BIG_E);
const orangeSays = (text: string, size = 92): PageSpec => ({
  cast: ORANGE_BIG,
  words: [byRight(ORANGE_BIG_E, text, size, ORANGE_FACE.x - 243, ORANGE_FACE.y + 60)],
});

// --- moves ---------------------------------------------------------------------

const HOP = 120; // how far a hop lifts the whole body

/** The normal body turned over, standing on the top of its head at (x, G). */
function headstand(adapter: CastAdapter<ShardPose>, pose: ShardPose): ShardPose {
  const h = G - adapter.top({ ...pose, y: G, lean: 0 }).y;
  return { ...pose, y: G - h + 6 * pose.scale, lean: 180 };
}

/** Swirl marks round a spinning body (on its sides, clear of tails above). */
const swirlAround = (e: CastEntry, dir: 1 | -1, pushRight = 0, trimRightLow = 0) => {
  const h = e.adapter.hull(e.pose);
  return (
    <SwirlMarks
      cx={h.cx}
      cy={h.cy + 10}
      rx={h.rx * 1.32}
      ry={h.ry * 1.1}
      dir={dir}
      pushRight={pushRight}
      trimRightLow={trimRightLow}
    />
  );
};

/**
 * Upside down: the whole character turned over, rig face and all (mouth above
 * the eyes, brows under them), on the top of its head. Wobble marks at the
 * raised end of the body and a dotted flip arc over it, so a reader sees a
 * headstand and not a hat. `arcDir` 1 = the arc comes down on the right.
 */
const headstandMarks = (e: CastEntry, arcDir: 1 | -1 = 1, arc = true) => {
  const s = e.pose.scale;
  const feet = e.pose.y; // the raised end of the ribbon
  return (
    <>
      <GroundShadow x={e.pose.x} w={130 * s} />
      <WobbleMarks x={e.pose.x} y={feet + 40 * s} w={190 * s} s={s / 1.35} />
      {arc ? <FlipArc x={e.pose.x} top={feet - 70 * s} rx={150 * s} dir={arcDir} s={s / 1.35} /> : null}
    </>
  );
};

// --- sitting (35–39) -------------------------------------------------------------

/** Sitting: the kit's sit, sunk deeper (ribbon behind the mound) so it reads. */
const sat: Pose = { sit: 1, sitDrop: 62 };

const sitters = (o: { yellow?: Pose; green?: Pose } = {}) => {
  const g = green({ ...sat, ...o.green });
  const y = yellow({ ...sat, ...o.yellow });
  return { g, y, cast: [orange({ y: G, ...sat }), red({ ...sat }), g, y] };
};

// --- pages -----------------------------------------------------------------------

// 1, 4, 7: Yellow at the left
const y1 = yellow({ x: 330, emotion: "happy", look: "right", armsDown: true });
const y4 = yellow({ x: 330, emotion: "excited", look: "right", armsDown: true });
const y7 = yellow({ x: 720, emotion: "neutral", look: "right", quiet: true, armsDown: true });
// 8: Green wanders in at the far left
const g8 = green({ x: 170, emotion: "happy", look: "right" });
// 11: both mid-hop
const hopG = green({ y: G - HOP, emotion: "neutral" });
const hopY = yellow({ y: G - HOP, emotion: "excited", armsDown: true });
// 14: both spinning (a tilt; Green one way, Yellow the other)
// (just the two players: Red and Orange are off this page)
const spinG = green({ x: 900, lean: -16, emotion: "grumpy", quiet: true });
const spinY = yellow({ x: 1290, lean: 16, emotion: "excited" });
// 17: on their heads, just the two players, a little closer (Yellow's arms
// off: upside down they hung over his face)
const UP_S = 1.6;
const up17G = green(headstand(GREEN, { x: 330, y: G, scale: UP_S, emotion: "grumpy", quiet: true }));
const up17Y = yellow(headstand(YELLOW, { x: 1250, y: G, scale: UP_S, arms: false, emotion: "excited" }));
// 18: Green, still upside down, close-up
const up18 = green(headstand(GREEN, { x: 1180, y: G, scale: 2.3, emotion: "sad", quiet: true }));
// cover
const upCoverG = green(headstand(GREEN, { x: 235, y: G, scale: S, emotion: "happy", quiet: true }));
const upCoverY = yellow(headstand(YELLOW, { x: 580, y: G, scale: S, arms: false, emotion: "happy", quiet: true }));
// 22: hop AND spin
const messG = green({ y: G - HOP, lean: -18, emotion: "neutral" });
const messY = yellow({ y: G - HOP - 30, lean: 20, emotion: "excited" });
// 24: the two players, closer (Red and Orange are off this page)
const g24 = green({ x: 300, scale: 1.7, emotion: "grumpy", quiet: true, lean: -6 });
const y24 = yellow({ x: 1250, scale: 1.7, emotion: "excited", look: "left", armsDown: true });
// 25
const y25 = yellow({ emotion: "skeptical", look: "right", quiet: true, armsDown: true });
// 27: Yellow right beside Red, clear of him, looking at him
const y27 = yellow({ x: 710, emotion: "neutral", look: "right", quiet: true, armsDown: true });
// 32
const g32 = green({ emotion: "skeptical", look: "right", quiet: true });
// 35: everybody sits at once (wide)
const s35 = sitters({ green: { emotion: "happy" }, yellow: { emotion: "happy", look: "left" } });
// 36: Yellow and Red, closer: Yellow waving at Red
const Y36 = yellow({ x: 1180, scale: 1.9, ...sat, emotion: "happy", look: "left", armsDown: true });
const R36 = red({ x: 380, scale: 1.9, ...sat });
// 37, 38
const red37 = red({ x: 1120, scale: 2.4, ...sat });
const orange38 = orange({ ...ORANGE_BIG_AT, ...sat });

const PAGES: PageSpec[] = [
  // 0 — cover
  {
    kind: "cover",
    // Orange is mid-sentence with no bubble, deadpan: a plain neutral face.
    cast: [upCoverG, upCoverY, red({ x: 960 }), orange({ x: 1270 })],
    under: () => (
      <>
        {headstandMarks(upCoverG, -1, false)}
        {headstandMarks(upCoverY, 1)}
      </>
    ),
    html: (
      <>
        <Lettering lines={["Red Says"]} x={800} y={110} size={210} color="#e0473c" />
        <SmallText text="A Little Big World book" x={800} y={420} size={52} />
      </>
    ),
  },
  // 1 — Yellow arrives, waving
  { cast: [y1, ...PAIR], words: [near(y1, 1, "Hi, Red!\nHi, Orange!\nLet's play\na game!", 92)] },
  // 2
  silence(),
  // 3
  orangeSays("Red says yes."),
  // 4
  { cast: [y4, ...PAIR], words: [near(y4, 1, "Great!\nWhat game?", 110)] },
  // 5
  silence(),
  // 6
  orangeSays("Red says\nthe game is\nRed Says."),
  // 7 — two bubbles: Yellow asks (left), Orange answers (right)
  {
    cast: [y7, ...PAIR],
    words: [near(y7, -1, "How do\nyou play?", 80, 145, 0), overOrange("Red\nsays.\nYou do.", 84)],
  },
  // 8 — Green wanders in at the far left
  {
    cast: [g8, yellow({ emotion: "happy", look: "left" }), ...PAIR],
    words: [near(g8, 1, "Can I\nplay?", 104), overOrange("Red\nsays\nyes.", 92)],
  },
  // 9
  silence(),
  // 10
  orangeSays("Red says hop."),
  // 11 — mid-hop
  {
    cast: [hopG, hopY, ...PAIR],
    words: [near(hopY, 1, "Great hop,\neverybody!", 104)],
    under: () => (
      <>
        <HopMarks x={GREEN_X} bottom={G - HOP - 4} w={260} />
        <HopMarks x={YELLOW_X} bottom={G - HOP - 4} w={260} />
      </>
    ),
  },
  // 12
  silence(),
  // 13
  orangeSays("Red says spin."),
  // 14 — spinning
  {
    cast: [spinG, spinY],
    words: [near(spinG, -1, "I do not\nlike spin.", 92, 170, 0)],
    under: () => (
      <>
        {swirlAround(spinG, -1)}
        {swirlAround(spinY, 1)}
      </>
    ),
  },
  // 15
  silence(),
  // 16
  orangeSays("Red says\nstand on\nyour head."),
  // 17 — upside down (just the players, a little closer)
  {
    cast: [up17G, up17Y],
    words: [near(up17Y, -1, "Great\nupside\ndown,\nGreen!", 88, 172, 70)],
    under: () => (
      <>
        {headstandMarks(up17G, -1)}
        {headstandMarks(up17Y, 1)}
      </>
    ),
  },
  // 18 — Green, still upside down, close-up
  {
    cast: [up18],
    words: [near(up18, -1, "Does Red say\nsit down?", 100, 243, 60)],
    under: () => headstandMarks(up18, 1, false),
  },
  // 19
  silence(),
  // 20
  orangeSays("Red says\nnot yet."),
  // 21 — the same drawing, new words
  orangeSays("Red says\nhop AND spin."),
  // 22 — (no words) a happy mess
  {
    cast: [messG, messY, ...PAIR],
    under: () => (
      <>
        <HopMarks x={GREEN_X} bottom={G - HOP - 4} w={260} />
        <HopMarks x={YELLOW_X} bottom={G - HOP - 34} w={260} />
        {swirlAround(messG, -1)}
        {swirlAround(messY, 1)}
      </>
    ),
  },
  // 23
  orangeSays("Red says\nsay banana."),
  // 24 — Yellow excited (first, up high), Green grumpy and dizzy
  {
    cast: [g24, y24],
    words: [near(y24, -1, "Banana!", 110, 180, 20), near(g24, 1, "Banana.", 88, 190, 220)],
    over: () => {
      const t = g24.adapter.top(g24.pose);
      return <DizzyCurl x={t.x - 10} y={t.y - 20} s={2.4} />;
    },
  },
  // 25 — Yellow has stopped
  { cast: [green(), y25, ...PAIR], words: [near(y25, 1, "Orange.\nDid Red say\nall that?", 100)] },
  // 26 — the same drawing as page 3
  orangeSays("Red says yes."),
  // 27 — Yellow comes right up to Red
  {
    cast: [green({ look: "right" }), ...PAIR, y27],
    words: [near(y27, -1, "Red? Did\nyou say\nbanana?", 100)],
  },
  // 28
  silence(),
  // 29 — the same drawing, with a bubble
  redSpeaks("I said\nnothing."),
  // 30 — (no words) staring at Red
  { cast: [green({ emotion: "amazed", look: "right" }), yellow({ emotion: "amazed", look: "right" }), ...PAIR] },
  // 31
  orangeSays("Red says\nhe said\nnothing."),
  // 32 — they turn to Orange
  {
    cast: [g32, yellow({ emotion: "skeptical", look: "right" }), ...PAIR],
    words: [near(g32, 1, "So who\nsaid hop.", 108)],
  },
  // 33 — (no words) Orange alone; for the first time his face changes
  { cast: [orange({ ...ORANGE_BIG_AT, emotion: "scared", shake: 1 })] },
  // 34 — the same drawing, with a bubble
  redSpeaks("Orange says\nsit down."),
  // 35 — everybody sits at once: a big drop, plonk marks and dust
  {
    cast: s35.cast,
    words: [near(s35.g, 1, "This is a\nnice spot.", 104)],
    under: () => (
      <>
        {s35.cast.map((e) => (
          <DustPuffs key={e.id} x={e.pose.x} w={250 * e.pose.scale} s={e.pose.scale / 1.35} />
        ))}
      </>
    ),
    over: () => (
      <>
        {s35.cast
          .filter((e) => e !== s35.g && e !== s35.y)
          .map((e) => {
            const t = e.adapter.top(e.pose);
            return <DropMarks key={e.id} x={t.x} y={t.y - 6} s={e.pose.scale / 1.35} />;
          })}
      </>
    ),
  },
  // 36 — Yellow, sitting, close to us, waves at Red (just the two of them)
  { cast: [R36, Y36], words: [near(Y36, -1, "Great\ngame,\nRed!", 96, 210, 40)] },
  // 37 — Red, sitting, close
  { cast: [red37], words: [byRight(red37, "Peace and\nquiet.", 110, faceC(red37).x - 254, faceC(red37).y + 60)] },
  // 38 — Orange, sitting, close
  {
    cast: [orange38],
    words: [byRight(orange38, "What\nRed said.", 100, faceC(orange38).x - 243, faceC(orange38).y + 60)],
  },
  // 39 — end page: all four sitting in a row, Yellow waving at us
  {
    kind: "end",
    cast: [
      green({ x: 260, scale: 1.65, ...sat, emotion: "happy" }),
      yellow({ x: 620, scale: 1.65, ...sat, emotion: "happy", look: "camera" }),
      red({ x: 980, scale: 1.65, ...sat }),
      orange({ x: 1340, y: G, scale: 1.65, ...sat }),
    ],
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  },
];

export const BOOK = makeBook({ slug: "red-says", title: "Red Says", pages: PAGES });

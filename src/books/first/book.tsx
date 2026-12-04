import React from "react";
import {
  BLUE,
  Flower,
  GREEN,
  GROUND_Y as G,
  GrassBlade,
  Lettering,
  ORANGE,
  RED,
  SmallText,
  YELLOW,
  makeBook,
  on,
  type CastEntry,
  type PageSpec,
  type ShardPose,
} from "../lib";
import { BounceMarks, Bump, FinishTree, LongStreak, Path, Steps } from "./props";

// "First!" — Little Big World book 2. Words and staging: manuscript.md beside
// this file (the source of truth). Page N of the composition is page N.
//
// The set: one long path, the tree at the right. Red and Orange walk it left
// to right; Red's place (R0…R6, the manuscript's third column) is his x on
// every full-set page and only ever goes up. Orange is always one body
// behind him and never looks at him. Red's face never changes: neutral,
// looking ahead, mouth shut (`quiet`) even on his own lines.

const S = 1.35; // everyone's size on a full-set page
const GAP = 290; // one body-length: Orange behind Red
const AHEAD = 340; // Blue beside Red, a little ahead (room for his shake lines)
/** Going slow (23–31): Blue level with Red, in front of him (nearer us, lower). */
const LEVEL = { dx: 235, dy: 40 };
type Place = 0 | 1 | 2 | 3 | 4 | 5 | 6;
// R6 sits 70px further left so Blue's head (at R6 + AHEAD) clears the canopy.
const RED_AT: Record<Place, number> = { 0: 470, 1: 530, 2: 595, 3: 665, 4: 740, 5: 820, 6: 830 };
/** The tree grows as they get closer. */
const TREE: Record<Place, { x: number; s: number }> = {
  0: { x: 1440, s: 0.5 },
  1: { x: 1440, s: 0.52 },
  2: { x: 1440, s: 0.55 },
  3: { x: 1450, s: 0.62 },
  4: { x: 1460, s: 0.72 },
  5: { x: 1490, s: 1.0 },
  6: { x: 1490, s: 1.1 },
};

const red = (o: Partial<ShardPose> = {}): CastEntry =>
  on(RED, { x: 0, y: G, scale: S, ...o, emotion: "neutral", look: "right", quiet: true });
const orange = (o: Partial<ShardPose> & Pick<ShardPose, "x">): CastEntry =>
  on(ORANGE, { y: G, scale: S, emotion: "neutral", look: "camera", ...o });
const blue = (o: Partial<ShardPose> & Pick<ShardPose, "x">): CastEntry =>
  on(BLUE, { y: G, scale: S, emotion: "excited", look: "right", lean: 7, ...o });
// Half a sit: a full sit hides all but the tops of his ribbon behind the
// mound and he reads as a head over a bush (p39 sits at 0.35 for the same reason).
const green = (o: Partial<ShardPose> & Pick<ShardPose, "x">): CastEntry =>
  on(GREEN, { y: G, scale: S, emotion: "happy", sit: 0.5, ...o });

/** Red and Orange at their place on the path. Orange speaks quietly too (deadpan). */
const walkers = (r: Place, o: Partial<ShardPose> = {}): CastEntry[] => [
  orange({ x: RED_AT[r] - GAP, quiet: true, ...o }),
  red({ x: RED_AT[r] }),
];

/** The walking cue behind Red and Orange (none once they have arrived: R6). */
const walking = (r: Place) => (
  <>
    <Steps x={RED_AT[r] - GAP} s={S} />
    <Steps x={RED_AT[r]} s={S} />
  </>
);
const set = (r: Place, extra: { leaves?: number } = {}) => () => (
  <>
    <Path />
    <FinishTree x={TREE[r].x} s={TREE[r].s} leaves={extra.leaves} />
    {r < 6 ? walking(r) : null}
  </>
);
/** Blue level with Red at place r (going slow). */
const level = (r: Place) => ({ x: RED_AT[r] + LEVEL.dx, y: G + LEVEL.dy });
const pathOnly = () => <Path />;

// Pages 7 and 16: the same drawing except for Red's place.
const streakPage = (r: Place): PageSpec => ({
  cast: [blue({ x: 1200, speed: 1, streak: true, lean: 0 }), ...walkers(r)],
  under: () => (
    <>
      <Path />
      <FinishTree x={TREE[r].x} s={TREE[r].s} />
      <LongStreak x0={RED_AT[r] + 170} x1={1215} y={G - 215} h={200} />
      {walking(r)}
    </>
  ),
});

// Pages 8 and 17: Blue has bumped into the tree; more leaves the second time.
const AT_TREE = { x: 1220, s: 1.35 };
const bumpPage = (text: string, leaves: number): PageSpec => ({
  cast: [blue({ x: 1050, lean: -8, look: "camera" })],
  words: [{ who: "Blue", text, x: 560, y: 420, size: 96 }],
  under: () => (
    <>
      <Path />
      <FinishTree x={AT_TREE.x} s={AT_TREE.s} leaves={leaves} seed={leaves} />
      <Bump x={AT_TREE.x - 48} y={G - 230} />
    </>
  ),
});

// Red alone, large (pages 2, 13, 35): one drawing, three lines.
// The bubble's bottom-right corner and the tail tip are the same on all three
// (the tip is p2's); only the box grows for the longer line on 35. Red walks
// on 2 and 13 (step ticks) and has arrived on 35 (none).
const RED_BIG: CastEntry[] = [red({ x: 1020, scale: 2.4 })];
const RED_TIP = { x: 775, y: 632 };
const redAlone = (text: string, size: number, at: { x: number; y: number }, walks: boolean): PageSpec => ({
  cast: RED_BIG,
  words: [{ who: "Red", text, ...at, size, tailTo: RED_TIP }],
  under: () => (
    <>
      <Path />
      {walks ? <Steps x={1020} s={2.4} /> : null}
    </>
  ),
});

// Red and Orange, closer (pages 4, 5, 14): one drawing, the bubble moves.
const PAIR: CastEntry[] = [
  orange({ x: 520, scale: 1.7, quiet: true }),
  red({ x: 1110, scale: 1.7 }),
];
const pairPage = (who: "Red" | "Orange", text: string): PageSpec => ({
  cast: PAIR,
  words: [
    who === "Red"
      ? { who, text, x: 1060, y: 330, size: 100 }
      : { who, text, x: 520, y: 330, size: 100 },
  ],
  under: () => (
    <>
      <Path />
      <Steps x={520} s={1.7} />
      <Steps x={1110} s={1.7} />
    </>
  ),
});

// The flower on 27 (about 80px clear of Blue, big enough to see) and the
// same flower in the close-up on 28 (scaled with Blue: 2.4 / 1.35).
const FLOWER27 = { x: 1265, s: 0.88 };
const CLOSE = 2.4 / S;

const END_S = 1.1; // the end page's group

// Green's line on 19 and 37: word for word, laid out the same.
const GREEN_SPOT = { x: 1270 };
const GREEN_LINE = { who: "Green", text: "This is a\nnice spot.", x: 820, y: 560, size: 96 };
const grass = (xs: number[]) => (
  <>
    {xs.map((x, i) => (
      <GrassBlade key={x} x={x} y={G + 4} h={70 + (i % 3) * 18} lean={i % 2 ? 10 : -8} w={12} />
    ))}
  </>
);

const PAGES: PageSpec[] = [
  // 0 — cover
  {
    kind: "cover",
    cast: [red({ x: 430 }), blue({ x: 1080, speed: 1, streak: true, lean: 0 })],
    under: () => (
      <>
        <Path />
        <FinishTree x={1440} s={0.5} />
        <Steps x={430} s={S} />
      </>
    ),
    html: (
      <>
        <Lettering lines={["First!"]} x={800} y={140} size={200} color="#3b8fe0" />
        <SmallText text="A Little Big World book" x={800} y={440} size={52} />
      </>
    ),
  },
  // 1 — Blue zooms in and stops beside Red
  {
    cast: [...walkers(0), blue({ x: 900, speed: 0.25, lean: 2, look: "left" })],
    words: [{ who: "Blue", text: "Red! Red!\nLet's race!", x: 1000, y: 470, size: 100 }],
    under: set(0),
  },
  // 2
  redAlone("No.", 140, { x: 440, y: 470 }, true),
  // 3 — Blue points himself at the far tree
  {
    cast: [...walkers(0), blue({ x: 880, lean: 12, look: "right" })],
    words: [{ who: "Blue", text: "Race you\nto the tree!", x: 900, y: 440, size: 100 }],
    under: set(0),
  },
  // 4
  pairPage("Red", "I am walking\nto the tree."),
  // 5
  pairPage("Orange", "What\nRed said."),
  // 6 — Blue crouched to start: a forward lean, a little lower, shake marks (no squash)
  {
    cast: [...walkers(0), blue({ x: 870, y: G + 24, lean: 16, shake: 0.6, look: "right" })],
    words: [{ who: "Blue", text: "Ready? Set?\nGO!", x: 900, y: 490, size: 110 }],
    under: set(0),
  },
  // 7 — (no words) the streak
  streakPage(0),
  // 8 — first at the tree
  bumpPage("First!\nSorry, tree!\nI am FIRST!", 5),
  // 9 — nobody
  {
    cast: [blue({ x: 930, emotion: "neutral", look: "left", lean: 0, quiet: true })],
    words: [{ who: "Blue", text: "Hello?", x: 560, y: 600, size: 110 }],
    under: () => (
      <>
        <Path />
        <FinishTree x={AT_TREE.x} s={AT_TREE.s} />
      </>
    ),
  },
  // 10 — (no words) very wide: the long empty path
  {
    cast: [
      orange({ x: 115, scale: 0.42 }),
      red({ x: 205, scale: 0.42 }),
      blue({ x: 1380, scale: 0.42, emotion: "neutral", look: "left", lean: 0 }),
    ],
    under: () => (
      <>
        <Path />
        <FinishTree x={1480} s={0.5} />
        <Steps x={115} s={0.42} />
        <Steps x={205} s={0.42} />
      </>
    ),
  },
  // 11 — close-up
  {
    cast: [blue({ x: 1030, scale: 2.5, emotion: "sad", look: "camera", lean: -4, quiet: true })],
    words: [{ who: "Blue", text: "Nobody\nsaw me.", x: 420, y: 470, size: 110 }],
    under: pathOnly,
  },
  // 12 — streaked back, stops by Red
  {
    cast: [...walkers(1), blue({ x: RED_AT[1] + AHEAD, speed: 0.45, dir: -1, lean: -2, look: "left" })],
    words: [{ who: "Blue", text: "Red! I was first!\nDid you see?", x: 950, y: 480, size: 88 }],
    under: set(1),
  },
  // 13
  redAlone("No.", 140, { x: 440, y: 470 }, true),
  // 14
  pairPage("Orange", "Red was\nwalking."),
  // 15 — bouncing in front of them
  {
    cast: [...walkers(1), blue({ x: 960, y: G - 80, lean: 0, look: "left" })],
    words: [{ who: "Blue", text: "I will do it again.\nWatch me! Watch!", x: 1040, y: 360, size: 88 }],
    under: () => (
      <>
        <Path />
        <FinishTree x={TREE[1].x} s={TREE[1].s} />
        {walking(1)}
        <BounceMarks x={960} y={G - 60} w={280} />
      </>
    ),
  },
  // 16 — (no words) the streak again
  streakPage(1),
  // 17 — first again
  bumpPage("First!\nSorry, tree!\nFirst AGAIN!", 10),
  // 18 — back with Red
  {
    cast: [...walkers(2), blue({ x: RED_AT[2] + AHEAD, look: "left", lean: -4 })],
    words: [
      { who: "Blue", text: "Did you see\nTHAT one?", x: 1110, y: 290, size: 92 },
      { who: "Red", text: "No.", x: 560, y: 520, size: 110 },
    ],
    under: set(2),
  },
  // 19 — Green on his own
  {
    cast: [green({ x: GREEN_SPOT.x })],
    words: [GREEN_LINE],
    under: () => grass([1030, 1070, 1480, 1520, 1560]),
  },
  // 20 — Blue rushes over to Green
  {
    cast: [blue({ x: 800, look: "right", lean: 10 }), green({ x: GREEN_SPOT.x, look: "left" })],
    words: [
      { who: "Blue", text: "Green! Did\nYOU see me?", x: 500, y: 450, size: 92 },
      { who: "Green", text: "I saw\na spot.", x: 1300, y: 500, size: 96 },
    ],
    under: () => grass([1030, 1070, 1480, 1520, 1560]),
  },
  // 21 — small on a lot of empty page
  {
    cast: [blue({ x: 1150, scale: 0.75, emotion: "grumpy", look: "camera", lean: 0, quiet: true })],
    words: [{ who: "Blue", text: "I was first\ntwo times.\nNobody saw!", x: 680, y: 560, size: 92 }],
    under: pathOnly,
  },
  // 22 — an idea (close-up)
  {
    cast: [blue({ x: 1190, scale: 2.5, emotion: "amazed", look: "upLeft", lean: 0, quiet: true })],
    words: [{ who: "Blue", text: "I know!\nI will go SLOW.", x: 500, y: 380, size: 96 }],
    under: pathOnly,
  },
  // 23 — going slow (it takes everything he has)
  {
    cast: [...walkers(3), blue({ ...level(3), emotion: "scared", look: "camera", lean: 0, shake: 1, quiet: true })],
    words: [{ who: "Blue", text: "I am\ngoing slow.", x: 1020, y: 430, size: 100 }],
    under: set(3),
  },
  // 24 — (no words) the three in a row
  {
    cast: [...walkers(3), blue({ ...level(3), emotion: "scared", look: "camera", lean: 0, shake: 1 })],
    under: set(3),
  },
  // 25
  {
    cast: [...walkers(3), blue({ ...level(3), emotion: "grumpy", look: "left", lean: 0, shake: 0.5, quiet: true })],
    words: [
      { who: "Blue", text: "This is\nso slow.", x: 1010, y: 340, size: 96 },
      { who: "Red", text: "Yes.", x: 580, y: 500, size: 110 },
    ],
    under: set(3),
  },
  // 26
  {
    cast: [...walkers(4), blue({ ...level(4), emotion: "sad", look: "camera", lean: 0, shake: 0.5, quiet: true })],
    words: [
      { who: "Blue", text: "Slow\nis hard.", x: 1090, y: 320, size: 100 },
      { who: "Orange", text: "Red\nlikes it.", x: 390, y: 480, size: 96 },
    ],
    under: set(4),
  },
  // 27 — a flower by the path
  {
    cast: [...walkers(4), blue({ ...level(4), emotion: "amazed", look: { x: 1, y: 1 }, lean: 8, quiet: true })],
    words: [{ who: "Blue", text: "Oh. A flower.\nHi, flower.", x: 930, y: 400, size: 96 }],
    under: () => (
      <>
        {set(4)()}
        <Flower x={FLOWER27.x} y={G + 28} s={FLOWER27.s} />
      </>
    ),
  },
  // 28 — close-up with the flower
  {
    cast: [blue({ x: 620, scale: 2.4, emotion: "happy", look: { x: 1, y: 0.9 }, lean: 4 })],
    words: [{ who: "Blue", text: "I never\nsaw that\nbefore.", x: 1220, y: 330, size: 100 }],
    under: () => (
      <>
        <Path />
        <Flower x={620 + (FLOWER27.x - level(4).x) * CLOSE} y={G + 2} s={FLOWER27.s * CLOSE} />
      </>
    ),
  },
  // 29 — the tree is close
  {
    cast: [...walkers(5), blue({ ...level(5), look: "right", lean: 6 })],
    words: [{ who: "Blue", text: "Look!\nThe tree!", x: 1020, y: 380, size: 104 }],
    under: set(5),
  },
  // 30 — must not zoom
  {
    cast: [...walkers(5), blue({ ...level(5), emotion: "scared", look: "right", lean: 11, shake: 1, quiet: true })],
    words: [{ who: "Blue", text: "Must. Not.\nZoom.", x: 990, y: 370, size: 108 }],
    under: set(5),
  },
  // 31 — (no words) all three reach the tree together
  {
    cast: [...walkers(6), blue({ ...level(6), emotion: "happy", look: "camera", lean: 0 })],
    under: set(6),
  },
  // 32
  {
    cast: [...walkers(6), blue({ x: RED_AT[6] + AHEAD, look: "camera", lean: 0 })],
    words: [{ who: "Blue", text: "We are here!\nAt the same time!", x: 660, y: 470, size: 92 }],
    under: set(6),
  },
  // 33
  {
    cast: [...walkers(6), blue({ x: RED_AT[6] + AHEAD, emotion: "neutral", look: "left", lean: 0 })],
    words: [{ who: "Orange", text: "Who was\nfirst?", x: 330, y: 440, size: 100 }],
    under: set(6),
  },
  // 34 — Blue thinks, then:
  {
    cast: [...walkers(6), blue({ x: RED_AT[6] + AHEAD, emotion: "skeptical", look: "upLeft", lean: 0 })],
    words: [{ who: "Blue", text: "Everybody.\nEverybody\nwas first!", x: 960, y: 390, size: 100 }],
    under: set(6),
  },
  // 35
  redAlone("Very\ndramatic.", 100, { x: 354, y: 454 }, false),
  // 36 — Yellow arrives
  {
    cast: [
      on(YELLOW, { x: 200, y: G, scale: S, emotion: "happy", look: "right" }),
      ...walkers(6),
      blue({ x: RED_AT[6] + AHEAD, emotion: "happy", look: "left", lean: 0 }),
    ],
    words: [{ who: "Yellow", text: "Great race,\neverybody!", x: 400, y: 400, size: 96 }],
    under: set(6),
  },
  // 37 — Green under the tree, the same line laid out the same
  {
    cast: [green({ x: GREEN_SPOT.x })],
    words: [GREEN_LINE],
    under: () => (
      <>
        <Path />
        <FinishTree x={TREE[6].x} s={TREE[6].s} />
        {grass([1030, 1070])}
      </>
    ),
  },
  // 38 — again?
  {
    // Red stands under the tree (his face never changes: no sit squash).
    cast: [red({ x: 1150 }), blue({ x: 680, y: G - 80, lean: 0, look: "right" })],
    words: [
      { who: "Blue", text: "Again?", x: 560, y: 330, size: 110 },
      { who: "Red", text: "No.", x: 1090, y: 470, size: 110 },
    ],
    under: () => (
      <>
        <Path />
        <FinishTree x={TREE[6].x} s={TREE[6].s} />
        <BounceMarks x={680} y={G - 60} w={280} />
      </>
    ),
  },
  // 39 — end page: Blue streaks off anyway
  {
    kind: "end",
    cast: [
      // The group at 1.1, ~260 apart; Red and Orange stand (only Green sits),
      // Green left of the trunk.
      blue({ x: 40, scale: 1.1, speed: 0.4, dir: -1, streak: true, lean: 0, look: "left" }),
      on(YELLOW, { x: 520, y: G, scale: END_S, emotion: "happy", look: "left" }),
      orange({ x: 780, scale: END_S }),
      red({ x: 1040, scale: END_S }),
      green({ x: 1300, scale: END_S, sit: 0.35 }),
    ],
    under: () => (
      <>
        <Path />
        <FinishTree x={TREE[6].x} s={TREE[6].s} />
      </>
    ),
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  },
];

export const BOOK = makeBook({ slug: "first", title: "First!", pages: PAGES });

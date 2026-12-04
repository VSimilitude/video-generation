import React from "react";
import {
  BLUE,
  Flower,
  GREEN,
  GROUND_Y as G,
  GrassBlade,
  Lettering,
  ORANGE,
  PageSvg,
  RED,
  SmallText,
  YELLOW,
  makeBook,
  on,
  type CastAdapter,
  type CastEntry,
  type PageSpec,
  type ShardPose,
} from "../lib";
import { ArrivalTree, BounceMarks, Bump, FinishTree, LongStreak, Path, ShakeSide, Steps } from "./props";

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
/** Going slow (23–30): Blue level with Red, a little nearer us; far enough right that his shake lines clear Red. */
const LEVEL = { dx: 345, dy: 20 };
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
/** 23 and 24: Blue a little further right, so his left shake lines clear the end of Red's body. */
const level3 = () => ({ ...level(3), x: level(3).x + 40 });

/**
 * Blue shaking on his LEFT side only (30: his right-hand lines ran into the
 * tree's canopy). The kit's own lines are turned off and the left half drawn
 * on the ellipse the kit draws them round (100 x 90 local units, centred 20
 * below the adapter hull's centre).
 */
const BLUE_LEFT_SHAKE: CastAdapter<ShardPose> = {
  ...BLUE,
  Draw: ({ pose, speaking }) => {
    const h = BLUE.hull(pose);
    const k = h.rx / 98;
    return (
      <>
        {pose.shake ? (
          <PageSvg>
            <ShakeSide cx={h.cx} cy={h.cy + 20 * k} rx={100 * k} ry={90 * k} side={-1} pairs={pose.shake > 0.5 ? 3 : 2} width={Math.max(5, 8 * pose.scale)} />
          </PageSvg>
        ) : null}
        <BLUE.Draw pose={{ ...pose, shake: 0 }} speaking={speaking} />
      </>
    );
  },
};
const pathOnly = () => <Path />;

/**
 * Where a tail ends beside a shard's face (not on his crown): his outline at
 * about eye height on `side` (1 = right).
 */
const besideFace = (e: CastEntry, side: 1 | -1, deg = -22) => {
  const h = e.adapter.hull(e.pose);
  const a = (deg * Math.PI) / 180;
  return { x: h.cx + side * Math.cos(a) * h.rx, y: h.cy + Math.sin(a) * h.ry };
};

/**
 * A tail tip right by the speaker's mouth: out from the mouth toward `to`
 * (the bubble's near corner) to where it leaves the body outline.
 */
const toward = (e: CastEntry, to: { x: number; y: number }, pad = 6) => {
  const m = e.adapter.mouth(e.pose);
  const h = e.adapter.hull(e.pose);
  const len = Math.hypot(to.x - m.x, to.y - m.y) || 1;
  const ux = (to.x - m.x) / len;
  const uy = (to.y - m.y) / len;
  const rx = h.rx + pad;
  const ry = h.ry + pad;
  const px = (m.x - h.cx) / rx;
  const py = (m.y - h.cy) / ry;
  const qx = ux / rx;
  const qy = uy / ry;
  const a = qx * qx + qy * qy;
  const b = 2 * (px * qx + py * qy);
  const c = px * px + py * py - 1;
  const t = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
  return { x: m.x + ux * t, y: m.y + uy * t };
};

/** A tail tip on the speaker's outline level with the mouth, on `side` (1 = right). */
const mouthSide = (e: CastEntry, side: 1 | -1, pad = 6) => {
  const m = e.adapter.mouth(e.pose);
  const h = e.adapter.hull(e.pose);
  const u = Math.max(-1, Math.min(1, (m.y - h.cy) / (h.ry + pad)));
  return { x: h.cx + side * (h.rx + pad) * Math.sqrt(1 - u * u), y: m.y };
};

/**
 * Two-shot (18, 25, 26): Blue on the left so his line, which comes first, is
 * on the left and highest; the one who answers on the right.
 */
const TWO = { left: 580, right: 1080, s: 1.6 };
const twoShot = (
  b: Partial<ShardPose>,
  other: CastEntry,
  first: { text: string; size: number },
  reply: { who: string; text: string; size: number },
  walk: boolean,
): PageSpec => {
  const bl = blue({ x: TWO.left, scale: TWO.s, lean: 0, look: "right", ...b });
  return {
    cast: [bl, other],
    words: [
      { who: "Blue", ...first, x: 360, y: 450, tailTo: besideFace(bl, -1) },
      { who: reply.who, text: reply.text, size: reply.size, x: 1320, y: 470, tailTo: besideFace(other, 1) },
    ],
    under: () => (
      <>
        <Path />
        {walk ? <Steps x={TWO.right} s={TWO.s} /> : null}
      </>
    ),
  };
};

/**
 * The arrival (31, 32, 34): a closer shot under the tree. The three side by
 * side, level, same size, all with their heads up in the low leaves (all
 * touching the tree), nobody ahead or nearer.
 */
const ARRIVE = { s: 1.35, xs: [900, 1150, 1400], canopy: { x0: 760, x1: 1545, bottom: 730 } };
const arrival = (b: Partial<ShardPose>, words: PageSpec["words"] = []): PageSpec => {
  const bl = blue({ x: ARRIVE.xs[0], scale: ARRIVE.s, lean: 0, look: "camera", ...b });
  return {
    cast: [
      bl,
      red({ x: ARRIVE.xs[1], scale: ARRIVE.s }),
      orange({ x: ARRIVE.xs[2], scale: ARRIVE.s, look: "camera", quiet: true }),
    ],
    words: words.map((w) => ("sound" in w || w.tailTo ? w : { ...w, tailTo: besideFace(bl, -1) })),
    under: () => (
      <>
        <Path />
        <ArrivalTree {...ARRIVE.canopy} />
      </>
    ),
  };
};

/** The group under the tree (39, 40). */
const UNDER = { tree: 1300, treeS: 1.5 };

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
const FLOWER27 = { x: 1330, s: 0.88 };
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

// Page 39: Blue streaks past low along the path, right in front of the four under the tree.
const B39 = { x: 1470, y: G + 150 };
const P39: PageSpec = (() => {
  const or = orange({ x: 930, scale: END_S, look: { x: 1, y: 0.6 }, quiet: true });
  const bl = blue({ ...B39, scale: 1.1, speed: 1, streak: true, lean: 0, look: "right" });
  const bh = BLUE.hull(bl.pose as ShardPose);
  // the streak's middle at the height of Blue's face (just in front of the four's ribbons)
  const sy = bh.cy - bh.ry * 0.2;
  return {
    cast: [
      on(YELLOW, { x: 570, y: G, scale: END_S, emotion: "happy", look: { x: 1, y: 0.6 } }),
      or,
      red({ x: 1140, scale: END_S, sit: 0.4 }),
      green({ x: 1360, scale: END_S, sit: 0.4, look: { x: 1, y: 0.6 } }),
      bl,
    ],
    // the tail comes down between Yellow's hand and Orange and ends at the side of Orange's mouth
    words: [{ who: "Orange", text: "Red saw.", x: 540, y: 600, size: 110, tailTo: mouthSide(or, -1, -30) }],
    under: () => (
      <>
        <Path />
        <FinishTree x={UNDER.tree} s={UNDER.treeS} />
      </>
    ),
    over: () => <LongStreak x0={-60} x1={bh.cx - bh.rx * 0.7} y={sy} h={150} />,
  };
})();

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
  // 18 — back with Red (two-shot: Blue's question left and highest, Red's answer right)
  twoShot({ emotion: "excited" }, red({ x: TWO.right, scale: TWO.s }), { text: "Did you see\nTHAT one?", size: 92 }, { who: "Red", text: "No.", size: 110 }, true),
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
    cast: [blue({ x: 1180, scale: 1.05, emotion: "grumpy", look: "camera", lean: 0, quiet: true })],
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
    cast: [...walkers(3), blue({ ...level3(), emotion: "scared", look: "camera", lean: 0, shake: 1, quiet: true })],
    words: [{ who: "Blue", text: "I am\ngoing slow.", x: 1020, y: 430, size: 100 }],
    under: set(3),
  },
  // 24 — (no words) the three in a row
  {
    cast: [...walkers(3), blue({ ...level3(), emotion: "scared", look: "camera", lean: 0, shake: 1 })],
    under: set(3),
  },
  // 25 — two-shot: Blue (grumpy, looking at Red), Red walking on
  twoShot({ emotion: "grumpy", shake: 0.5, quiet: true }, red({ x: TWO.right, scale: TWO.s }), { text: "This is\nso slow.", size: 96 }, { who: "Red", text: "Yes.", size: 110 }, true),
  // 26 — two-shot: Blue (sad), Orange
  twoShot({ emotion: "sad", look: "camera", shake: 0.5, quiet: true }, orange({ x: TWO.right, scale: TWO.s, quiet: true }), { text: "Slow\nis hard.", size: 100 }, { who: "Orange", text: "Red\nlikes it.", size: 96 }, true),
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
    cast: [
      ...walkers(5),
      on(BLUE_LEFT_SHAKE, { scale: S, ...level(5), emotion: "scared", look: "right", lean: 11, shake: 1, quiet: true } as ShardPose),
    ],
    words: [{ who: "Blue", text: "Must. Not.\nZoom.", x: 990, y: 370, size: 108 }],
    under: set(5),
  },
  // 31 — (no words) all three reach the tree at the same moment: side by side, level, all touching it
  arrival({ emotion: "happy" }),
  // 32
  arrival({ emotion: "excited", look: "camera" }, [{ who: "Blue", text: "We are here!\nAt the same\ntime!", x: 390, y: 610, size: 88 }]),
  // 33 — Orange (neutral), close
  {
    cast: [orange({ x: 1060, scale: 2.4, look: "camera", quiet: true })],
    words: [{ who: "Orange", text: "Who was\nfirst?", x: 440, y: 450, size: 120 }],
    under: () => (
      <>
        <Path />
        <FinishTree x={1560} s={2.2} />
      </>
    ),
  },
  // 34 — Blue delighted with his answer (plain happy, eyes open: the rig's "proud" lids read smug or sleepy)
  arrival({ emotion: "happy", look: "camera" }, [{ who: "Blue", text: "Everybody.\nEverybody\nwas first!", x: 380, y: 610, size: 96 }]),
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
  // 38 — one more: Blue bouncing (his line first, left and highest); Red sitting under the tree
  {
    cast: [red({ x: 1330, sit: 0.5 }), blue({ x: 620, y: G - 80, lean: 0, look: "right" })],
    words: [
      { who: "Blue", text: "One more.\nWill you\nwatch?", x: 400, y: 330, size: 100 },
      { who: "Red", text: "Yes.", x: 1110, y: 560, size: 110, tailTo: besideFace(red({ x: 1330, sit: 0.5 }), -1) },
    ],
    under: () => (
      <>
        <Path />
        <FinishTree x={TREE[6].x} s={TREE[6].s} />
        <BounceMarks x={620} y={G - 60} w={280} />
      </>
    ),
  },
  // 39 — the streak along the path at ground level (as on 7 and 16), passing right in front of
  // Yellow, Orange, Red and Green under the tree (low, over their ribbons, clear of their faces);
  // all four watching it. Orange's tail ends at Orange's mouth: the punchline.
  P39,
  // 40 — end page: Blue back (happy), sitting under the tree with Red, Orange and Green; Yellow waving at him
  {
    kind: "end",
    cast: [
      on(YELLOW, { x: 470, y: G, scale: END_S, emotion: "happy", look: "right" }),
      blue({ x: 760, scale: END_S, sit: 0.4, emotion: "happy", look: "camera", lean: 0 }),
      orange({ x: 980, scale: END_S, sit: 0.4 }),
      red({ x: 1200, scale: END_S, sit: 0.4 }),
      green({ x: 1420, scale: END_S, sit: 0.4 }),
    ],
    under: () => (
      <>
        <Path />
        <FinishTree x={UNDER.tree} s={UNDER.treeS} />
      </>
    ),
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  },
];

export const BOOK = makeBook({ slug: "first", title: "First!", pages: PAGES });

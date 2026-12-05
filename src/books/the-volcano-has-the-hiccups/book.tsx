import React from "react";
import {
  AshDust,
  BOOM,
  CLOUDIA,
  DRIP,
  GROUND_Y,
  Lettering,
  Raindrop,
  ShockMarks,
  SmallText,
  SmokePuff,
  Smudges,
  SpeedStreaks,
  VOLCANO,
  makeBook,
  on,
  volcanoCloseUp,
  volcanoCrater,
  type BoomPose,
  type CastEntry,
  type CloudiaPose,
  type DripPose,
  type LaidBubble,
  type PageSpec,
  type VolcanoPose,
  type Word,
} from "../lib";
import { kidTheme } from "../../lib/kid/theme";
import { DripHic, HopShadow, RING_BORN, RingsOver, RingsUnder, SneakMarks, VOLCANO_M, ringCount, type RingMove, type VolcanoMouthPose } from "./props";

// "The Volcano Has the Hiccups" — Little Big World book 7. Words and staging
// come from manuscript.md beside this file (the source of truth).
//
// The set never moves: the volcano at VOLC on every wide page, Drip at his
// foot on the left, the sky band along the top where the rings collect. The
// rings are the clock (props.tsx): every page's ring count comes from
// RING_BORN and is checked against the manuscript's third column below.

const G = GROUND_Y;
const SLUG = "the-volcano-has-the-hiccups";
const TITLE = "The Volcano Has the Hiccups";

// --- letter sizes ----------------------------------------------------------------
const TALK = 84; // everybody's normal lines
const VOLC_TALK = 72; // the volcano: calm, butler-ish (and his bubble has to fit low-left)
const BOOM_TALK = 110; // Boom: always big capitals, clearly bigger than anyone else
const BOO = 220; // the largest bubble lettering in the book
const HIC = 140; // an ordinary HIC!
const BIG_HIC = 230; // page 11: the largest sound word
const TINY_HIC = 60; // page 37: the smallest
const HIC_RED = "#e8644a";
/** Where an ordinary HIC! goes: left of the summit, clear of Cloudia (resting right of it) and of the new ring. */
const HIC_R = { x: 750, y: 350 };

// --- the set ----------------------------------------------------------------------
// The mountain stands a little right of centre (his right foot runs off the
// page): it leaves room on the left for Boom and his big bubbles.
const VOLC = { x: 1250, y: G, scale: 5.0 };
const DRIP_AT = { x: 190, y: G, scale: 0.62 };
/** Cloudia resting in the sky beside the summit: big enough that her eyes read. */
const CLOUDIA_REST = { x: 1440, y: 360, scale: 0.78 };
const CLOUDIA_SUMMIT = { x: 1250, y: 250, scale: 0.55 };
/** Boom, from page 20 on: always between Drip (far left, DRIP_L) and the mountain, at its foot. */
const BOOM_AT = { x: 840, y: G, scale: 1.6 };
/** Drip from page 20 on: far left, her arms clear of the page edge. */
const DRIP_L = 168;
/**
 * The volcano's bubble: one place for every line of his (4, 7, 13, 25, 35,
 * 38): low on the left at mouth height, so the tail is short, fat and
 * near-horizontal, well under his eye.
 */
const VBUB_RIGHT = 978; // his body box (the face) starts at 990
/** The bottom of his bubble: above Boom's head, so Drip and Boom stand clear under it. */
const VBUB_BOTTOM = 742;
/** Boom's bubble: up and to the right of him, its bottom just over his rings; the tail runs outside him. */

/** Where Drip and Boom stand when the volcano talks with Boom on the page: spread out under his bubble. */
const DRIP_V = DRIP_L;
const BOOM_V = BOOM_AT.x;

/** The manuscript's third column (null = page 8, no sky). */
const MS_RINGS: (number | null)[] = [
  1, 0, 0, 1, 1, 1, 2, 2, null, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6,
  6, 6,
];
const ringsUp = (page: number) => RING_BORN.filter((b) => b <= page).length;

const volc = (o: Partial<VolcanoMouthPose> = {}) =>
  on(VOLCANO_M, { ...VOLC, emotion: "neutral", ...o } as VolcanoMouthPose, { name: "Volcano" });
const drip = (o: Partial<DripPose> = {}) =>
  on(DRIP, { ...DRIP_AT, emotion: "neutral", look: { x: 0.6, y: -0.7 }, ...o } as DripPose);
const cloudia = (o: Partial<CloudiaPose> = {}) =>
  on(CLOUDIA, { ...CLOUDIA_REST, emotion: "neutral", look: "left", ...o } as CloudiaPose);
const boom = (o: Partial<BoomPose> = {}) => on(BOOM, { ...BOOM_AT, emotion: "happy", soft: 0, ...o } as BoomPose);

const crater = (e: CastEntry) => volcanoCrater(e.pose as VolcanoPose);
/** A ring just puffed out of the crater (its birth page). */
const rise = (e: CastEntry, up = 120, r?: number, dx = 14): RingMove => {
  const c = crater(e);
  return { at: "rise", x: c.x + dx, y: c.y - up, r, puff: { x: c.x, y: c.y - 18, r: 46 } };
};
const hoop = (e: CastEntry, k = 1.15, dy = 0, tilt = 0, flat?: number): RingMove => ({ at: "hoop", hull: e.adapter.hull(e.pose), k, dy, tilt, flat });
/** A hoop round Cloudia's middle: seen nearly edge-on, thin, its front crossing her body above her bow tie (not over it) and not a plate under her. */
const cloudHoop = (e: CastEntry): RingMove => {
  const h = e.adapter.hull(e.pose);
  return hoop(e, 1.1, h.ry * 0.45, -4, 0.15);
};

const top = (e: CastEntry) => e.adapter.top(e.pose);
/**
 * Boom's tail tip: at the edge of his body on the bubble's side, beside his
 * mouth (the kit stops tails at the top of his head, which on a big Boom
 * reads as aiming at his rings). `side` 1 = bubble on his right.
 */
const boomMouthTip = (e: CastEntry, side: -1 | 1 = 1) => {
  const h = e.adapter.hull(e.pose);
  return { x: h.cx + side * h.rx * 0.97, y: h.cy + h.ry * 0.32 };
};

type Spec = Omit<PageSpec, "under" | "over"> & {
  /** Ring moves for this page (ring index -> where). */
  moves?: Record<number, RingMove>;
  under?: (laid: LaidBubble[]) => React.ReactNode;
  over?: (laid: LaidBubble[]) => React.ReactNode;
  /** No sky rings at all (page 8). */
  noSky?: boolean;
  /** No ash on the ground (close-ups). */
  noAsh?: boolean;
};

const P: PageSpec[] = [];
function page(s: Spec) {
  const n = P.length;
  const want = MS_RINGS[n];
  const count = s.noSky ? null : n === 0 ? 1 : ringsUp(n);
  if (count !== want) throw new Error(`p${n}: ${count} rings drawn, manuscript says ${want}`);
  const plan = { page: n, count: count ?? 0, moves: s.moves };
  if (count !== null && ringCount(plan) !== count) throw new Error(`p${n}: ring plan draws ${ringCount(plan)}`);
  // The ash stays on the ground from page 13 on (page 12 draws its own first dusting).
  const ash = n >= 13 && s.ground !== false && !s.noAsh;
  P.push({
    ...s,
    under: (laid) => (
      <>
        {ash ? <AshDust cx={430} y={G + 10} w={680} seed={4} count={55} /> : null}
        {count ? <RingsUnder {...plan} /> : null}
        {s.under ? s.under(laid) : null}
      </>
    ),
    over: (laid) => (
      <>
        {count ? <RingsOver {...plan} /> : null}
        {s.over ? s.over(laid) : null}
      </>
    ),
  });
}

const hicWord = (x: number, y: number, size = HIC, tilt = 8): Word => ({ sound: "HIC!", x, y, size, tilt, color: HIC_RED });
/** Rough bubble width (Fredoka SemiBold ~0.51 em a character + padding). */
const bubbleW = (text: string, size: number) =>
  Math.max(...text.split("\n").map((l) => l.length)) * 0.51 * size + 1.24 * size;
/**
 * The volcano's bubble: low on the left with its right edge just off his
 * face, so the tail runs short and fat straight into his mouth.
 */
const bubbleH = (text: string, size: number) => size * (1.14 * text.split("\n").length + 0.92);
const vBub = (text: string, bottom: number, size = VOLC_TALK, right = VBUB_RIGHT): Word => ({
  who: "Volcano",
  text,
  x: right - bubbleW(text, size) / 2,
  y: bottom - bubbleH(text, size) / 2,
  size,
});
const vLine = (text: string, size = VOLC_TALK): Word => vBub(text, VBUB_BOTTOM, size);
/** Boom's bubble: to his right, its bottom level with his cheeks; the kit aims the tail. */
const boomLine = (text: string, b: CastEntry, size = BOOM_TALK, x0 = 0, bottom = 0): Word => {
  const h = b.adapter.hull(b.pose);
  const left = x0 || h.cx + h.rx + 30;
  return { who: "Boom", text, x: left + bubbleW(text, size) / 2, y: (bottom || h.cy + h.ry * 0.25) - bubbleH(text, size) / 2, size };
};
/**
 * Boom's bubble from page 20 on: up and to his left, between Drip and him,
 * its right edge just off his body box and its bottom a little above his
 * mouth, so the kit's tail runs short to his left cheek.
 */
const boomUp = (text: string, b: CastEntry, size = BOOM_TALK, bottom = 880): Word => {
  const r = b.adapter.body(b.pose);
  const w = bubbleW(text, size) * 1.05;
  return { who: "Boom", text, x: r.x0 - 8 - w / 2, y: bottom - bubbleH(text, size) / 2, size };
};
/**
 * A big Boom bubble up and to his left, its right edge `right` (it reaches
 * over his head) and its bottom `bottom` just above his crown. Over his
 * crown the kit would end the tail on his shoulder, above his eyes, so the
 * tail is aimed down the outside of him to his left cheek, under his eyes.
 */
const boomHigh = (text: string, b: CastEntry, size: number, right: number, bottom: number): Word => {
  const h = b.adapter.hull(b.pose);
  return {
    who: "Boom",
    text,
    x: right - bubbleW(text, size) / 2,
    y: bottom - bubbleH(text, size) / 2,
    size,
    tailTo: { x: Math.round(h.cx - h.rx - 14), y: Math.round(h.cy + h.ry * 0.08) },
  };
};
/** Drip's bubble beside her head: its left edge `x0`, its bottom `bottom`. */
const dripLine = (text: string, size: number, x0: number, bottom = 880): Word => ({
  who: "Drip",
  text,
  x: x0 + bubbleW(text, size) / 2,
  y: bottom - bubbleH(text, size) / 2,
  size,
});

// --- pages ----------------------------------------------------------------------------

// 0 — cover: the volcano mid-hiccup, one ring rising; Drip looking up.
{
  const v = volc({ emotion: "amazed", hic: 1, mouthAs: "o" });
  page({
    kind: "cover",
    cast: [v, drip({ emotion: "amazed" })],
    moves: { 0: rise(v, 150, 90) },
    html: (
      <>
        <Lettering lines={["The Volcano", "Has the", "Hiccups"]} x={400} y={70} size={112} />
        <SmallText text="A Little Big World book" x={400} y={490} size={46} />
      </>
    ),
  });
}

// 1 — the volcano (neutral), thin smoke; Drip (happy) looking up.
page({
  cast: [volc({ plume: 0.5 }), drip({ emotion: "happy" })],
  words: [dripLine("Good morning,\nVolcano!", TALK, 280)],
});

// 2 — he starts to answer (happy) and the mountain hops; HIC! cuts him off.
page({
  cast: [volc({ emotion: "happy", hic: 1, mouthAs: "grin" }), drip({ emotion: "happy" })],
  words: [
    vBub("Good", 704, VOLC_TALK, 931),
    hicWord(HIC_R.x, HIC_R.y, 110, 10),
  ],
});

// 3 — (no words) one ring floating up from the summit; both amazed.
{
  const v = volc({ emotion: "amazed", look: { x: 0.1, y: -1 }, mouthAs: "o" });
  page({ cast: [v, drip({ emotion: "amazed", look: { x: 0.8, y: -0.6 } })], moves: { 0: rise(v, 170) } });
}

// 4 — "Do pardon me."
// He apologises with a straight face (quiet: closed, neutral).
const page4 = () => page({ cast: [volc({ quiet: true }), drip({ emotion: "neutral" })], words: [vLine("Do pardon\nme.")] });
page4();

// 5 — Drip (excited).
page({
  cast: [volc({ look: { x: -0.7, y: 0.6 } }), drip({ emotion: "excited", arms: "cheer" })],
  words: [dripLine("You have\nthe hiccups!", TALK, 290)],
});

// 6 — the mountain hops; a second ring.
{
  const v = volc({ emotion: "neutral", hic: 1 });
  page({
    cast: [v, drip({ emotion: "amazed" })],
    words: [hicWord(HIC_R.x, HIC_R.y)],
    moves: { 1: rise(v) },
  });
}

// 7 — the same lettering in the same place as page 4.
page4();

// 8 — Drip, large (proud). No sky.
page({
  noSky: true,
  cast: [on(DRIP, { x: 1060, y: G, scale: 1.7, emotion: "proud", arms: "hips" } as DripPose)],
  words: [{ who: "Drip", text: "I can fix\nhiccups!\nHold your\nbreath!", x: 480, y: 540, size: 96 }],
});

// 9, 10 — the same drawing: holding his breath; on 10 only more so.
// Filled cheeks low on his face (the kit's `puff`); on 10 rounder, pinker, strain marks.
const holding = (puff: number, strain: number, dripEmotion: DripPose["emotion"]) =>
  page({ cast: [volc({ puff, strain, plume: 0 }), drip({ emotion: dripEmotion })] });
holding(0.45, 0, "happy");
holding(1, 1, "neutral");

// 11 — the big one: the mountain hops high, one enormous ring.
{
  const v = volc({ emotion: "amazed", hic: 2, mouthAs: "o" });
  const d = drip({ emotion: "scared", lean: -16, quiet: true });
  page({
    cast: [v, d],
    words: [hicWord(470, 560, BIG_HIC, -8)],
    moves: { 2: rise(v, 200, 168) },
    over: () => <SpeedStreaks x={DRIP_AT.x + 110} y={G - 90} dir={-1} length={110} spread={70} count={3} opacity={0.5} />,
  });
}

// 12 — Drip blown onto her back, a little sooty (grumpy).
const dripDown = () => drip({ x: 250, y: G - 12, emotion: "grumpy", lean: -78, quiet: true, look: "up" });
{
  const d = dripDown();
  page({
    cast: [volc({ emotion: "neutral", look: { x: -0.7, y: 0.6 } }), d],
    words: [dripLine("That made\nit bigger.", TALK, 330, 870)],
    under: () => <AshDust cx={420} y={G + 10} w={600} seed={4} />,
    over: () => <Smudges {...d.adapter.hull(d.pose)} />,
  });
}

// 13 — the volcano (sad, a little); a dusting of grey on the ground.
{
  const d = drip({ emotion: "grumpy", quiet: true });
  page({
    cast: [volc({ emotion: "sad", quiet: true, look: { x: -0.6, y: 0.6 } }), d],
    words: [vLine("Do pardon\nthe ash.")],
    over: () => <Smudges {...d.adapter.hull(d.pose)} />,
  });
}

// 14 — Cloudia drifts in at the top left (happy).
page({
  cast: [volc(), drip({ emotion: "neutral", look: { x: 0.2, y: -1 } }), cloudia({ x: 250, y: 390, scale: 0.68, emotion: "happy", look: "right" })],
  words: [{ who: "Cloudia", text: "Hiccups, darling?\nYou need a\ndrink of water.", x: 750, y: 395, size: 72 }],
});

// 15 — Cloudia, a little grey, over the summit, raining into it. Three drops.
{
  const v = volc({ emotion: "neutral", look: { x: 0, y: -1 } });
  const c = crater(v);
  page({
    cast: [v, drip({ emotion: "neutral" }), cloudia({ ...CLOUDIA_SUMMIT, scale: 0.68, y: 235, fill: 0.45, emotion: "happy", look: "down" })],
    words: [{ sound: "PLIP. PLIP. PLIP.", x: 600, y: 520, size: 88, color: kidTheme.water }],
    over: () => (
      <>
        <Raindrop x={c.x - 50} y={c.y - 110} s={0.9} />
        <Raindrop x={c.x + 10} y={c.y - 60} s={0.9} />
        <Raindrop x={c.x + 60} y={c.y - 130} s={0.9} />
      </>
    ),
  });
}

// 16 — a big soft cloud of steam hides the summit and Cloudia; Drip (amazed).
{
  const v = volc({ emotion: "amazed", mouthAs: "o" });
  const c = crater(v);
  page({
    cast: [v, drip({ emotion: "amazed" })],
    words: [{ sound: "SSSSS.", x: 560, y: 560, size: 110, color: "#9aa3ad" }],
    over: () => (
      <>
        <SmokePuff cx={c.x + 10} cy={c.y - 170} r={230} seed={6} fill="#ffffff" line="#b8bcc2" opacity={0.97} />
        <SmokePuff cx={c.x - 160} cy={c.y - 60} r={120} seed={8} fill="#ffffff" line="#b8bcc2" opacity={0.95} />
        <SmokePuff cx={c.x + 190} cy={c.y - 80} r={130} seed={9} fill="#ffffff" line="#b8bcc2" opacity={0.95} />
      </>
    ),
  });
}

// 17 — the steam has cleared; a new ring round Cloudia's middle (skeptical); mid-hop.
{
  const v = volc({ emotion: "neutral", hic: 1 });
  const cl = cloudia({ ...CLOUDIA_SUMMIT, y: 235, scale: 0.68, emotion: "skeptical", look: "left", quiet: true });
  page({
    cast: [v, drip({ emotion: "amazed" }), cl],
    words: [
      hicWord(330, 330, 130, -8),
      { who: "Cloudia", text: "Well.\nI tried,\ndarling.", x: 820, y: 372, size: 72 },
    ],
    moves: { 3: cloudHoop(cl) },
  });
}

// From here Cloudia rests to the right of the summit.
// 18 — Drip (amazed): an idea.
page({
  cast: [volc(), drip({ emotion: "amazed", arms: "cheer" }), cloudia({ look: "left" })],
  words: [dripLine("I know!\nA fright!\nA fright fixes\nhiccups!", 80, 290)],
});

// 19 — Drip (excited), calling off the LEFT edge: Boom comes in from the left on 20.
page({
  cast: [volc({ look: "left" }), drip({ x: DRIP_L, emotion: "excited", arms: "cheer", look: "left" }), cloudia({ look: "left" })],
  words: [dripLine("Boom!\nWe need\nyou!", TALK, 300)],
});

// 20 — Boom arrives at the left (happy), large, crisp; Drip and Cloudia jump (scared).
{
  const d = drip({ x: 150, emotion: "scared", wake: "startled", look: "right" });
  const cl = cloudia({ emotion: "scared", wake: "startled" });
  const b20 = boom({ emotion: "happy", look: "left", rings: 1 });
  page({
    cast: [volc(), d, cl, b20],
    words: [boomHigh("PRESENT!", b20, BOOM_TALK, 880, 735)],
    over: () => (
      <>
        <ShockMarks {...top(d)} size={44} />
        <ShockMarks {...top(cl)} size={44} />
      </>
    ),
  });
}

// 21 — Drip (neutral), whispering up to Boom.
page({
  cast: [volc(), drip({ x: DRIP_L, emotion: "neutral", look: "right" }), cloudia({ look: "left" }), boom({ look: "left" })],
  words: [dripLine("Shh.\nSneak\nup. Then\nbe loud.", 72, 270, 897)],
});

// 22 — (no words) Boom "sneaking" up on the mountain; the volcano looks the other way.
const SNEAK = { x: 700, lean: 14, heading: 0, look: "right" as const };
{
  const b = boom({ ...SNEAK, emotion: "happy" });
  page({
    // The volcano looks the other way (off to the right), perfectly aware.
    cast: [volc({ look: { x: 1, y: -0.15 } }), drip({ x: DRIP_L, emotion: "neutral", look: "right" }), cloudia({ look: "left" }), b],
    over: () => <SneakMarks hull={b.adapter.hull(b.pose)} ground={G} />,
  });
}

// 23 — Boom (excited): BOO! Drip and Cloudia blown backwards.
{
  // Boom booms from the left; Drip and Cloudia are blown back to the right.
  const d = drip({ x: 145, emotion: "scared", lean: -22, quiet: true, look: "right" });
  const cl = cloudia({ x: 1490, emotion: "scared", quiet: true });
  const b23 = boom({ ...SNEAK, x: BOOM_AT.x, lean: 0, emotion: "excited" });
  page({
    cast: [volc({ look: "right" }), d, cl, b23],
    words: [boomHigh("BOO!", b23, BOO, 850, 735)],
    over: () => (
      <>
        <SpeedStreaks x={d.pose.x + 100} y={G - 80} dir={-1} length={90} spread={70} count={3} opacity={0.5} />
      </>
    ),
  });
}

// 24 — (no words) the volcano, close-up: not one hair has moved (neutral).
page({
  noAsh: true,
  cast: [on(VOLCANO, { ...volcanoCloseUp({ x: 800, y: 730 }, 12.5), emotion: "neutral" } as VolcanoPose)],
  // Closer in, the sky is only the two top corners: the four rings sit there.
  moves: {
    0: { at: "free", x: 115, y: 85, r: 66, tilt: -6 },
    2: { at: "free", x: 290, y: 80, r: 100, tilt: -3 },
    1: { at: "free", x: 1470, y: 85, r: 72, tilt: 5 },
    3: { at: "free", x: 1475, y: 245, r: 66, tilt: 7 },
  },
});

// 25 — the volcano (happy).
page({
  // Drip in front of Boom: the two of them stand together, clear of his bubble.
  cast: [volc({ emotion: "happy", mouthAs: "grin" }), cloudia({ look: "left" }), boom({ x: BOOM_V, look: "right" }), drip({ x: DRIP_V, emotion: "neutral", look: "right" })],
  words: [vLine("Louder\nthan me.\nWell done.", 72)],
});

// 26 — Boom (proud).
{
  const b = boom({ emotion: "proud", puff: 0.6, look: "camera" });
  page({
    cast: [volc(), drip({ x: DRIP_L, emotion: "neutral", look: "right" }), cloudia({ look: "left" }), b],
    words: [boomHigh("THANK YOU.\nI PRACTICE.", b, BOOM_TALK - 4, 890, 735)],
  });
}

// 27 — the mountain hops; another ring; everybody watches it go up (neutral).
{
  const v = volc({ emotion: "neutral", hic: 1 });
  page({
    cast: [
      v,
      drip({ x: DRIP_L, emotion: "neutral", look: "upRight" }),
      cloudia({ look: "upLeft" }),
      boom({ emotion: "neutral", look: "upRight" }),
    ],
    words: [hicWord(HIC_R.x, HIC_R.y)],
    // The new ring drifts up left of the summit, clear of Cloudia.
    moves: { 4: rise(v, 120, undefined, -100) },
  });
}

// 28 — Drip, small on the page, sitting down (sad).
page({
  cast: [
    volc({ look: { x: -0.7, y: 0.6 } }),
    drip({ x: DRIP_L, emotion: "sad", quiet: true, look: "down", slump: 0.93 }),
    cloudia({ emotion: "sad", look: "left" }),
    boom({ emotion: "sad", look: "left" }),
  ],
  words: [dripLine("Nothing\nworks.", TALK, 272, 860)],
});

// 29 — (no words) the reveal: we look up. No horizon, the whole page sky, the
// five rings big and spread out; Drip tiny at the bottom edge, looking up.
page({
  ground: false,
  noAsh: true,
  cast: [drip({ x: 800, y: 1190, scale: 0.5, emotion: "amazed", look: "up" })],
  moves: {
    0: { at: "free", x: 300, y: 300, r: 150, tilt: -8 },
    1: { at: "free", x: 1290, y: 230, r: 160, tilt: 6 },
    2: { at: "free", x: 790, y: 470, r: 250, tilt: -3 },
    3: { at: "free", x: 1250, y: 720, r: 140, tilt: 9 },
    4: { at: "free", x: 360, y: 760, r: 130, tilt: -5 },
  },
});

// 30 — Drip (happy).
page({
  cast: [
    volc({ look: "up" }),
    drip({ x: DRIP_L, emotion: "happy", look: "up" }),
    cloudia({ emotion: "happy", look: "up" }),
    boom({ emotion: "happy", look: "up" }),
  ],
  words: [dripLine("Oh.\nThey are\npretty.", 76, 266, 900)],
});

// 31 — a ring has drifted low; Drip jumps through it (excited).
{
  const d = drip({ x: 205, emotion: "excited", wake: "startled" });
  page({
    cast: [volc(), d, cloudia({ emotion: "happy", look: "left" }), boom({ emotion: "happy", look: "left" })],
    words: [dripLine("Do\nanother\none!", 76, 300, 930)],
    moves: { 0: hoop(d, 1.7, 22, -6) },
  });
}

// 32 — the mountain hops; a new ring; Boom (excited), Cloudia (happy) look up.
{
  const v = volc({ emotion: "neutral", hic: 1 });
  page({
    cast: [
      v,
      drip({ x: DRIP_L, emotion: "excited", look: "upRight" }),
      cloudia({ emotion: "happy", look: "upLeft" }),
      boom({ emotion: "excited", look: "upRight" }),
    ],
    words: [hicWord(HIC_R.x, HIC_R.y)],
    moves: { 5: rise(v, 120, undefined, -100) },
  });
}

// 33 — everybody playing: Drip through a ring, Cloudia wearing one, Boom one round his middle.
{
  const d = drip({ x: 205, emotion: "happy", wake: "startled" });
  // Cloudia a little left of her rest spot so her hoop stays on the page.
  const cl = cloudia({ x: CLOUDIA_REST.x - 70, emotion: "happy", look: "left" });
  const b = boom({ emotion: "happy", look: "left" });
  const bh = b.adapter.hull(b.pose);
  page({
    cast: [volc({ emotion: "happy" }), d, cl, b],
    words: [dripLine("Again!\nAgain!", 80, 298, 930)],
    // Boom's hoop sits low round his middle, under his mouth.
    moves: { 0: hoop(d, 1.7, 22, -6), 3: cloudHoop(cl), 5: hoop(b, 1.12, bh.ry * 0.62, -4) },
  });
}

// 34 — (no words) everybody looking at the volcano (happy), waiting; his mouth a little open.
page({
  cast: [
    volc({ emotion: "neutral", mouthAs: "small" }),
    drip({ x: DRIP_L, emotion: "happy", look: "right" }),
    cloudia({ emotion: "happy", look: "left" }),
    boom({ emotion: "happy", look: "right" }),
  ],
});

// 35 — the volcano (neutral).
page({
  cast: [volc({ quiet: true }), cloudia({ look: "left" }), boom({ x: BOOM_V, emotion: "neutral", look: "right" }), drip({ x: DRIP_V, emotion: "neutral", look: "right" })],
  words: [vBub("They appear\nto have\nstopped.", VBUB_BOTTOM, 68)],
});

// 36 — Drip, Cloudia and Boom (all sad).
page({
  cast: [
    volc({ look: { x: -0.7, y: 0.6 } }),
    drip({ x: DRIP_L, emotion: "sad", quiet: true, look: "down" }),
    cloudia({ emotion: "sad", look: "down" }),
    boom({ emotion: "sad", look: "down" }),
  ],
  words: [dripLine("Oh no.", TALK, 258, 867)],
});

// 37 — Drip gives one tiny hop (startled, mouth shut, arms down: not a cheer);
// her contact shadow stays on the ground under the gap; one clear ring of
// water drops over her head, "hic." beside it.
const HIC_DRIP = { x: 240 };
const dripHic = (emotion: DripPose["emotion"]) =>
  drip({ x: HIC_DRIP.x, emotion, quiet: true, wake: "startled", arms: "rest", look: "up" });
{
  const d = dripHic("scared");
  const t = top(d);
  page({
    cast: [volc({ look: { x: -0.8, y: 0.6 } }), d, cloudia({ emotion: "amazed", look: "left" }), boom({ emotion: "amazed", look: "left" })],
    words: [{ sound: "hic.", x: t.x + 190, y: t.y - 40, size: TINY_HIC, color: kidTheme.water }],
    under: () => <HopShadow x={HIC_DRIP.x} />,
    over: () => <DripHic e={d} />,
  });
}

// 38 — the volcano (happy) looking down at Drip (amazed). Same lettering as 4 and 7.
page({
  cast: [
    volc({ emotion: "happy", look: { x: -0.8, y: 0.6 }, mouthAs: "grin" }),
    cloudia({ emotion: "happy", look: "left" }),
    boom({ x: BOOM_V, emotion: "happy", look: "left" }),
    drip({ x: DRIP_V, emotion: "amazed", quiet: true }),
  ],
  words: [vLine("Do pardon\nher.")],
});

// 39 — end page: Drip mid-hop again (startled, amazed), a second tiny ring
// over her head and the first drifting up; everybody delighted; six rings.
{
  const d = dripHic("amazed");
  page({
    kind: "end",
    cast: [
      volc({ emotion: "happy", look: { x: -0.8, y: 0.6 } }),
      d,
      cloudia({ emotion: "excited", look: "left" }),
      boom({ emotion: "excited", look: "left" }),
    ],
    under: () => <HopShadow x={HIC_DRIP.x} />,
    over: () => (
      <>
        <DripHic e={d} />
        <DripHic e={d} r={54} dx={80} dy={-150} />
      </>
    ),
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  });
}

export const BOOK = makeBook({ slug: SLUG, title: TITLE, pages: P });

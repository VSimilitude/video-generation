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
import { DripHic, RING_BORN, RingsOver, RingsUnder, VOLCANO_M, ringCount, type RingMove, type VolcanoMouthPose } from "./props";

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
const BOOM_TALK = 100; // Boom: always big capitals
const BOO = 200; // the largest bubble lettering in the book
const HIC = 140; // an ordinary HIC!
const BIG_HIC = 230; // page 11: the largest sound word
const TINY_HIC = 60; // page 37: the smallest
const HIC_RED = "#e8644a";
/** Where an ordinary HIC! goes: high on his right, clear of his brow and of the jolt marks on his flank. */
const HIC_R = { x: 1380, y: 360 };

// --- the set ----------------------------------------------------------------------
const VOLC = { x: 1120, y: G, scale: 5.0 };
const DRIP_AT = { x: 190, y: G, scale: 0.62 };
const CLOUDIA_REST = { x: 1440, y: 640, scale: 0.56 };
const CLOUDIA_SUMMIT = { x: 1120, y: 250, scale: 0.55 };
const BOOM_AT = { x: 450, y: G, scale: 1.6 };
/**
 * The volcano's bubble: one place for every line of his (4, 7, 13, 25, 35,
 * 38): low on the left at mouth height, so the tail is short, fat and
 * near-horizontal, well under his eye.
 */
const VBUB_RIGHT = 848; // his body box (the face) starts at 860
const VBUB_CY = 820;
/** Boom's bubble: up and to the right of him, its bottom just over his rings; the tail runs outside him. */
const BOOM_BUB = { x: 555, bottom: 660 };
/** Where Drip and Boom stand when the volcano talks with Boom on the page (clear of his bubble). */
const DRIP_V = 108;
const BOOM_V = 285;
/** Drip's bubble over her own head. */
const DBUB = { x: 400, y: 600 };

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
const rise = (e: CastEntry, up = 120, r?: number): RingMove => {
  const c = crater(e);
  return { at: "rise", x: c.x + 14, y: c.y - up, r, puff: { x: c.x, y: c.y - 18, r: 46 } };
};
const hoop = (e: CastEntry, k = 1.15, dy = 0, tilt = 0): RingMove => ({ at: "hoop", hull: e.adapter.hull(e.pose), k, dy, tilt });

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
};

const P: PageSpec[] = [];
function page(s: Spec) {
  const n = P.length;
  const want = MS_RINGS[n];
  const count = s.noSky ? null : n === 0 ? 1 : ringsUp(n);
  if (count !== want) throw new Error(`p${n}: ${count} rings drawn, manuscript says ${want}`);
  const plan = { page: n, count: count ?? 0, moves: s.moves };
  if (count !== null && ringCount(plan) !== count) throw new Error(`p${n}: ring plan draws ${ringCount(plan)}`);
  P.push({
    ...s,
    under: (laid) => (
      <>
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
const vBub = (text: string, cy: number, hic = 0, size = VOLC_TALK, right = VBUB_RIGHT): Word => {
  const m = VOLCANO.mouth({ ...VOLC, hic } as VolcanoPose);
  return {
    who: "Volcano",
    text,
    x: right - bubbleW(text, size) / 2,
    y: cy,
    size,
    // The kit stops his tail at a wide ring round the mouth, which on a
    // mountain this big lands on his eye: aim it at the mouth's left corner.
    tailTo: { x: m.x - 92, y: m.y - 2 },
  };
};
const vLine = (text: string, size = VOLC_TALK): Word => vBub(text, VBUB_CY, 0, size);
const boomLine = (text: string, b: CastEntry, size = BOOM_TALK, x = BOOM_BUB.x): Word => {
  const h = text.split("\n").length * size * 1.065 + 0.92 * size;
  return { who: "Boom", text, x, y: BOOM_BUB.bottom - h / 2, size, tailTo: boomMouthTip(b) };
};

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
  words: [{ who: "Drip", text: "Good morning,\nVolcano!", ...DBUB, size: TALK }],
});

// 2 — he starts to answer (happy) and the mountain hops; HIC! cuts him off.
page({
  cast: [volc({ emotion: "happy", hic: 1, mouthAs: "grin" }), drip({ emotion: "happy" })],
  words: [
    vBub("Good", VBUB_CY, 1, VOLC_TALK, VBUB_RIGHT - 16),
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
  words: [{ who: "Drip", text: "You have\nthe hiccups!", ...DBUB, size: TALK }],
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
const holding = (strain: number, dripEmotion: DripPose["emotion"]) =>
  page({ cast: [volc({ cheeks: 1, strain, plume: 0 }), drip({ emotion: dripEmotion })] });
holding(0, "happy");
holding(0.55, "neutral");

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
    words: [{ who: "Drip", text: "That made\nit bigger.", x: 360, y: 640, size: TALK }],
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
    under: () => <AshDust cx={430} y={G + 10} w={680} seed={4} count={55} />,
    over: () => <Smudges {...d.adapter.hull(d.pose)} />,
  });
}

// 14 — Cloudia drifts in at the top left (happy).
page({
  cast: [volc(), drip({ emotion: "neutral", look: { x: 0.2, y: -1 } }), cloudia({ x: 250, y: 320, scale: 0.68, emotion: "happy", look: "right" })],
  words: [{ who: "Cloudia", text: "Hiccups, darling?\nYou need a\ndrink of water.", x: 540, y: 605, size: 72 }],
  under: () => <AshDust cx={430} y={G + 10} w={680} seed={4} count={55} />,
});

// 15 — Cloudia, a little grey, over the summit, raining into it. Three drops.
{
  const v = volc({ emotion: "neutral", look: { x: 0, y: -1 } });
  const c = crater(v);
  page({
    cast: [v, drip({ emotion: "neutral" }), cloudia({ ...CLOUDIA_SUMMIT, scale: 0.68, y: 235, fill: 0.45, emotion: "happy", look: "down" })],
    words: [{ sound: "PLIP. PLIP. PLIP.", x: 560, y: 520, size: 88, color: kidTheme.water }],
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
    words: [{ sound: "SSSSS.", x: 520, y: 560, size: 110, color: "#9aa3ad" }],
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
      hicWord(300, 320, 130, -8),
      { who: "Cloudia", text: "Well.\nI tried,\ndarling.", x: 650, y: 372, size: 72 },
    ],
    moves: { 3: hoop(cl, 1.3, 20, -9) },
  });
}

// From here Cloudia rests to the right of the summit.
// 18 — Drip (amazed): an idea.
page({
  cast: [volc(), drip({ emotion: "amazed", arms: "cheer" }), cloudia({ look: "left" })],
  words: [{ who: "Drip", text: "I know!\nA fright!\nA fright fixes\nhiccups!", x: 400, y: 520, size: 80 }],
});

// 19 — Drip (excited), calling off the right edge.
page({
  cast: [volc(), drip({ emotion: "excited", arms: "cheer", look: "right" }), cloudia({ look: "left" })],
  words: [{ who: "Drip", text: "Boom!\nWe need you!", x: 420, y: 640, size: TALK }],
});

// 20 — Boom arrives at the left (happy), large, crisp; Drip and Cloudia jump (scared).
{
  const d = drip({ x: 115, emotion: "scared", wake: "startled" });
  const cl = cloudia({ emotion: "scared", wake: "startled" });
  const b20 = boom({ emotion: "happy", look: "left", rings: 1 });
  page({
    cast: [volc(), d, cl, b20],
    words: [boomLine("PRESENT!", b20)],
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
  cast: [volc(), drip({ x: 115, emotion: "neutral", look: "upRight" }), cloudia({ look: "left" }), boom({ look: "left" })],
  words: [{ who: "Drip", text: "Shh.\nSneak up.\nThen be loud.", x: 400, y: 470, size: 72 }],
});

// 22 — (no words) Boom "sneaking" up on the mountain; the volcano looks the other way.
const SNEAK = { x: 560, lean: 8, heading: 0, look: "right" as const };
page({
  cast: [volc({ look: "right" }), drip({ x: 115, emotion: "neutral", look: "right" }), cloudia({ look: "left" }), boom({ ...SNEAK, emotion: "happy" })],
});

// 23 — Boom (excited): BOO! Drip and Cloudia blown backwards.
{
  const d = drip({ x: 130, emotion: "scared", lean: -22, quiet: true });
  const cl = cloudia({ x: 1485, emotion: "scared", quiet: true });
  const b23 = boom({ ...SNEAK, emotion: "excited" });
  page({
    cast: [volc({ look: "right" }), d, cl, b23],
    words: [boomLine("BOO!", b23, BOO, 495)],
    over: () => (
      <>
        <SpeedStreaks x={d.pose.x + 100} y={G - 80} dir={-1} length={100} spread={70} count={3} opacity={0.5} />
      </>
    ),
  });
}

// 24 — (no words) the volcano, close-up: not one hair has moved (neutral).
page({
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
  cast: [volc({ emotion: "happy", mouthAs: "grin" }), cloudia({ look: "left" }), boom({ x: BOOM_V, look: "right" }), drip({ x: DRIP_V, emotion: "neutral" })],
  words: [vLine("Louder\nthan me.\nWell done.", 64)],
});

// 26 — Boom (proud).
{
  const b = boom({ emotion: "proud", puff: 0.6, look: "left" });
  page({
    cast: [volc(), drip({ x: 115, emotion: "neutral" }), cloudia({ look: "left" }), b],
    words: [boomLine("THANK YOU.\nI PRACTICE.", b, BOOM_TALK, 495)],
  });
}

// 27 — the mountain hops; another ring; everybody watches it go up (neutral).
{
  const v = volc({ emotion: "neutral", hic: 1 });
  page({
    cast: [
      v,
      drip({ x: 115, emotion: "neutral", look: "upRight" }),
      cloudia({ look: "upLeft" }),
      boom({ emotion: "neutral", look: "upRight" }),
    ],
    words: [hicWord(HIC_R.x, HIC_R.y)],
    moves: { 4: rise(v) },
  });
}

// 28 — Drip, small on the page, sitting down (sad).
page({
  cast: [
    volc({ look: { x: -0.7, y: 0.6 } }),
    drip({ x: 115, emotion: "sad", quiet: true, look: "down", slump: 0.93 }),
    cloudia({ emotion: "sad", look: "left" }),
    boom({ emotion: "sad", look: "left" }),
  ],
  words: [{ who: "Drip", text: "Nothing works.", x: 400, y: 600, size: TALK }],
});

// 29 — (no words) Drip looks up (amazed): five rings, drifting.
page({
  cast: [
    volc({ look: "up" }),
    drip({ x: 115, emotion: "amazed", look: "up" }),
    cloudia({ emotion: "neutral", look: "up" }),
    boom({ emotion: "neutral", look: "up" }),
  ],
});

// 30 — Drip (happy).
page({
  cast: [
    volc({ look: "up" }),
    drip({ x: 115, emotion: "happy", look: "up" }),
    cloudia({ emotion: "happy", look: "up" }),
    boom({ emotion: "happy", look: "up" }),
  ],
  words: [{ who: "Drip", text: "Oh.\nThey are pretty.", x: 440, y: 560, size: TALK }],
});

// 31 — a ring has drifted low; Drip jumps through it (excited).
{
  const d = drip({ x: 130, emotion: "excited", wake: "startled" });
  page({
    cast: [volc(), d, cloudia({ emotion: "happy", look: "left" }), boom({ emotion: "happy", look: "left" })],
    words: [{ who: "Drip", text: "Do another\none!", x: 330, y: 520, size: TALK }],
    moves: { 0: hoop(d, 1.7, 22, -6) },
  });
}

// 32 — the mountain hops; a new ring; Boom (excited), Cloudia (happy) look up.
{
  const v = volc({ emotion: "neutral", hic: 1 });
  page({
    cast: [
      v,
      drip({ x: 115, emotion: "excited", look: "upRight" }),
      cloudia({ emotion: "happy", look: "upLeft" }),
      boom({ emotion: "excited", look: "upRight" }),
    ],
    words: [hicWord(HIC_R.x, HIC_R.y)],
    moves: { 5: rise(v) },
  });
}

// 33 — everybody playing: Drip through a ring, Cloudia wearing one, Boom one round his middle.
{
  const d = drip({ x: 130, emotion: "happy", wake: "startled" });
  const cl = cloudia({ y: 450, emotion: "happy", look: "left" });
  const b = boom({ emotion: "happy", look: "left" });
  page({
    cast: [volc({ emotion: "happy" }), d, cl, b],
    words: [{ who: "Drip", text: "Again!\nAgain!", x: 330, y: 520, size: TALK }],
    moves: { 0: hoop(d, 1.7, 22, -6), 3: hoop(cl, 1.15, 20, -9), 5: hoop(b, 1.25, 26, -5) },
  });
}

// 34 — (no words) everybody looking at the volcano (happy), waiting; his mouth a little open.
page({
  cast: [
    volc({ emotion: "neutral", mouthAs: "small" }),
    drip({ x: 115, emotion: "happy", look: "right" }),
    cloudia({ emotion: "happy", look: "left" }),
    boom({ emotion: "happy", look: "right" }),
  ],
});

// 35 — the volcano (neutral).
page({
  cast: [volc({ quiet: true }), cloudia({ look: "left" }), boom({ x: BOOM_V, emotion: "neutral", look: "right" }), drip({ x: DRIP_V, emotion: "neutral", look: "right" })],
  words: [vBub("They\nappear\nto have\nstopped.", 800, 0, 68)],
});

// 36 — Drip, Cloudia and Boom (all sad).
page({
  cast: [
    volc({ look: { x: -0.7, y: 0.6 } }),
    drip({ x: 115, emotion: "sad", quiet: true, look: "down" }),
    cloudia({ emotion: "sad", look: "down" }),
    boom({ emotion: "sad", look: "down" }),
  ],
  words: [{ who: "Drip", text: "Oh no.", x: 260, y: 600, size: TALK }],
});

// 37 — Drip gives one tiny hop; a tiny ring of water drops over her head.
{
  const d = drip({ x: 115, emotion: "amazed", wake: "startled" });
  page({
    cast: [volc({ look: { x: -0.7, y: 0.6 } }), d, cloudia({ emotion: "amazed", look: "left" }), boom({ emotion: "amazed", look: "left" })],
    words: [{ sound: "hic.", x: 300, y: 650, size: TINY_HIC, color: kidTheme.water }],
    over: () => <DripHic e={d} />,
  });
}

// 38 — the volcano (happy) looking down at Drip (amazed). Same lettering as 4 and 7.
page({
  cast: [
    volc({ emotion: "happy", look: { x: -0.8, y: 0.6 }, mouthAs: "grin" }),
    cloudia({ emotion: "happy", look: "left" }),
    boom({ x: BOOM_V, emotion: "happy", look: "left" }),
    drip({ x: DRIP_V, emotion: "amazed" }),
  ],
  words: [vLine("Do pardon\nher.")],
});

// 39 — end page: Drip mid-hop with a second tiny ring; everybody delighted; six rings.
{
  const d = drip({ x: 130, emotion: "happy", wake: "startled" });
  page({
    kind: "end",
    cast: [
      volc({ emotion: "happy", look: { x: -0.8, y: 0.6 } }),
      d,
      cloudia({ emotion: "excited", look: "left" }),
      boom({ emotion: "excited", look: "left" }),
    ],
    over: () => <DripHic e={d} />,
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  });
}

export const BOOK = makeBook({ slug: SLUG, title: TITLE, pages: P });

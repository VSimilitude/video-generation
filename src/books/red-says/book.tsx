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
import { SPECTRUM } from "../../lib/kid/characters/Ray";
import { DizzyCurl, GroundShadow, HopMarks, SwirlMarks, UpsideFace } from "./props";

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
//              add only a bubble (same centre, same bottom edge, same tail tip).
//   "Red says" Orange alone, large (ORANGE_BIG) with the bubble in one place
//              (same centre, same bottom edge, same tail tip) — 3, 6, 10, 13,
//              16, 20, 21, 23, 26, 31. 33 is the same framing, scared.
//
// Nobody is squashed: a hop raises the whole normal body, a spin is a tilt
// plus swirl marks, upside down is the normal body turned 180° on the top of
// its head, and sitting is the kit's `sit` (lowered behind a grassy mound).
//
// Tails: every bubble names its tip (`tailTo`) — a point just beside the
// speaker's face, on the side the bubble is on — and sits so the tip is under
// its flat bottom edge, so tails are short, leave the bottom edge square and
// never land on a head.

const S = 1.35; // everyone's size on a wide page
const RED_X = 1010;
const ORANGE_AT = { x: 1310, y: G - 26, scale: 1.28 }; // a little behind Red
const GREEN_X = 250;
const YELLOW_X = 590;
const SIT = 0.45;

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

/** The face centre of a shard, page px (follows lean, sit, hop, headstand). */
function faceOf(e: CastEntry) {
  const m = e.adapter.mouth(e.pose);
  const t = e.adapter.top(e.pose);
  const len = Math.hypot(t.x - m.x, t.y - m.y) || 1;
  const k = 27 * e.pose.scale; // the mouth is 27 local units below the face centre
  return { x: m.x + ((t.x - m.x) / len) * k, y: m.y + ((t.y - m.y) / len) * k };
}
/**
 * A tail tip just outside the face's glow: `deg` is the page direction from
 * the face centre (0 = straight up, -90 = left, 90 = right).
 */
function tipBy(e: CastEntry, deg: number, r = 100) {
  const c = faceOf(e);
  const a = (deg * Math.PI) / 180;
  const d = r * e.pose.scale;
  return { x: Math.round(c.x + Math.sin(a) * d), y: Math.round(c.y - Math.cos(a) * d) };
}
/** Centre y of a bubble whose bottom edge is at `bottom` (bubble.tsx layout). */
const bubbleY = (text: string, size: number, bottom: number) => {
  const n = text.split("\n").length;
  return bottom - (n * size * 1.14 + size * 0.92) / 2;
};
/** A bubble by its centre x and bottom edge, tail to beside `e`'s face at `deg`. */
const say = (e: CastEntry, deg: number, text: string, size: number, x: number, bottom: number, r?: number): BubbleSpec => ({
  who: e.id,
  text,
  x,
  y: bubbleY(text, size, bottom),
  size,
  tailTo: tipBy(e, deg, r),
});

// --- the two repeated drawings -------------------------------------------------

// SILENCE: Red alone, large. One cast array, nothing else on the page.
const RED_BIG_E = red({ x: 1000, scale: 2.6 });
const RED_BIG: CastEntry[] = [RED_BIG_E];
const RED_TIP = tipBy(RED_BIG_E, -70);
const RED_BUBBLE = { x: 600, bottom: 380, size: 100 };

const silence = (): PageSpec => ({ cast: RED_BIG });
const redSpeaks = (text: string): PageSpec => ({
  cast: RED_BIG,
  words: [
    {
      who: "Red",
      text,
      x: RED_BUBBLE.x,
      y: bubbleY(text, RED_BUBBLE.size, RED_BUBBLE.bottom),
      size: RED_BUBBLE.size,
      tailTo: RED_TIP,
    },
  ],
});

// "Red says": Orange alone, large, looking at us.
const ORANGE_BIG_AT = { x: 1120, y: G, scale: 2.3 };
const ORANGE_BIG: CastEntry[] = [orange(ORANGE_BIG_AT)];
const ORANGE_BUBBLE = { x: 760, bottom: 470, size: 92 };
const ORANGE_TIP = { x: 930, y: 570 };
const orangeSays = (text: string): PageSpec => ({
  cast: ORANGE_BIG,
  words: [
    {
      who: "Orange",
      text,
      x: ORANGE_BUBBLE.x,
      y: bubbleY(text, ORANGE_BUBBLE.size, ORANGE_BUBBLE.bottom),
      size: ORANGE_BUBBLE.size,
      tailTo: ORANGE_TIP,
    },
  ],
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
 * A headstander's face. The rig's face turned 180° reads as a broken face
 * (mouth on top, brows underneath), so a headstander is drawn neutral and
 * quiet (a small closed rig mouth, well inside the face disc) and his face is
 * painted out and redrawn the right way up for the reader by `UpsideFace`:
 * eyes and a small closed mouth, no brows. Drawn in the page's `over`.
 */
const upFace = (e: CastEntry, mouth: "smile" | "flat" | "sad", look?: { x: number; y: number }) => {
  const c = faceOf(e);
  const fill = SPECTRUM[e.adapter === GREEN ? 3 : 2].fill;
  return <UpsideFace cx={c.x} cy={c.y} scale={e.pose.scale} fill={fill} mouth={mouth} look={look} />;
};

// --- sitting (35–39) -------------------------------------------------------------

const sitters = (o: { yellow?: Pose; green?: Pose } = {}) => {
  const g = green({ sit: SIT, ...o.green });
  const y = yellow({ sit: SIT, ...o.yellow });
  return { g, y, cast: [orange({ y: G, sit: SIT }), red({ sit: SIT }), g, y] };
};

// --- pages -----------------------------------------------------------------------

// 1, 4, 7: Yellow at the left
const y1 = yellow({ x: 330, emotion: "happy", look: "right" });
const y4 = yellow({ x: 330, emotion: "excited", look: "right" });
const y7 = yellow({ x: 330, emotion: "neutral", look: "right", quiet: true });
// 8: Green wanders in at the far left
const g8 = green({ x: 170, emotion: "happy", look: "right" });
// 11: both mid-hop
const hopG = green({ y: G - HOP, emotion: "neutral" });
const hopY = yellow({ y: G - HOP, emotion: "excited" });
// 14: both spinning (a tilt; Green one way, Yellow the other)
const spinG = green({ lean: -16, emotion: "grumpy", quiet: true });
const spinY = yellow({ lean: 16, emotion: "excited" });
// 17 / cover: on their heads (Yellow's arms off: upside down they hung over his face)
const UP_G_X = 180;
const UP_Y_X = 520;
// Rig face neutral + quiet: it is painted out and redrawn by `upFace`.
const upG = (o: Pose = {}) =>
  green(headstand(GREEN, { x: UP_G_X, y: G, scale: S, ...o, emotion: "neutral", quiet: true }));
const upY = (o: Pose = {}) =>
  yellow(headstand(YELLOW, { x: UP_Y_X, y: G, scale: S, arms: false, ...o, emotion: "neutral", quiet: true }));
// 17 stands them a little further left than the cover, so Yellow's tail has
// room to come down past the end of his ribbon to beside his face.
const UP17_G_X = 150;
const UP17_Y_X = 450;
const up17G = upG({ x: UP17_G_X });
const up17Y = upY({ x: UP17_Y_X });
// 18: Green, still upside down, close-up
const up18 = green(headstand(GREEN, { x: 1180, y: G, scale: 2.3, emotion: "neutral", quiet: true }));
// cover
const upCoverG = upG();
const upCoverY = upY();
// 22: hop AND spin
const messG = green({ y: G - HOP, lean: -18, emotion: "neutral" });
const messY = yellow({ y: G - HOP - 30, lean: 20, emotion: "excited" });
// 24
const g24 = green({ emotion: "grumpy", quiet: true, lean: -6 });
const y24 = yellow({ emotion: "excited" });
// 25
const y25 = yellow({ emotion: "skeptical", look: "right", quiet: true });
// 27: Yellow right up to Red
// arms down here: up, his right hand lay across Red's face
const y27 = yellow({ x: 785, emotion: "neutral", look: "right", quiet: true, arms: false });
// 32
const g32 = green({ emotion: "skeptical", look: "right", quiet: true });
// 35, 36
const s35 = sitters({ green: { emotion: "happy" }, yellow: { emotion: "happy", look: "left" } });
const s36 = sitters({ green: { emotion: "happy" }, yellow: { emotion: "happy", look: "right" } });
// 37, 38
const red37 = red({ x: 1000, scale: 2.4, sit: SIT });
const orange38 = orange({ x: 1000, y: G, scale: 0.95, sit: SIT });

const PAGES: PageSpec[] = [
  // 0 — cover
  {
    kind: "cover",
    // Orange is mid-sentence with no bubble: a cast entry only talks when it
    // has a bubble, so he is drawn in `html` with `speaking` on (clear of Red).
    cast: [upCoverG, upCoverY, red({ x: 900 })],
    under: () => (
      <>
        <GroundShadow x={UP_G_X} w={160} />
        <GroundShadow x={UP_Y_X} w={160} />
      </>
    ),
    over: () => (
      <>
        {upFace(upCoverG, "smile")}
        {upFace(upCoverY, "smile")}
      </>
    ),
    html: (
      <>
        <ORANGE.Draw pose={{ ...ORANGE_AT, x: 1220, emotion: "neutral", look: "camera" }} speaking />
        <Lettering lines={["Red Says"]} x={800} y={110} size={210} color="#e0473c" />
        <SmallText text="A Little Big World book" x={800} y={420} size={52} />
      </>
    ),
  },
  // 1 — Yellow arrives, waving
  { cast: [y1, ...PAIR], words: [say(y1, 20, "Hi, Red!\nHi, Orange!\nLet's play a game!", 92, 580, 600, 112)] },
  // 2
  silence(),
  // 3
  orangeSays("Red says yes."),
  // 4
  { cast: [y4, ...PAIR], words: [say(y4, 20, "Great!\nWhat game?", 110, 520, 600, 112)] },
  // 5
  silence(),
  // 6
  orangeSays("Red says\nthe game is\nRed Says."),
  // 7 — two bubbles: Yellow asks (higher, left), Orange answers
  {
    cast: [y7, ...PAIR],
    words: [
      say(y7, 20, "How do\nyou play?", 100, 420, 560, 112),
      say(ORANGE_W, 15, "Red says.\nYou do.", 100, 1250, 600, 112),
    ],
  },
  // 8 — Green wanders in at the far left
  {
    cast: [g8, yellow({ emotion: "happy", look: "left" }), ...PAIR],
    words: [say(g8, 75, "Can I\nplay?", 104, 330, 560), say(ORANGE_W, 15, "Red says\nyes.", 100, 1250, 600, 112)],
  },
  // 9
  silence(),
  // 10
  orangeSays("Red says hop."),
  // 11 — mid-hop
  {
    cast: [hopG, hopY, ...PAIR],
    words: [say(hopY, 20, "Great hop,\neverybody!", 104, 560, 440, 112)],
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
    cast: [spinG, spinY, ...PAIR],
    words: [say(spinG, 60, "I do not\nlike spin.", 104, 380, 560)],
    under: () => (
      <>
        {/* Green's right arrow pushed out and its low end trimmed: clear of his ribbon end and the tail */}
        {swirlAround(spinG, -1, 30, 28)}
        {swirlAround(spinY, 1)}
      </>
    ),
  },
  // 15
  silence(),
  // 16
  orangeSays("Red says\nstand on\nyour head."),
  // 17 — upside down
  {
    cast: [up17G, up17Y, ...PAIR],
    // The tail drops straight down past the end of his ribbon to beside his face.
    words: [{ ...say(up17Y, 75, "Great\nupside down,\nGreen!", 88, 560, 692), tailTo: { x: 655, y: 880 } }],
    under: () => (
      <>
        <GroundShadow x={UP17_G_X} w={170} />
        <GroundShadow x={UP17_Y_X} w={170} />
      </>
    ),
    over: () => (
      <>
        {upFace(up17G, "flat")}
        {upFace(up17Y, "smile", { x: -0.8, y: 0 })}
      </>
    ),
  },
  // 18 — Green, still upside down, close-up (the tail leaves the bubble's
  // right side: above him is his own ribbon)
  {
    cast: [up18],
    words: [{ who: "Green", text: "Does Red say\nsit down?", x: 540, y: 860, size: 100, tailTo: tipBy(up18, -90, 95) }],
    under: () => <GroundShadow x={1180} w={300} />,
    over: () => upFace(up18, "sad", { x: 0, y: 0.9 }),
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
  // 24 — Yellow excited, Green grumpy and dizzy
  {
    cast: [g24, y24, ...PAIR],
    words: [say(y24, 30, "Banana!", 116, 800, 440, 112), say(g24, 75, "Banana.", 88, 280, 668)],
    under: () => <DizzyCurl x={95} y={760} s={1.1} />,
  },
  // 25 — Yellow has stopped
  { cast: [green(), y25, ...PAIR], words: [say(y25, -20, "Orange.\nDid Red say\nall that?", 100, 560, 600, 112)] },
  // 26 — the same drawing as page 3
  orangeSays("Red says yes."),
  // 27 — Yellow comes right up to Red
  {
    cast: [green({ look: "right" }), ...PAIR, y27],
    words: [say(y27, -20, "Red? Did\nyou say\nbanana?", 100, 620, 600, 112)],
  },
  // 28
  silence(),
  // 29 — the same drawing, with a bubble
  redSpeaks("I said\nnothing."),
  // 30 — (no words) staring at Red
  { cast: [green({ emotion: "amazed", look: "right" }), yellow({ emotion: "amazed", look: "right" }), ...PAIR] },
  // 31
  orangeSays("Red says\nhe said nothing."),
  // 32 — they turn to Orange
  {
    cast: [g32, yellow({ emotion: "skeptical", look: "right" }), ...PAIR],
    words: [say(g32, 35, "So who\nsaid hop.", 108, 400, 620)],
  },
  // 33 — (no words) Orange alone; for the first time his face changes
  { cast: [orange({ ...ORANGE_BIG_AT, emotion: "scared", shake: 1 })] },
  // 34 — the same drawing, with a bubble
  redSpeaks("Orange says\nsit down."),
  // 35 — everybody sits at once
  { cast: s35.cast, words: [say(s35.g, 35, "This is a\nnice spot.", 104, 420, 620)] },
  // 36 — Yellow waves at Red
  { cast: s36.cast, words: [say(s36.y, -40, "Great game,\nRed!", 108, 560, 560, 110)] },
  // 37 — Red, sitting, close
  { cast: [red37], words: [say(red37, -70, "Peace and\nquiet.", 110, 600, 460)] },
  // 38 — Orange, sitting, small
  { cast: [orange38], words: [say(orange38, -90, "What\nRed said.", 96, 640, 960, 85)] },
  // 39 — end page: all four sitting in a row, Yellow waving at us
  {
    kind: "end",
    cast: [
      green({ x: 300, scale: 1.1, sit: SIT, emotion: "happy" }),
      yellow({ x: 620, scale: 1.1, sit: SIT, emotion: "happy", look: "camera" }),
      red({ x: 960, scale: 1.1, sit: SIT }),
      orange({ x: 1290, y: G, scale: 1.1, sit: SIT }),
    ],
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  },
];

export const BOOK = makeBook({ slug: "red-says", title: "Red Says", pages: PAGES });

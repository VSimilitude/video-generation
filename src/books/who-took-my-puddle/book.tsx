import React from "react";
import { useCurrentFrame } from "remotion";
import {
  BookPage,
  DEFAULT_PAPER,
  GROUND_Y,
  LeafUmbrella,
  Lettering,
  PAGE_H,
  PAGE_W,
  Puddle,
  Rain,
  Raindrop,
  Shade,
  SmallText,
  SoundWord,
  WaterLip,
  mouthOf,
  type BookDef,
  type BookJson,
  type BubbleSpec,
  type Cast,
  type CloudiaPose,
  type DripPose,
  type LaidBubble,
  type PuddleSize,
  type Rect,
  type RockPose,
  type SunnyPose,
} from "../lib";
import type { DripBookPose } from "../lib/cast/drip";

// "Who Took My Puddle?" — Little Big World book 1. The words and staging come
// from manuscript.md beside this file (the source of truth); this file is the
// page data and the page component. Frame N of the composition is page N.

export const SLUG = "who-took-my-puddle";
export const TITLE = "Who Took My Puddle?";
export const PAPER = DEFAULT_PAPER;
export const WIDTH = PAGE_W;
export const HEIGHT = PAGE_H;

// --- the set ------------------------------------------------------------------
// One place for the whole book. Rock never moves or changes size on a
// full-set page; the puddle never moves, it only shrinks about its centre.

const G = GROUND_Y;
const DRIP_X = 190;
const DRIP_S = 0.72;
const ROCK_SET = { x: 1120, y: G, scale: 1.15 } as const;
const SUNNY_SET = { x: 1490, y: 175, scale: 1.25 } as const;
const PUDDLE = { x: 520, y: G + 14 };

type Step = "P5" | "P4" | "P3" | "P2" | "P1" | "P0" | "BIG";

const SIZES: Record<Exclude<Step, "P0" | "BIG">, PuddleSize> = {
  P5: { rx: 230, ry: 30 }, // about three Drips wide
  P4: { rx: 184, ry: 25 }, // ~80%
  P3: { rx: 115, ry: 17 }, // half
  P2: { rx: 58, ry: 10 }, // a quarter
  // Still clearly the smallest, but big enough (about 3.5x the area of the
  // first draft's 20x6 spot) that its absence on page 21 reads on a phone.
  P1: { rx: 38, ry: 11 }, // about Drip's foot
};
const ORDER = ["P5", "P4", "P3", "P2", "P1"] as const;
/** After the rain: wider than Drip and Rock together, reaching under Rock. */
const BIG = { x: 890, y: G + 14, rx: 610, ry: 62 };

// `arms: "wide"` is the book kit's Drip option (cast/drip.tsx); the object
// cast's type predates it, so the pose is passed through as a DripPose.
const drip = (o: Partial<DripBookPose> & Pick<DripBookPose, "emotion">): DripPose =>
  ({
    x: DRIP_X,
    y: G,
    scale: DRIP_S,
    ...o,
  }) as DripPose;
// Rock keeps his mouth shut and flat (`quiet`) even on his own lines: his
// face does not change until page 37, which is the one page without it.
const rock = (emotion: RockPose["emotion"] = "neutral"): RockPose => ({ ...ROCK_SET, emotion, quiet: true });
const sunny = (o: Partial<SunnyPose> = {}): SunnyPose => ({
  ...SUNNY_SET,
  emotion: "proud",
  look: { x: -0.75, y: 0.55 },
  ...o,
});
const cloudia = (o: Partial<CloudiaPose> & Pick<CloudiaPose, "x" | "y" | "scale">): CloudiaPose => ({
  emotion: "neutral",
  ...o,
});

const LOOK_PUDDLE = { x: 0.65, y: 0.8 };

// Bubbles sit beside the speaker's head, low enough that the kit's tail
// reaches the cheek (BOOKS.md, Tails). Height of a bubble (layoutBubble):
const bh = (text: string, size: number) => size * (1.14 * text.split("\n").length + 0.92);
/** Drip at her set place: a bubble to her right, its bottom level with her cheeks. */
const DRIP_LOW = 850;
const dripSays = (text: string, size: number, x: number, bottom = DRIP_LOW): BubbleSpec => ({
  who: "Drip",
  text,
  x,
  y: bottom - bh(text, size) / 2,
  size,
});
/** Rock at his set place: a bubble just above his head (his body box starts at 747). */
const ROCK_TOP = 746.6;
/**
 * Rock alone, large (pages 2, 28, 37): `closeUp` makes only his face the
 * body box, so the bubble sits on the empty dome beside his face and the
 * kit's tail reaches his mouth side.
 */
const ROCK_ALONE = { x: 800, y: G, scale: 2.0, emotion: "neutral", quiet: true, closeUp: true } as RockPose;
const rockSays = (text: string, size: number, x: number): BubbleSpec => ({
  who: "Rock",
  text,
  x,
  y: ROCK_TOP - bh(text, size) / 2,
  size,
});

// Page 8 and page 38: the same words, laid out the same.
const SUNNY_SHINE: BubbleSpec = {
  who: "Sunny",
  text: "Nice puddle.\nI will shine\non it!",
  x: 1000,
  y: 548,
  size: 72,
};

// --- page data ------------------------------------------------------------------

export type PageData = {
  kind: "cover" | "page" | "end";
  puddle: Step | null;
  /** The cover's own, bigger puddle (the full one, P5). */
  coverPuddle?: { x: number; rx: number; ry: number };
  cast: Cast;
  bubbles: BubbleSpec[];
  /** Sunny's rays down to the puddle. */
  rays?: boolean;
  rain?: "some" | "pour";
  /** Page 33: one drop and the sound word. */
  plip?: boolean;
  leaf?: boolean;
  /** Rock alone, sitting in water (page 37). */
  rockInWater?: boolean;
};

// Pages 14/15 and 20/21 are one drawing each; only the listed thing changes.
const P14_CAST: Cast = {
  drip: drip({ x: 735, emotion: "skeptical", look: "right", lean: 10, quiet: true }),
  rock: rock(),
  sunny: sunny(),
};
const P20_CAST: Cast = {
  drip: drip({ x: 420, emotion: "skeptical", look: { x: 0.7, y: 0.95 }, lean: 12 }),
  rock: rock(),
  sunny: sunny(),
};

export const PAGES: PageData[] = [
  // 0 — cover: Drip and her puddle big; Sunny (the culprit) peeking in at the top right.
  {
    kind: "cover",
    puddle: "P5",
    coverPuddle: { x: 700, rx: 330, ry: 42 },
    cast: {
      drip: drip({ x: 330, scale: 1.15, emotion: "proud", look: "camera" }),
      rock: { x: 1260, y: G, scale: 1.0, emotion: "neutral", quiet: true },
      sunny: { x: 1560, y: 60, scale: 1.0, emotion: "proud", look: { x: -0.8, y: 0.6 } },
    },
    bubbles: [],
  },
  // 1
  {
    kind: "page",
    puddle: null,
    cast: { drip: drip({ x: 480, scale: 1.5, emotion: "excited", look: "right" }) },
    bubbles: [{ who: "Drip", text: "Rock! Rock!\nLook!", x: 1000, y: 515, size: 110 }],
  },
  // 2
  {
    kind: "page",
    puddle: null,
    cast: { rock: ROCK_ALONE },
    bubbles: [{ who: "Rock", text: "I am\nlooking.", x: 320, y: 560, size: 104 }],
  },
  // 3
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ emotion: "proud", look: LOOK_PUDDLE }), rock: rock() },
    bubbles: [dripSays("I have\na puddle!", 96, 540, 860)],
  },
  // 4
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ x: 245, emotion: "happy", look: LOOK_PUDDLE }), rock: rock() },
    bubbles: [dripSays("It is MY\npuddle.\nIt is the\nbest puddle.", 66, 575)],
  },
  // 5
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ x: 215, emotion: "happy", look: LOOK_PUDDLE }), rock: rock() },
    bubbles: [rockSays("It is small.", 92, 1120)],
  },
  // 6
  {
    kind: "page",
    puddle: "P5",
    // Hands on hips read as fins at this size: arms down, leaning in at Rock.
    cast: { drip: drip({ emotion: "grumpy", look: "right", lean: 8, quiet: true }), rock: rock() },
    bubbles: [dripSays("It is\nNOT small!\nIt is\ntravel-sized!", 66, 550)],
  },
  // 7
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ emotion: "happy", look: "upRight" }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Sunny", text: "GOOD MORNING!\nIt is me!\nThe Sun!", x: 800, y: 450, size: 100 }],
  },
  // 8
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ emotion: "excited", look: "upRight" }), rock: rock(), sunny: sunny() },
    bubbles: [dripSays("Sunny!\nLook at\nmy puddle!", 72, 505), SUNNY_SHINE],
  },
  // 9 — (no words)
  {
    kind: "page",
    puddle: "P5",
    rays: true,
    cast: { drip: drip({ emotion: "happy", look: LOOK_PUDDLE }), rock: rock(), sunny: sunny({ emotion: "excited" }) },
    bubbles: [],
  },
  // 10
  {
    kind: "page",
    puddle: "P4",
    rays: true,
    cast: { drip: drip({ emotion: "skeptical", look: LOOK_PUDDLE, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [dripSays("Hmm.", 100, 480)],
  },
  // 11
  {
    kind: "page",
    puddle: "P4",
    cast: { drip: drip({ emotion: "skeptical", look: "right", quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [
      dripSays("Rock.\nIs my\npuddle\nsmaller?", 76, 480),
      rockSays("Maybe.", 84, 910),
    ],
  },
  // 12
  {
    kind: "page",
    puddle: "P3",
    cast: { drip: drip({ emotion: "scared", look: LOOK_PUDDLE, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [dripSays("It IS\nsmaller!", 96, 520)],
  },
  // 13 — close-up
  {
    kind: "page",
    puddle: null,
    cast: { drip: drip({ x: 560, scale: 1.7, emotion: "amazed", look: "camera", quiet: true }) },
    bubbles: [{ who: "Drip", text: "Somebody is\ntaking my\npuddle!", x: 1090, y: 460, size: 96 }],
  },
  // 14
  {
    kind: "page",
    puddle: "P3",
    cast: P14_CAST,
    bubbles: [{ who: "Drip", text: "Rock.\nDid YOU\ntake my\npuddle?", x: 400, y: 620, size: 80 }],
  },
  // 15 — the same picture, the bubble moves to Rock
  {
    kind: "page",
    puddle: "P3",
    cast: P14_CAST,
    bubbles: [rockSays("I am a rock.", 88, 1120)],
  },
  // 16
  {
    kind: "page",
    puddle: "P3",
    cast: { drip: drip({ x: 765, emotion: "grumpy", look: "right", lean: 14, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [
      { who: "Drip", text: "Did you\ndrink it?", x: 420, y: 705, size: 84 },
      rockSays("Rocks do not drink.", 80, 1150),
    ],
  },
  // 17
  {
    kind: "page",
    puddle: "P2",
    cast: { drip: drip({ x: 745, emotion: "skeptical", look: "right", lean: 8, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [
      { who: "Drip", text: "Did you\nsit on it?", x: 380, y: 715, size: 84 },
      rockSays("I sit here.\nI always sit here.", 72, 1120),
    ],
  },
  // 18
  {
    kind: "page",
    puddle: "P2",
    rays: true,
    cast: { drip: drip({ emotion: "scared", look: LOOK_PUDDLE, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [dripSays("Look!\nNow it\nis tiny!", 84, 470)],
  },
  // 19
  {
    kind: "page",
    puddle: "P1",
    // Standing over the spot, arms out wide (the spot by her left foot).
    cast: { drip: drip({ x: 690, emotion: "grumpy", look: { x: -0.6, y: 0.6 }, arms: "wide", quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Drip", text: "I will\nguard it.\nNobody will\nget past me.", x: 290, y: 790, size: 64 }],
  },
  // 20 — (no words)
  { kind: "page", puddle: "P1", rays: true, cast: P20_CAST, bubbles: [] },
  // 21 — (no words) the same picture, the puddle gone
  { kind: "page", puddle: "P0", rays: true, cast: P20_CAST, bubbles: [] },
  // 22 — close-up, the biggest letters in the book
  {
    kind: "page",
    puddle: null,
    cast: { drip: drip({ x: 400, scale: 1.7, emotion: "scared", look: "camera", quiet: true }) },
    bubbles: [{ who: "Drip", text: "MY PUDDLE\nIS GONE!!!", x: 1100, y: 465, size: 124 }],
  },
  // 23
  {
    kind: "page",
    puddle: "P0",
    cast: { drip: drip({ emotion: "sad", look: LOOK_PUDDLE, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [dripSays("Who took\nmy puddle?\nWho?", 80, 530)],
  },
  // 24
  {
    kind: "page",
    puddle: "P0",
    cast: {
      drip: drip({ emotion: "sad", look: LOOK_PUDDLE }),
      rock: rock(),
      sunny: sunny({ emotion: "happy", look: { x: -0.7, y: 0.75 } }),
    },
    bubbles: [{ who: "Sunny", text: "Oh! That one\nwas me!", x: 860, y: 420, size: 88 }],
  },
  // 25
  {
    kind: "page",
    puddle: "P0",
    cast: { drip: drip({ emotion: "amazed", look: "upRight", quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [
      dripSays("YOU?!", 130, 535, 845),
      { who: "Sunny", text: "I made\nit warm.\nIt went up.", x: 1035, y: 580, size: 72 },
    ],
  },
  // 26
  {
    kind: "page",
    puddle: null,
    cast: { sunny: { x: 1180, y: 590, scale: 1.8, emotion: "proud", look: "camera" } },
    bubbles: [{ who: "Sunny", text: "You're\nwelcome!\nHA! HA!", x: 570, y: 550, size: 96 }],
  },
  // 27
  {
    kind: "page",
    puddle: null,
    cast: { drip: drip({ x: 330, emotion: "grumpy", look: "upRight", quiet: true }) },
    bubbles: [{ who: "Drip", text: "I did NOT\nsay thank you.", x: 740, y: 715, size: 84 }],
  },
  // 28
  {
    kind: "page",
    puddle: null,
    cast: { rock: ROCK_ALONE },
    bubbles: [{ who: "Rock", text: "Look up.", x: 316, y: 615, size: 100 }],
  },
  // 29
  {
    kind: "page",
    puddle: "P0",
    cast: {
      drip: drip({ emotion: "amazed", look: { x: 0.4, y: -0.9 } }),
      rock: rock(),
      cloudia: cloudia({ x: 380, y: 230, scale: 0.75, emotion: "happy", look: { x: -0.3, y: 0.7 } }),
    },
    bubbles: [{ who: "Cloudia", text: "Hello, darling.", x: 910, y: 300, size: 88 }],
  },
  // 30
  {
    kind: "page",
    puddle: "P0",
    cast: {
      // Amazed "o" mouth (quiet), not a talking grin.
      drip: drip({ emotion: "amazed", look: "upRight", quiet: true }),
      rock: rock(),
      cloudia: cloudia({ x: 760, y: 250, scale: 0.75, fill: 0.1, emotion: "proud", look: { x: -0.7, y: 0.7 } }),
    },
    bubbles: [
      dripSays("Is that\nmy puddle?", 80, 540, 828),
      { who: "Cloudia", text: "It is my guest\nnow, darling.", x: 1100, y: 720 - bh("It is my guest\nnow, darling.", 76) / 2, size: 76 },
    ],
  },
  // 31
  {
    kind: "page",
    puddle: "P0",
    cast: {
      drip: drip({ emotion: "sad", look: "upRight", quiet: true }),
      rock: rock(),
      cloudia: cloudia({ x: 820, y: 260, scale: 0.8, fill: 0.3, look: { x: -0.7, y: 0.7 } }),
    },
    bubbles: [dripSays("Can I have\nit back?\nPlease?", 80, 550)],
  },
  // 32
  {
    kind: "page",
    puddle: "P0",
    cast: {
      drip: drip({ emotion: "neutral", look: "upRight" }),
      rock: rock(),
      // Straining under the weight: worried brows, mouth pressed (quiet).
      cloudia: cloudia({ x: 870, y: 290, scale: 0.88, fill: 0.5, emotion: "scared", quiet: true, look: { x: -0.6, y: 0.7 } }),
    },
    bubbles: [{ who: "Cloudia", text: "Darling.\nIt is getting\nheavy.", x: 1312, y: 555, size: 72 }],
  },
  // 33 — one drop, the sound word drawn in the picture
  {
    kind: "page",
    puddle: "P0",
    plip: true,
    cast: {
      drip: drip({ emotion: "amazed", look: { x: 0.9, y: -0.2 } }),
      rock: rock(),
      cloudia: cloudia({ x: 920, y: 290, scale: 0.96, fill: 0.66, emotion: "scared", look: { x: -0.5, y: 0.8 } }),
    },
    bubbles: [],
  },
  // 34
  {
    kind: "page",
    puddle: "P2",
    rain: "some",
    cast: {
      drip: drip({ emotion: "excited", look: "upRight" }),
      rock: rock(),
      cloudia: cloudia({ x: 990, y: 260, scale: 1.05, fill: 0.85, emotion: "happy", look: { x: -0.4, y: 0.8 } }),
    },
    bubbles: [dripSays("Hi, Drop!\nHi, Droppy!\nHi, other\nDrop!", 72, 510)],
  },
  // 35 — (no words)
  {
    kind: "page",
    puddle: "P5",
    rain: "pour",
    cast: {
      drip: drip({ emotion: "happy", look: "up", arms: "cheer" }),
      rock: rock(),
      cloudia: cloudia({ x: 900, y: 230, scale: 1.15, fill: 1, emotion: "happy", look: "down" }),
    },
    bubbles: [],
  },
  // 36
  {
    kind: "page",
    puddle: "BIG",
    cast: {
      drip: drip({ emotion: "excited", look: LOOK_PUDDLE }),
      rock: rock(),
      cloudia: cloudia({ x: 150, y: 150, scale: 0.55, emotion: "happy", look: "right" }),
    },
    bubbles: [dripSays("My puddle\nis back!\nAnd it\nis BIG!", 80, 550, 880)],
  },
  // 37 — Rock's face changes, the first time in the book
  {
    kind: "page",
    puddle: null,
    rockInWater: true,
    cast: { rock: { ...ROCK_ALONE, emotion: "happy", quiet: false } as RockPose },
    bubbles: [{ who: "Rock", text: "Ohh yeah.\nThat is\nthe stuff.", x: 1284, y: 535, size: 88 }],
  },
  // 38
  {
    kind: "page",
    puddle: "BIG",
    cast: {
      // Arms flung out wide in front of the big puddle (not the hands-to-head scared pose).
      drip: drip({ x: 645, emotion: "scared", look: "upRight", arms: "wide", quiet: true }),
      rock: rock("happy"),
      sunny: sunny(),
    },
    bubbles: [SUNNY_SHINE, { who: "Drip", text: "NO!!!", x: 292, y: 855, size: 100 }],
  },
  // 39 — end page
  {
    kind: "end",
    puddle: "BIG",
    leaf: true,
    cast: {
      drip: drip({ emotion: "proud", look: "upRight", arms: "cheer" }),
      rock: rock("happy"),
      sunny: sunny({ x: 1475, y: 150, emotion: "skeptical", look: { x: -0.8, y: 0.6 } }),
    },
    bubbles: [],
  },
];

// --- book.json ----------------------------------------------------------------

const oneLine = (t: string) => t.replace(/\n/g, " ");

export function bookJson(): BookJson {
  return {
    slug: SLUG,
    title: TITLE,
    series: "Little Big World",
    width: WIDTH,
    height: HEIGHT,
    paper: PAPER,
    pages: PAGES.map((p, i) => {
      const file = `p${String(i).padStart(2, "0")}.webp`;
      if (p.kind === "cover") return { file, kind: "cover" as const, text: TITLE };
      if (p.kind === "end") return { file, kind: "end" as const, text: "The End" };
      const lines: { who: string; text: string }[] = p.bubbles.map((b) => ({ who: b.who, text: oneLine(b.text) }));
      if (p.plip) lines.push({ who: "Sound", text: "PLIP." });
      return {
        file,
        kind: "page" as const,
        lines,
        text: lines.map((l) => (l.who === "Sound" ? l.text : `${l.who}: ${l.text}`)).join(" "),
      };
    }),
  };
}

// --- drawing ----------------------------------------------------------------------

/**
 * Sunny shining on the puddle: soft warm light, not planks. A fan of
 * blurred, tapering beams with no outline, fading in at Sunny and out at
 * the ground, over a faint glow where they land.
 */
const SoftBeams: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number } }> = ({ from, to }) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const id = "softbeams";
  const beams = [-1, -0.33, 0.33, 1];
  void ux;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={from.x} y1={from.y} x2={to.x} y2={to.y}>
          <stop offset={0} stopColor="#ffe27a" stopOpacity={0} />
          <stop offset={0.18} stopColor="#ffe27a" stopOpacity={0.75} />
          <stop offset={0.8} stopColor="#ffeaa0" stopOpacity={0.6} />
          <stop offset={1} stopColor="#fff1c0" stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}-b`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <radialGradient id={`${id}-pool`}>
          <stop offset={0} stopColor="#ffe27a" stopOpacity={0.4} />
          <stop offset={1} stopColor="#ffe27a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={to.x} cy={to.y + 30} rx={260} ry={60} fill={`url(#${id}-pool)`} />
      <g filter={`url(#${id}-b)`}>
        {beams.map((k, i) => {
          const sx = from.x + nx * k * 30;
          const sy = from.y + ny * k * 30;
          const ex = to.x + nx * k * 150;
          const ey = to.y + ny * k * 150;
          const w0 = 10;
          const w1 = 44;
          return (
            <path
              key={i}
              d={`M ${sx + nx * w0} ${sy + ny * w0} L ${ex + nx * w1} ${ey + ny * w1} L ${ex - nx * w1} ${ey - ny * w1} L ${sx - nx * w0} ${sy - ny * w0} Z`}
              fill={`url(#${id}-g)`}
            />
          );
        })}
      </g>
    </g>
  );
};

function puddleLayer(step: Step | null): React.ReactNode {
  if (!step) return null;
  if (step === "BIG") return <Puddle cx={BIG.x} cy={BIG.y} size={{ rx: BIG.rx, ry: BIG.ry }} />;
  const at = step === "P0" ? ORDER.length : ORDER.indexOf(step);
  // Only the oldest edge and the most recent one: a dried rim, not a target.
  const all = ORDER.slice(0, at).map((s) => SIZES[s]);
  const rings = all.length > 2 ? [all[0], all[all.length - 1]] : all;
  return <Puddle cx={PUDDLE.x} cy={PUDDLE.y} size={step === "P0" ? null : SIZES[step]} rings={rings} />;
}

const rectOf = (l: LaidBubble): Rect => l.layout.rect;

export const WhoTookMyPuddlePage: React.FC<{ index: number }> = ({ index }) => {
  const p = PAGES[index];
  if (!p) return null;
  const { cast } = p;
  const keepOut: Rect[] = [];
  const PLIP = { x: 400, y: 640 };
  if (p.plip) keepOut.push({ x0: PLIP.x - 210, y0: PLIP.y - 70, x1: PLIP.x + 210, y1: PLIP.y + 70 });

  const under = () => (
    <>
      {/* The light first: the puddle sits on top of it and stays blue. */}
      {p.rays && cast.sunny ? (
        <SoftBeams from={{ x: cast.sunny.x - 150, y: cast.sunny.y + 150 }} to={{ x: PUDDLE.x, y: PUDDLE.y - 30 }} />
      ) : null}
      {p.coverPuddle ? (
        <Puddle cx={p.coverPuddle.x} cy={G + 14} size={{ rx: p.coverPuddle.rx, ry: p.coverPuddle.ry }} />
      ) : (
        puddleLayer(p.puddle)
      )}
      {p.leaf ? <Shade cx={740} cy={G + 14} rx={520} ry={58} /> : null}
      {p.rockInWater ? <Puddle cx={800} cy={G + 10} size={{ rx: 700, ry: 72 }} /> : null}
    </>
  );

  const over = (laid: LaidBubble[]) => {
    const avoid = laid.map(rectOf);
    return (
      <>
        {p.puddle === "BIG" && cast.rock ? (
          <WaterLip cx={cast.rock.x + 10} cy={G - 6} rx={300 * cast.rock.scale} ry={36} />
        ) : null}
        {p.rockInWater && cast.rock ? <WaterLip cx={cast.rock.x + 10} cy={G - 10} rx={600} ry={60} /> : null}
        {p.plip ? <Raindrop x={640} y={700} s={1.5} /> : null}
        {p.rain === "some" ? (
          <Rain
            area={{ x0: 420, y0: 470, x1: 1480, y1: 960 }}
            step={120}
            avoid={[...avoid, faceBox(cast, "rock")]}
            seed={3}
          />
        ) : null}
        {p.rain === "pour" ? (
          <Rain
            area={{ x0: 90, y0: 430, x1: 1510, y1: 960 }}
            step={95}
            avoid={[
              ...avoid,
              // keep faces clear
              faceBox(cast, "drip"),
              faceBox(cast, "rock"),
            ]}
            seed={7}
          />
        ) : null}
        {p.leaf && cast.drip ? (
          <LeafUmbrella
            s={1.9}
            hx={cast.drip.x + 142 * cast.drip.scale}
            hy={cast.drip.y + (-72 - 178) * cast.drip.scale}
          />
        ) : null}
      </>
    );
  };

  const html = (
    <>
      {p.kind === "cover" ? (
        <>
          <Lettering lines={["Who Took", "My Puddle?"]} x={PAGE_W / 2} y={90} size={150} />
          <SmallText text="A Little Big World book" x={PAGE_W / 2} y={470} size={52} />
        </>
      ) : null}
      {p.kind === "end" ? <SmallText text="The End" x={PAGE_W / 2} y={1112} size={64} /> : null}
      {p.plip ? <SoundWord text="PLIP." x={PLIP.x} y={PLIP.y} size={124} rotate={-8} /> : null}
    </>
  );

  return (
    <BookPage
      id={`${SLUG} p${String(index).padStart(2, "0")}`}
      paper={PAPER}
      cast={cast}
      bubbles={p.bubbles}
      under={under}
      over={over}
      html={html}
      keepOut={keepOut}
    />
  );
};

function faceBox(cast: Cast, who: "drip" | "rock"): Rect {
  if (who === "drip" && cast.drip) {
    const m = mouthOf("Drip", cast.drip);
    return { x0: m.x - 120, y0: m.y - 140, x1: m.x + 120, y1: m.y + 40 };
  }
  if (who === "rock" && cast.rock) {
    const m = mouthOf("Rock", cast.rock);
    return { x0: m.x - 200, y0: m.y - 90, x1: m.x + 200, y1: m.y + 40 };
  }
  return { x0: 0, y0: 0, x1: 0, y1: 0 };
}

/** The composition: frame N is page N (or pass `page` to pin one). */
export const WhoTookMyPuddle: React.FC<{ page?: number }> = ({ page }) => {
  const frame = useCurrentFrame();
  return <WhoTookMyPuddlePage index={page ?? frame} />;
};

/** The registry entry (src/books/registry.ts). */
export const BOOK: BookDef = {
  slug: SLUG,
  title: TITLE,
  pages: PAGES.length,
  component: WhoTookMyPuddle,
  bookJson,
};

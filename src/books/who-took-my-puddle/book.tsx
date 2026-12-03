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
  SunRays,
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
  P1: { rx: 20, ry: 6 }, // smaller than Drip's foot
};
const ORDER = ["P5", "P4", "P3", "P2", "P1"] as const;
/** After the rain: wider than Drip and Rock together, reaching under Rock. */
const BIG = { x: 890, y: G + 14, rx: 610, ry: 62 };

const drip = (o: Partial<DripPose> & Pick<DripPose, "emotion">): DripPose => ({
  x: DRIP_X,
  y: G,
  scale: DRIP_S,
  ...o,
});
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

// Page 8 and page 38: the same words, laid out the same.
const SUNNY_SHINE: BubbleSpec = {
  who: "Sunny",
  text: "Nice puddle.\nI will shine\non it!",
  x: 870,
  y: 465,
  size: 72,
};

// --- page data ------------------------------------------------------------------

export type PageData = {
  kind: "cover" | "page" | "end";
  puddle: Step | null;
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
  // 0 — cover
  {
    kind: "cover",
    puddle: "P5",
    cast: { drip: drip({ emotion: "proud", look: "camera" }), rock: rock() },
    bubbles: [],
  },
  // 1
  {
    kind: "page",
    puddle: null,
    cast: { drip: drip({ x: 480, scale: 1.5, emotion: "excited", look: "right" }) },
    bubbles: [{ who: "Drip", text: "Rock! Rock!\nLook!", x: 800, y: 250, size: 110 }],
  },
  // 2
  {
    kind: "page",
    puddle: null,
    cast: { rock: { x: 960, y: G, scale: 2.0, emotion: "neutral", quiet: true } },
    bubbles: [{ who: "Rock", text: "I am\nlooking.", x: 520, y: 330, size: 104 }],
  },
  // 3
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ emotion: "proud", look: LOOK_PUDDLE }), rock: rock() },
    bubbles: [{ who: "Drip", text: "I have\na puddle!", x: 470, y: 500, size: 96 }],
  },
  // 4
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ x: 245, emotion: "happy", look: LOOK_PUDDLE }), rock: rock() },
    bubbles: [{ who: "Drip", text: "It is MY puddle.\nIt is the\nbest puddle.", x: 560, y: 400, size: 84 }],
  },
  // 5
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ x: 215, emotion: "happy", look: LOOK_PUDDLE }), rock: rock() },
    bubbles: [{ who: "Rock", text: "It is small.", x: 1080, y: 520, size: 92 }],
  },
  // 6
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ emotion: "grumpy", look: "right", arms: "hips", quiet: true }), rock: rock() },
    bubbles: [{ who: "Drip", text: "It is NOT small!\nIt is travel-sized!", x: 700, y: 470, size: 84 }],
  },
  // 7
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ emotion: "happy", look: "upRight" }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Sunny", text: "GOOD MORNING!\nIt is me!\nThe Sun!", x: 680, y: 450, size: 100 }],
  },
  // 8
  {
    kind: "page",
    puddle: "P5",
    cast: { drip: drip({ emotion: "excited", look: "upRight" }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Drip", text: "Sunny!\nLook at\nmy puddle!", x: 330, y: 480, size: 72 }, SUNNY_SHINE],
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
    bubbles: [{ who: "Drip", text: "Hmm.", x: 330, y: 560, size: 100 }],
  },
  // 11
  {
    kind: "page",
    puddle: "P4",
    cast: { drip: drip({ emotion: "skeptical", look: "right", quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [
      { who: "Drip", text: "Rock.\nIs my puddle\nsmaller?", x: 390, y: 330, size: 76 },
      { who: "Rock", text: "Maybe.", x: 1010, y: 580, size: 84 },
    ],
  },
  // 12
  {
    kind: "page",
    puddle: "P3",
    cast: { drip: drip({ emotion: "scared", look: LOOK_PUDDLE, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Drip", text: "It IS smaller!", x: 560, y: 560, size: 96 }],
  },
  // 13 — close-up
  {
    kind: "page",
    puddle: null,
    cast: { drip: drip({ x: 560, scale: 1.7, emotion: "amazed", look: "camera", quiet: true }) },
    bubbles: [{ who: "Drip", text: "Somebody is\ntaking my\npuddle!", x: 1080, y: 290, size: 96 }],
  },
  // 14
  {
    kind: "page",
    puddle: "P3",
    cast: P14_CAST,
    bubbles: [{ who: "Drip", text: "Rock.\nDid YOU take\nmy puddle?", x: 430, y: 420, size: 84 }],
  },
  // 15 — the same picture, the bubble moves to Rock
  {
    kind: "page",
    puddle: "P3",
    cast: P14_CAST,
    bubbles: [{ who: "Rock", text: "I am a rock.", x: 1000, y: 580, size: 88 }],
  },
  // 16
  {
    kind: "page",
    puddle: "P3",
    cast: { drip: drip({ x: 765, emotion: "grumpy", look: "right", lean: 14, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [
      { who: "Drip", text: "Did you\ndrink it?", x: 420, y: 400, size: 84 },
      { who: "Rock", text: "Rocks do\nnot drink.", x: 1010, y: 560, size: 80 },
    ],
  },
  // 17
  {
    kind: "page",
    puddle: "P2",
    cast: { drip: drip({ x: 745, emotion: "skeptical", look: "right", lean: 8, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [
      { who: "Drip", text: "Did you\nsit on it?", x: 420, y: 380, size: 84 },
      { who: "Rock", text: "I sit here.\nI always\nsit here.", x: 980, y: 578, size: 72 },
    ],
  },
  // 18
  {
    kind: "page",
    puddle: "P2",
    rays: true,
    cast: { drip: drip({ emotion: "scared", look: LOOK_PUDDLE, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Drip", text: "Look!\nNow it is tiny!", x: 520, y: 470, size: 88 }],
  },
  // 19
  {
    kind: "page",
    puddle: "P1",
    cast: { drip: drip({ x: 440, emotion: "grumpy", look: LOOK_PUDDLE, arms: "rest", quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Drip", text: "I will guard it.\nNobody will\nget past me.", x: 620, y: 420, size: 80 }],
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
    bubbles: [{ who: "Drip", text: "MY PUDDLE\nIS GONE!!!", x: 1070, y: 260, size: 124 }],
  },
  // 23
  {
    kind: "page",
    puddle: "P0",
    cast: { drip: drip({ emotion: "sad", look: LOOK_PUDDLE, slump: 0.9, quiet: true }), rock: rock(), sunny: sunny() },
    bubbles: [{ who: "Drip", text: "Who took\nmy puddle?\nWho?", x: 470, y: 470, size: 84 }],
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
      { who: "Drip", text: "YOU?!", x: 330, y: 420, size: 116 },
      { who: "Sunny", text: "I made it warm.\nIt went up.", x: 1010, y: 590, size: 76 },
    ],
  },
  // 26
  {
    kind: "page",
    puddle: null,
    cast: { sunny: { x: 1180, y: 590, scale: 1.8, emotion: "proud", look: "camera" } },
    bubbles: [{ who: "Sunny", text: "You're\nwelcome!\nHA! HA!", x: 420, y: 330, size: 96 }],
  },
  // 27
  {
    kind: "page",
    puddle: null,
    cast: { drip: drip({ x: 330, emotion: "grumpy", look: "upRight", quiet: true }) },
    bubbles: [{ who: "Drip", text: "I did NOT\nsay thank you.", x: 800, y: 590, size: 84 }],
  },
  // 28
  {
    kind: "page",
    puddle: null,
    cast: { rock: { x: 960, y: G, scale: 2.0, emotion: "neutral", quiet: true } },
    bubbles: [{ who: "Rock", text: "Look up.", x: 480, y: 330, size: 110 }],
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
    bubbles: [{ who: "Cloudia", text: "Hello, darling.", x: 1060, y: 470, size: 88 }],
  },
  // 30
  {
    kind: "page",
    puddle: "P0",
    cast: {
      drip: drip({ emotion: "amazed", look: "upRight" }),
      rock: rock(),
      cloudia: cloudia({ x: 740, y: 200, scale: 0.75, emotion: "proud", look: { x: -0.7, y: 0.7 } }),
    },
    bubbles: [
      { who: "Drip", text: "Is that\nmy puddle?", x: 380, y: 450, size: 80 },
      { who: "Cloudia", text: "It is my\nguest now,\ndarling.", x: 1255, y: 420, size: 76 },
    ],
  },
  // 31
  {
    kind: "page",
    puddle: "P0",
    cast: {
      drip: drip({ emotion: "sad", look: "upRight", quiet: true }),
      rock: rock(),
      cloudia: cloudia({ x: 860, y: 275, scale: 0.8, fill: 0.4, look: { x: -0.7, y: 0.7 } }),
    },
    bubbles: [{ who: "Drip", text: "Can I have\nit back?\nPlease?", x: 360, y: 515, size: 80 }],
  },
  // 32
  {
    kind: "page",
    puddle: "P0",
    cast: {
      drip: drip({ emotion: "neutral", look: "upRight" }),
      rock: rock(),
      cloudia: cloudia({ x: 640, y: 330, scale: 0.9, fill: 0.5, emotion: "grumpy", look: { x: -0.6, y: 0.7 } }),
    },
    bubbles: [{ who: "Cloudia", text: "Darling.\nIt is getting\nheavy.", x: 1200, y: 510, size: 80 }],
  },
  // 33 — one drop, the sound word drawn in the picture
  {
    kind: "page",
    puddle: "P0",
    plip: true,
    cast: {
      drip: drip({ emotion: "amazed", look: { x: 0.9, y: -0.2 } }),
      rock: rock(),
      cloudia: cloudia({ x: 640, y: 330, scale: 0.9, fill: 0.54, emotion: "grumpy", look: { x: -0.5, y: 0.8 } }),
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
      cloudia: cloudia({ x: 1110, y: 250, scale: 1.15, fill: 1, emotion: "happy", look: { x: -0.4, y: 0.8 } }),
    },
    bubbles: [{ who: "Drip", text: "Hi, Drop!\nHi, Droppy!\nHi, other Drop!", x: 445, y: 270, size: 72 }],
  },
  // 35 — (no words)
  {
    kind: "page",
    puddle: "P5",
    rain: "pour",
    cast: {
      drip: drip({ emotion: "happy", look: "up", arms: "cheer" }),
      rock: rock(),
      cloudia: cloudia({ x: 800, y: 230, scale: 1.3, fill: 1, emotion: "happy", look: "down" }),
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
    bubbles: [{ who: "Drip", text: "My puddle is back!\nAnd it is BIG!", x: 820, y: 420, size: 88 }],
  },
  // 37 — Rock's face changes, the first time in the book
  {
    kind: "page",
    puddle: null,
    rockInWater: true,
    cast: { rock: { x: 800, y: G, scale: 2.0, emotion: "happy" } },
    bubbles: [{ who: "Rock", text: "Ohh yeah.\nThat is\nthe stuff.", x: 800, y: 290, size: 96 }],
  },
  // 38
  {
    kind: "page",
    puddle: "BIG",
    cast: {
      drip: drip({ emotion: "scared", look: "upRight", quiet: true }),
      rock: rock("happy"),
      sunny: sunny(),
    },
    bubbles: [SUNNY_SHINE, { who: "Drip", text: "NO!!!", x: 380, y: 610, size: 100 }],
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
      {puddleLayer(p.puddle)}
      {p.leaf ? <Shade cx={740} cy={G + 14} rx={520} ry={58} /> : null}
      {p.rockInWater ? <Puddle cx={800} cy={G + 10} size={{ rx: 700, ry: 72 }} /> : null}
      {p.rays && cast.sunny ? (
        <SunRays
          from={{ x: cast.sunny.x - 150, y: cast.sunny.y + 150 }}
          to={{ x: PUDDLE.x + 40, y: PUDDLE.y - 50 }}
          count={3}
          spread={170}
        />
      ) : null}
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

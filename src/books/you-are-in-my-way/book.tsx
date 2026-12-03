import React from "react";
import {
  CLOUDIA,
  Flower,
  GROUND_Y,
  Lettering,
  RisingWisps,
  SUNNY,
  SmallText,
  SoundWord,
  SpeedStreaks,
  SunRays,
  makeBook,
  on,
  type CastEntry,
  type CloudiaPose,
  type FlowerState,
  type PageSpec,
  type SunnyPose,
} from "../lib";
import { kidTheme } from "../../lib/kid/theme";
import { Blaze, PlainDrop, ShadedFlower, Sliver, WiltedFlower } from "./props";

// "You Are in My Way!" — Little Big World book 5. Words and staging come from
// manuscript.md beside this file (the source of truth).
//
// Two things are tracked page by page (the manuscript's third column):
// Cloudia's size (C5 full .. C1 tiny, by `scale`, with rising wisps while she
// dries out) and the flower's state (UP / DROOP / FLAT / BEST). The flower
// never moves on a wide page, so the reader can see the line being blocked.

const G = GROUND_Y;
const SLUG = "you-are-in-my-way";
const TITLE = "You Are in My Way!";

/** The blazing pages: the paper a little warmer. */
const WARM = "#fde8c4";

// --- letter sizes ----------------------------------------------------------------
const NORMAL = 84;
const LOUD = 112; // page 13's HARDER and page 21's "I win!"
const PLEASE = 64; // page 30: the smallest letters in the book

// --- the set ----------------------------------------------------------------------
const SUNNY_SET = { x: 190, y: 190, scale: 1.3 };
const SUNNY_SLID = { x: 520, y: 175, scale: 1.3 }; // page 9-10: slid right along the top
const FLOWER = { x: 1150, y: G, s: 1.3 };
const FLOWER_HEAD = { x: FLOWER.x, y: G - 170 * FLOWER.s };

type CSize = "C5" | "C4" | "C3" | "C2" | "C1";
const C_SCALE: Record<CSize, number> = { C5: 0.9, C4: 0.72, C3: 0.45, C2: 0.3, C1: 0.18 };
/** Cloudia's spot: on the line from Sunny to the flower, half-way. */
// (A little below the exact mid-point, so the line still runs through her
// and Sunny's bubbles fit above her.)
const between = (sun: { x: number; y: number }) => ({ x: (sun.x + FLOWER_HEAD.x) / 2, y: (sun.y + FLOWER_HEAD.y) / 2 + 75 });
const MIDDLE = between(SUNNY_SET); // (670, ~560)

type FState = "UP" | "DROOP" | "FLAT" | "BEST";
const flowerProps = (f: FState): { state: FlowerState; bud: boolean } =>
  f === "BEST" ? { state: "up", bud: true } : { state: f.toLowerCase() as FlowerState, bud: false };

/** Where the flower's head is in each state (Flower in scenery.tsx), nudged by (dx, dy). */
const headAt = (f: FState, dx: number, dy: number) => {
  const local = f === "DROOP" ? { x: 76, y: -96 } : f === "FLAT" ? { x: 165, y: -20 } : { x: 0, y: -170 };
  const k = f === "UP" || f === "BEST" ? 1 : 0.6;
  return { x: FLOWER.x + local.x * FLOWER.s + dx * k, y: FLOWER.y + local.y * FLOWER.s + dy * k };
};

/** The flower in a state: the kit's Flower, or the book's wilting one for DROOP. */
const FlowerIn: React.FC<{ f: FState; x: number; y: number; s: number }> = ({ f, x, y, s }) =>
  f === "DROOP" ? <WiltedFlower x={x} y={y} s={s} /> : <Flower x={x} y={y} s={s} {...flowerProps(f)} />;

const sunny = (o: Partial<SunnyPose> = {}) =>
  on(SUNNY, { ...SUNNY_SET, emotion: "proud", look: { x: 0.75, y: 0.6 }, ...o } as SunnyPose);
const cloudia = (c: CSize, o: Partial<CloudiaPose> = {}) =>
  on(CLOUDIA, { ...MIDDLE, scale: C_SCALE[c], emotion: "happy", ...o } as CloudiaPose);

/** Wisps rising off a drying Cloudia (C4 and smaller). */
const wisps = (e: CastEntry) => {
  const s = e.pose.scale;
  return <RisingWisps cx={e.pose.x} y={e.pose.y - 118 * s} w={300 * s} count={3} height={60 + 70 * s} />;
};

type Wide = {
  cast: CastEntry[];
  words?: PageSpec["words"];
  flower: FState;
  /** Sunny's beams: to the flower, to Cloudia's edge, or none. */
  rays?: "flower" | "cloudia" | "gentle" | "slivers" | null;
  /** Where the flower's ground shadow sits (default under the flower's head). */
  shadeX?: number;
  blaze?: boolean;
  /** Cloudia's shade on the flower. */
  shade?: boolean | "half";
  wisps?: boolean;
  extra?: () => React.ReactNode;
  paper?: string;
  kind?: PageSpec["kind"];
  html?: React.ReactNode;
};

function wide(w: Wide): PageSpec {
  const sun = w.cast.find((c) => c.adapter === SUNNY);
  const cl = w.cast.find((c) => c.adapter === CLOUDIA);
  const blazing = w.blaze ?? false;
  return {
    kind: w.kind,
    paper: w.paper ?? (blazing ? WARM : undefined),
    cast: w.cast,
    words: w.words,
    html: w.html,
    under: () => (
      <>
        {sun && blazing ? <Blaze x={sun.pose.x} y={sun.pose.y} s={sun.pose.scale} /> : null}
        {sun && w.rays === "flower" ? (
          <SunRays from={{ x: sun.pose.x + 120, y: sun.pose.y + 110 }} to={headAt(w.flower, -30, -70)} count={3} spread={110} />
        ) : null}
        {sun && cl && (w.rays === "cloudia" || w.rays === "slivers") ? (
          // The beam stops at her; it narrows as she shrinks so none of it
          // gets past her to the flower.
          <SunRays
            from={{ x: sun.pose.x + 120, y: sun.pose.y + 110 }}
            to={{ x: cl.pose.x - 150 * cl.pose.scale, y: cl.pose.y - 10 * cl.pose.scale }}
            count={cl.pose.scale < 0.25 ? 2 : 3}
            spread={cl.pose.scale < 0.25 ? 0 : Math.min(70, 100 * cl.pose.scale)}
          />
        ) : null}
        {sun && cl && w.rays === "slivers"
          ? // Tiny Cloudia: a thin sliver gets past either side of her and
            // grazes the edges of the flower, which stays mostly in shade.
            [-1, 1].map((k) => {
              // From just past her top / bottom edge on to the flower's rim.
              const from = { x: sun.pose.x + 120, y: sun.pose.y + 110 };
              const edge = { x: cl.pose.x, y: cl.pose.y + k * 125 * cl.pose.scale };
              const head = headAt(w.flower, 0, 0);
              const t = Math.hypot(head.x - from.x, head.y - from.y) / Math.hypot(edge.x - from.x, edge.y - from.y);
              return <Sliver key={k} from={edge} to={{ x: from.x + (edge.x - from.x) * t, y: from.y + (edge.y - from.y) * t }} w0={2} w1={6} />;
            })
          : null}
        {sun && cl && w.rays === "gentle" ? (
          <SunRays
            from={{ x: sun.pose.x + 120, y: sun.pose.y + 110 }}
            to={{ x: sun.pose.x + 260, y: sun.pose.y + 230 }}
            count={2}
            spread={40}
          />
        ) : null}
        {w.shade ? (
          <ShadedFlower x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} half={w.shade === "half"} groundX={w.shadeX ?? headAt(w.flower, 0, 0).x}>
            <FlowerIn f={w.flower} x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} />
          </ShadedFlower>
        ) : (
          <FlowerIn f={w.flower} x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} />
        )}
      </>
    ),
    over: () => (
      <>
        {cl && w.wisps ? wisps(cl) : null}
        {w.extra ? w.extra() : null}
      </>
    ),
  };
}

const CLOSE = { x: 760, s: 2.7 };
/** Just short of the close-up flower's head, in each state. */
const closeHead = (f: FState) => {
  const local = f === "DROOP" ? { x: 76, y: -96 } : f === "FLAT" ? { x: 165, y: -20 } : { x: 0, y: -170 };
  return { x: CLOSE.x + local.x * CLOSE.s - 150, y: G + local.y * CLOSE.s - 170 };
};

/** The flower close-up: one drawing in four states (pages 23, 25, 33, 35). */
function flowerCloseUp(f: FState, glare: boolean, sliver = false): PageSpec {
  return {
    paper: glare ? WARM : undefined,
    cast: [],
    // Page 33: Cloudia is just out of shot; the edge of her shadow crosses the flower.
    under: () => (
      <>
        {glare ? <SunRays from={{ x: 60, y: 40 }} to={closeHead(f)} count={4} spread={220} /> : null}
        {sliver ? (
          <ShadedFlower x={CLOSE.x} y={G} s={CLOSE.s} half edgeX={CLOSE.x + 95} soft={45} groundX={CLOSE.x + 170}>
            <FlowerIn f={f} x={CLOSE.x} y={G} s={CLOSE.s} />
          </ShadedFlower>
        ) : (
          <FlowerIn f={f} x={CLOSE.x} y={G} s={CLOSE.s} />
        )}
      </>
    ),
  };
}

/** Sunny large (close-up), same spot each time: pages 2, 13, 21. */
const sunnyLarge = (o: Partial<SunnyPose>) =>
  on(SUNNY, { x: 330, y: 420, scale: 1.7, emotion: "proud", look: "camera", ...o } as SunnyPose);

const P: PageSpec[] = [];

// 0 — cover: Sunny (grumpy) and Cloudia (proud) nose to nose; the flower small below.
P.push({
  kind: "cover",
  cast: [
    on(SUNNY, { x: 530, y: 650, scale: 1.2, emotion: "grumpy", look: "right" }),
    on(CLOUDIA, { x: 1050, y: 660, scale: 1.05, emotion: "proud", look: "left" } as CloudiaPose),
  ],
  under: () => <Flower x={800} y={G} s={1.05} />,
  html: (
    <>
      <Lettering lines={["You Are in", "My Way!"]} x={800} y={60} size={150} color={kidTheme.sun} />
      <SmallText text="A Little Big World book" x={800} y={1112} size={52} />
    </>
  ),
});

// 1 — Sunny (happy, look down), a few rays reaching the flower.
P.push(
  wide({
    cast: [sunny({ emotion: "happy" })],
    words: [{ who: "Sunny", text: "Good morning,\nflower! I am\nshining on you.", x: 1000, y: 250, size: NORMAL }],
    flower: "UP",
    rays: "flower",
  }),
);

// 2 — Sunny, large (proud, look at reader).
P.push(
  wide({
    cast: [sunnyLarge({ emotion: "proud" })],
    words: [{ who: "Sunny", text: "You're welcome!\nHA! HA!", x: 1110, y: 330, size: 96 }],
    flower: "UP",
  }),
);

// 3 — (no words) Cloudia drifts in from the right edge (happy), not looking where she goes.
{
  // Partly off the right edge: she is only just coming in.
  const cl = cloudia("C5", { x: 1340, y: 430, look: "upRight" });
  P.push(
    wide({
      cast: [sunny({ emotion: "happy" }), cl],
      flower: "UP",
      rays: "flower",
      // Two motion lines behind her: she is drifting in from the right.
      extra: () => <SpeedStreaks x={cl.pose.x + 160} y={cl.pose.y + 5} dir={-1} length={110} spread={70} count={2} />,
    }),
  );
}

// 4 — Cloudia has stopped right between them (happy). Her shadow is on the flower.
P.push(
  wide({
    cast: [sunny({ emotion: "neutral" }), cloudia("C5")],
    words: [{ who: "Cloudia", text: "What a lovely\nspot, darling.", x: 1220, y: 330, size: NORMAL }],
    flower: "UP",
    rays: "cloudia",
    shade: true,
  }),
);

// 5 — Sunny (skeptical, look at Cloudia).
P.push(
  wide({
    cast: [sunny({ emotion: "skeptical", look: { x: 0.9, y: 0.5 }, quiet: true }), cloudia("C5", { emotion: "neutral" })],
    words: [{ who: "Sunny", text: "Excuse me.\nYou are in\nmy way.", x: 780, y: 250, size: NORMAL }],
    flower: "UP",
    rays: "cloudia",
    shade: true,
  }),
);

// 6 — Cloudia (proud), not moving.
P.push(
  wide({
    cast: [sunny({ emotion: "skeptical", look: { x: 0.9, y: 0.5 } }), cloudia("C5", { emotion: "proud", look: "left" })],
    words: [{ who: "Cloudia", text: "Darling.\nYOU are in\nMY way.", x: 1220, y: 310, size: NORMAL }],
    flower: "UP",
    rays: "cloudia",
    shade: true,
  }),
);

// 7 — Sunny (grumpy).
P.push(
  wide({
    cast: [sunny({ emotion: "grumpy", look: { x: 0.9, y: 0.5 }, quiet: true }), cloudia("C5", { emotion: "proud", look: "left" })],
    words: [{ who: "Sunny", text: "I was here first!\nI am ALWAYS\nhere!", x: 820, y: 250, size: NORMAL }],
    flower: "UP",
    rays: "cloudia",
    shade: true,
  }),
);

// 8 — Cloudia (happy), settling in.
P.push(
  wide({
    cast: [sunny({ emotion: "grumpy", look: { x: 0.9, y: 0.5 } }), cloudia("C5", { emotion: "happy", shut: true })],
    words: [{ who: "Cloudia", text: "I am floating\nhere, darling.", x: 1220, y: 330, size: NORMAL }],
    flower: "UP",
    rays: "cloudia",
    shade: true,
  }),
);

// 9 — Sunny has slid a little to the right along the top (grumpy).
{
  const s = sunny({ ...SUNNY_SLID, emotion: "grumpy", look: { x: 0.6, y: 0.8 }, quiet: true });
  P.push(
    wide({
      cast: [s, cloudia("C5", { emotion: "happy", shut: true })],
      words: [{ who: "Sunny", text: "Fine. I will\ngo around.", x: 1130, y: 205, size: NORMAL }],
      flower: "UP",
      // Mid-slide: no beam yet, the flower still in her shade.
      rays: null,
      shade: true,
      extra: () => <SpeedStreaks x={SUNNY_SLID.x - 270} y={SUNNY_SLID.y} dir={1} length={130} spread={120} count={3} />,
    }),
  );
}

// 10 — (no words) Cloudia has slid right too, still exactly between (happy, look away, innocent).
{
  const at = between(SUNNY_SLID);
  P.push(
    wide({
      cast: [
        sunny({ ...SUNNY_SLID, emotion: "grumpy", look: { x: 0.6, y: 0.8 } }),
        cloudia("C5", { ...at, emotion: "happy", look: "upLeft" }),
      ],
      flower: "UP",
      rays: "cloudia",
      shade: true,
      extra: () => <SpeedStreaks x={at.x - 230} y={at.y} dir={1} length={130} spread={100} count={3} />,
    }),
  );
}

// 11 — (no words) Sunny back at the left; Cloudia back in the middle. Still exactly between.
P.push(
  wide({
    cast: [sunny({ emotion: "grumpy", look: { x: 0.9, y: 0.5 } }), cloudia("C5", { emotion: "happy", look: "upRight" })],
    flower: "UP",
    rays: "cloudia",
    shade: true,
    extra: () => (
      <>
        <SpeedStreaks x={SUNNY_SET.x + 270} y={SUNNY_SET.y + 120} dir={-1} length={120} spread={90} count={3} />
        <SpeedStreaks x={MIDDLE.x + 230} y={MIDDLE.y} dir={-1} length={130} spread={100} count={3} />
      </>
    ),
  }),
);

// 12 — Sunny (grumpy). Cloudia (happy). Two bubbles.
P.push(
  wide({
    cast: [sunny({ emotion: "grumpy", look: { x: 0.9, y: 0.5 }, quiet: true }), cloudia("C5", { emotion: "happy", look: "upRight" })],
    words: [
      { who: "Sunny", text: "Stop that!", x: 720, y: 175, size: NORMAL },
      { who: "Cloudia", text: "The wind did\nit, darling.", x: 1240, y: 425, size: NORMAL },
    ],
    flower: "UP",
    rays: "cloudia",
    shade: true,
  }),
);

// 13 — Sunny, large (proud): he has a plan.
P.push(
  wide({
    cast: [sunnyLarge({ emotion: "proud" })],
    words: [{ who: "Sunny", text: "Then I will\nshine\nHARDER.", x: 1110, y: 390, size: LOUD }],
    flower: "UP",
    // Cloudia is out of shot but still in the way: the flower stays in shade.
    shade: true,
  }),
);

// 14 — (no words) Sunny blazing, the paper warmer. Cloudia a little smaller, wisps rising.
P.push(
  wide({
    cast: [sunny({ emotion: "proud", look: { x: 0.9, y: 0.5 } }), cloudia("C4", { emotion: "happy", look: "up" })],
    flower: "UP",
    blaze: true,
    rays: "cloudia",
    shade: true,
    wisps: true,
  }),
);

// 15 — Cloudia (happy), enjoying it.
P.push(
  wide({
    cast: [sunny({ emotion: "proud", look: { x: 0.9, y: 0.5 } }), cloudia("C4", { emotion: "happy", shut: true })],
    words: [{ who: "Cloudia", text: "Ooh. Toasty,\ndarling.", x: 1180, y: 330, size: NORMAL }],
    flower: "UP",
    blaze: true,
    rays: "cloudia",
    shade: true,
    wisps: true,
  }),
);

// 16 — Cloudia (scared, look at herself).
P.push(
  wide({
    cast: [sunny({ emotion: "proud", look: { x: 0.9, y: 0.5 } }), cloudia("C3", { emotion: "scared", look: "down", quiet: true })],
    words: [{ who: "Cloudia", text: "Darling?\nI feel thin.", x: 1080, y: 360, size: NORMAL }],
    flower: "UP",
    blaze: true,
    rays: "cloudia",
    shade: true,
    wisps: true,
  }),
);

// 17 — Sunny (excited), blazing.
P.push(
  wide({
    cast: [sunny({ emotion: "excited", look: { x: 0.9, y: 0.5 } }), cloudia("C2", { emotion: "scared", look: "left" })],
    words: [{ who: "Sunny", text: "It is\nworking!", x: 880, y: 230, size: 96 }],
    flower: "UP",
    blaze: true,
    rays: "cloudia",
    shade: true,
    wisps: true,
  }),
);

// 18 — Cloudia, tiny, close-up so we can see her face (scared). No "darling".
{
  const cl = on(CLOUDIA, { x: 640, y: 720, scale: 0.7, emotion: "scared", look: "camera", quiet: true } as CloudiaPose);
  P.push({
    paper: WARM,
    ground: false,
    cast: [cl],
    words: [{ who: "Cloudia", text: "Stop!\nI am TINY!", x: 1080, y: 330, size: 104 }],
    // Sunny's beam, from off the page, still stops at her.
    under: () => <SunRays from={{ x: 40, y: 60 }} to={{ x: cl.pose.x - 150 * cl.pose.scale, y: cl.pose.y - 20 }} count={3} spread={70} />,
  });
}

// 19 — Cloudia, tiny (grumpy), floating away to the right.
{
  // Still on the line from Sunny to the flower as she drifts off along it.
  const on19 = { x: 900, y: 0 };
  {
    const from = { x: SUNNY_SET.x + 120, y: SUNNY_SET.y + 110 };
    const head = headAt("UP", 0, 0);
    on19.y = from.y + ((on19.x - from.x) * (head.y - from.y)) / (head.x - from.x);
  }
  const cl = cloudia("C1", { ...on19, emotion: "grumpy", look: "right", quiet: true });
  P.push(
    wide({
      cast: [sunny({ emotion: "proud", look: { x: 0.9, y: 0.4 } }), cl],
      words: [{ who: "Cloudia", text: "Fine.\nI am going.", x: 1220, y: 330, size: NORMAL }],
      flower: "UP",
      blaze: true,
      rays: "slivers",
      shade: true,
      extra: () => <SpeedStreaks x={on19.x - 50} y={on19.y} dir={1} length={90} spread={36} count={3} width={5} />,
    }),
  );
}

// 20 — (no words) No Cloudia. Sunny (amazed), the flower in full sun.
P.push(
  wide({
    cast: [sunny({ emotion: "amazed" })],
    flower: "UP",
    blaze: true,
    rays: "flower",
  }),
);

// 21 — Sunny, large (proud).
P.push(
  wide({
    cast: [sunnyLarge({ emotion: "proud" })],
    words: [{ who: "Sunny", text: "I win!\nNothing\nis in\nmy way!", x: 1110, y: 375, size: LOUD }],
    flower: "UP",
    blaze: true,
  }),
);

// 22 — Sunny blazing (happy, look down).
P.push(
  wide({
    cast: [sunny({ emotion: "happy" })],
    words: [{ who: "Sunny", text: "Now, flower.\nHere I come!", x: 880, y: 240, size: NORMAL }],
    flower: "UP",
    blaze: true,
    rays: "flower",
  }),
);

// 23 — (no words) The flower, close-up, drooping in the glare.
P.push(flowerCloseUp("DROOP", true));

// 24 — Sunny (skeptical, look down).
P.push(
  wide({
    cast: [sunny({ emotion: "skeptical", quiet: true })],
    words: [{ who: "Sunny", text: "Flower?\nStand up. I am\nshining on you.", x: 880, y: 300, size: NORMAL }],
    flower: "DROOP",
    blaze: true,
    rays: "flower",
  }),
);

// 25 — (no words) The flower, close-up, flat on the ground.
P.push(flowerCloseUp("FLAT", true));

// 26 — Sunny (scared). His rays pulled in short.
P.push(
  wide({
    cast: [sunny({ emotion: "scared", look: "right", quiet: true })],
    words: [{ who: "Sunny", text: "Oh no.\nToo much me.", x: 800, y: 260, size: NORMAL }],
    flower: "FLAT",
  }),
);

// 27 — Sunny (scared), calling off the right edge of the page.
P.push(
  wide({
    cast: [sunny({ emotion: "scared", look: "right", quiet: true })],
    words: [{ who: "Sunny", text: "Cloud!\nCome back!", x: 760, y: 230, size: 96 }],
    flower: "FLAT",
  }),
);

// 28 — Tiny Cloudia peeps in from the right edge (skeptical).
// About C2 size, peeking half in from the right edge at bubble height, so her
// skeptical face reads (C1 here would be a speck).
const PEEP = { x: 1500, y: 310, scale: 0.38 };
P.push(
  wide({
    cast: [sunny({ emotion: "scared", look: "right" }), cloudia("C2", { ...PEEP, emotion: "skeptical", look: "left", quiet: true })],
    words: [{ who: "Cloudia", text: "Say please,\ndarling.", x: 1080, y: 310, size: NORMAL }],
    flower: "FLAT",
  }),
);

// 29 — (no words) Sunny (grumpy), mouth shut tight, looking away. Tiny Cloudia waiting.
P.push(
  wide({
    cast: [sunny({ emotion: "grumpy", look: "upLeft" }), cloudia("C2", { ...PEEP, emotion: "skeptical", look: "left" })],
    flower: "FLAT",
  }),
);

// 30 — Sunny (sad). The smallest letters in the book.
P.push(
  wide({
    cast: [sunny({ emotion: "sad", look: { x: 0.6, y: 0.6 }, quiet: true }), cloudia("C2", { ...PEEP, emotion: "skeptical", look: "left" })],
    words: [{ who: "Sunny", text: "Please.", x: 620, y: 410, size: PLEASE }],
    flower: "FLAT",
  }),
);

// 31 — Cloudia back in the middle, growing again (happy), her shadow over the flower.
// Sunny's rays short and gentle. C3, between Sunny and the flower, right
// above it: her shadow falls straight down on the flower and the rain on
// page 32 falls from her onto it.
const OVER = { x: 1235, y: 560 };
P.push(
  wide({
    cast: [sunny({ emotion: "happy", look: { x: 0.9, y: 0.6 } }), cloudia("C3", { ...OVER, emotion: "happy", look: "down" })],
    words: [{ who: "Cloudia", text: "There, there,\ndarling.", x: 1000, y: 300, size: NORMAL }],
    flower: "FLAT",
    rays: "gentle",
    shade: true,
    shadeX: OVER.x,
  }),
);

// 32 — Two small raindrops fall from Cloudia onto the flower. PLIP. PLIP. in the picture.
// The words entry carries the line for book.json; the two PLIPs are drawn
// one by each drop.
P.push({
  ...wide({
    cast: [sunny({ emotion: "happy", look: { x: 0.9, y: 0.6 } }), cloudia("C3", { ...OVER, emotion: "happy", look: "down", fill: 0.25 })],
    flower: "DROOP",
    rays: "gentle",
    shade: true,
    shadeX: OVER.x,
    // Two drops falling straight down from her onto the hanging head.
    extra: () => (
      <>
        <PlainDrop x={OVER.x - 4} y={700} s={0.8} />
        <PlainDrop x={OVER.x + 14} y={800} s={0.8} />
      </>
    ),
  }),
  words: [{ sound: "PLIP. PLIP.", x: 1390, y: 755, size: 96, color: "rgba(0,0,0,0)", ring: 0 }],
  html: (
    <>
      <SoundWord text="PLIP." x={1420} y={680} size={96} rotate={-8} />
      <SoundWord text="PLIP." x={1445} y={800} size={96} rotate={6} />
    </>
  ),
});

// 33 — (no words) The flower, close-up, standing again.
P.push(flowerCloseUp("UP", false, true));

// 34–39 — Sunny and Cloudia side by side: she covers part of him.
// The pair sits a little lower than Sunny's usual corner, so his bubble can
// go above Cloudia, right of him, with a short tail to his upper rim.
const SIDE_SUN = { x: 290, y: 420, scale: 1.1 };
const SIDE_CL = { x: 580, y: 495, scale: C_SCALE.C5 };
const side = (sunE: Partial<SunnyPose>, clE: Partial<CloudiaPose>) => [
  on(SUNNY, { ...SIDE_SUN, emotion: "happy", look: { x: 0.8, y: 0.7 }, ...sunE } as SunnyPose),
  on(CLOUDIA, { ...SIDE_CL, emotion: "happy", look: "down", ...clE } as CloudiaPose),
];
const sideRays = () => (
  <SunRays from={{ x: SIDE_SUN.x + 110, y: SIDE_SUN.y + 120 }} to={{ x: FLOWER_HEAD.x - 70, y: FLOWER_HEAD.y - 40 }} count={2} spread={70} />
);
function sidePage(o: {
  sunE?: Partial<SunnyPose>;
  clE?: Partial<CloudiaPose>;
  words?: PageSpec["words"];
  flower: FState;
  kind?: PageSpec["kind"];
  html?: React.ReactNode;
}): PageSpec {
  return {
    kind: o.kind,
    cast: side(o.sunE ?? {}, o.clE ?? {}),
    words: o.words,
    html: o.html,
    under: () => (
      <>
        {sideRays()}
        <ShadedFlower x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} half soft={70}>
          <Flower x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} {...flowerProps(o.flower)} />
        </ShadedFlower>
      </>
    ),
  };
}

// 34 — Sunny (happy) and Cloudia (happy) side by side. Two bubbles.
P.push(
  sidePage({
    words: [
      { who: "Sunny", text: "A little sun.", x: 800, y: 150, size: NORMAL },
      { who: "Cloudia", text: "A little\nshade,\ndarling.", x: 1130, y: 480, size: NORMAL },
    ],
    flower: "UP",
  }),
);

// 35 — (no words) The flower, close-up, with a second small bud.
P.push(flowerCloseUp("BEST", false));

// 36 — Sunny (proud).
P.push(
  sidePage({
    sunE: { emotion: "proud" },
    words: [{ who: "Sunny", text: "I did that.", x: 730, y: 150, size: NORMAL }],
    flower: "BEST",
  }),
);

// 37 — Cloudia (skeptical).
P.push(
  sidePage({
    sunE: { emotion: "proud" },
    clE: { emotion: "skeptical", look: "left", quiet: true },
    words: [{ who: "Cloudia", text: "WE did that,\ndarling.", x: 1160, y: 480, size: NORMAL }],
    flower: "BEST",
  }),
);

// 38 — Sunny (happy).
P.push(
  sidePage({
    sunE: { emotion: "happy", look: "camera" },
    clE: { emotion: "skeptical", look: "left" },
    words: [{ who: "Sunny", text: "We did that.\nYou're welcome!\nHA! HA!", x: 900, y: 217, size: 72, tailTo: { x: 440, y: 305 } }],
    flower: "BEST",
  }),
);

// 39 — End page: side by side (both happy), the flower with its bud.
P.push(
  sidePage({
    kind: "end",
    flower: "BEST",
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  }),
);

export const BOOK = makeBook({ slug: SLUG, title: TITLE, pages: P });

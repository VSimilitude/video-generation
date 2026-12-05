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
  makeBook,
  on,
  type CastEntry,
  type FlowerFaceSpec,
  type CloudiaPose,
  type FlowerState,
  type PageSpec,
  type SunnyPose,
} from "../lib";
import { kidTheme } from "../../lib/kid/theme";
import { Blaze, Inset, PlainDrop, ShadedFlower, Sliver, SoftRays, WiltedFlower } from "./props";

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
const FLOWER = { x: 1150, y: G, s: 1.5 };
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

// --- the flower's face (manuscript flower table) ----------------------------------
/** Face size on wide pages (its eyes must show which way it looks on a phone). */
const FACE_WIDE = 1.5;
/** Face size on the close-ups (23, 25). */
const FACE_CLOSE = 1.25;
// Where the flower looks during the quarrel: Sunny is high up-left, Cloudia
// level to its left -- exaggerated apart so the back-and-forth reads.
const AT_SUN = { x: -0.55, y: -0.85 };
const AT_CL = { x: -1, y: -0.05 };
const AT_SLID_SUN = { x: -0.3, y: -0.95 };
/** The face each state has unless a page says otherwise. */
const faceOf = (f: FState, size: number): FlowerFaceSpec =>
  f === "DROOP"
    ? { mood: "tired", look: "down", size }
    : f === "FLAT"
      ? { mood: "shut", size }
      : f === "BEST"
        ? { mood: "beaming", look: "camera", size }
        : { mood: "happy", look: AT_SUN, size };
/** FLAT: worn out, a little faded. */
const FLAT_FADE = 0.75;

/** The flower in a state: the kit's Flower, or the book's wilting one for DROOP. */
const FlowerIn: React.FC<{ f: FState; x: number; y: number; s: number; face?: Partial<FlowerFaceSpec>; size?: number }> = ({ f, x, y, s, face, size = FACE_WIDE }) => {
  const fc = { ...faceOf(f, size), ...face };
  return f === "DROOP" ? (
    <WiltedFlower x={x} y={y} s={s} face={fc} />
  ) : (
    <Flower x={x} y={y} s={s} {...flowerProps(f)} face={fc} faded={f === "FLAT" ? FLAT_FADE : 0} />
  );
};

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
  /** The flower's face on this page (over the state's default). */
  face?: Partial<FlowerFaceSpec>;
  /** A round close-up inset on tiny Cloudia (her big copy goes in the cast, id "Cloudia"). */
  inset?: InsetAt;
};

type InsetAt = { x: number; y: number; r: number; to: { x: number; y: number } };
/** Tiny Cloudia: id "Cloudia tiny" (book.json name stays "Cloudia"). */
const tiny = (c: CSize, o: Partial<CloudiaPose> = {}) =>
  on(CLOUDIA, { ...MIDDLE, scale: C_SCALE[c], emotion: "happy", ...o } as CloudiaPose, { id: "Cloudia tiny", name: "Cloudia" });
/** Cloudia big inside an inset (id "Cloudia": bubbles' tails go to her). */
const insetCloudia = (at: InsetAt, o: Partial<CloudiaPose>) =>
  on(CLOUDIA, { x: at.x, y: at.y + 6, scale: (at.r * 1.78) / 484, emotion: "happy", ...o } as CloudiaPose);

function wide(w: Wide): PageSpec {
  const sun = w.cast.find((c) => c.adapter === SUNNY);
  // The Cloudia in the scene (the tiny one, listed first, when there is an inset copy).
  const cl = w.cast.find((c) => c.adapter === CLOUDIA);
  // Every beam in the book fades out at its end (never the kit's hard stub).
  const Rays = SoftRays;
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
          <Rays from={{ x: sun.pose.x + 120, y: sun.pose.y + 110 }} to={headAt(w.flower, -30, -70)} count={3} spread={110} />
        ) : null}
        {sun && cl && (w.rays === "cloudia" || w.rays === "slivers") ? (
          // The beam stops at her; it narrows as she shrinks so none of it
          // gets past her to the flower.
          <SoftRays
            from={{ x: sun.pose.x + 120, y: sun.pose.y + 110 }}
            to={{ x: cl.pose.x - 150 * cl.pose.scale, y: cl.pose.y - 10 * cl.pose.scale }}
            count={cl.pose.scale < 0.25 ? 2 : 3}
            spread={cl.pose.scale < 0.25 ? 0 : Math.min(70, 100 * cl.pose.scale)}
            fade={0.8}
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
          <Rays
            from={{ x: sun.pose.x + 120, y: sun.pose.y + 110 }}
            to={{ x: sun.pose.x + 260, y: sun.pose.y + 230 }}
            count={2}
            spread={40}
          />
        ) : null}
        {w.shade ? (
          <ShadedFlower x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} half={w.shade === "half"} groundX={w.shadeX ?? headAt(w.flower, 0, 0).x}>
            <FlowerIn f={w.flower} x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} face={w.face} />
          </ShadedFlower>
        ) : (
          <FlowerIn f={w.flower} x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} face={w.face} />
        )}
        {w.inset ? <Inset {...w.inset} /> : null}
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
        {glare ? <SoftRays from={{ x: 60, y: 40 }} to={closeHead(f)} count={4} spread={220} fade={0.5} /> : null}
        {sliver ? (
          <ShadedFlower x={CLOSE.x} y={G} s={CLOSE.s} half edgeX={CLOSE.x + 95} soft={45} groundX={CLOSE.x + 170}>
            <FlowerIn f={f} x={CLOSE.x} y={G} s={CLOSE.s} size={FACE_CLOSE} />
          </ShadedFlower>
        ) : (
          <FlowerIn f={f} x={CLOSE.x} y={G} s={CLOSE.s} size={FACE_CLOSE} />
        )}
      </>
    ),
  };
}

/** Sunny large (close-up), same spot each time: pages 2, 13, 21. */
const sunnyLarge = (o: Partial<SunnyPose>) =>
  on(SUNNY, { x: 330, y: 420, scale: 1.5, emotion: "proud", look: "camera", ...o } as SunnyPose);

const P: PageSpec[] = [];

// Speech bubbles sit BESIDE their speaker (just outside the body box) so the
// kit's tails are short and land on the cheek; no hand-set tails.
const SAFE = { x0: 64, x1: 1536 };
const bW = (t: string, s: number) => Math.max(...t.split("\n").map((l) => l.length)) * s * 0.55 + s * 1.24;
const bH = (t: string, s: number) => t.split("\n").length * s * 1.14 + s * 0.92;
/** A bubble just outside `e`'s body box on `side`, its bottom `dy` px below the face centre. */
function by(e: CastEntry, side: 1 | -1, text: string, size: number, dy = 0, o: Record<string, unknown> = {}) {
  const c = e.adapter.face!(e.pose)!.c;
  const b = e.adapter.body(e.pose);
  const w = bW(text, size);
  const edge = side > 0 ? b.x1 + 8 : b.x0 - 8;
  const x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, edge + (side * w) / 2));
  return { who: e.id, text, x, y: c.y + dy - bH(text, size) / 2, size, ...o };
}

// 0 — cover: Sunny (grumpy) and Cloudia (proud) nose to nose; the flower small below.
P.push({
  kind: "cover",
  cast: [
    on(SUNNY, { x: 530, y: 650, scale: 1.2, emotion: "grumpy", look: "right" }),
    on(CLOUDIA, { x: 1050, y: 660, scale: 1.05, emotion: "proud", look: "left" } as CloudiaPose),
  ],
  under: () => <Flower x={800} y={G} s={1.15} face={{ mood: "amazed", look: { x: 0.6, y: -0.8 }, size: 1.5 }} />,
  html: (
    <>
      <Lettering lines={["You Are in", "My Way!"]} x={800} y={60} size={150} color={kidTheme.sun} />
      <SmallText text="A Little Big World book" x={800} y={1112} size={52} />
    </>
  ),
});

// 1 — Sunny (happy, look down), a few rays reaching the flower.
const S1 = sunny({ emotion: "happy" });
// his words at his right, above his beam (as on 5), a short tail to his cheek
const T1 = "Good morning,\nflower! I am\nshining on you.";
/** A bubble at Sunny's right on the set, its bottom just above his beam to the flower. */
const aboveBeam = (t: string, size: number, x0 = 505, bottom = 340) => ({ who: "Sunny", text: t, x: x0 + bW(t, size) * 0.47, y: bottom - bH(t, size) / 2, size });
P.push(
  wide({
    cast: [S1],
    words: [aboveBeam(T1, 64)],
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
    face: { look: { x: -0.9, y: -0.4 } },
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
      face: { look: { x: 0.6, y: -0.8 } },
      // Two motion lines behind her: she is drifting in from the right.
      extra: () => <SpeedStreaks x={cl.pose.x + 160} y={cl.pose.y + 5} dir={-1} length={110} spread={70} count={2} />,
    }),
  );
}

// 4 — Cloudia has stopped right between them (happy). Her shadow is on the flower.
const C4P = cloudia("C5");
P.push(
  wide({
    cast: [sunny({ emotion: "neutral" }), C4P],
    words: [by(C4P, 1, "What a\nlovely spot,\ndarling.", 72, 0)],
    flower: "UP",
    rays: "cloudia",
    shade: true,
    face: { look: AT_CL },
  }),
);

// 5 — Sunny (skeptical, look at Cloudia).
P.push(
  wide({
    cast: [sunny({ emotion: "skeptical", look: { x: 0.9, y: 0.5 }, quiet: true }), cloudia("C5", { emotion: "neutral" })],
    words: [{ who: "Sunny", text: "Excuse me.\nYou are in\nmy way.", x: 780, y: 235, size: 80 }],
    flower: "UP",
    rays: "cloudia",
    shade: true,
    face: { look: AT_SUN },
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
    face: { look: AT_CL },
  }),
);

// 7 — Sunny (grumpy).
P.push(
  wide({
    cast: [sunny({ emotion: "grumpy", look: { x: 0.9, y: 0.5 }, quiet: true }), cloudia("C5", { emotion: "proud", look: "left" })],
    words: [{ who: "Sunny", text: "I was here first!\nI am ALWAYS\nhere!", x: 820, y: 235, size: 80 }],
    flower: "UP",
    rays: "cloudia",
    shade: true,
    face: { look: AT_SUN },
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
    face: { look: AT_CL },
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
      face: { look: AT_SLID_SUN },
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
      face: { look: { x: -1, y: -0.25 } },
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
    face: { look: AT_SUN },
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
    face: { look: AT_CL },
  }),
);

// 13 — Sunny, large (proud): he has a plan.
const S13 = sunnyLarge({ emotion: "proud" });
P.push(
  wide({
    cast: [S13],
    words: [by(S13, 1, "Then I will\nshine\nHARDER.", LOUD, 150)],
    flower: "UP",
    // Cloudia is out of shot, so no cloud shade is drawn on the flower here.
    face: { look: { x: -0.9, y: -0.4 } },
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
    face: { look: AT_SUN },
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
    face: { look: AT_CL },
  }),
);

// 16 — Cloudia (scared, look at herself).
// The same round inset as page 17, so her scared face reads on a phone.
{
  const t = tiny("C3", { emotion: "scared", look: "down", quiet: true });
  const at: InsetAt = { x: 1350, y: 470, r: 150, to: { x: t.pose.x, y: t.pose.y } };
  const big = insetCloudia(at, { emotion: "scared", look: "down", quiet: true });
  P.push(
    wide({
      cast: [t, sunny({ emotion: "proud", look: { x: 0.9, y: 0.5 } }), big],
      words: [by(big, -1, "Darling?\nI feel thin.", 76, -80)],
      flower: "UP",
      blaze: true,
      rays: "cloudia",
      shade: true,
      wisps: true,
      inset: at,
      face: { look: AT_CL },
    }),
  );
}

// 17 — Sunny (excited), blazing. Cloudia (C2) reacts: a round inset on her face.
{
  const t = tiny("C2", { emotion: "scared", look: "left" });
  const s17 = sunny({ emotion: "excited", look: { x: 0.9, y: 0.5 } });
  const at: InsetAt = { x: 1330, y: 400, r: 175, to: { x: t.pose.x, y: t.pose.y } };
  P.push(
    wide({
      cast: [t, s17, insetCloudia(at, { emotion: "scared", look: "left", quiet: true })],
      words: [by(s17, 1, "It is\nworking!", 84, 126)],
      flower: "UP",
      blaze: true,
      rays: "cloudia",
      shade: true,
      wisps: true,
      inset: at,
      face: { look: AT_CL },
    }),
  );
}

// 18 — Cloudia, tiny, close-up so we can see her face (scared). No "darling".
{
  const cl = on(CLOUDIA, { x: 640, y: 720, scale: 0.7, emotion: "scared", look: "camera", quiet: true } as CloudiaPose);
  P.push({
    paper: WARM,
    ground: false,
    cast: [cl],
    words: [by(cl, 1, "Stop!\nI am TINY!", 104, 0)],
    // Sunny's beam, from off the page (its start beyond the top-left corner), still stops at her.
    under: () => <SoftRays from={{ x: -160, y: -170 }} to={{ x: cl.pose.x - 150 * cl.pose.scale, y: cl.pose.y - 20 }} count={3} spread={70} fade={0.8} />,
  });
}

// 19 — Cloudia, tiny (grumpy), floating away to the right: clear of the beam,
// streaks behind her; the beam now reaches the flower. Inset on her face.
{
  const t = tiny("C1", { x: 1440, y: 560, emotion: "grumpy", look: "right", quiet: true });
  const at: InsetAt = { x: 1320, y: 300, r: 175, to: { x: t.pose.x, y: t.pose.y } };
  P.push(
    wide({
      cast: [t, sunny({ emotion: "proud", look: { x: 0.9, y: 0.4 } }), insetCloudia(at, { emotion: "grumpy", look: "right", quiet: true })],
      words: [{ who: "Cloudia", text: "Fine.\nI am going.", x: 850, y: 300, size: NORMAL }],
      flower: "UP",
      blaze: true,
      rays: "flower",
      inset: at,
      face: { look: { x: 0.8, y: -0.6 } },
      extra: () => <SpeedStreaks x={t.pose.x - 55} y={t.pose.y + 2} dir={1} length={110} spread={34} count={3} width={6} />,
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
    face: { look: AT_SUN },
  }),
);

// 21 — Sunny, large (proud).
const S21 = sunnyLarge({ emotion: "proud" });
P.push(
  wide({
    cast: [S21],
    words: [by(S21, 1, "I win!\nNothing\nis in\nmy way!", 100, 200)],
    flower: "UP",
    blaze: true,
    face: { look: { x: -0.9, y: -0.4 } },
  }),
);

// 22 — Sunny blazing (happy, look down).
const S22 = sunny({ emotion: "happy" });
const T22 = "Now, flower.\nHere I come!";
P.push(
  wide({
    cast: [S22],
    words: [aboveBeam(T22, 84)],
    flower: "UP",
    blaze: true,
    rays: "flower",
    face: { look: AT_SUN },
  }),
);

// 23 — (no words) The flower, close-up, drooping in the glare: hot and tired.
P.push(flowerCloseUp("DROOP", true));

// 24 — Sunny (skeptical, look down).
P.push(
  wide({
    cast: [sunny({ emotion: "skeptical", quiet: true })],
    // up off the start of his beam (it runs steeper here, down to the drooping head)
    words: [aboveBeam("Flower?\nStand up. I am\nshining on you.", 72, 505, 380)],
    flower: "DROOP",
    blaze: true,
    rays: "flower",
  }),
);

// 25 — (no words) The flower, close-up, flat on the ground: eyes shut, worn out, faded.
P.push(flowerCloseUp("FLAT", true));

// 26 — Sunny (scared). His rays pulled in short.
P.push(
  wide({
    cast: [sunny({ emotion: "scared", look: "right", quiet: true })],
    words: [{ who: "Sunny", text: "Oh no.\nToo much me.", x: 800, y: 260, size: NORMAL }],
    flower: "FLAT",
  }),
);

// 27 — Sunny (scared), large, calling off the right edge of the page.
P.push(
  wide({
    cast: [sunnyLarge({ emotion: "scared", look: "right", quiet: true })],
    words: [{ who: "Sunny", text: "Cloud!\nCome back!", x: 1060, y: 330, size: 110 }],
    flower: "FLAT",
  }),
);

// 28-30 — tiny Cloudia (C1) peeping in at the right edge, with a round inset on her face.
const PEEP = { x: 1530, y: 560 };
const PEEP_INSET: InsetAt = { x: 1310, y: 330, r: 175, to: PEEP };
const peep = (o: Partial<CloudiaPose>) => [tiny("C1", { ...PEEP, ...o }), insetCloudia(PEEP_INSET, o)];

// 28 — Tiny Cloudia peeps in from the right edge (skeptical).
{
  const [t, big] = peep({ emotion: "skeptical", look: "left", quiet: true });
  P.push(
    wide({
      cast: [t, sunny({ emotion: "scared", look: "right" }), big],
      words: [{ who: "Cloudia", text: "Say please,\ndarling.", x: 860, y: 300, size: NORMAL }],
      flower: "FLAT",
      inset: PEEP_INSET,
    }),
  );
}

// 29 — (no words) Sunny (grumpy), mouth shut tight, looking away. Tiny Cloudia waiting.
{
  const [t, big] = peep({ emotion: "skeptical", look: "left" });
  P.push(
    wide({
      cast: [t, sunny({ emotion: "grumpy", look: "upLeft" }), big],
      flower: "FLAT",
      inset: PEEP_INSET,
    }),
  );
}

// 30 — Sunny (sad). The smallest letters in the book; a short tail to his mouth.
{
  const [t, big] = peep({ emotion: "skeptical", look: "left" });
  P.push(
    wide({
      cast: [t, sunny({ emotion: "sad", look: { x: 0.6, y: 0.6 }, quiet: true }), big],
      words: [{ who: "Sunny", text: "Please.", x: 600, y: 345, size: PLEASE, tailTo: { x: 318, y: 262 } }],
      flower: "FLAT",
      inset: PEEP_INSET,
    }),
  );
}

// 31 — Cloudia back on the line between Sunny and the flower, growing again
// (scale 0.75: plainly bigger than the inset on 28-30), her shadow over the flower; Sunny's rays short and gentle.
const FLAT_HEAD = headAt("FLAT", 0, 0);
const onLine = (x: number) => {
  const from = { x: SUNNY_SET.x + 120, y: SUNNY_SET.y + 110 };
  return { x, y: from.y + ((x - from.x) * (FLAT_HEAD.y - from.y)) / (FLAT_HEAD.x - from.x) };
};
const LINE31 = onLine(960);
const C31 = cloudia("C3", { ...LINE31, scale: 0.75, emotion: "happy", look: "down" });
P.push(
  wide({
    cast: [sunny({ emotion: "happy", look: { x: 0.9, y: 0.6 } }), C31],
    words: [by(C31, -1, "There, there,\ndarling.", 76, 0)],
    flower: "FLAT",
    rays: "gentle",
    shade: true,
    shadeX: FLAT_HEAD.x,
  }),
);

// 32 — Two small raindrops fall from Cloudia onto the flower. PLIP. PLIP. in the picture.
// She has drifted right over the hanging head so the drops fall straight down.
// The words entry carries the line for book.json; the two PLIPs are drawn one by each drop.
const OVER = { x: headAt("DROOP", 0, 0).x, y: 600 };
P.push({
  ...wide({
    cast: [sunny({ emotion: "happy", look: { x: 0.9, y: 0.6 } }), cloudia("C3", { ...OVER, scale: 0.55, emotion: "happy", look: "down", fill: 0.25 })],
    flower: "DROOP",
    rays: "gentle",
    shade: true,
    shadeX: OVER.x,
    face: { mood: "tired", look: "up" },
    // Two drops falling straight down from her onto the hanging head.
    extra: () => (
      <>
        <PlainDrop x={OVER.x - 4} y={720} s={0.8} />
        <PlainDrop x={OVER.x + 14} y={805} s={0.8} />
      </>
    ),
  }),
  words: [{ sound: "PLIP. PLIP.", x: 1415, y: 750, size: 84, color: "rgba(0,0,0,0)", ring: 0 }],
  html: (
    <>
      <SoundWord text="PLIP." x={1418} y={690} size={84} rotate={-8} />
      <SoundWord text="PLIP." x={1428} y={800} size={84} rotate={6} />
    </>
  ),
});

// 33–39 — Sunny and Cloudia side by side: she covers part of him.
// The pair sits a little lower than Sunny's usual corner, so his bubble can
// go above Cloudia, right of him, with a short tail to his upper rim.
const SIDE_SUN = { x: 290, y: 380, scale: 1.1 };
/** She covers about half of him (his right half). */
const SIDE_CL = { x: 560, y: 570, scale: C_SCALE.C5 };
const side = (sunE: Partial<SunnyPose>, clE: Partial<CloudiaPose>) => [
  on(SUNNY, { ...SIDE_SUN, emotion: "happy", look: { x: 0.8, y: 0.7 }, ...sunE } as SunnyPose),
  on(CLOUDIA, { ...SIDE_CL, emotion: "happy", look: "down", ...clE } as CloudiaPose),
];
const sideRays = () => (
  <SoftRays from={{ x: SIDE_SUN.x + 110, y: SIDE_SUN.y + 120 }} to={{ x: FLOWER_HEAD.x - 70, y: FLOWER_HEAD.y - 40 }} count={2} spread={70} fade={0.7} />
);
/** The pair's positions (for bubble placing). */
const SIDE = side({}, {});
function sidePage(o: {
  sunE?: Partial<SunnyPose>;
  clE?: Partial<CloudiaPose>;
  words?: PageSpec["words"];
  flower: FState;
  face?: Partial<FlowerFaceSpec>;
}): PageSpec {
  return {
    cast: side(o.sunE ?? {}, o.clE ?? {}),
    words: o.words,
    under: () => (
      <>
        {sideRays()}
        <ShadedFlower x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} half soft={70}>
          <FlowerIn f={o.flower} x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} face={o.face} />
        </ShadedFlower>
      </>
    ),
  };
}

// 33 — Sunny (happy) and Cloudia (happy) side by side; the flower standing again (happy). Two bubbles, Sunny's first.
P.push(
  sidePage({
    words: [
      by(SIDE[0], 1, "A little\nsun.", 76, -84),
      { ...by(SIDE[1], 1, "A little shade,\ndarling.", 72, -12), x: (by(SIDE[1], 1, "A little shade,\ndarling.", 72, -12).x as number) + 52 },
    ],
    flower: "UP",
    face: { look: { x: -0.9, y: -0.4 } },
  }),
);

// 34 — Sunny (proud). The flower now has a second small bud (delighted).
P.push(
  sidePage({
    sunE: { emotion: "proud" },
    words: [by(SIDE[0], 1, "I did that.", NORMAL, -80)],
    flower: "BEST",
  }),
);

// 35 — Cloudia (skeptical).
P.push(
  sidePage({
    sunE: { emotion: "proud" },
    clE: { emotion: "skeptical", look: "left", quiet: true },
    words: [by(SIDE[1], 1, "WE did that,\ndarling.", 76, -80)],
    flower: "BEST",
    face: { look: { x: -1, y: -0.3 } },
  }),
);

// 36 — Sunny (happy).
P.push(
  sidePage({
    sunE: { emotion: "happy", look: "camera" },
    clE: { emotion: "skeptical", look: "left" },
    words: [by(SIDE[0], 1, "We did that.\nYou're welcome!\nHA! HA!", 72, -16)],
    flower: "BEST",
  }),
);

// 37 — (no words) Cloudia drifts across in front of Sunny (happy), not looking
// where she is going (page 3 again, the other way); the flower watches (amazed).
const DRIFT = { x: 640, y: 450 };
P.push({
  cast: [
    on(SUNNY, { ...SIDE_SUN, emotion: "happy", look: { x: 0.8, y: 0.7 } } as SunnyPose),
    on(CLOUDIA, { ...DRIFT, scale: C_SCALE.C5, emotion: "happy", look: "upLeft" } as CloudiaPose),
  ],
  under: () => (
    <>
      {sideRays()}
      <ShadedFlower x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} half soft={70}>
        <FlowerIn f="BEST" x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} face={{ mood: "amazed", look: { x: -1, y: -0.45 } }} />
      </ShadedFlower>
    </>
  ),
  over: () => <SpeedStreaks x={DRIFT.x + 230} y={DRIFT.y + 5} dir={-1} length={130} spread={90} count={3} />,
});

// 38 and the end page — Cloudia stopped right in front of Sunny: only a few
// of his rays show round her edges. A small bubble from behind her (Sunny).
const IN_FRONT = { x: SIDE_SUN.x + 10, y: SIDE_SUN.y + 25, scale: 1.0 };
const blocked = (clE: Partial<CloudiaPose>) => [
  on(SUNNY, { ...SIDE_SUN, emotion: "skeptical", look: { x: 0.8, y: 0.2 }, quiet: true } as SunnyPose),
  on(CLOUDIA, { ...IN_FRONT, emotion: "happy", look: "camera", ...clE } as CloudiaPose),
];
// She is in front of Sunny, so the flower is in her shade.
const blockedUnder = () => (
  <ShadedFlower x={FLOWER.x} y={FLOWER.y} s={FLOWER.s}>
    <FlowerIn f="BEST" x={FLOWER.x} y={FLOWER.y} s={FLOWER.s} face={{ mood: "happy", look: "camera" }} />
  </ShadedFlower>
);
P.push({
  cast: blocked({}),
  // He is hidden behind her, face and all: his (pale yellow) bubble sits just
  // right of her, and a short fat tail ends on the rays showing at her edge,
  // so the words plainly come from behind her.
  words: [{ who: "Sunny", text: "You are in\nmy way.", x: 530 + bW("You are in\nmy way.", 72) * 0.47, y: 580, size: 72, tailTo: { x: 448, y: 548 } }],
  under: blockedUnder,
});

// 39 — End page: the same picture; Cloudia (happy), quite comfortable.
P.push({
  kind: "end",
  cast: blocked({ shut: true }),
  under: blockedUnder,
  html: <SmallText text="The End" x={800} y={1112} size={64} />,
});

export const BOOK = makeBook({ slug: SLUG, title: TITLE, pages: P });

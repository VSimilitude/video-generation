import React from "react";
import {
  DRIP,
  GROUND_Y as G,
  Ladybug,
  LightPool,
  Lettering,
  PUFF,
  ROCK,
  SUNNY,
  ShakeLines,
  SmallText,
  SpeedStreaks,
  SunRays,
  makeBook,
  on,
  onHull,
  type CastEntry,
  type DripPose,
  type PageSpec,
  type PuffPose,
  type RockPose,
  type SunnyPose,
  type Word,
} from "../lib";
import { kidTheme } from "../../lib/kid/theme";
import { BlowMouth, HoldBug, RaysTo, Splash, WetTop, WindLines } from "./props";

// "Rock Has an Itch" — Little Big World book 6. Words and staging:
// manuscript.md beside this file (the source of truth). Page N of the
// composition is page N.
//
// The set: Rock right of the middle, the same spot and size on every wide
// page (ROCK_AT); his friends come to him from the left (Drip on the ground,
// Puff floating at Rock's left shoulder) and Sunny sits top-right. Rock is
// neutral with his mouth shut (`quiet`) on every page until 30.
//
// The ladybug is the plot: `bug(place, …)` draws it from Rock's own geometry
// (TOP = his top point, LEFT = half-way down his left side on his hull, NOSE
// = on his front just above and beside his mouth), so it lands in the same
// place on every page and scales with a close-up.

const ROCK_AT = { x: 980, y: G, scale: 1.45 };
const ROCK_BIG = { x: 820, y: G + 30, scale: 2.3 };
const DRIP_AT = { x: 260, y: G, scale: 0.7 };
const PUFF_AT = { x: 560, y: 640, scale: 0.8 };
/** Where Puff blows from on page 15: up and to the left of Rock's left side. */
const BLOW_AT = { x: 330, y: 560 };
const SUNNY_AT = { x: 1440, y: 220, scale: 0.85 };
/** Wide-page ladybug size (≈105 px); a close-up scales it with Rock. */
const BUG_S = 1.8;

type Place = "TOP" | "LEFT" | "NOSE";

const rock = (o: Partial<RockPose> = {}, at = ROCK_AT): CastEntry =>
  on(ROCK, { ...at, emotion: "neutral", quiet: true, ...o } as RockPose);
const rockBig = (o: Partial<RockPose> = {}) => rock(o, ROCK_BIG);
const drip = (o: Partial<DripPose> = {}): CastEntry =>
  on(DRIP, { ...DRIP_AT, emotion: "happy", look: "right", ...o } as DripPose);
const puff = (o: Partial<PuffPose> = {}): CastEntry =>
  on(PUFF, { ...PUFF_AT, emotion: "happy", look: { x: 0.7, y: 0.5 }, ...o } as PuffPose);
const sunny = (o: Partial<SunnyPose> = {}): CastEntry =>
  on(SUNNY, { ...SUNNY_AT, emotion: "happy", look: { x: -0.7, y: 0.6 }, ...o } as SunnyPose);

/** Drip standing on the very top of Rock (pages 11, 23, 25). */
const dripOnTop = (o: Partial<DripPose> = {}): CastEntry => {
  const t = ROCK.top(ROCK_AT as RockPose);
  return drip({ x: t.x - 30, y: t.y + 8, ...o });
};

/** Where the ladybug sits on a Rock entry (feet point + tilt). */
function bugAt(r: CastEntry, place: Place): { x: number; y: number; tilt: number } {
  const p = r.pose as RockPose;
  const k = p.scale / ROCK_AT.scale;
  if (place === "TOP") {
    const t = ROCK.top(p);
    return { x: t.x - 105 * k, y: t.y + 12 * k, tilt: -7 };
  }
  if (place === "LEFT") {
    const h = onHull(ROCK.hull(p), -171, 0.16);
    return { ...h, tilt: Math.max(h.tilt, -48) };
  }
  const m = ROCK.mouth(p);
  return { x: m.x + 212 * k, y: m.y + 30 * k, tilt: 0 };
}

type BugOpts = { pose?: "walk" | "hold" | "open"; marks?: boolean; dir?: 1 | -1; dx?: number };
/** The ladybug on Rock at `place`. "hold" = the book's own crouched, gripping walk pose. */
const bug = (r: CastEntry, place: Place, o: BugOpts = {}) => {
  const k = (r.pose as RockPose).scale / ROCK_AT.scale;
  const b = bugAt(r, place);
  const at = { ...b, x: b.x + (o.dx ?? 0) };
  if (o.pose === "hold") return <HoldBug {...at} s={BUG_S * k * 1.1} dir={o.dir ?? -1} />;
  return <Ladybug {...at} s={BUG_S * k} pose={o.pose ?? "walk"} marks={o.marks ?? false} dir={o.dir ?? -1} />;
};

/** The y of Rock's dome outline at page x (from his hull), nudged `inset` px inside. */
const domeAt = (r: CastEntry, x: number, inset = 6) => {
  const h = ROCK.hull(r.pose as RockPose);
  const u = Math.min(1, Math.abs((x - h.cx) / h.rx));
  return { x, y: h.cy - h.ry * Math.sqrt(1 - u * u) + inset };
};

/**
 * Puff blowing at `target` (pages 15, 23): looking at it, an "O" mouth, and
 * the wind lines starting at his mouth. Returns the cast entry and its SVG.
 */
const blower = (target: { x: number; y: number }, emotion: PuffPose["emotion"] = "neutral") => {
  const pz = { ...PUFF_AT, ...BLOW_AT, emotion, swell: 1, look: { x: 1, y: 0.55 } } as PuffPose;
  const m = PUFF.mouth(pz);
  return {
    entry: on(PUFF, pz),
    svg: (
      <>
        <BlowMouth m={m} k={pz.scale} />
        <WindLines x={m.x + 22} y={m.y + 6} tx={target.x} ty={target.y} count={4} spread={80} fan />
      </>
    ),
  };
};

/** The ladybug on the tip of a Drip entry's head (pages 33–36). */
const bugOnDrip = (d: CastEntry, s: number) => {
  const t = DRIP.top(d.pose as DripPose);
  return <Ladybug x={t.x + 4} y={t.y + 6} s={s} marks={false} />;
};

/** The warm patch of sunshine on Rock's front where the ladybug basks. */
const Warm: React.FC<{ r: CastEntry }> = ({ r }) => {
  const k = (r.pose as RockPose).scale / ROCK_AT.scale;
  const at = bugAt(r, "NOSE");
  return <LightPool cx={at.x + 6 * k} cy={at.y - 20 * k} rx={150 * k} ry={70 * k} strength={0.9} />;
};

const page = (cast: CastEntry[], words: Word[] = [], over?: PageSpec["over"], o: Partial<PageSpec> = {}): PageSpec => ({
  cast,
  words,
  over,
  ...o,
});


// --- the shared drawings -----------------------------------------------------

// 1 and 2: Rock alone.
const ALONE = [rock()];
// 12 and 13: Rock a little wet; Drip back beside him.
const wet = (r: CastEntry) => {
  const t = ROCK.top(r.pose as RockPose);
  return <WetTop x={t.x} y={t.y} w={560} />;
};
// 16 and 17: the ladybug round on his front; Puff out of breath.
// 27, 28, 29: everybody waiting, very still, looking at Rock.
const waiting = (bugPose: "walk" | "open" | null) => {
  const r = rock();
  return page([r, drip({ emotion: "neutral" }), puff({ emotion: "neutral" }), sunny({ emotion: "neutral" })], [], () =>
    bugPose ? bug(r, "NOSE", { pose: bugPose, marks: bugPose === "open", dx: bugPose === "open" ? 20 : 0 }) : (
      // up and away to the upper left, out of everybody's line of sight
      <Ladybug x={300} y={220} s={BUG_S * 1.2} pose="fly" dir={-1} />
    ),
  );
};

const R = rock();

// Rock's bubble, up and to the right of him (wide pages); the tail leaves the
// bottom edge straight down to his dome, well right of the ladybug on top.
const ROCK_SAYS = { x: 1220, y: 470, size: 84, tailTo: domeAt(R, 1150) };

// "Wait." on 26 and 35: the same lettering in the same place, the tail
// leaving the bubble's bottom edge straight down to the dome.
const WAIT: Word = { who: "Rock", text: "Wait.", x: 1250, y: 520, size: 96, tailTo: domeAt(R, 1220) };

const PAGES: PageSpec[] = [
  // 0 — cover
  {
    kind: "cover",
    cast: [R],
    over: () => bug(R, "TOP"),
    html: (
      <>
        <Lettering lines={["Rock Has an Itch"]} x={800} y={80} size={150} color="#e5352b" />
        <SmallText text="A Little Big World book" x={800} y={290} size={52} />
      </>
    ),
  },
  // 1 — (no words) Rock alone, peaceful
  page(ALONE),
  // 2 — (no words) the same picture; a ladybug has landed on top
  page(ALONE, [], () => bug(R, "TOP")),
  // 3
  page([R], [{ who: "Rock", text: "Hm.", ...ROCK_SAYS }], () => bug(R, "TOP")),
  // 4 — Rock, large
  (() => {
    const r = rockBig();
    return page([r], [{ who: "Rock", text: "I have\nan itch.", x: 1050, y: 280, size: 100 }], () => bug(r, "TOP"));
  })(),
  // 5 — Drip arrives from the left
  page(
    [R, drip({ emotion: "happy" })],
    [{ who: "Drip", text: "Hi, Rock!\nWhat is\nan itch?", x: 330, y: 470, size: 88 }],
    () => (
      <>
        <SpeedStreaks x={DRIP_AT.x - 90} y={G - 100} dir={1} length={130} spread={90} count={3} />
        {bug(R, "TOP")}
      </>
    ),
  ),
  // 6
  page([R, drip({ emotion: "neutral" })], [{ who: "Rock", text: "It is a small\nbother.\nOn top.", ...ROCK_SAYS, y: 430, size: 84 }], () =>
    bug(R, "TOP"),
  ),
  // 7
  page([R, drip({ emotion: "excited" })], [{ who: "Drip", text: "Scratch it!", x: 360, y: 560, size: 96 }], () => bug(R, "TOP")),
  // 8
  page([R, drip({ emotion: "neutral" })], [{ who: "Rock", text: "I have\nno arms.", ...ROCK_SAYS }], () => bug(R, "TOP")),
  // 9 — Drip wiggles to show him; two bubbles (Drip left, Rock right and lower)
  (() => {
    const d = drip({ emotion: "excited", lean: 10, arms: "cheer" });
    return page(
      [R, d],
      [
        { who: "Drip", text: "Wiggle!", x: 300, y: 500, size: 96 },
        { who: "Rock", text: "I do not\nwiggle.", x: 1250, y: 530, size: 88, tailTo: domeAt(R, 1250) },
      ],
      () => (
        <>
          <ShakeLines {...DRIP.hull(d.pose as DripPose)} />
          {bug(R, "TOP")}
        </>
      ),
    );
  })(),
  // 10 — Drip, large (no ladybug on the page)
  page(
    [drip({ x: 1090, scale: 1.55, emotion: "proud", look: "camera" })],
    [{ who: "Drip", text: "I will fix it.\nI am very good\nat fixing.", x: 555, y: 400, size: 88 }],
  ),
  // 11 — PLIP: Drip lands on top; the ladybug walks down his left side
  (() => {
    const d = dripOnTop({ emotion: "happy", look: "camera" });
    const t = ROCK.top(ROCK_AT as RockPose);
    return page([R, d], [{ sound: "PLIP.", x: 1250, y: 430, size: 130, tilt: 8 }], () => (
      <>
        <Splash x={t.x - 30} y={t.y + 10} s={1.1} />
        {bug(R, "LEFT", { marks: true })}
      </>
    ));
  })(),
  // 12 — a little wet on top; Drip beside him again, pleased
  page([R, drip({ emotion: "proud" })], [{ who: "Rock", text: "Now the itch\nis wet.", ...ROCK_SAYS }], () => (
    <>
      {wet(R)}
      {bug(R, "LEFT")}
    </>
  )),
  // 13 — the same picture; Drip's face has fallen
  page([R, drip({ emotion: "sad", look: "right" })], [{ who: "Rock", text: "And it moved.", ...ROCK_SAYS }], () => (
    <>
      {wet(R)}
      {bug(R, "LEFT")}
    </>
  )),
  // 14 — Puff rushes in from the right
  page(
    [R, drip({ emotion: "sad" }), on(PUFF, { x: 1330, y: 600, scale: PUFF_AT.scale, emotion: "excited", flip: true, motion: 1, bank: -6, look: "left" } as PuffPose)],
    [{ who: "Puff", text: "Did somebody\nsay itch?\nI can blow\nit off!", x: 1040, y: 270, size: 74 }],
    () => (
      <>
        {wet(R)}
        {bug(R, "LEFT")}
      </>
    ),
  ),
  // 15 — WHOOSH at his left side; the ladybug hangs on, flat; Drip leans into the wind
  (() => {
    const at = bugAt(R, "LEFT");
    const p = blower({ x: at.x + 30, y: at.y - 20 });
    return page(
      [R, drip({ emotion: "scared", lean: -12, look: "right", quiet: true }), p.entry],
      [{ sound: "WHOOSH.", x: 1180, y: 400, size: 120, tilt: -6, color: "#a9cbe6" }],
      () => (
        <>
          {p.svg}
          {bug(R, "LEFT", { pose: "hold" })}
        </>
      ),
    );
  })(),
  // 16 — the ladybug has walked round to his front; Puff out of breath
  page([R, drip({ emotion: "neutral" }), puff({ emotion: "neutral" })], [{ who: "Rock", text: "Now the itch\nis cold.", ...ROCK_SAYS }], () =>
    bug(R, "NOSE", { marks: true }),
  ),
  // 17 — the same picture; Puff (sad)
  page(
    [R, drip({ emotion: "neutral" }), puff({ emotion: "sad", look: { x: 0.7, y: 0.5 } })],
    [{ who: "Rock", text: "And it moved.", ...ROCK_SAYS }],
    () => bug(R, "NOSE", { marks: true }),
  ),
  // 18 — Sunny pops into the top-right corner
  page(
    [R, drip({ emotion: "neutral" }), puff({ emotion: "neutral" }), sunny({ emotion: "proud", look: { x: -0.8, y: 0.3 } })],
    [{ who: "Sunny", text: "An itch?\nI will warm it.\nI am very\ngood at warm.", x: 960, y: 280, size: 74 }],
    () => bug(R, "NOSE"),
  ),
  // 19 — (no words) Sunny shining on Rock; the ladybug basks
  (() => {
    const at = bugAt(R, "NOSE");
    return page([R, drip({ emotion: "happy" }), puff({ emotion: "happy" }), sunny({ emotion: "happy" })], [], () => (
      <>
        <SunRays from={{ x: SUNNY_AT.x - 90, y: SUNNY_AT.y + 110 }} to={{ x: at.x + 40, y: ROCK.top(ROCK_AT as RockPose).y + 30 }} count={3} spread={150} />
        <Warm r={R} />
        {bug(R, "NOSE")}
      </>
    ));
  })(),
  // 20
  page([R, drip({ emotion: "happy" }), puff({ emotion: "happy" }), sunny({ emotion: "happy" })], [{ who: "Rock", text: "Now the itch\nis warm.", x: 960, y: 450, size: 88 }], () =>
    bug(R, "NOSE"),
  ),
  // 21 — Rock, large; the ladybug, close, basking
  (() => {
    const r = rockBig();
    const at = bugAt(r, "NOSE");
    return page([r], [{ who: "Rock", text: "The itch\nlikes it.", x: 680, y: 260, size: 100 }], () => (
      <>
        <RaysTo from={{ x: 1580, y: 40 }} to={[at.x - 40, at.x + 80, at.x + 200].map((x) => domeAt(r, x, 40))} />
        <Warm r={r} />
        {bug(r, "NOSE")}
      </>
    ));
  })(),
  // 22 — all at once: three small bubbles in a row, each over its speaker
  page(
    [R, drip({ emotion: "excited", look: "right" }), puff({ x: 540, y: 760, emotion: "excited" }), sunny({ emotion: "excited" })],
    [
      { who: "Drip", text: "Scratch!", x: 258, y: 560, size: 68 },
      { who: "Puff", text: "Blow!", x: 590, y: 560, size: 68 },
      { who: "Sunny", text: "Shine!", x: 1230, y: 530, size: 68 },
    ],
    () => bug(R, "NOSE"),
  ),
  // 23 — everybody at it at the same time; the ladybug holds on
  (() => {
    const t = ROCK.top(ROCK_AT as RockPose);
    const at = bugAt(R, "NOSE");
    const p = blower({ x: ROCK_AT.x - 330, y: G - 190 });
    return page(
      [R, dripOnTop({ emotion: "excited", look: "down" }), p.entry, sunny({ emotion: "excited" })],
      [
        { sound: "PLIP.", x: 700, y: 360, size: 110, tilt: -8 },
        { sound: "WHOOSH.", x: 310, y: 840, size: 100, tilt: 6, color: "#a9cbe6" },
      ],
      () => (
        <>
          <SunRays from={{ x: SUNNY_AT.x - 90, y: SUNNY_AT.y + 110 }} to={{ x: at.x + 90, y: ROCK.top(ROCK_AT as RockPose).y + 30 }} count={4} spread={190} />
          <Warm r={R} />
          {p.svg}
          <Splash x={t.x - 30} y={t.y + 10} s={1.1} />
          {bug(R, "NOSE", { pose: "hold" })}
        </>
      ),
    );
  })(),
  // 24 — Rock alone, large: his biggest letters, which is not very big
  (() => {
    const r = rockBig();
    return page([r], [{ who: "Rock", text: "Stop.", x: 760, y: 310, size: 120 }], () => bug(r, "NOSE"));
  })(),
  // 25 — (no words) everybody frozen where they were, looking at Rock
  page(
    [R, dripOnTop({ emotion: "amazed", look: "down" }), puff({ ...BLOW_AT, emotion: "amazed", look: { x: 0.8, y: 0.6 } }), sunny({ emotion: "amazed" })],
    [],
    () => bug(R, "NOSE"),
  ),
  // 26
  page([R, drip({ emotion: "neutral" }), puff({ emotion: "neutral" }), sunny({ emotion: "neutral" })], [WAIT], () => bug(R, "NOSE")),
  // 27 — (no words) everybody waiting; the ladybug sitting
  waiting("walk"),
  // 28 — the same picture; the ladybug opens its wings
  waiting("open"),
  // 29 — the same picture; it flies up and away to the left
  waiting(null),
  // 30 — Rock, large: his face changes for the first time
  page([rockBig({ emotion: "happy", quiet: false })], [{ who: "Rock", text: "The itch\nis gone.", x: 680, y: 260, size: 100 }]),
  // 31
  page(
    [rock({ emotion: "happy" }), drip({ emotion: "amazed", quiet: true }), puff({ emotion: "happy" }), sunny({ emotion: "happy" })],
    [{ who: "Drip", text: "How did you\nDO that?", x: 330, y: 390, size: 76 }],
  ),
  // 32
  page(
    [rock({ emotion: "happy", quiet: false }), drip({ emotion: "amazed" }), puff({ emotion: "happy" }), sunny({ emotion: "happy" })],
    [{ who: "Rock", text: "I waited.\nI am very good\nat waiting.", x: 970, y: 460, size: 76 }],
  ),
  // 33 — Drip, eyes rolled up toward her own tip; the ladybug has landed there
  (() => {
    const d = drip({ x: 800, scale: 1.25, emotion: "skeptical", look: "up", quiet: true });
    return page([d], [{ who: "Drip", text: "Hm.", x: 1150, y: 560, size: 110 }], () => bugOnDrip(d, 1.8));
  })(),
  // 34 — Drip, large (scared)
  (() => {
    const d = drip({ x: 800, y: G + 20, scale: 1.75, emotion: "scared", look: "up", quiet: true });
    return page([d], [{ who: "Drip", text: "I have\nan itch.", x: 1230, y: 380, size: 100 }], () => bugOnDrip(d, 2.4));
  })(),
  // 35 — Rock (happy), Drip (scared); "Wait." as on 26
  (() => {
    const d = drip({ emotion: "scared", look: "up" });
    return page(
      [rock({ emotion: "happy", quiet: false }), d, puff({ emotion: "happy" }), sunny({ emotion: "happy" })],
      [WAIT],
      () => bugOnDrip(d, 1.5),
    );
  })(),
  // 36 — end page: Drip as still as she can (grumpy, shaking with the effort)
  (() => {
    const d = drip({ emotion: "grumpy", look: "camera" });
    return {
      kind: "end" as const,
      cast: [rock({ emotion: "happy" }), d, puff({ emotion: "happy", look: { x: -0.4, y: 0.7 } }), sunny({ emotion: "happy", look: { x: -0.8, y: 0.5 } })],
      over: () => (
        <>
          <ShakeLines {...DRIP.hull(d.pose as DripPose)} pairs={2} />
          {bugOnDrip(d, 1.5)}
        </>
      ),
      html: <SmallText text="The End" x={800} y={1100} size={80} />,
    };
  })(),
];


export const BOOK = makeBook({ slug: "rock-has-an-itch", title: "Rock Has an Itch", pages: PAGES });

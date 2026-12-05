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


// Restaged 2026-12-04: Rock a little smaller on wide pages (1.2) so the gap
// between Drip (left) and him holds the words; every bubble sits BESIDE its
// speaker, just outside the body box, so the kit's tails stay short.

const ROCK_AT = { x: 1050, y: G, scale: 1.2 };
/** Rock's close-ups: big, right of frame (partly off the right edge), room at his left for his words. */
const ROCK_BIG = { x: 1150, y: G + 30, scale: 2.0 };
/** The scale the ladybug's places on Rock were measured at. */
const REF = 1.45;
const DRIP_AT = { x: 180, y: G, scale: 0.7 };
/** Puff's wide-page spot: floating up at Rock's left, above everybody's words. */
const PUFF_AT = { x: 470, y: 330, scale: 0.8 };
/** Where Puff blows from on page 15: level with Rock's left side. */
const BLOW_AT = { x: 430, y: 640 };
/** Where Puff blows from on page 23 (and stays, frozen, 25–29): right of Rock, at the ladybug's side. */
const BLOW_R = { x: 1460, y: 640 };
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

/** Drip standing on the very top of Rock (pages 11, 23, 25–29). */
const dripOnTop = (o: Partial<DripPose> = {}): CastEntry => {
  const t = ROCK.top(ROCK_AT as RockPose);
  return drip({ x: t.x - 30, y: t.y + 8, ...o });
};

/** Where the ladybug sits on a Rock entry (feet point + tilt). */
function bugAt(r: CastEntry, place: Place): { x: number; y: number; tilt: number } {
  const p = r.pose as RockPose;
  const k = p.scale / REF;
  if (place === "TOP") {
    const t = ROCK.top(p);
    return { x: t.x - 105 * k, y: t.y + 12 * k, tilt: -7 };
  }
  if (place === "LEFT") {
    const h = onHull(ROCK.hull(p), -171, 0.16);
    return { ...h, tilt: Math.max(h.tilt, -48) };
  }
  const m = ROCK.mouth(p);
  return { x: m.x + 255 * k, y: m.y + 42 * k, tilt: 0 };
}

type BugOpts = { pose?: "walk" | "hold" | "open"; marks?: boolean; dir?: 1 | -1; dx?: number };
/** The ladybug on Rock at `place`. "hold" = the book's own crouched, gripping walk pose. */
const bug = (r: CastEntry, place: Place, o: BugOpts = {}) => {
  const k = Math.max(1, (r.pose as RockPose).scale / REF);
  const b = bugAt(r, place);
  const at = { ...b, x: b.x + (o.dx ?? 0) };
  if (o.pose === "hold") return <HoldBug {...at} s={BUG_S * k * 1.1} dir={o.dir ?? -1} />;
  return <Ladybug {...at} s={BUG_S * k} pose={o.pose ?? "walk"} marks={o.marks ?? false} dir={o.dir ?? -1} />;
};

/**
 * Puff blowing at `target` from `at`: looking at it, an "O" mouth, and the
 * wind lines starting at his mouth. `flip` = he faces left.
 */
const blower = (target: { x: number; y: number }, at = BLOW_AT, flip = false, emotion: PuffPose["emotion"] = "neutral") => {
  const pz = { ...PUFF_AT, ...at, emotion, swell: 1, flip, look: { x: flip ? -1 : 1, y: 0.55 } } as PuffPose;
  const m = PUFF.mouth(pz);
  return {
    entry: on(PUFF, pz),
    svg: (
      <>
        <BlowMouth m={m} k={pz.scale} />
        <WindLines x={m.x + (flip ? -22 : 22)} y={m.y + 6} tx={target.x} ty={target.y} count={4} spread={80} fan />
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
  const k = (r.pose as RockPose).scale / REF;
  const at = bugAt(r, "NOSE");
  return <LightPool cx={at.x + 6 * k} cy={at.y - 20 * k} rx={150 * k} ry={70 * k} strength={0.9} />;
};

/** Sun rays from Sunny landing on the ladybug (its back, a little above its feet). */
const raysOnBug = (r: CastEntry, count = 3, spread = 110) => {
  const at = bugAt(r, "NOSE");
  return <SunRays from={{ x: SUNNY_AT.x - 90, y: SUNNY_AT.y + 110 }} to={{ x: at.x + 10, y: at.y - 40 }} count={count} spread={spread} />;
};

/** Out of breath: little huffs puffing from Puff's mouth (pages 16, 17). */
const Huffs: React.FC<{ p: CastEntry }> = ({ p }) => {
  const m = PUFF.mouth(p.pose as PuffPose);
  const k = (p.pose as PuffPose).scale;
  return (
    // Three little breath clouds, biggest nearest his mouth, trailing off
    // down and to the right, plus two sweat-like pant ticks above them.
    <g stroke={kidTheme.airEdge} strokeWidth={6 * k} strokeLinecap="round" strokeLinejoin="round" fill="#ffffff">
      {[
        [80, 30, 30],
        [140, 70, 22],
        [186, 104, 15],
      ].map(([dx, dy, r]) => (
        <g key={dx}>
          <circle cx={m.x + dx * k - r * 0.55 * k} cy={m.y + dy * k} r={r * 0.7 * k} />
          <circle cx={m.x + dx * k + r * 0.55 * k} cy={m.y + dy * k} r={r * 0.7 * k} />
          <circle cx={m.x + dx * k} cy={m.y + dy * k - r * 0.4 * k} r={r * 0.8 * k} />
        </g>
      ))}
      <path d={`M ${m.x + 60 * k} ${m.y - 40 * k} l ${18 * k} ${-14 * k}`} fill="none" />
      <path d={`M ${m.x + 74 * k} ${m.y - 12 * k} l ${24 * k} ${-6 * k}`} fill="none" />
    </g>
  );
};

const page = (cast: CastEntry[], words: Word[] = [], over?: PageSpec["over"], o: Partial<PageSpec> = {}): PageSpec => ({
  cast,
  words,
  over,
  ...o,
});

// --- bubbles -----------------------------------------------------------------

const SAFE = { x0: 64, x1: 1536 };
const bubbleW = (text: string, size: number) =>
  Math.max(...text.split("\n").map((l) => l.length)) * size * 0.56 + size * 1.24;
const bubbleH = (text: string, size: number) => text.split("\n").length * size * 1.14 + size * 0.92;
/** A bubble just outside `e`'s body box on `side`, its bottom `dy` px below the face centre. */
function beside(e: CastEntry, side: 1 | -1, text: string, size: number, dy: number): Word {
  const c = e.adapter.face!(e.pose)!.c;
  const b = e.adapter.body(e.pose);
  const w = bubbleW(text, size);
  const edge = side > 0 ? b.x1 + 8 : b.x0 - 8;
  let x = edge + (side * w) / 2;
  x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, x));
  return { who: e.id, text, x, y: c.y + dy - bubbleH(text, size) / 2, size };
}

// --- the shared drawings -----------------------------------------------------

// 1 and 2: Rock alone.
const ALONE = [rock()];
// 12 and 13: Rock a little wet; Drip back beside him.
const wet = (r: CastEntry) => {
  const t = ROCK.top(r.pose as RockPose);
  return <WetTop x={t.x} y={t.y} w={560 * ((r.pose as RockPose).scale / REF)} />;
};

const R = rock();
/** Rock's words on a wide page: at his left, low, in the gap between Drip and him. */
const rockSays = (text: string, size = 84, r: CastEntry = R) => beside(r, -1, text, size, 60);
/** Rock's close-up words: at his left. */
const bigSays = (r: CastEntry, text: string, size: number) => beside(r, -1, text, size, 150);
/** Drip's words on a wide page: at her right, in the same gap. */
const dripSays = (d: CastEntry, text: string, size: number) => beside(d, 1, text, size, 0);

// 25–29: everybody frozen where they were on 23 (Drip on top, Puff at the
// right where he was blowing, Sunny top-right).
const frozen = (emotion: "amazed" | "neutral", bugPose: "walk" | "open" | null) => {
  const r = rock();
  return page(
    [
      r,
      dripOnTop({ emotion, look: "down" }),
      puff({ ...BLOW_R, flip: true, emotion, look: { x: -0.7, y: 0.6 }, outline: 1 }),
      sunny({ emotion }),
    ],
    [],
    () =>
      bugPose ? (
        bug(r, "NOSE", { pose: bugPose, marks: bugPose === "open", dx: bugPose === "open" ? 20 : 0 })
      ) : (
        // up and away to the upper left, out of everybody's line of sight
        <Ladybug x={300} y={220} s={BUG_S * 1.2} pose="fly" dir={-1} />
      ),
  );
};

// "Wait." on 26 and 35: the same lettering in the same place beside Rock.
const WAIT = rockSays("Wait.", 96);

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
  page([R], [rockSays("Hm.", 96)], () => bug(R, "TOP")),
  // 4 — Rock, large
  (() => {
    const r = rockBig();
    return page([r], [bigSays(r, "I have\nan itch.", 96)], () => bug(r, "TOP"));
  })(),
  // 5 — Drip arrives from the left
  (() => {
    const d = drip({ emotion: "happy" });
    return page([R, d], [dripSays(d, "Hi,\nRock!\nWhat is\nan itch?", 76)], () => (
      <>
        <SpeedStreaks x={DRIP_AT.x - 90} y={G - 100} dir={1} length={110} spread={90} count={3} />
        {bug(R, "TOP")}
      </>
    ));
  })(),
  // 6
  page([R, drip({ emotion: "neutral" })], [rockSays("It is\na small\nbother.\nOn top.", 76)], () => bug(R, "TOP")),
  // 7
  (() => {
    const d = drip({ emotion: "excited" });
    return page([R, d], [dripSays(d, "Scratch\nit!", 84)], () => bug(R, "TOP"));
  })(),
  // 8
  page([R, drip({ emotion: "neutral" })], [rockSays("I have\nno arms.")], () => bug(R, "TOP")),
  // 9 — Drip wiggles to show him; two bubbles in a row (Drip's, then
  // Rock's). The camera pans right a little so both fit between them.
  (() => {
    const d = drip({ emotion: "excited", lean: 10, arms: "cheer" });
    const r = rock({}, { ...ROCK_AT, x: 1480 });
    return page([r, d], [dripSays(d, "Wiggle!", 84), beside(r, -1, "I do not\nwiggle.", 72, 60)], () => (
      <>
        <ShakeLines {...DRIP.hull(d.pose as DripPose)} />
        {bug(r, "TOP")}
      </>
    ));
  })(),
  // 10 — Drip, large (no ladybug on the page)
  (() => {
    const d = drip({ x: 1090, scale: 1.55, emotion: "proud", look: "camera" });
    return page([d], [beside(d, -1, "I will fix it.\nI am very good\nat fixing.", 84, 0)]);
  })(),
  // 11 — PLIP: Drip lands on top; the ladybug walks down his left side
  (() => {
    const d = dripOnTop({ emotion: "happy", look: "camera" });
    const t = ROCK.top(ROCK_AT as RockPose);
    return page([R, d], [{ sound: "PLIP.", x: 1300, y: 500, size: 130, tilt: 8 }], () => (
      <>
        <Splash x={t.x - 30} y={t.y + 10} s={1.1} />
        {bug(R, "LEFT", { marks: true })}
      </>
    ));
  })(),
  // 12 — a little wet on top; Drip beside him again, pleased
  page([R, drip({ emotion: "proud" })], [rockSays("Now the\nitch is\nwet.")], () => (
    <>
      {wet(R)}
      {bug(R, "LEFT")}
    </>
  )),
  // 13 — the same picture; Drip's face has fallen
  page([R, drip({ emotion: "sad", look: "right", quiet: true })], [rockSays("And it\nmoved.")], () => (
    <>
      {wet(R)}
      {bug(R, "LEFT")}
    </>
  )),
  // 14 — Puff rushes in from the right (high, clear of Rock)
  (() => {
    const p = on(PUFF, { x: 1400, y: 520, scale: PUFF_AT.scale, emotion: "excited", flip: true, motion: 1, bank: -6, look: "left" } as PuffPose);
    return page([R, drip({ emotion: "sad", quiet: true }), p], [beside(p, -1, "Did somebody\nsay itch?\nI can blow\nit off!", 74, 20)], () => (
      <>
        {wet(R)}
        {bug(R, "LEFT")}
      </>
    ));
  })(),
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
  (() => {
    const p = puff({ emotion: "neutral", outline: 1, bank: 10, look: { x: 0.4, y: 0.9 } });
    return page([R, drip({ emotion: "neutral" }), p], [rockSays("Now the\nitch is\ncold.")], () => (
      <>
        <Huffs p={p} />
        {bug(R, "NOSE", { marks: true })}
      </>
    ));
  })(),
  // 17 — the same picture; Puff (sad)
  (() => {
    const p = puff({ emotion: "sad", outline: 1, bank: 10, look: { x: 0.4, y: 0.9 }, quiet: true });
    return page([R, drip({ emotion: "neutral" }), p], [rockSays("And it\nmoved.")], () => (
      <>
        <Huffs p={p} />
        {bug(R, "NOSE", { marks: true })}
      </>
    ));
  })(),
  // 18 — Sunny pops into the top-right corner
  (() => {
    const s = sunny({ emotion: "proud", look: { x: -0.8, y: 0.3 } });
    return page(
      [R, drip({ emotion: "neutral" }), puff({ emotion: "neutral", outline: 1 }), s],
      [beside(s, -1, "An itch?\nI will warm it.\nI am very\ngood at warm.", 74, 360)],
      () => bug(R, "NOSE"),
    );
  })(),
  // 19 — (no words) Sunny shining on the ladybug; it basks
  page([R, drip({ emotion: "happy" }), puff({ emotion: "happy", outline: 1 }), sunny({ emotion: "happy" })], [], () => (
    <>
      {raysOnBug(R)}
      <Warm r={R} />
      {bug(R, "NOSE")}
    </>
  )),
  // 20
  page([R, drip({ emotion: "happy" }), puff({ emotion: "happy", outline: 1 }), sunny({ emotion: "happy" })], [rockSays("Now the\nitch is\nwarm.")], () => (
    <>
      {raysOnBug(R)}
      <Warm r={R} />
      {bug(R, "NOSE")}
    </>
  )),
  // 21 — Rock, large; the ladybug, close, basking in the rays
  (() => {
    const r = rockBig();
    const at = bugAt(r, "NOSE");
    return page([r], [bigSays(r, "The itch\nlikes it.", 80)], () => (
      <>
        <RaysTo from={{ x: 1590, y: 40 }} to={[-50, 0, 50].map((dx) => ({ x: at.x + dx, y: at.y - 60 }))} />
        <Warm r={r} />
        {bug(r, "NOSE")}
      </>
    ));
  })(),
  // 22 — all at once: three small bubbles in a row, each beside its speaker,
  // read left to right (a closer shot of the three friends)
  (() => {
    const d = drip({ x: 150, scale: 0.8, emotion: "excited", look: "right" });
    const p = puff({ x: 760, y: 580, scale: 0.9, emotion: "excited", look: "camera" });
    const s = sunny({ x: 1290, y: 540, emotion: "excited", look: "camera" });
    const row = (e: CastEntry, text: string): Word => {
      const w = bubbleW(text, 68);
      const c = e.adapter.face!(e.pose)!.c;
      return { who: e.id, text, x: e === d ? d.adapter.body(d.pose).x1 + 8 + w / 2 : c.x, y: 860, size: 68 };
    };
    return page([d, p, s], [row(d, "Scratch!"), row(p, "Blow!"), row(s, "Shine!")]);
  })(),
  // 23 — everybody at it at the same time: Drip landing on top, Puff blowing
  // at the ladybug's side (his right), Sunny blazing on it; the ladybug holds on
  (() => {
    const t = ROCK.top(ROCK_AT as RockPose);
    const at = bugAt(R, "NOSE");
    const p = blower({ x: at.x + 30, y: at.y - 30 }, BLOW_R, true);
    return page(
      [R, dripOnTop({ emotion: "excited", look: "down" }), p.entry, sunny({ emotion: "excited" })],
      [
        { sound: "PLIP.", x: 700, y: 520, size: 110, tilt: -8 },
        { sound: "WHOOSH.", x: 1250, y: 1090, size: 90, tilt: 4, color: "#a9cbe6" },
      ],
      () => (
        <>
          {raysOnBug(R, 4, 150)}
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
    return page([r], [bigSays(r, "Stop.", 120)], () => bug(r, "NOSE"));
  })(),
  // 25 — (no words) everybody has stopped, frozen where they were, looking at Rock
  frozen("amazed", "walk"),
  // 26 — the same places
  { ...frozen("neutral", "walk"), words: [WAIT] },
  // 27 — (no words) everybody waiting; the ladybug sitting
  frozen("neutral", "walk"),
  // 28 — the same picture; the ladybug opens its wings
  frozen("neutral", "open"),
  // 29 — the same picture; it flies up and away to the left
  frozen("neutral", null),
  // 30 — Rock, large: his face changes for the first time
  (() => {
    const r = rockBig({ emotion: "happy", quiet: false });
    return page([r], [bigSays(r, "The itch\nis gone.", 88)]);
  })(),
  // 31
  (() => {
    const d = drip({ emotion: "amazed", quiet: true });
    return page([rock({ emotion: "happy" }), d, puff({ emotion: "happy", outline: 1 }), sunny({ emotion: "happy" })], [dripSays(d, "How did\nyou DO\nthat?", 84)]);
  })(),
  // 32
  (() => {
    const r = rock({ emotion: "happy", quiet: false });
    return page([r, drip({ emotion: "amazed" }), puff({ emotion: "happy", outline: 1 }), sunny({ emotion: "happy" })], [rockSays("I waited.\nI am very\ngood at\nwaiting.", 70, r)]);
  })(),
  // 33 — Drip, eyes rolled up toward her own tip; the ladybug has landed there
  (() => {
    const d = drip({ x: 800, scale: 1.25, emotion: "skeptical", look: "up", quiet: true });
    return page([d], [beside(d, 1, "Hm.", 110, 0)], () => bugOnDrip(d, 1.8));
  })(),
  // 34 — Drip, large (scared)
  (() => {
    const d = drip({ x: 800, y: G + 20, scale: 1.75, emotion: "scared", look: "up", quiet: true });
    return page([d], [beside(d, 1, "I have\nan itch.", 100, 0)], () => bugOnDrip(d, 2.4));
  })(),
  // 35 — Rock (happy), Drip (scared); "Wait." as on 26
  (() => {
    const d = drip({ emotion: "scared", look: "up" });
    return page(
      [rock({ emotion: "happy", quiet: false }), d, puff({ emotion: "happy", outline: 1 }), sunny({ emotion: "happy" })],
      [WAIT],
      () => bugOnDrip(d, 1.5),
    );
  })(),
  // 36 — end page: Drip as still as she can (grumpy, shaking with the effort)
  (() => {
    const d = drip({ emotion: "grumpy", look: "camera" });
    return {
      kind: "end" as const,
      cast: [rock({ emotion: "happy" }), d, puff({ emotion: "happy", outline: 1, look: { x: -0.4, y: 0.7 } }), sunny({ emotion: "happy", look: { x: -0.8, y: 0.5 } })],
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

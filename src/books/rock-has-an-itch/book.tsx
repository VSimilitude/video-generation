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


// Restaged 2026-12-04 (second pass): Rock back at his first-edition size and
// spot on every wide page (1.45 at x 980) and in his close-ups (2.3, centred),
// with `closeUp` so his bubble sits on the empty dome up and to one side of his
// face with a short tail to that cheek. Drip's bubbles sit above-left of her.

const ROCK_AT = { x: 980, y: G, scale: 1.45, closeUp: true };
/** Rock's close-ups: big and centred, whole on the page. */
const ROCK_BIG = { x: 820, y: G + 30, scale: 2.3, closeUp: true };
/** The scale the ladybug's places on Rock were measured at. */
const REF = 1.45;
const DRIP_AT = { x: 420, y: G, scale: 0.7 };
/** Drip on 31–36: hopped down from Rock's top to her old spot at his left. */
const DRIP_DOWN = DRIP_AT;
/** Puff's wide-page spot: floating up at Rock's left, above everybody's words. */
const PUFF_AT = { x: 470, y: 330, scale: 0.8 };
/** Where Puff blows from on page 15: up and to the left of Rock's left side. */
const BLOW_AT = { x: 330, y: 560 };
/** Where Puff blows from on page 23 (and stays, 25–36): right of Rock, at the ladybug's side. */
const BLOW_R = { x: 1462, y: 880, scale: 0.62 };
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
  const t = ROCK.top(R.pose as RockPose);
  return drip({ x: t.x - 30, y: t.y + 8, ...o });
};

/** Where the ladybug sits on a Rock entry (feet point + tilt). */
function bugAt(r: CastEntry, place: Place): { x: number; y: number; tilt: number } {
  // The ladybug stands on his real outline, not the close-up face hull.
  const p = { ...(r.pose as RockPose), closeUp: false } as RockPose;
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
  Math.max(...text.split("\n").map((l) => l.length)) * size * 0.52 + size * 1.24;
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

/**
 * Rock's words (closeUp): on the empty dome up and to `side` of his face, the
 * bubble's bottom `lift` px above his brows, its near edge `inset` px over his
 * face box (0 = just beside it), so the kit's tail is short and ends beside
 * that cheek. Wide pages: up-right unless Puff or Sunny's rays are there.
 */
function rockSays(text: string, size = 84, side: 1 | -1 = 1, r: CastEntry = R, o: { lift?: number; inset?: number } = {}): Word {
  const b = ROCK.body(r.pose as RockPose);
  const w = bubbleW(text, size);
  const h = bubbleH(text, size);
  const inset = o.inset ?? -10;
  let bottom = b.y0 - (o.lift ?? -15);
  let x = side > 0 ? b.x1 - inset + w / 2 : b.x0 + inset - w / 2;
  x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, x));
  // Pushed back over his face by the page edge: keep it above his brows.
  if (side > 0 ? x - w / 2 < b.x1 + 4 : x + w / 2 > b.x0 - 4) bottom = Math.min(bottom, b.y0 - 6);
  return { who: r.id, text, x, y: bottom - h / 2, size };
}
/** Rock's close-up words: beside his face, the bubble's bottom level with his eyes. */
const bigSays = (r: CastEntry, side: 1 | -1, text: string, size: number) => {
  const c = ROCK.face!(r.pose as RockPose)!.c;
  const b = ROCK.body(r.pose as RockPose);
  return rockSays(text, size, side, r, { lift: b.y0 - (c.y + 25), inset: -10 });
};
/** Drip's words on a wide page: above her head and to her left, tail to her left cheek. */
function dripSays(d: CastEntry, text: string, size: number): Word {
  const b = DRIP.body(d.pose as DripPose);
  const c = DRIP.face!(d.pose as DripPose)!.c;
  const w = bubbleW(text, size);
  const h = bubbleH(text, size);
  let x = c.x - 40 - w / 2;
  x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, x));
  // No room for the whole bubble at her left at face height (Rock's spot and
  // the page edge fix that gap), so it sits just above her tip, mostly to her
  // left, and the tail comes down her left side to the cheek. Left to itself the
  // kit takes the short way to her shoulder above the eyes, so it is aimed by hand.
  const hull = DRIP.hull(d.pose as DripPose);
  const tailTo = { x: hull.cx - hull.rx - 16, y: c.y + 6 };
  return { who: d.id, text, x, y: b.y0 - 8 - h / 2, size, tailTo };
}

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

// "Wait." on 26 and 35: the same lettering in the same place, up-right on his
// dome (Puff is low at his right on both pages, under it).
const WAIT = rockSays("Wait.", 96);

// 31–36: Puff stays at Rock's right where he was on 23–29; Drip has hopped
// down off Rock's top to the ground at his left.
const puffR = (o: Partial<PuffPose> = {}) => puff({ ...BLOW_R, flip: true, look: { x: -0.7, y: 0.6 }, outline: 1, ...o });
const dripDown = (o: Partial<DripPose> = {}) => drip({ ...DRIP_DOWN, ...o });

/** Page 31: the hop Drip just made, a dotted arc from Rock's top down to her and two landing ticks. */
const HopMark: React.FC<{ d: CastEntry }> = ({ d }) => {
  const t = ROCK.top(R.pose as RockPose);
  const dt = DRIP.top(d.pose as DripPose);
  const p = d.pose as DripPose;
  const x0 = t.x - 90;
  const y0 = t.y - 20;
  const x1 = dt.x + 50;
  const y1 = dt.y - 30;
  return (
    <g stroke={kidTheme.ink} strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.5}>
      <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.min(y0, y1) - 170} ${x1} ${y1}`} strokeDasharray="2 22" />
      <path d={`M ${p.x - 105} ${p.y - 18} l -26 -16`} />
      <path d={`M ${p.x + 105} ${p.y - 18} l 26 -16`} />
    </g>
  );
};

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
  // 4 — Rock, large; his words up-right (the ladybug is on his top-left)
  (() => {
    const r = rockBig();
    return page([r], [bigSays(r, 1, "I have\nan itch.", 80)], () => bug(r, "TOP"));
  })(),
  // 5 — Drip arrives from the left
  (() => {
    const d = drip({ emotion: "happy" });
    return page([R, d], [dripSays(d, "Hi, Rock!\nWhat is\nan itch?", 80)], () => (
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
    return page([R, d], [dripSays(d, "Scratch\nit!", 88)], () => bug(R, "TOP"));
  })(),
  // 8
  page([R, drip({ emotion: "neutral" })], [rockSays("I have\nno arms.", 80)], () => bug(R, "TOP")),
  // 9 — Drip wiggles to show him; two bubbles in a row (Drip's, then Rock's)
  (() => {
    const d = drip({ emotion: "excited", lean: 10, arms: "cheer" });
    return page([R, d], [dripSays(d, "Wiggle!", 88), rockSays("I do not\nwiggle.", 80)], () => (
      <>
        <ShakeLines {...DRIP.hull(d.pose as DripPose)} />
        {bug(R, "TOP")}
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
    const t = ROCK.top(R.pose as RockPose);
    return page([R, d], [{ sound: "PLIP.", x: 1300, y: 500, size: 130, tilt: 8 }], () => (
      <>
        <Splash x={t.x - 30} y={t.y + 10} s={1.1} />
        {bug(R, "LEFT", { marks: true })}
      </>
    ));
  })(),
  // 12 — a little wet on top; Drip beside him again, pleased
  page([R, drip({ emotion: "proud" })], [rockSays("Now the\nitch is\nwet.", 80)], () => (
    <>
      {wet(R)}
      {bug(R, "LEFT")}
    </>
  )),
  // 13 — the same picture; Drip's face has fallen
  page([R, drip({ emotion: "sad", look: "right", quiet: true })], [rockSays("And it\nmoved.", 80)], () => (
    <>
      {wet(R)}
      {bug(R, "LEFT")}
    </>
  )),
  // 14 — Puff rushes in from the right (high, clear of Rock)
  (() => {
    const p = on(PUFF, { x: 1400, y: 480, scale: PUFF_AT.scale, emotion: "excited", flip: true, motion: 1, bank: -6, look: "left" } as PuffPose);
    return page([R, drip({ emotion: "sad", quiet: true }), p], [beside(p, -1, "Did somebody\nsay itch?\nI can blow\nit off!", 74, 0)], () => (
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
    return page([R, drip({ emotion: "neutral" }), p], [rockSays("Now the\nitch is\ncold.", 80)], () => (
      <>
        <Huffs p={p} />
        {bug(R, "NOSE", { marks: true })}
      </>
    ));
  })(),
  // 17 — the same picture; Puff (sad)
  (() => {
    const p = puff({ emotion: "sad", outline: 1, bank: 10, look: { x: 0.4, y: 0.9 }, quiet: true });
    return page([R, drip({ emotion: "neutral" }), p], [rockSays("And it\nmoved.", 80)], () => (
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
      [beside(s, -1, "An itch?\nI will warm it.\nI am very\ngood at warm.", 74, 380)],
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
  // 20 — Rock's words up-left on his dome (Sunny's rays are at his right)
  page(
    [R, drip({ emotion: "happy" }), puff({ emotion: "happy", outline: 1 }), sunny({ emotion: "happy" })],
    [rockSays("Now the\nitch is\nwarm.", 76, -1)],
    () => (
      <>
        {raysOnBug(R)}
        <Warm r={R} />
        {bug(R, "NOSE")}
      </>
    ),
  ),
  // 21 — Rock, large; the ladybug, close, basking in the rays; his words up-left
  (() => {
    const r = rockBig();
    const at = bugAt(r, "NOSE");
    return page([r], [bigSays(r, -1, "The itch\nlikes it.", 84)], () => (
      <>
        <RaysTo from={{ x: 1590, y: 40 }} to={[-50, 0, 50].map((dx) => ({ x: at.x + dx, y: at.y - 60 }))} />
        <Warm r={r} />
        {bug(r, "NOSE")}
      </>
    ));
  })(),
  // 22 — all at once: a closer shot of the three friends side by side, faces
  // level, each small bubble just beside (right of) its speaker at face
  // height (Puff and Sunny a little higher, still one row), read left to right.
  (() => {
    const SIZE = 64;
    const w = (text: string) => Math.max(...text.split("\n").map((l) => l.length)) * SIZE * 0.5 + SIZE * 1.24;
    const d = drip({ x: 150, scale: 0.75, emotion: "excited", look: "right" });
    const rowY = DRIP.face!(d.pose as DripPose)!.c.y - 10;
    const words: Word[] = [];
    const say = (e: CastEntry, text: string, up = 0) => {
      const x0 = e.adapter.body(e.pose).x1 + 4;
      words.push({ who: e.id, text, x: x0 + w(text) / 2, y: rowY - up, size: SIZE });
      return x0 + w(text);
    };
    /** The next speaker, placed so its body box starts `gap` px right of `after`. */
    const next = (make: (x: number) => CastEntry, after: number, gap = 10) => {
      const probe = make(0);
      return make(after + gap - probe.adapter.body(probe.pose).x0);
    };
    let edge = say(d, "Scratch!");
    const p = next((x) => puff({ x, y: rowY + 5 - 30, scale: 0.8, emotion: "excited", look: "camera", outline: 1 }), edge);
    edge = say(p, "Blow!", 30);
    const s = next((x) => sunny({ x, y: rowY - 10 - 60, scale: 0.62, emotion: "excited", look: "camera" }), edge);
    say(s, "Shine!", 60);
    return page([d, p, s], words);
  })(),
  // 23 — everybody at it at the same time: Drip landing on top, Puff blowing
  // at the ladybug's side (his right), Sunny blazing on it; the ladybug holds on
  (() => {
    const t = ROCK.top(R.pose as RockPose);
    const at = bugAt(R, "NOSE");
    const p = blower({ x: at.x + 30, y: at.y - 30 }, BLOW_R, true);
    return page(
      [R, dripOnTop({ emotion: "excited", look: "down" }), p.entry, sunny({ emotion: "excited" })],
      [
        { sound: "PLIP.", x: 640, y: 520, size: 110, tilt: -8 },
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
    return page([r], [bigSays(r, -1, "Stop.", 120)], () => bug(r, "NOSE"));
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
  // 30 — Rock, large and centred: his face changes for the first time
  (() => {
    const r = rockBig({ emotion: "happy", quiet: false });
    return page([r], [bigSays(r, -1, "The itch\nis gone.", 88)]);
  })(),
  // 31 — Drip has hopped down off his top to the ground at his left
  (() => {
    const d = dripDown({ emotion: "amazed", quiet: true });
    return page([rock({ emotion: "happy" }), d, puffR({ emotion: "happy" }), sunny({ emotion: "happy" })], [dripSays(d, "How did\nyou DO\nthat?", 84)], () => (
      <HopMark d={d} />
    ));
  })(),
  // 32 — Drip listening, mouth shut
  (() => {
    const r = rock({ emotion: "happy", quiet: false });
    return page(
      [r, dripDown({ emotion: "happy", quiet: true }), puffR({ emotion: "happy" }), sunny({ emotion: "happy" })],
      [rockSays("I waited.\nI am very\ngood at\nwaiting.", 64, 1, r)],
    );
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
    const d = dripDown({ emotion: "scared", look: "up", quiet: true });
    return page(
      [rock({ emotion: "happy", quiet: false }), d, puffR({ emotion: "happy" }), sunny({ emotion: "happy" })],
      [WAIT],
      () => bugOnDrip(d, 1.5),
    );
  })(),
  // 36 — end page: Drip as still as she can (grumpy, shaking with the effort)
  (() => {
    const d = dripDown({ emotion: "grumpy", look: "camera" });
    return {
      kind: "end" as const,
      cast: [rock({ emotion: "happy" }), d, puffR({ emotion: "happy" }), sunny({ emotion: "happy", look: { x: -0.8, y: 0.5 } })],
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

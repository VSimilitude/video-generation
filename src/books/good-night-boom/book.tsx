import React from "react";
import {
  BOOM,
  CLOUDIA,
  DRIP,
  FLASH,
  GROUND_Y,
  Lettering,
  NIGHT_INK,
  ROCK,
  SUNNY,
  ShockMarks,
  SleepZs,
  SmallText,
  SpeedStreaks,
  Stars,
  makeBook,
  on,
  type BookDef,
  type BookJsonPage,
  type BoomPose,
  type CastEntry,
  type CloudiaPose,
  type DripPose,
  type FlashPose,
  type LaidBubble,
  type PageSpec,
  type Rect,
  type RockPose,
} from "../lib";
import { kidTheme } from "../../lib/kid/theme";
import { BentTip, CrookedBow, Gust, RollingHills, TinyBubble, rollTop, type RollingSpec } from "./props";

// "Good Night, Boom" — Little Big World book 4. Words and staging come from
// manuscript.md beside this file (the source of truth).
//
// The joke is the lettering: Boom's letters (and his size on the page) follow
// how loud he is where the sleepers are — NEAR / MID / FAR / VERY FAR. Every
// NEAR line is the same size (he only has one loud), so pages 7 and 12 match.
// VERY FAR is drawn under the kit's 64px floor on purpose (the brief: the
// smallest letters in the book, never under 44px) with TinyBubble, and its
// words are added to book.json below.

const G = GROUND_Y;
const SLUG = "good-night-boom";
const TITLE = "Good Night, Boom";

// --- letter sizes ----------------------------------------------------------------
const NEAR = 128; // the biggest letters in the book
const MID = 104;
const FAR = 84; // normal bubble size
const NORMAL = 84; // everybody else
const VERY_FAR = 56; // the smallest in the book
const SUNNY_BIG = 112; // "very big letters", still under Boom's NEAR

// --- the set ----------------------------------------------------------------------
const HILLS: RollingSpec = {
  y: 992,
  w: 88,
  humps: [
    { c: 1170, h: 150 },
    { c: 1345, h: 100 },
    { c: 1500, h: 178 },
  ],
};
const FIRST_HILL = rollTop(HILLS, 0);
const LAST_HILL = rollTop(HILLS, 2);

// Drip sleeps on the left of Rock with open paper on her own left: room for
// her bubbles level with her cheeks (Rock is too tall for a bubble beside her
// on his side).
const DRIP_AT = { x: 600, y: G, scale: 0.62 };
const ROCK_AT = { x: 880, y: G, scale: 0.72 };
// Cloudia keeps one spot, top left, all night and into the morning (pages 1,
// 27, 29-35 match); big enough that her eyes read on a phone. Sunny comes up
// further into the corner, behind her.
const CLOUDIA_NIGHT = { x: 620, y: 300, scale: 0.7 };
const CLOUDIA_DAY = CLOUDIA_NIGHT;

/** Boom at each distance. NEAR beside the sleepers; NEAR_R on the closer shots. */
const BOOM_AT = {
  NEAR: { x: 1240, y: G, scale: 2.4, soft: 0 },
  NEAR_R: { x: 1240, y: G, scale: 2.4, soft: 0 },
  MID: { x: 1420, y: G, scale: 1.15, soft: 0.25 },
  FAR: { x: FIRST_HILL.x, y: FIRST_HILL.y + 2, scale: 0.62, soft: 0.65 },
  // ~1.6x the first draft's 0.3: still clearly the smallest Boom, but his eyes and smile read.
  VERY_FAR: { x: LAST_HILL.x, y: LAST_HILL.y + 2, scale: 0.48, soft: 0.9 },
} as const;

const drip = (o: Partial<DripPose> = {}) => on(DRIP, { ...DRIP_AT, emotion: "neutral", ...o } as DripPose);
const rockAsleep = () => on(ROCK, { ...ROCK_AT, emotion: "neutral", wake: "asleep", quiet: true } as RockPose);
const cloudia = (o: Partial<CloudiaPose> = {}) =>
  on(CLOUDIA, { ...CLOUDIA_NIGHT, emotion: "neutral", ...o } as CloudiaPose);
const boom = (at: keyof typeof BOOM_AT, o: Partial<BoomPose> = {}) =>
  on(BOOM, { ...BOOM_AT[at], emotion: "happy", ...o } as BoomPose);

const asleepDrip = () => drip({ emotion: "neutral", wake: "asleep" });
const asleepCloudia = () => cloudia({ emotion: "happy", wake: "asleep" });

const top = (e: CastEntry) => e.adapter.top(e.pose);

// --- scenery ------------------------------------------------------------------------
const SKY = { x0: 70, y0: 60, x1: 1530, y1: 780 };

/** What stars must stay off: bubbles, bodies (Boom with his rings), extra boxes. */
function starAvoid(cast: CastEntry[], laid: LaidBubble[], extra: Rect[] = []): Rect[] {
  const bodies = cast.map((e) => {
    const b = e.adapter.body(e.pose);
    if (e.adapter !== BOOM) return b;
    const r = 74.4 * 1.75 * e.pose.scale; // his outer sound ring
    const cx = (b.x0 + b.x1) / 2;
    const cy = (b.y0 + b.y1) / 2;
    return { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r };
  });
  return [...laid.map((l) => l.layout.rect), ...bodies, ...extra];
}

/** Marks over the sleepers: z z z over whoever is asleep, shock over who jumped. */
type Marks = { zs?: CastEntry[]; shock?: CastEntry[]; ink?: string };
function marks(m: Marks): React.ReactNode {
  const ink = m.ink ?? NIGHT_INK;
  return (
    <>
      {(m.zs ?? []).map((e) => {
        const t = top(e);
        return <SleepZs key={`z${e.id}`} x={t.x} y={t.y} size={e.adapter === ROCK ? 46 : 34} color={ink} />;
      })}
      {(m.shock ?? []).map((e) => {
        const t = top(e);
        return <ShockMarks key={`s${e.id}`} x={t.x} y={t.y - 6} size={48} color={ink} width={7} />;
      })}
    </>
  );
}

/** Where the z marks of a sleeper sit (so stars keep off them). */
const zBox = (e: CastEntry): Rect => {
  const t = top(e);
  return { x0: t.x - 10, y0: t.y - 140, x1: t.x + 140, y1: t.y };
};
/** Sleepers whose z marks a bubble would cover are drawn without them (no clipped fragments). */
const clearOf = (sleepers: CastEntry[], laid: LaidBubble[]) =>
  sleepers.filter((e) => {
    const z = zBox(e);
    return !laid.some(({ layout: { rect: r } }) => r.x0 < z.x1 && r.x1 > z.x0 && r.y0 < z.y1 && r.y1 > z.y0);
  });

type NightPage = {
  cast: CastEntry[];
  words?: PageSpec["words"];
  zs?: CastEntry[];
  shock?: CastEntry[];
  hills?: boolean;
  dawn?: number;
  extra?: (laid: LaidBubble[]) => React.ReactNode;
  /** Boxes stars keep off (wind lines, streaks). */
  clear?: Rect[];
  /** Boom's VERY FAR whisper (TinyBubble), read before `words`. */
  tiny?: { text: string; x: number; y: number };
};

const TINY_AT = { x: 1300, y: 640 };
/** page index -> Boom's tiny line, for book.json. */
const TINY_LINES = new Map<number, string>();
const P: PageSpec[] = [];

function night(n: NightPage): PageSpec {
  const zs = n.zs ?? [];
  const boomE = n.cast.find((c) => c.adapter === BOOM);
  if (n.tiny) TINY_LINES.set(P.length, n.tiny.text.replace(/\n/g, " "));
  const tinyRect: Rect[] = [];
  if (n.tiny) {
    // Generous box round the small bubble and its tail (stars keep clear).
    // The bubble itself, then a band down to Boom on the last hill for its tail.
    tinyRect.push({ x0: n.tiny.x - 220, y0: n.tiny.y - 110, x1: n.tiny.x + 220, y1: n.tiny.y + 110 });
    tinyRect.push({ x0: Math.min(n.tiny.x, LAST_HILL.x) - 40, y0: n.tiny.y, x1: Math.max(n.tiny.x, LAST_HILL.x) + 60, y1: LAST_HILL.y });
  }
  return {
    night: true,
    dawn: n.dawn,
    cast: n.cast,
    words: n.words,
    keepOut: tinyRect,
    under: (laid) => (
      <>
        <Stars
          area={SKY}
          count={34}
          seed={7}
          avoid={starAvoid(n.cast, laid, [...zs.map(zBox), ...(n.shock ?? []).map(zBox), ...tinyRect, ...(n.clear ?? [])])}
        />
        {n.hills === false ? null : <RollingHills {...HILLS} night />}
      </>
    ),
    over: (laid) => (
      <>
        {marks({ zs: clearOf(zs, laid), shock: n.shock })}
        {n.extra ? n.extra(laid) : null}
        {n.tiny && boomE ? <TinyBubble {...n.tiny} size={VERY_FAR} speaker={boomE} /> : null}
      </>
    ),
  };
}

// --- repeated drawings ----------------------------------------------------------------

// Pages 16 and 28: Rock alone, large, asleep — one drawing.
const ROCK_BIG = { x: 800, y: G, scale: 1.9 };
const rockAlone = (): PageSpec => {
  const rock = on(ROCK, { ...ROCK_BIG, emotion: "neutral", wake: "asleep" } as RockPose);
  const t = top(rock);
  return {
    ...night({ cast: [rock], hills: false }),
    over: () => <SleepZs x={t.x + 40} y={t.y - 10} size={80} color={NIGHT_INK} />,
  };
};

// Pages 23/24: Drip and Cloudia waiting, Boom tiny on the last hill.
const TOWARD_BOOM = { x: 1, y: 0.4 };
const waiting = (): CastEntry[] => [
  rockAsleep(),
  drip({ emotion: "neutral", look: TOWARD_BOOM, lean: 6 }),
  cloudia({ emotion: "neutral", look: TOWARD_BOOM }),
  boom("VERY_FAR", { emotion: "happy", look: "left" }),
];
// Everybody asleep, Boom tiny on the last hill, smiling.
const allAsleepFar = (): CastEntry[] => [
  rockAsleep(),
  asleepDrip(),
  asleepCloudia(),
  boom("VERY_FAR", { emotion: "happy", look: "left" }),
];

const nearR = (o: Partial<BoomPose> = {}) => boom("NEAR_R", o);

/**
 * A tail tip for Boom's NEAR bubbles: just inside his body on the bubble's
 * side, level with his mouth (the kit stops tails at his outer edge, which on
 * a big Boom reads as aiming at his rings). `side` -1 = bubble on his left.
 */
const boomMouthTip = (e: CastEntry, side: -1 | 1 = -1) => {
  const h = e.adapter.hull(e.pose);
  return { x: h.cx + side * h.rx * 0.7, y: h.cy + h.ry * 0.38 };
};
void boomMouthTip;

// --- pages ----------------------------------------------------------------------------

// 0 — cover: Boom big and smiling, peeping over the hills; Drip asleep in the corner.
{
  const peep = on(BOOM, { x: 1345, y: 905, scale: 1.4, soft: 0.55, emotion: "happy", look: "left" } as BoomPose);
  const d = asleepDrip();
  P.push({
    kind: "cover",
    night: true,
    cast: [peep, d],
    under: () => (
      <Stars
        area={{ x0: 70, y0: 500, x1: 1530, y1: 780 }}
        count={14}
        seed={3}
        avoid={starAvoid([peep, d], [], [zBox(d)])}
      />
    ),
    over: () => (
      <>
        <RollingHills {...HILLS} night />
        {marks({ zs: [d] })}
      </>
    ),
    html: (
      <>
        <Lettering lines={["Good Night,", "Boom"]} x={800} y={80} size={160} color="#f6f0c8" />
        <SmallText text="A Little Big World book" x={800} y={470} size={52} color={NIGHT_INK} />
      </>
    ),
  });
}

// 1 — (no words) everybody asleep.
{
  const c = [rockAsleep(), asleepDrip(), asleepCloudia()];
  P.push(night({ cast: c, zs: c }));
}

// 2 — (no words) the same picture, one small zig of Flash high at the top right.
{
  const c = [rockAsleep(), asleepDrip(), asleepCloudia()];
  const flash = on(FLASH, { x: 1405, y: 95, scale: 0.4, to: { x: 1455, y: 225 } } as FlashPose);
  P.push(night({ cast: [...c, flash], zs: c }));
}

// 3 — Boom arrives (NEAR): PRESENT! The sleepers are just starting to jump.
{
  const r = rockAsleep();
  const d = drip({ emotion: "scared", shut: true, wake: "startled" });
  const cl = cloudia({ emotion: "scared", shut: true, wake: "startled" });
  P.push(
    night({
      cast: [r, d, cl, boom("NEAR", { emotion: "happy", burst: 0.12 })],
      words: [{ who: "Boom", text: "PRESENT!", x: 550, y: 630, size: NEAR }],
      zs: [r],
      shock: [d, cl],
    }),
  );
}

// 4 — (no words) Drip and Cloudia wide awake, off the ground; bow tie crooked; Rock asleep.
{
  const r = rockAsleep();
  const d = drip({ emotion: "scared", wake: "startled" });
  const cl = cloudia({ emotion: "scared", wake: "startled" });
  P.push(
    night({
      cast: [r, d, cl, boom("NEAR", { emotion: "happy" })],
      zs: [r],
      shock: [d, cl],
      extra: () => <CrookedBow e={cl} />,
    }),
  );
}

// Pages 5-19. The wide pages (5, 7, 8, 18) keep the set: Drip at her own
// spot with Rock asleep beside her, Boom NEAR clear of the hills as on 3-4.
// The Boom and Cloudia shots in between are closer: Boom stands at NEAR_R,
// where the far hills would cut across him, so those shots leave them out.

// 5 — Drip (grumpy, looking up at Boom).
{
  const r = rockAsleep();
  P.push(
    night({
      cast: [r, drip({ emotion: "grumpy", look: "upRight", arms: "hips", quiet: true }), boom("NEAR", { look: "left" })],
      words: [{ who: "Drip", text: "Boom!\nWe were\nsleeping!", x: 300, y: 700, size: 76 }],
      zs: [r],
    }),
  );
}

// 6 — Boom (happy), kindly.
{
  const b = nearR({ look: "left" });
  P.push(
    night({
      cast: [b],
      words: [{ who: "Boom", text: "I KNOW.\nI CAME TO\nSAY GOOD\nNIGHT.", x: 560, y: 422, size: NEAR }],
      hills: false,
    }),
  );
}

// 7 — Boom leans down to Drip (happy); Drip blown backwards from her own spot (scared).
{
  const r = rockAsleep();
  const d = drip({ emotion: "scared", lean: -18 });
  P.push(
    night({
      cast: [r, d, boom("NEAR", { lean: -14, look: "left" })],
      words: [{ who: "Boom", text: "GOOD\nNIGHT,\nDRIP!", x: 650, y: 500, size: NEAR }],
      zs: [r],
      // The blast runs from Boom down-left to Drip, over Rock's z marks.
      extra: () => (
        <g transform="rotate(-21 800 700)">
          <Gust x={800} y={700} dir={-1} length={330} spread={80} />
        </g>
      ),
      clear: [{ x0: 240, y0: 520, x1: 700, y1: 720 }],
    }),
  );
}

// 8 — Drip (grumpy), her tip bent over from the blast.
{
  const r = rockAsleep();
  const d = drip({ emotion: "grumpy", arms: "hips", look: "upRight", quiet: true });
  P.push(
    night({
      cast: [r, d, boom("NEAR", { look: "left" })],
      words: [{ who: "Drip", text: "Too loud!", x: 300, y: 780, size: 76 }],
      zs: [r],
      extra: () => <BentTip e={d} side={-1} />,
    }),
  );
}

// 9 — Boom (proud).
{
  const b = nearR({ emotion: "proud", puff: 0.6 });
  P.push(
    night({
      cast: [b],
      words: [{ who: "Boom", text: "THAT WAS\nMY QUIET\nONE.", x: 600, y: 600, size: NEAR }],
      hills: false,
    }),
  );
}

// 10 — Cloudia (neutral), straightening her bow tie.
{
  const cl = cloudia({ x: 430, y: 660, scale: 0.8, emotion: "neutral", look: "down" });
  P.push(
    night({
      cast: [cl, nearR({ x: 1340, look: "left" })],
      words: [{ who: "Cloudia", text: "Darling.\nTry a\nwhisper.", x: 836, y: 520, size: NORMAL }],
      extra: () => <CrookedBow e={cl} tilt={10} />,
      hills: false,
    }),
  );
}

// 11 — Boom, getting ready (concentrating hard), leaning in close to Cloudia.
P.push(
  night({
    cast: [
      // Floating, as on pages 10 and 13 (not sitting on the ground).
      cloudia({ x: 172, y: 650, scale: 0.64, emotion: "neutral", look: "right" }),
      nearR({ x: 1320, emotion: "skeptical", lean: -5, look: "left", quiet: true }),
    ],
    words: [{ who: "Boom", text: "HERE IS\nMY\nWHISPER.", x: 712, y: 535, size: NEAR }],
    hills: false,
  }),
);

// 12 — Boom (happy); Cloudia blown half off the page (scared). Same letters as page 7.
P.push(
  night({
    cast: [cloudia({ x: 40, y: 660, scale: 0.8, emotion: "scared" }), nearR({ x: 1250, lean: -5, look: "left" })],
    words: [{ who: "Boom", text: "GOOD\nNIGHT,\nCLOUDIA!", x: 620, y: 490, size: NEAR }],
    extra: () => <Gust x={960} y={850} dir={-1} length={480} spread={160} />,
    clear: [{ x0: 380, y0: 550, x1: 920, y1: 810 }],
    hills: false,
  }),
);

// 13 — Cloudia (grumpy), drifting back in; her bow tie still crooked.
{
  const cl = cloudia({ x: 380, y: 660, scale: 1.0, emotion: "grumpy", look: "right", quiet: true });
  P.push(
    night({
      cast: [cl, nearR({ x: 1360, look: "left" })],
      words: [{ who: "Cloudia", text: "Darling.\nThat was\nnot a\nwhisper.", x: 860, y: 410, size: NORMAL }],
      extra: () => (
        <>
          <SpeedStreaks x={cl.pose.x - 210} y={cl.pose.y - 10} dir={1} length={150} spread={90} count={3} color={NIGHT_INK} opacity={0.5} />
          <CrookedBow e={cl} tilt={18} />
        </>
      ),
      hills: false,
    }),
  );
}

// 14 — Boom (skeptical), thinking it over, quite sure. He stands a little
// further right so the long first line fits above-left of him.
{
  const b = nearR({ x: 1350, emotion: "skeptical", look: "upLeft", quiet: true });
  P.push(
    night({
      cast: [b],
      words: [{ who: "Boom", text: "IT WAS.\nI THINK YOUR\nEARS ARE\nTOO CLOSE.", x: 660, y: 600, size: NEAR }],
      hills: false,
    }),
  );
}

// 15 — Drip (grumpy), close-up.
P.push(
  night({
    cast: [on(DRIP, { x: 1080, y: G, scale: 1.7, emotion: "grumpy", arms: "hips", quiet: true } as DripPose)],
    words: [{ who: "Drip", text: "My ears are\nNOT too close!", x: 490, y: 700, size: 96 }],
    hills: false,
  }),
);

// 16 — (no words) Rock alone, large, asleep.
P.push(rockAlone());

// 17 — Boom (sad, a little).
{
  const b = nearR({ emotion: "sad", look: "down", quiet: true });
  P.push(
    night({
      cast: [b],
      words: [{ who: "Boom", text: "I ONLY HAVE\nONE LOUD.\nIT IS\nTHIS ONE.", x: 560, y: 600, size: NEAR }],
      hills: false,
    }),
  );
}

// 18 — Drip (amazed): an idea.
{
  const r = rockAsleep();
  const d = drip({ emotion: "amazed", look: "upRight", arms: "cheer", quiet: true });
  P.push(
    night({
      cast: [r, d, boom("NEAR", { look: "left" })],
      words: [{ who: "Drip", text: "Then go\nfar! Far\nis quiet!", x: 290, y: 700, size: NORMAL }],
      zs: [r],
    }),
  );
}

// 19 — Boom (proud).
{
  const b = nearR({ emotion: "proud", puff: 0.8 });
  P.push(
    night({
      cast: [b],
      words: [{ who: "Boom", text: "FAR? YES.\nI AM\nVERY GOOD\nAT FAR.", x: 570, y: 600, size: NEAR }],
      hills: false,
    }),
  );
}

// 20 — (no words) MID: Boom walking away toward the hills; Drip and Cloudia watching.
{
  const r = rockAsleep();
  P.push(
    night({
      cast: [
        r,
        drip({ look: TOWARD_BOOM, lean: 6 }),
        cloudia({ look: TOWARD_BOOM }),
        // Leaving: seen from behind (no face), leaning into the walk, rings trailing back.
        boom("MID", { heading: 0, face: false, lean: 10, rings: 0.6 }),
      ],
      zs: [r],
      // He is walking off to the right: step lines behind him.
      extra: () => (
        <SpeedStreaks x={BOOM_AT.MID.x - 200} y={G - 90} dir={1} length={150} spread={100} count={4} color={NIGHT_INK} opacity={0.6} />
      ),
    }),
  );
}

// 21 — MID: Boom turns round (happy); Drip (grumpy).
{
  const r = rockAsleep();
  P.push(
    night({
      cast: [
        r,
        drip({ emotion: "grumpy", look: "right", arms: "hips", quiet: true }),
        cloudia({ look: "right" }),
        boom("MID", { look: "left" }),
      ],
      words: [
        { who: "Boom", text: "Good\nnight,\nDrip!", x: 995, y: 592, size: MID },
        { who: "Drip", text: "Still loud!", x: 300, y: 822, size: 76 },
      ],
      zs: [r],
    }),
  );
}

// 22 — FAR: Boom on the first hill (happy); Drip (neutral) waving him on.
{
  const r = rockAsleep();
  P.push(
    night({
      cast: [
        r,
        drip({ look: "right", arms: "cheer" }),
        cloudia({ look: "right" }),
        boom("FAR", { look: "left" }),
      ],
      words: [
        { who: "Boom", text: "Good night,\nDrip!", x: 820, y: 640, size: FAR },
        { who: "Drip", text: "More far!", x: 300, y: 780, size: NORMAL },
      ],
      zs: [r],
    }),
  );
}

// 23 — (no words) VERY FAR: Boom tiny on the last hill; Drip and Cloudia waiting.
{
  const c = waiting();
  P.push(night({ cast: c, zs: [c[0]] }));
}

// 24 — the same picture; one tiny bubble from the last hill.
{
  const c = waiting();
  P.push(night({ cast: c, zs: [c[0]], tiny: { text: "good night,\ndrip.", ...TINY_AT } }));
}

// 25 — Drip (happy), sleepy, settling down.
{
  const r = rockAsleep();
  P.push(
    night({
      cast: [
        r,
        drip({ emotion: "happy", shut: true, shutShape: "sleep", slump: 0.95 }),
        cloudia({ look: "left" }),
        boom("VERY_FAR", { look: "left" }),
      ],
      // Her bubble sits right above her, as on page 21.
      words: [{ who: "Drip", text: "Good night,\nBoom.", x: 300, y: 760, size: 68 }],
      zs: [r],
    }),
  );
}

// 26 — Cloudia (happy), eyes closing. Two bubbles: Boom's tiny one first.
{
  const r = rockAsleep();
  const d = drip({ emotion: "happy", wake: "asleep" });
  P.push(
    night({
      cast: [r, d, cloudia({ emotion: "happy", shut: true, shutShape: "sleep" }), boom("VERY_FAR", { look: "left" })],
      // Boom's tiny bubble first, at the top of the page; Cloudia's reply
      // lower, right of her at face height, clear of the sleepers' z's.
      tiny: { text: "good night,\ncloudia.", x: 1340, y: 250 },
      words: [{ who: "Cloudia", text: "Good night,\ndarling.", x: 1045, y: 492, size: 76 }],
      zs: [r, d],
    }),
  );
}

// 27 — Rock, asleep. Tiny bubble from the hill.
{
  const c = allAsleepFar();
  P.push(night({ cast: c, zs: c.slice(0, 3), tiny: { text: "good night,\nrock.", ...TINY_AT } }));
}

// 28 — (no words) Rock alone, large, asleep: the same drawing as page 16.
P.push(rockAlone());

// 29, 30, 31 — everybody asleep, Boom tiny on the last hill; then "present."; then dawn.
// Cloudia has drifted to where she will be in the morning (page 32 on), so
// she does not jump when Sunny comes up.
for (const k of [29, 30, 31]) {
  const c = allAsleepFar();
  P.push(
    night({
      cast: c,
      zs: c.slice(0, 3),
      dawn: k === 31 ? 0.6 : undefined,
      tiny: k === 30 ? { text: "present.", ...TINY_AT } : undefined,
    }),
  );
}

// --- morning ------------------------------------------------------------------------
const dayHills = () => <RollingHills {...HILLS} />;
const SUNNY_AT = { x: 130, y: 140, scale: 1.15 };
const sunny = () => on(SUNNY, { ...SUNNY_AT, emotion: "proud", look: { x: 0.6, y: 0.5 } });
const dayCloudia = (o: Partial<CloudiaPose>) => cloudia({ ...CLOUDIA_DAY, ...o });

// 32 — Sunny bursts up at the left (proud). Morning paper. Very big letters.
{
  const r = rockAsleep();
  const d = asleepDrip();
  const cl = dayCloudia({ emotion: "happy", wake: "asleep" });
  P.push({
    cast: [r, d, sunny(), cl, boom("VERY_FAR", { look: "left" })],
    words: [{ who: "Sunny", text: "GOOD MORNING,\nEVERYBODY!", x: 570, y: 600, size: SUNNY_BIG }],
    under: dayHills,
    over: (laid) => <>{marks({ zs: clearOf([r, d, cl], laid), ink: kidTheme.ink })}</>,
  });
}

// 33 — (no words) Drip and Cloudia wide awake again (grumpy), glaring at Sunny. Rock asleep.
{
  const r = rockAsleep();
  P.push({
    cast: [r, drip({ emotion: "grumpy", look: "upLeft" }), sunny(), dayCloudia({ emotion: "grumpy", look: "upLeft" }), boom("VERY_FAR", { look: "left" })],
    under: dayHills,
    over: () => marks({ zs: [r], ink: kidTheme.ink }),
  });
}

// 34 — Rock alone, large. His first and only words (no z z z, mouth open).
P.push({
  // closeUp: Rock centred and big; the bubble up and to his left, mostly off
  // his dome, with a short tail down to his left cheek.
  cast: [on(ROCK, { ...ROCK_BIG, emotion: "neutral", closeUp: true } as RockPose)],
  words: [{ who: "Rock", text: "Good night,\nBoom.", x: 322, y: 600, size: 80 }],
});

// 35 — end page: morning. Drip and Cloudia (skeptical) looking at Rock; Sunny (proud);
// Boom tiny on the far hill.
{
  const r = rockAsleep();
  P.push({
    kind: "end",
    cast: [
      r,
      drip({ emotion: "skeptical", look: "right" }),
      sunny(),
      dayCloudia({ emotion: "skeptical", look: { x: 0.2, y: 0.8 } }),
      boom("VERY_FAR", { look: "left" }),
    ],
    under: dayHills,
    over: () => marks({ zs: [r], ink: kidTheme.ink }),
    html: <SmallText text="The End" x={800} y={1112} size={64} />,
  });
}

// --- the book: makeBook, plus Boom's tiny lines in book.json ---------------------------

const made = makeBook({ slug: SLUG, title: TITLE, pages: P });

export const BOOK: BookDef = {
  ...made,
  bookJson: () => {
    const json = made.bookJson();
    json.pages = json.pages.map((p, i): BookJsonPage => {
      const tiny = TINY_LINES.get(i);
      if (!tiny || p.kind !== "page") return p;
      // Boom's tiny bubble is read first on its page.
      const lines = [{ who: "Boom", text: tiny }, ...p.lines];
      return { ...p, lines, text: lines.map((l) => (l.who === "Sound" ? l.text : `${l.who}: ${l.text}`)).join(" ") };
    });
    return json;
  },
};

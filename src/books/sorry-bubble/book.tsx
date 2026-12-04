import React from "react";
import {
  BLUE,
  DRIP,
  ExclaimMark,
  GROUND_Y as G,
  Lettering,
  PUFF,
  PageSvg,
  Puddle,
  ROCK,
  ShakeLines,
  SmallText,
  WaterLip,
  makeBook,
  on,
  rectsOverlap,
  soundRect,
  type CastEntry,
  type DripPose,
  type LaidBubble,
  type PageSpec,
  type PuffPose,
  type Rect,
  type RockPose,
  type ShardPose,
  type SoundSpec,
  type Word,
} from "../lib";
import { BounceTicks, DivePuff, DiveSplash, DriftTrail, FallingDrops, FullCheeks, PopBurst, RiseDashes, Ripples, SkyBubble, ZigZag } from "./props";

// "Sorry, Bubble!" — Little Big World book 10. Words and staging:
// manuscript.md beside this file (the source of truth). Page N of the
// composition is page N.
//
// The set: Drip's puddle on the ground left of centre with Drip beside it,
// Rock at the right (PUDDLE / DRIP_AT / ROCK_AT: the same spot and size on
// every wide page), Puff hovering over the puddle, Blue never still. The sky
// above them is where the bubbles float.
//
// The bubbles are the clock. `sky(page)` is the ONE place that says which
// bubbles are in the air: five named bubbles (A–E) with a home each, a
// little drift page to page, and the page each one pops (POPS). The count it
// gives is asserted against COUNT on every page, and COUNT is checked
// against the manuscript's third column when the book data is built (the
// render step), so a wrong count stops the render.

const PUDDLE = { cx: 480, cy: G + 16, rx: 165, ry: 38 };
const DRIP_AT = { x: 200, y: G, scale: 0.95 };
const ROCK_AT = { x: 1280, y: G, scale: 1.1 };
const PUFF_AT = { x: 490, y: 790, scale: 0.9 };
const BLUE_AT = { x: 795, y: G + 30, scale: 1.2 };
/** Blue in the air, mid zig-zag (feet point). */
const BLUE_AIR = { x: 930, y: 858 };

// --- the bubble count ----------------------------------------------------------

/** The manuscript's third column, page by page. */
const COUNT: (number | "lots")[] = [
  1, 0, 0, 0, 0, 5, 5, 5, 5, 5, 5, 5, 5, 4, 4, 4, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0,
  "lots", "lots", "lots", "lots", "lots",
];

// Checked against manuscript.md wherever the book data is built in node
// (npm run book: before anything renders). In the browser this is a no-op.
(function checkCountsAgainstManuscript() {
  const proc = (globalThis as { process?: { getBuiltinModule?: (m: string) => any; cwd?: () => string } }).process;
  if (!proc || typeof proc.getBuiltinModule !== "function" || !proc.cwd) return;
  const fs = proc.getBuiltinModule("fs");
  const path = proc.getBuiltinModule("path");
  const file = path.join(proc.cwd(), "src/books/sorry-bubble/manuscript.md");
  if (!fs?.existsSync(file)) return;
  const md: string = fs.readFileSync(file, "utf8");
  const start = md.split("\n").findIndex((l) => /^##\s+Pages\b/.test(l));
  const got: string[] = [];
  for (const line of md.split("\n").slice(start + 1)) {
    if (/^##\s/.test(line)) break;
    const m = line.match(/^\|\s*(\d+)\s*\|(.*)\|\s*$/);
    if (m) got[Number(m[1])] = m[2].split("|")[1].trim();
  }
  const bad = COUNT.map((c, i) => (String(c) === got[i] ? null : `p${i}: book ${c}, manuscript ${got[i]}`)).filter(Boolean);
  if (got.length !== COUNT.length) bad.push(`manuscript has ${got.length} pages, COUNT has ${COUNT.length}`);
  if (bad.length) throw new Error(`sorry-bubble bubble counts differ from the manuscript:\n  ${bad.join("\n  ")}`);
})();

type Id = "A" | "B" | "C" | "D" | "E";
const IDS: Id[] = ["A", "B", "C", "D", "E"];
type Ball = { id: string; x: number; y: number; r: number };

/** Each bubble's home in the sky. C is the big one in the middle: the last one left. */
const HOME: Record<Id, Ball> = {
  A: { id: "A", x: 240, y: 160, r: 62 },
  B: { id: "B", x: 530, y: 110, r: 58 },
  C: { id: "C", x: 815, y: 172, r: 84 },
  D: { id: "D", x: 1090, y: 110, r: 60 },
  E: { id: "E", x: 1360, y: 165, r: 66 },
};
/** Page each bubble pops on (it is a burst on that page, gone after). */
const POPS: Record<Id, number> = { D: 13, B: 16, A: 18, E: 18, C: 28 };
const BORN = 5;

/** Where the puddle lets the bubbles out (page 5). */
const OUT_OF_PUDDLE = { x: PUDDLE.cx + 20, y: G - 60 };
/** Page 5: a wobbly column rising out of the puddle, first out = highest. */
const RISING: Record<Id, { x: number; y: number }> = {
  A: { x: 600, y: 150 },
  B: { x: 470, y: 300 },
  C: { x: 610, y: 470 },
  D: { x: 470, y: 630 },
  E: { x: 580, y: 770 },
};

const R_POSE = { ...ROCK_AT, emotion: "neutral", quiet: true } as RockPose;
/** C sitting on Rock's top (pages 23–28). */
const onRock = (r: number) => {
  const h = ROCK.hull(R_POSE);
  const x = h.cx - h.rx * 0.55 + 80;
  const u = (x - h.cx) / h.rx;
  // sitting on his dome outline (the hull), a little left of his top
  return { x, y: h.cy - h.ry * Math.sqrt(1 - u * u) - r + 10 };
};

/** C's own journey: down to Puff and Drip (8, 9), the middle (19–21), toward Rock (22), on Rock (23+). */
const C_LOW = { x: 400, y: 790 };
const C_MID = { x: 800, y: 400 };
const C_DRIFT = { x: 1060, y: 470 };

function place(id: Id, page: number): Ball {
  const h = HOME[id];
  const k = IDS.indexOf(id);
  if (page === BORN) return { ...h, ...RISING[id] };
  if (id === "C") {
    if (page === 8 || page === 9) return { ...h, ...C_LOW };
    if (page >= 19 && page <= 21) return { ...h, ...C_MID };
    if (page === 22) return { ...h, ...C_DRIFT };
    if (page >= 23) return { ...h, ...onRock(h.r) };
  }
  // a gentle drift, different for each bubble, a few px page to page
  return { ...h, x: h.x + 16 * Math.sin(page * 1.3 + k * 2.1), y: h.y + 10 * Math.sin(page * 0.8 + k * 1.3) };
}

/** The bubbles in the air on a page, and the ones popping on it. */
function sky(page: number): { alive: Ball[]; popping: Ball[] } {
  if (page < BORN) return { alive: [], popping: [] };
  const alive = IDS.filter((id) => page < POPS[id]).map((id) => place(id, page));
  const popping = IDS.filter((id) => page === POPS[id]).map((id) => place(id, page));
  const want = COUNT[page];
  if (typeof want === "number" && alive.length !== want) {
    throw new Error(`sorry-bubble p${page}: ${alive.length} bubbles drawn, the manuscript says ${want}`);
  }
  return { alive, popping };
}

const circleRect = (b: Ball, pad = 0): Rect => ({ x0: b.x - b.r - pad, y0: b.y - b.r - pad, x1: b.x + b.r + pad, y1: b.y + b.r + pad });

/** Warn (printed by the render) when a speech bubble or sound word touches a floating bubble. */
function checkClear(page: number, laid: LaidBubble[], sounds: SoundSpec[], balls: Ball[]) {
  for (const b of balls) {
    for (const l of laid)
      if (rectsOverlap(l.layout.rect, circleRect(b), 18))
        console.warn(`[book sorry-bubble p${String(page).padStart(2, "0")}] speech bubble "${l.spec.text.replace(/\n/g, " ")}" touches floating bubble ${b.id}`);
    for (const s of sounds)
      if (rectsOverlap(soundRect(s), circleRect(b), 4))
        console.warn(`[book sorry-bubble p${String(page).padStart(2, "0")}] sound word "${s.sound}" touches floating bubble ${b.id}`);
  }
}

// --- "lots" ------------------------------------------------------------------

/** Distance from a bubble's centre to the segment a–b. */
function segDist(p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function h01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * The full sky (35–39): a jittered field of bubbles big and small right
 * across the page, kept off speech bubbles, sound words, faces and `avoid`.
 */
function lotsOf(page: number, avoid: Rect[], path: { x: number; y: number }[] = [], seed = 3): Ball[] {
  const out: Ball[] = [];
  let k = 0;
  for (let row = 0, y = 100; y <= 720; row++, y += 80) {
    for (let x = 80 + (row % 2 ? 55 : 0); x <= 1530; x += 110) {
      k++;
      const r = 24 + h01(k * 5.3 + seed) * 38;
      const b: Ball = {
        id: `L${k}`,
        x: x + (h01(k * 3.1 + seed) - 0.5) * 70 + 8 * Math.sin(page * 1.1 + k),
        y: y + (h01(k * 7.7 + seed) - 0.5) * 50,
        r,
      };
      if (b.x - b.r < 20 || b.x + b.r > 1580 || b.y - b.r < 20) continue;
      if (avoid.some((a) => rectsOverlap(circleRect(b), a, 10))) continue;
      if (path.slice(1).some((q, i) => segDist(b, path[i], q) < b.r + 34)) continue;
      if (out.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r + 14)) continue;
      out.push(b);
    }
  }
  if (out.length < 20) console.warn(`[book sorry-bubble p${page}] only ${out.length} bubbles on a "lots" page`);
  return out;
}

// --- cast ----------------------------------------------------------------------

const rock = (o: Partial<RockPose> = {}): CastEntry => on(ROCK, { ...R_POSE, ...o } as RockPose);
const drip = (o: Partial<DripPose> = {}): CastEntry => on(DRIP, { ...DRIP_AT, emotion: "happy", look: "right", ...o } as DripPose);
const puff = (o: Partial<PuffPose> = {}): CastEntry =>
  on(PUFF, { ...PUFF_AT, emotion: "happy", look: { x: -0.6, y: 0.3 }, flip: true, ...o } as PuffPose);
const blue = (o: Partial<ShardPose> = {}): CastEntry =>
  on(BLUE, { ...BLUE_AT, emotion: "excited", look: "left", ...o } as ShardPose);

const R = rock();

// --- page assembly ---------------------------------------------------------------

type Extra = {
  /** Drawn under the cast, after the puddle and the bubbles. */
  under?: () => React.ReactNode;
  /** Drawn over the cast (under speech bubbles). */
  over?: () => React.ReactNode;
  /** The puddle (default on). */
  puddle?: boolean;
  html?: React.ReactNode;
  kind?: PageSpec["kind"];
  /** Draw the floating bubbles over the cast (the one on Rock). */
  ballsOver?: boolean;
};

const soundsOf = (w: Word[]) => w.filter((x): x is SoundSpec => "sound" in x);

/** A wide page: the set, the sky for `page`, the cast and words. */
function wide(page: number, cast: CastEntry[], w: Word[] = [], x: Extra = {}): PageSpec {
  const { alive, popping } = sky(page);
  const balls = (laid: LaidBubble[]) => {
    checkClear(page, laid, soundsOf(w), alive);
    return (
      <>
        {alive.map((b) => (
          <SkyBubble key={b.id} x={b.x} y={b.y} r={b.r} puff={page === 8 || page === 9 ? 1.5 : 1} />
        ))}
        {popping.map((b, i) => (
          <PopBurst key={b.id} x={b.x} y={b.y} r={b.r} seed={i + page} shift={page === 28 ? { 5: -40 } : undefined} />
        ))}
      </>
    );
  };
  return {
    kind: x.kind,
    cast,
    words: w,
    html: x.html,
    under: (laid) => (
      <>
        {x.puddle === false ? null : <Puddle cx={PUDDLE.cx} cy={PUDDLE.cy} size={{ rx: PUDDLE.rx, ry: PUDDLE.ry }} />}
        {x.under?.()}
        {x.ballsOver ? null : balls(laid)}
      </>
    ),
    over: (laid) => (
      <>
        {x.ballsOver ? balls(laid) : null}
        {x.over?.()}
      </>
    ),
  };
}

/** A shard's (Blue's) middle, for the end of a zig-zag. */
const mid = (e: CastEntry) => {
  const h = BLUE.hull(e.pose as ShardPose);
  return { x: h.cx, y: h.cy };
};

/**
 * Where Blue's tail ends: just beside his face on `side` (1 = right), a
 * little above his middle, so a short fat tail comes down to the side of his
 * face instead of resting on his head.
 */
const beside = (e: CastEntry, side: 1 | -1) => {
  const h = BLUE.hull(e.pose as ShardPose);
  return { x: h.cx + side * (h.rx + 12), y: h.cy - h.ry * 0.45 };
};

// --- the dive (4 and 34: one drawing) --------------------------------------------

const DIVE_AT = { x: PUDDLE.cx + 35, y: PUDDLE.cy - 50, s: 1.35, tilt: -45 };
const WATERLINE = PUDDLE.cy - 6;
const diveHtml = (
  <PageSvg>
    <DivePuff x={DIVE_AT.x} y={DIVE_AT.y} waterY={WATERLINE} s={DIVE_AT.s} tilt={DIVE_AT.tilt} flip />
    <WaterLip cx={DIVE_AT.x + 10} cy={WATERLINE + 4} rx={150} ry={24} />
    <Ripples x={DIVE_AT.x} y={PUDDLE.cy} rx={170} ry={34} />
    <DiveSplash x={DIVE_AT.x} y={WATERLINE} s={1.05} gap={40} />
  </PageSvg>
);
const DIVE: PageSpec = wide(4, [R, drip({ emotion: "amazed", quiet: true, look: "right" })], [{ sound: "BLOOP.", x: 800, y: 640, size: 130, tilt: -6 }], {
  html: diveHtml,
});

// --- 27, 28, 29: one drawing ------------------------------------------------------

const WATCH = {
  drip: (emotion: DripPose["emotion"]) => drip({ emotion, look: { x: 1, y: -0.4 }, quiet: true }),
  puff: (emotion: PuffPose["emotion"]) => puff({ emotion, look: { x: 1, y: -0.2 }, flip: false, quiet: true }),
  blue: (emotion: ShardPose["emotion"]) => blue({ emotion, look: "upRight", shake: 1, quiet: true }),
};
const watching = (page: 27 | 28 | 29): PageSpec => {
  const emo = page === 29 ? "amazed" : "scared";
  const top = onRock(HOME.C.r);
  return wide(
    page,
    [R, WATCH.drip(emo), WATCH.puff(emo), WATCH.blue(emo)],
    page === 28 ? [{ sound: "pop.", x: top.x + 150, y: top.y - 90, size: 64, tilt: 6, ring: 4 }] : [],
    { ballsOver: true },
  );
};

// --- "lots" pages ---------------------------------------------------------------

/** A page full of bubbles; `pops` = burst centres (a zig-zag goes through them). */
function lotsPage(page: number, cast: CastEntry[], w: Word[], o: { path?: { x: number; y: number }[]; pops?: Ball[]; under?: () => React.ReactNode; over?: () => React.ReactNode; kind?: PageSpec["kind"]; html?: React.ReactNode; onRockBall?: boolean } = {}): PageSpec {
  const field = (laid: LaidBubble[]) => {
    const avoid: Rect[] = [
      ...laid.map((l) => l.layout.rect),
      ...soundsOf(w).map(soundRect),
      ...cast.map((c) => c.adapter.body(c.pose)),
      ...(o.pops ?? []).map((b) => circleRect(b, b.r * 0.6)),
      ...(o.onRockBall ? [circleRect({ id: "rock", ...onRock(64), r: 64 }, 30)] : []),
      // the end page's "The End"
      ...(o.kind === "end" ? [{ x0: 600, y0: 1040, x1: 1000, y1: 1160 }] : []),
    ];
    return lotsOf(page, avoid, o.path);
  };
  const top = onRock(64);
  return {
    kind: o.kind,
    cast,
    words: w,
    html: o.html,
    under: (laid) => (
      <>
        <Puddle cx={PUDDLE.cx} cy={PUDDLE.cy} size={{ rx: PUDDLE.rx, ry: PUDDLE.ry }} />
        {o.under?.()}
        {field(laid).map((b) => (
          <SkyBubble key={b.id} x={b.x} y={b.y} r={b.r} />
        ))}
      </>
    ),
    over: () => (
      <>
        {(o.pops ?? []).map((b, i) => (
          <PopBurst key={b.id} x={b.x} y={b.y} r={b.r} seed={i * 3 + 1} />
        ))}
        {o.onRockBall ? <SkyBubble x={top.x} y={top.y} r={64} /> : null}
        {o.over?.()}
      </>
    ),
  };
}

// --- pages -----------------------------------------------------------------------

const PAGES: PageSpec[] = [];
// No straight speed streaks in the air: his zig-zag is the motion (the kit's
// streaks ran across Rock's face). He leans into the way he is going.
const air = (o: Partial<ShardPose> = {}) => blue({ ...BLUE_AIR, lean: (o.dir ?? -1) * 12, ...o, speed: 0 });

// 0 — cover: one big bubble in the middle; Blue streaking toward it; Drip and Puff (scared) behind
{
  const b = blue({ x: 1330, y: 860, speed: 1, dir: -1, look: "left" });
  PAGES.push({
    kind: "cover",
    cast: [
      drip({ emotion: "scared", look: "right", quiet: true }),
      puff({ x: 520, y: 740, emotion: "scared", flip: false, look: "right", quiet: true }),
      b,
    ],
    under: () => (
      <>
        <Puddle cx={PUDDLE.cx} cy={PUDDLE.cy} size={{ rx: PUDDLE.rx, ry: PUDDLE.ry }} />
        <ZigZag pts={[{ x: 1640, y: 430 }, { x: 1500, y: 620 }, { x: 1580, y: 760 }, mid(b)]} />
        <SkyBubble x={880} y={620} r={150} />
      </>
    ),
    html: (
      <>
        <Lettering lines={["Sorry, Bubble!"]} x={800} y={70} size={160} color="#3b8fe0" />
        <SmallText text="A Little Big World book" x={800} y={290} size={52} />
      </>
    ),
  });
}

// 1 — Drip beside her puddle (proud); Rock
PAGES.push(
  wide(1, [R, drip({ emotion: "proud", look: "camera" })], [{ who: "Drip", text: "This is\nmy puddle.\nIt is a\ncalm puddle.", x: 390, y: 470, size: 72 }]),
);

// 2 — Puff rushes in from the left (excited)
PAGES.push(
  wide(
    2,
    [R, drip({ emotion: "neutral", look: "right" }), puff({ x: 610, y: 740, emotion: "excited", flip: false, look: "down", motion: 1, bank: 8 })],
    [{ who: "Puff", text: "A puddle!\nCan I jump in?", x: 680, y: 430, size: 84 }],
  ),
);

// 3 — Drip (skeptical)
PAGES.push(
  wide(
    3,
    [R, drip({ emotion: "skeptical", look: "right", quiet: true }), puff({ emotion: "happy", look: { x: -0.8, y: 0.4 } })],
    [{ who: "Drip", text: "You are air.\nAir does not\njump in.", x: 360, y: 450, size: 80 }],
  ),
);

// 4 — BLOOP: Puff dives head first into the puddle
PAGES.push(DIVE);

// 5 — (no words) five bubbles rising out of the puddle, one after another
PAGES.push(
  wide(5, [R, drip({ emotion: "amazed", look: "up", quiet: true })], [], {
    under: () => (
      <>
        <Ripples x={OUT_OF_PUDDLE.x} y={PUDDLE.cy} rx={140} ry={28} />
        {IDS.map((id) => {
          const b = place(id, 5);
          return <RiseDashes key={id} x={b.x} y={b.y} r={b.r} />;
        })}
      </>
    ),
  }),
);

// 6 — Puff pops back up out of the puddle (amazed), looking up
PAGES.push(
  wide(
    6,
    [R, drip({ emotion: "amazed", look: "right", quiet: true }), puff({ x: PUDDLE.cx + 20, y: 850, emotion: "amazed", look: "up", flip: false, quiet: true })],
    [{ who: "Puff", text: "What are\nTHOSE?", x: 700, y: 480, size: 96 }],
    {
      over: () => (
        <>
          <FallingDrops x={PUDDLE.cx - 110} y={800} r={80} />
          <FallingDrops x={PUDDLE.cx + 150} y={810} r={70} />
        </>
      ),
    },
  ),
);

// 7 — Drip (excited)
PAGES.push(
  wide(
    7,
    [R, drip({ emotion: "excited", look: "up", arms: "cheer" }), puff({ emotion: "amazed", look: "up", quiet: true })],
    [{ who: "Drip", text: "Bubbles!\nYou made\nbubbles!", x: 300, y: 470, size: 80 }],
  ),
);

// 8 — Puff nose to nose with one bubble (amazed): the puff inside shows clearly
const NOSE = { x: 600, y: 790 };
PAGES.push(
  wide(
    8,
    [R, drip({ emotion: "neutral", look: "right" }), puff({ ...NOSE, emotion: "amazed", look: "left", flip: true })],
    [{ who: "Puff", text: "There is\nair inside.\nThat is ME\nin there!", x: 760, y: 450, size: 70 }],
  ),
);

// 9 — Drip beside the same bubble (proud)
PAGES.push(
  wide(
    9,
    [R, drip({ emotion: "proud", look: "right" }), puff({ ...NOSE, emotion: "happy", look: "left", flip: true })],
    [{ who: "Drip", text: "And water\noutside.\nThat is ME\nout there!", x: 330, y: 455, size: 70 }],
  ),
);

// 10 — Drip and Puff together under the five bubbles (both happy)
PAGES.push(
  wide(10, [R, drip({ emotion: "happy", look: "up" }), puff({ emotion: "happy", look: "up" })], [{ who: "Drip", text: "We made\nfive!", x: 330, y: 480, size: 100 }]),
);

// 11 — Puff (excited), waving up at them
PAGES.push(
  wide(
    11,
    [R, drip({ emotion: "happy", look: "up" }), puff({ emotion: "excited", look: "up", arms: "wave", flip: false })],
    [{ who: "Puff", text: "Hi, Bubble!\nHi, Bubbly!\nHi, other Bubble!", x: 700, y: 450, size: 74 }],
  ),
);

// 12 — Blue streaks in from the right (excited)
{
  const b = air({ look: "upLeft" });
  PAGES.push(
    wide(
      12,
      [R, drip({ emotion: "amazed", look: "right", quiet: true }), puff({ emotion: "amazed", look: "right", flip: false, quiet: true }), b],
      [{ who: "Blue", text: "First! I am first\nto see them!", x: 1110, y: 396, size: 76, tailTo: beside(b, 1) }],
      { under: () => <ZigZag pts={[{ x: 1640, y: 340 }, { x: 1460, y: 620 }, { x: 1560, y: 760 }, mid(b)]} /> },
    ),
  );
}

// 13 — POP: Blue goes straight through a bubble; Drip and Puff (scared)
{
  const d = place("D", 13);
  const b = air({ x: 880, y: 560, lean: -14, look: "left" });
  PAGES.push(
    wide(
      13,
      [R, drip({ emotion: "scared", look: "up", quiet: true }), puff({ emotion: "scared", look: "upRight", flip: false, quiet: true }), b],
      [{ sound: "POP.", x: 1320, y: 340, size: 130, tilt: 8 }],
      { under: () => <ZigZag pts={[{ x: 1640, y: 600 }, { x: 1340, y: 500 }, d, mid(b)]} /> },
    ),
  );
}

// 14 — Blue, looking back at the burst (sad for exactly one page)
{
  const d = place("D", 13);
  PAGES.push(
    wide(
      14,
      [R, drip({ emotion: "scared", look: "upRight", quiet: true }), puff({ emotion: "scared", look: "upRight", flip: false, quiet: true }), blue({ emotion: "sad", look: "upRight", quiet: true, shake: 0.5 })],
      [{ who: "Blue", text: "Sorry,\nbubble!", x: 900, y: 550, size: 100 }],
      { under: () => <FallingDrops x={d.x} y={d.y} r={d.r} /> },
    ),
  );
}

// 15 — Drip (scared), arms up; Blue zig-zagging about
{
  const b = air({ y: 700, dir: 1, look: "left" });
  PAGES.push(
    wide(
      15,
      [R, drip({ emotion: "scared", arms: "cheer", look: "right", quiet: true }), puff({ emotion: "scared", look: "right", flip: false, quiet: true }), b],
      [{ who: "Drip", text: "Blue!\nSlow down!", x: 380, y: 480, size: 96 }],
      { under: () => <ZigZag pts={[{ x: 1500, y: 330 }, { x: 1280, y: 560 }, { x: 1160, y: 330 }, mid(b)]} /> },
    ),
  );
}

// 16 — Blue has bounced off the edge of the page and gone through another one
{
  const bb = place("B", 16);
  const b = air({ dir: 1, look: "upLeft", emotion: "amazed", quiet: true });
  PAGES.push(
    wide(
      16,
      [R, drip({ emotion: "scared", look: "up", quiet: true }), puff({ emotion: "scared", look: "up", flip: false, quiet: true }), b],
      [
        { sound: "POP.", x: 430, y: 312, size: 110, tilt: -8 },
        { who: "Blue", text: "Sorry,\nother bubble!", x: 1215, y: 394, size: 80, tailTo: beside(b, 1) },
      ],
      {
        under: () => (
          <>
            <ZigZag pts={[{ x: 1640, y: 700 }, { x: 72, y: 470 }, bb, { x: 700, y: 640 }, mid(b)]} />
            <BounceTicks x={72} y={470} dir={-1} />
          </>
        ),
      },
    ),
  );
}

// 17 — Puff (scared), Blue (scared) with the zig-zag behind him; two bubbles
{
  const b = air({ emotion: "scared", look: "left", quiet: true });
  PAGES.push(
    wide(
      17,
      [R, drip({ emotion: "scared", look: "right", quiet: true }), puff({ emotion: "scared", look: "right", flip: false, quiet: true }), b],
      [
        { who: "Puff", text: "Stop\nmoving!", x: 420, y: 440, size: 96 },
        { who: "Blue", text: "I can not stop.\nI am Blue.", x: 1238, y: 381, size: 80, tailTo: beside(b, 1) },
      ],
      { under: () => <ZigZag pts={[{ x: 1640, y: 640 }, { x: 1480, y: 860 }, { x: 1300, y: 640 }, mid(b)]} /> },
    ),
  );
}

// 18 — Blue's zig-zag crosses the page through two more: POP. POP.
{
  const a = place("A", 18);
  const e = place("E", 18);
  const b = air({ look: "upLeft", emotion: "amazed", quiet: true });
  PAGES.push(
    wide(
      18,
      [R, drip({ emotion: "scared", look: "up", quiet: true }), puff({ emotion: "scared", look: "up", flip: false, quiet: true }), b],
      [
        { sound: "POP. POP.", x: 400, y: 282, size: 100, tilt: -5 },
        { who: "Blue", text: "Sorry! Sorry!", x: 975, y: 428, size: 88, tailTo: beside(b, -1) },
      ],
      { under: () => <ZigZag pts={[{ x: -40, y: 420 }, a, { x: 600, y: 330 }, e, { x: 1540, y: 520 }, mid(b)]} /> },
    ),
  );
}

// 19–23 — everybody staring at the last bubble; Blue trying to hold still
const stare = (look: { drip: DripPose["look"]; puff: PuffPose["look"]; blue: ShardPose["look"] }, o: { cheeks?: boolean } = {}) => [
  R,
  drip({ emotion: "scared", look: look.drip, quiet: true }),
  puff({ emotion: "scared", look: look.puff, flip: false, quiet: true }),
  blue({ emotion: "scared", look: look.blue, shake: 1, quiet: true }),
];
const AT_MIDDLE = { drip: { x: 1, y: -1 }, puff: { x: 0.5, y: -1 }, blue: "upLeft" } as const;

// 19 — (no words) one bubble left, in the middle of the page
PAGES.push(wide(19, stare(AT_MIDDLE)));

// 20 — Drip (scared), whispering
PAGES.push(wide(20, stare(AT_MIDDLE), [{ who: "Drip", text: "Nobody move.", x: 340, y: 570, size: 72 }]));

// 21 — Puff (scared), cheeks full, holding himself in
{
  const cast = stare(AT_MIDDLE);
  const p = cast[2];
  PAGES.push(
    wide(21, cast, [{ who: "Puff", text: "Nobody\nbreathe.", x: 470, y: 500, size: 84 }], {
      over: () => <FullCheeks m={PUFF.mouth(p.pose as PuffPose)} k={PUFF_AT.scale} />,
    }),
  );
}

// 22 — (no words) the last bubble drifts slowly right, toward Rock; every eye follows it
PAGES.push(
  wide(22, stare({ drip: { x: 1, y: -0.6 }, puff: { x: 1, y: -0.4 }, blue: "upRight" }), [], {
    under: () => <DriftTrail a={C_MID} b={{ x: C_DRIFT.x - 95, y: C_DRIFT.y - 30 }} bow={-50} />,
  }),
);

// 23 — (no words) it settles, very gently, on the top of Rock
PAGES.push(
  // (no trail: straight down above it, a dotted trail read as a balloon string)
  wide(23, stare({ drip: { x: 1, y: -0.4 }, puff: { x: 1, y: -0.1 }, blue: "upRight" }), [], { ballsOver: true }),
);

// 24 — Drip (happy), sagging with relief
PAGES.push(
  wide(
    24,
    [R, drip({ emotion: "happy", look: "camera", lean: -6 }), puff({ emotion: "happy", look: { x: 1, y: -0.1 }, flip: false }), blue({ emotion: "happy", look: "upRight", shake: 0.5 })],
    [{ who: "Drip", text: "Phew.", x: 270, y: 540, size: 100 }],
    { ballsOver: true },
  ),
);

// Rock's bubble: up and to the right of the bubble on his top; the tail goes
// straight down from its bottom edge to his dome, right of that bubble.
const ROCK_SAYS = { x: 1378, y: 462 };
const rockTail = (() => {
  const h = ROCK.hull(R_POSE);
  const x = ROCK_SAYS.x;
  const u = (x - h.cx) / h.rx;
  return { x, y: h.cy - h.ry * Math.sqrt(1 - u * u) + 8 };
})();

// 25 — Rock (neutral), the bubble sitting on top of him
PAGES.push(
  wide(
    25,
    [R, drip({ emotion: "neutral", look: { x: 1, y: -0.4 } }), puff({ emotion: "neutral", look: { x: 1, y: -0.1 }, flip: false }), blue({ emotion: "neutral", look: "upRight", shake: 0.5 })],
    [{ who: "Rock", text: "I have\nan itch.", ...ROCK_SAYS, size: 70, tailTo: rockTail }],
    { ballsOver: true },
  ),
);

// 26 — Drip (scared), Rock (neutral); two bubbles
PAGES.push(
  wide(
    26,
    [R, drip({ emotion: "scared", look: { x: 1, y: -0.4 }, quiet: true }), puff({ emotion: "scared", look: { x: 1, y: -0.1 }, flip: false, quiet: true }), blue({ emotion: "scared", look: "upRight", shake: 1, quiet: true })],
    [
      { who: "Drip", text: "Do NOT\nwiggle!", x: 330, y: 440, size: 100 },
      { who: "Rock", text: "I do not\nwiggle.", ...ROCK_SAYS, size: 70, tailTo: rockTail },
    ],
    { ballsOver: true },
  ),
);

// 27, 28, 29 — the same drawing: watching; the pop; the empty spot
PAGES.push(watching(27), watching(28), watching(29));

// 30 — Rock, large (neutral)
PAGES.push({
  cast: [rock({ x: 820, y: G + 30, scale: 2.3 })],
  words: [{ who: "Rock", text: "Sorry, bubble.", x: 820, y: 300, size: 100 }],
});

// 31 — Puff (sad), Drip (sad)
PAGES.push(
  wide(
    31,
    [R, drip({ emotion: "sad", look: "down", quiet: true }), puff({ emotion: "sad", look: "down", flip: false, quiet: true }), blue({ emotion: "sad", look: "down", shake: 0.5, quiet: true })],
    [{ who: "Puff", text: "They are\nall gone.", x: 620, y: 470, size: 96 }],
  ),
);

// 32 — Blue (sad), for once nearly still, low to the ground
const LOW = { y: G + 60 };
PAGES.push(
  wide(
    32,
    [R, drip({ emotion: "sad", look: "right", quiet: true }), puff({ emotion: "sad", look: "right", flip: false, quiet: true }), blue({ emotion: "sad", look: "left", shake: 0.5, quiet: true, ...LOW })],
    [{ who: "Blue", text: "Sorry, Puff.\nSorry, Drip.", x: 940, y: 610, size: 84 }],
  ),
);

// 33 — Drip (amazed): an idea; she looks at the puddle, then at Puff
{
  const d = drip({ emotion: "amazed", look: { x: 1, y: 0.8 }, quiet: true });
  const t = DRIP.top(d.pose as DripPose);
  PAGES.push(
    wide(
      33,
      [R, d, puff({ emotion: "sad", look: "left", quiet: true }), blue({ emotion: "sad", look: "left", shake: 0.5, quiet: true, ...LOW })],
      [{ who: "Drip", text: "Puff.\nJump in again.", x: 390, y: 470, size: 76 }],
      { over: () => <ExclaimMark x={t.x - 115} y={t.y + 70} size={120} tilt={-12} /> },
    ),
  );
}

// 34 — Puff dives in, as on page 4 (the same drawing)
PAGES.push(DIVE);

// 35 — (no words) the whole sky full of bubbles; everybody looking up (happy)
const UP = (o: { blue?: Partial<ShardPose>; drip?: Partial<DripPose>; puff?: Partial<PuffPose> } = {}) => [
  R,
  drip({ emotion: "happy", look: "up", ...o.drip }),
  puff({ emotion: "happy", look: "up", flip: false, ...o.puff }),
  blue({ emotion: "happy", look: "up", shake: 0.5, ...o.blue }),
];
PAGES.push(lotsPage(35, UP(), []));

// 36 — Blue (excited), shaking with the effort of not moving
PAGES.push(lotsPage(36, UP({ blue: { emotion: "excited", look: "upLeft", shake: 1 } }), [{ who: "Blue", text: "Can I\npop ONE?", x: 980, y: 500, size: 100 }]));

// 37 — Drip (happy)
PAGES.push(lotsPage(37, UP({ drip: { look: "right" }, blue: { emotion: "excited", shake: 1, look: "left" } }), [{ who: "Drip", text: "You can\npop one.", x: 340, y: 480, size: 96 }]));

// 38 — Blue's zig-zag goes through four; Drip and Puff laughing
{
  const b = air({ x: 1300, y: 700, dir: 1, emotion: "excited", look: "camera" });
  const pops: Ball[] = [
    { id: "p1", x: 150, y: 520, r: 50 },
    { id: "p2", x: 400, y: 400, r: 46 },
    { id: "p3", x: 690, y: 560, r: 52 },
    { id: "p4", x: 980, y: 430, r: 48 },
  ];
  const ZAG = [{ x: -40, y: 380 }, ...pops, mid(b)];
  PAGES.push(
    lotsPage(
      38,
      [R, drip({ emotion: "excited", look: "up", arms: "cheer" }), puff({ emotion: "excited", look: "up", arms: "cheer", flip: false }), b],
      [
        { sound: "POP. POP. POP. POP.", x: 520, y: 230, size: 72, tilt: -3 },
        { who: "Blue", text: "Sorry! Sorry!\nSorry! Sorry!", x: 1250, y: 265, size: 70 },
      ],
      { pops, path: ZAG, under: () => <ZigZag pts={ZAG} /> },
    ),
  );
}

// 39 — end page: bubbles everywhere; Blue a happy streak; Drip and Puff dancing; a bubble on Rock (happy)
{
  const b = air({ x: 900, y: 620, emotion: "happy", look: "camera" });
  PAGES.push(
    lotsPage(
      39,
      [
        rock({ emotion: "happy" }),
        drip({ emotion: "happy", look: "camera", arms: "cheer", lean: -10 }),
        puff({ emotion: "happy", look: "camera", arms: "cheer", flip: false, bank: 10 }),
        b,
      ],
      [],
      {
        kind: "end",
        onRockBall: true,
        path: [{ x: 1640, y: 260 }, { x: 1420, y: 520 }, { x: 1260, y: 300 }, mid(b)],
        under: () => <ZigZag pts={[{ x: 1640, y: 260 }, { x: 1420, y: 520 }, { x: 1260, y: 300 }, mid(b)]} />,
        html: <SmallText text="The End" x={800} y={1100} size={72} />,
      },
    ),
  );
}

export const BOOK = makeBook({ slug: "sorry-bubble", title: "Sorry, Bubble!", pages: PAGES });

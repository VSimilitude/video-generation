import React from "react";
import {
  BLUE,
  DRIP,
  ExclaimMark,
  PageSvg,
  GROUND_Y as G,
  PUFF,
  Puddle,
  ROCK,
  SmallText,
  bookJsonOf,
  makeBook,
  type BookDef,
  on,
  rectsOverlap,
  soundRect,
  type CastAdapter,
  type CastEntry,
  type DripPose,
  type LaidBubble,
  type PageSpec,
  type PuffPose,
  type Pt,
  type Rect,
  type RockPose,
  type ShardPose,
  type SoundSpec,
  type Word,
} from "../lib";
import { BounceTicks, DiveBackEnd, DiveSplash, DriftTrail, FallingDrops, FullCheeks, PopBurst, RiseDashes, Ripples, ShakeSide, SkyBubble, SoundB, SplashCrown, Tear, TitleB, Wisp, ZigZag } from "./props";

// "Sorry, Bubble!" — Little Big World book 10. Words and staging:
// manuscript.md beside this file (the source of truth). Page N of the
// composition is page N.
//
// The set: Drip's soapy puddle on the ground left of centre (foam round its
// edge on every page that shows it) with Puff hovering over it and Drip just
// right of it, Blue next, Rock at the right (PUDDLE / DRIP_AT / ROCK_AT: the
// same spot and size on every wide page). Left to right Puff, Drip, Blue,
// Rock, so on every two-bubble page the first speaker is on the left. The
// sky above them is where the bubbles float. Close-ups (7, 19, 21, 23, 25,
// 30, and Blue on 13 and 33) leave the set.
//
// The bubbles are the clock. `sky(page)` is the ONE place that says which
// bubbles are in the air on a wide page: five named bubbles (A–E) with a
// home each, a little drift page to page, and the page each one pops (POPS).
// The count it gives is asserted against COUNT on every page, and COUNT is
// checked against the manuscript's third column when the book data is built
// (the render step), so a wrong count stops the render. Close-ups draw their
// bubbles by hand and assert the count with `closeCount`.

const PUDDLE = { cx: 340, cy: G + 16, rx: 165, ry: 38 };
const DRIP_AT = { x: 640, y: G, scale: 0.95 };
const ROCK_AT = { x: 1330, y: G, scale: 0.92 };
const PUFF_AT = { x: 330, y: 800, scale: 0.9 };
const BLUE_AT = { x: 905, y: G + 10, scale: 1.0 };
/** Blue in the air, mid zig-zag (feet point). */
const BLUE_AIR = { x: 900, y: 720 };

/** Bubble tints: the three blue-ish speakers apart at a glance (book-only overrides). */
const TINT = { blue: "#9ccbf2", puff: "#d0f3d9" };

// --- the bubble count ----------------------------------------------------------

/** The manuscript's third column, page by page. */
const COUNT: (number | "lots")[] = [
  1, 0, 0, 0, 0, 5, 5, 5, 5, 5, 5, 5, 4, 4, 4, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0,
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

/** A close-up draws its own bubbles: check it drew the right number. */
function closeCount(page: number, n: number) {
  if (COUNT[page] !== n) throw new Error(`sorry-bubble p${page}: ${n} bubbles drawn, the manuscript says ${COUNT[page]}`);
}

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
const POPS: Record<Id, number> = { D: 12, B: 15, A: 17, E: 17, C: 28 };
const BORN = 5;

/** Page 5: a wobbly column rising out of the puddle, first out = highest. */
const RISING: Record<Id, { x: number; y: number }> = {
  A: { x: 470, y: 150 },
  B: { x: 330, y: 300 },
  C: { x: 480, y: 460 },
  D: { x: 330, y: 610 },
  E: { x: 430, y: 760 },
};

const R_POSE = { ...ROCK_AT, emotion: "neutral", quiet: true } as RockPose;
/** A bubble of radius r sitting on Rock's dome, a little left of his top. */
const onRockOf = (pose: RockPose, r: number, k = 0.25) => {
  const h = ROCK.hull(pose);
  const x = h.cx - h.rx * (pose === R_POSE ? 0.42 : k);
  const u = (x - h.cx) / h.rx;
  return { x, y: h.cy - h.ry * Math.sqrt(1 - u * u) - r + 10 * pose.scale };
};
const onRock = (r: number) => onRockOf(R_POSE, r);

/** A point on Rock's outline at `deg` (0 = right, -90 = top): where his tails end, beside his face. */
const rockEdge = (pose: RockPose, deg: number): Pt => {
  const h = ROCK.hull(pose);
  const a = (deg * Math.PI) / 180;
  return { x: h.cx + Math.cos(a) * h.rx, y: h.cy + Math.sin(a) * h.ry };
};

/** C's own journey: down beside Drip (8), the middle (17–21), toward Rock (22), on Rock (23+). */
const C_LOW = { x: 480, y: 590 };
const C_MID = { x: 800, y: 400 };
const C_DRIFT = { x: 1080, y: 500 };

function place(id: Id, page: number): Ball {
  const h = HOME[id];
  const k = IDS.indexOf(id);
  if (page === BORN) return { ...h, ...RISING[id] };
  if (id === "C") {
    if (page === 8) return { ...h, ...C_LOW };
    if (page >= 18 && page <= 21) return { ...h, ...C_MID };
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
 * The full sky (36–40): a jittered field of bubbles big and small right
 * across the page, kept off speech bubbles, sound words, faces and `avoid`.
 */
function lotsOf(page: number, avoid: Rect[], path: { x: number; y: number }[] = [], seed = page === 39 ? 17 : 3): Ball[] {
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
const drip = (o: Partial<DripPose> = {}): CastEntry => on(DRIP, { ...DRIP_AT, emotion: "happy", look: "left", ...o } as DripPose);
/** Puff faces right (toward Drip); a solid outline keeps his shape on the cream paper. */
const puff = (o: Partial<PuffPose> = {}): CastEntry =>
  on(PUFF, { ...PUFF_AT, emotion: "happy", look: "right", opacity: 0.95, outline: 0.9, ...o } as PuffPose, { tint: TINT.puff });
/**
 * Blue on the wide set shakes on his RIGHT side only: his left-hand lines
 * fell across Drip's arm and hand beside him (and Rock leaves no room to
 * move him right). The kit's own lines are turned off and the right half is
 * drawn here, on the ellipse the kit draws them round (its hull is 100 x 90
 * local units centred 20 above the adapter hull's centre).
 */
const BLUE_SET: CastAdapter<ShardPose> = {
  ...BLUE,
  Draw: ({ pose, speaking }) => {
    const h = BLUE.hull(pose);
    const k = h.rx / 98;
    return (
      <>
        {pose.shake ? (
          <PageSvg>
            <ShakeSide cx={h.cx} cy={h.cy + 20 * k} rx={100 * k} ry={90 * k} side={1} pairs={2} width={Math.max(5, 8 * pose.scale)} />
          </PageSvg>
        ) : null}
        <BLUE.Draw pose={{ ...pose, shake: 0 }} speaking={speaking} />
      </>
    );
  },
};
const blue = (o: Partial<ShardPose> = {}): CastEntry => on(BLUE_SET, { ...BLUE_AT, emotion: "excited", look: "left", ...o } as ShardPose, { tint: TINT.blue });

const R = rock();

// --- speech bubbles ----------------------------------------------------------------
//
// The kit aims every tail beside the speaker's mouth; each bubble sits BESIDE
// its speaker (just outside the body box) at face height. Where the set has
// no side room, the page is a closer two-shot (or drops a character who is
// not in the line), keeping the set order Puff, Drip, Blue, Rock.

const SAFE = { x0: 64, x1: 1536 };
const bW = (t: string, s: number) => Math.max(...t.split("\n").map((l) => l.length)) * s * 0.6 + s * 1.24;
const bH = (t: string, s: number) => t.split("\n").length * s * 1.14 + s * 0.92;
/** A bubble just outside `e`'s body box on `side`, its bottom `dy` px below the face centre. */
function by(e: CastEntry, side: 1 | -1, text: string, size: number, dy = 0, o: Partial<Word> = {}): Word {
  const c = e.adapter.face!(e.pose)!.c;
  const b = e.adapter.body(e.pose);
  const w = bW(text, size);
  const edge = side > 0 ? b.x1 + 8 : b.x0 - 8;
  const x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, edge + (side * w) / 2));
  return { who: e.id, text, x, y: c.y + dy - bH(text, size) / 2, size, ...o } as Word;
}
/** A closer shot's own puddle (the set's, nearer the camera). */
const puddleAt = (cx: number, rx = 215) => () => <Puddle cx={cx} cy={G + 22} size={{ rx, ry: rx * 0.23 }} foam />;
/** The puddle where it always is: just left of Drip, as on the set (316 px x her scale left of her, 174 px x scale across). */
const puddleBy = (d: CastEntry) => puddleAt(d.pose.x - (316 * d.pose.scale), 174 * d.pose.scale);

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

const PUDDLE_EL = <Puddle cx={PUDDLE.cx} cy={PUDDLE.cy} size={{ rx: PUDDLE.rx, ry: PUDDLE.ry }} foam />;

/** A wide page: the set, the sky for `page`, the cast and words. */
function wide(page: number, cast: CastEntry[], w: Word[] = [], x: Extra = {}): PageSpec {
  const { alive, popping } = sky(page);
  const balls = (laid: LaidBubble[]) => {
    checkClear(page, laid, soundsOf(w), alive);
    return (
      <>
        {alive.map((b) => (
          <SkyBubble key={b.id} x={b.x} y={b.y} r={b.r} puff={page === 8 ? 1.5 : 1} />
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
        {x.puddle === false ? null : PUDDLE_EL}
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
 * little above his middle, so a short fat tail comes to the side of his
 * face instead of resting on his head.
 */
/** A point on Puff's outline at `deg` (0 = right, -90 = top): a close-up's tail ends beside his face, not on his curl. */
const puffEdge = (pose: PuffPose, deg: number): Pt => {
  const h = PUFF.hull(pose);
  const a = (deg * Math.PI) / 180;
  return { x: h.cx + Math.cos(a) * h.rx, y: h.cy + Math.sin(a) * h.ry };
};

const beside = (e: CastEntry, side: 1 | -1) => {
  const h = BLUE.hull(e.pose as ShardPose);
  return { x: h.cx + side * (h.rx + 12), y: h.cy - h.ry * 0.3 };
};

/**
 * A tail tip right by the speaker's mouth: walk out from the mouth toward
 * `toward` (the bubble's near corner) to where it leaves the body outline,
 * so a short tail lands beside the mouth instead of on a far edge.
 */
const edgeToward = (e: CastEntry, toward: Pt, pad = 6): Pt => {
  const m = e.adapter.mouth(e.pose);
  const h = e.adapter.hull(e.pose);
  const dx = toward.x - m.x;
  const dy = toward.y - m.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const rx = h.rx + pad;
  const ry = h.ry + pad;
  // |((m + t u) - c) / r| = 1, t > 0
  const px = (m.x - h.cx) / rx;
  const py = (m.y - h.cy) / ry;
  const qx = ux / rx;
  const qy = uy / ry;
  const a = qx * qx + qy * qy;
  const b = 2 * (px * qx + py * qy);
  const c = px * px + py * py - 1;
  const t = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
  return { x: m.x + ux * t, y: m.y + uy * t };
};

// --- the dive (4 and 35: one drawing, Drip's face changes) -----------------------

/**
 * Puff going in head first (DiveBackEnd): his round back end, curl and two
 * kicking arms up out of the soapy water, a crown of splash round him and
 * drops flying. His face is under water: the one staged exception to the
 * eyes rule, so the silhouette carries it (his colour, outline, curl, arms).
 */
// A closer shot than the set (about 1.9x), so his outline, curl and hands read on a phone.
const DIVE_PUDDLE = { cx: 560, cy: G + 70, rx: 330, ry: 74 };
const DIVE_AT = { x: DIVE_PUDDLE.cx, waterY: DIVE_PUDDLE.cy - 8, s: 3.0 };
const dive = (page: 4 | 35, dripEmotion: DripPose["emotion"]): PageSpec =>
  close(
    page,
    [drip({ x: 1230, y: G + 90, scale: 1.75, emotion: dripEmotion, look: "left", quiet: dripEmotion !== "excited", arms: dripEmotion === "excited" ? "cheer" : undefined })],
    [{ sound: "BLOOP.", x: 640, y: 280, size: 170, tilt: -6, ring: 2.5 }],
    [],
    {
      ground: true,
      under: () => <Puddle cx={DIVE_PUDDLE.cx} cy={DIVE_PUDDLE.cy} size={{ rx: DIVE_PUDDLE.rx, ry: DIVE_PUDDLE.ry }} foam={1.4} />,
      over: () => (
        <>
          <DiveBackEnd x={DIVE_AT.x} waterY={DIVE_AT.waterY} s={DIVE_AT.s} />
          <SplashCrown x={DIVE_AT.x} y={DIVE_AT.waterY + 6} w={560} h={70} />
          <DiveSplash x={DIVE_AT.x} y={DIVE_AT.waterY - 20} s={1.7} gap={150} />
        </>
      ),
    },
  );

// --- 27, 28, 29: one drawing ------------------------------------------------------

const WATCH = {
  drip: (emotion: DripPose["emotion"]) => drip({ emotion, look: { x: 1, y: -0.4 }, quiet: true }),
  puff: (emotion: PuffPose["emotion"]) => puff({ emotion, look: { x: 1, y: -0.3 }, quiet: true }),
  blue: (emotion: ShardPose["emotion"]) => blue({ emotion, look: "upRight", shake: 1, quiet: true }),
};
const watching = (page: 27 | 28 | 29): PageSpec => {
  const emo = page === 29 ? "amazed" : "scared";
  const top = onRock(HOME.C.r);
  return wide(
    page,
    [R, WATCH.drip(emo), WATCH.puff(emo), WATCH.blue(emo)],
    page === 28 ? [{ sound: "pop.", x: top.x + 170, y: top.y - 90, size: 64, tilt: 6, ring: 4 }] : [],
    {
      ballsOver: true,
      over: page === 29 ? () => <Wisp x={top.x} y={top.y + HOME.C.r - 14} s={1.6} /> : undefined,
    },
  );
};

// --- "lots" pages ---------------------------------------------------------------

/** A page full of bubbles; `pops` = burst centres (a zig-zag goes through them). */
function lotsPage(
  page: number,
  cast: CastEntry[],
  w: Word[],
  o: { path?: { x: number; y: number }[]; pops?: Ball[]; under?: () => React.ReactNode; over?: () => React.ReactNode; kind?: PageSpec["kind"]; html?: React.ReactNode; onRockBall?: boolean } = {},
): PageSpec {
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
        {PUDDLE_EL}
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

// --- close-ups ---------------------------------------------------------------------

/** A close-up: no set, its own bubbles (count asserted), no ground band unless asked. */
function close(page: number, cast: CastEntry[], w: Word[], balls: (Ball & { puff?: number })[], o: { under?: () => React.ReactNode; over?: () => React.ReactNode; ground?: boolean; ballsOver?: boolean } = {}): PageSpec {
  closeCount(page, balls.length);
  const draw = (laid: LaidBubble[]) => {
    checkClear(page, laid, soundsOf(w), balls);
    return balls.map((b) => <SkyBubble key={b.id} x={b.x} y={b.y} r={b.r} puff={b.puff} />);
  };
  return {
    cast,
    words: w,
    ground: o.ground ?? false,
    under: (laid) => (
      <>
        {o.under?.()}
        {o.ballsOver ? null : draw(laid)}
      </>
    ),
    over: (laid) => (
      <>
        {o.ballsOver ? draw(laid) : null}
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

// 0 — cover: title large and central; one big bubble; Blue streaking toward it; Drip and Puff (scared) behind
{
  const b = blue({ x: 1330, y: 960, speed: 1, dir: -1, look: "left" });
  PAGES.push({
    kind: "cover",
    cast: [
      drip({ x: 560, emotion: "scared", look: "right", quiet: true }),
      puff({ x: 300, y: 800, emotion: "scared", look: "right", quiet: true }),
      b,
    ],
    under: () => (
      <>
        {PUDDLE_EL}
        <ZigZag pts={[{ x: 1640, y: 560 }, { x: 1500, y: 760 }, { x: 1580, y: 860 }, mid(b)]} />
        <SkyBubble x={900} y={800} r={130} puff={1.3} />
      </>
    ),
    html: (
      <>
        <TitleB text="Sorry, Bubble!" x={800} y={250} size={215} color="#1f7fd6" ring={9} />
        <SmallText text="A Little Big World book" x={800} y={555} size={58} />
      </>
    ),
  });
}

// 1 — Drip beside her soapy puddle (proud); Rock
PAGES.push(
  (() => {
    // a little closer: Drip and her puddle, Rock at the right edge
    const d = drip({ x: 900, scale: 1.3, emotion: "proud", look: "camera" });
    return wide(1, [rock({ x: 1440, scale: 1.2 }), d], [by(d, -1, "This is\nmy puddle.\nIt is a\nsoapy\npuddle.", 76, 20)], {
      puddle: false,
      under: puddleBy(d),
    });
  })(),
);

// 2 — Puff rushes in from the left (excited); a little closer
const P2 = puff({ x: 460, y: 640, scale: 1.2, emotion: "excited", look: "right", motion: 1, bank: 8 });
const D2 = drip({ x: 1350, scale: 1.25, emotion: "neutral", look: "left" });
PAGES.push(
  wide(
    2,
    [P2, D2],
    [by(P2, 1, "A puddle!\nCan I\njump in?", 76, 20)],
    { puddle: false, under: puddleBy(D2) },
  ),
);

// 3 — Drip (skeptical); the whole set (her words up at her right, over Rock's head)
const P3 = drip({ emotion: "skeptical", look: "left", quiet: true });
/**
 * A bubble at Drip's right on the set, its bottom just above Rock's and
 * Blue's heads. That is above her eye line, so the kit would end the tail on
 * her shoulder; the tail is hand-aimed (`cheekTail`) down to her cheek.
 */
const OVER_SET = -65;
/** Just outside Drip's outline on `side`, at her mouth's height (her cheek). */
const cheekTail = (e: CastEntry, side: 1 | -1, pad = 14): Partial<Word> => {
  const d = e.pose as DripPose;
  const m = DRIP.mouth(d);
  const h = DRIP.hull(d);
  const u = Math.max(-1, Math.min(1, (m.y - 6 - h.cy) / h.ry));
  return { tailTo: { x: Math.round(h.cx + side * (h.rx * Math.sqrt(1 - u * u) + pad)), y: Math.round(m.y - 6) } } as Partial<Word>;
};
PAGES.push(
  wide(
    3,
    [R, P3, puff({ emotion: "happy", look: "right" })],
    [by(P3, 1, "You are air.\nAir does not\njump in.", 84, OVER_SET, cheekTail(P3, 1))],
  ),
);

// 4 — BLOOP: Puff dives head first into the puddle; Drip (amazed)
PAGES.push(dive(4, "amazed"));

// 5 — (no words) five bubbles rising out of the puddle, one after another
PAGES.push(
  wide(5, [R, drip({ emotion: "amazed", look: "upLeft", quiet: true })], [], {
    under: () => (
      <>
        <Ripples x={PUDDLE.cx + 20} y={PUDDLE.cy} rx={140} ry={28} />
        {IDS.map((id) => {
          const b = place(id, 5);
          return <RiseDashes key={id} x={b.x} y={b.y} r={b.r} />;
        })}
      </>
    ),
  }),
);

// a closer two-shot: Puff up out of the puddle at the left, Drip at the right
const P6 = [puff({ x: 650, y: 850, scale: 1.0, emotion: "amazed", look: "up", quiet: true }), drip({ x: 950, scale: 1.0, emotion: "excited", look: "up" })];
// 6 — Puff pops back up out of the puddle (amazed), looking up; Drip (excited); Puff first
PAGES.push(
  wide(
    6,
    P6,
    [
      // short tails: the bubbles sit down close, each tail lands beside the speaker's mouth
      by(P6[0], -1, "What are\nTHOSE?", 76, 20),
      by(P6[1], 1, "Bubbles!\nYou made\nbubbles!", 76),
    ],
    {
      over: () => (
        <>
          <FallingDrops x={650 - 130} y={780} r={80} />
          <FallingDrops x={650 + 140} y={790} r={70} />
        </>
      ),
      puddle: false,
      under: puddleBy(P6[1]),
    },
  ),
);

// 7 — close-up: Puff nose to nose with one bubble (amazed); the puff of air inside shows clearly
const P7 = { ...PUFF_AT, x: 860, y: 800, scale: 2.0, emotion: "amazed", look: "right", quiet: true, opacity: 0.95, outline: 0.9 } as PuffPose;
PAGES.push(
  close(
    7,
    [on(PUFF, P7, { tint: TINT.puff })],
    [by(on(PUFF, P7, { tint: TINT.puff }), -1, "There is\nair inside.\nThat is ME\nin there!", 76, 40)],
    [
      { id: "C", x: 1345, y: 600, r: 225, puff: 2.2 },
      // the other four, small and far off in the sky behind
      { id: "A", x: 560, y: 150, r: 34 },
      { id: "B", x: 900, y: 110, r: 30 },
      { id: "D", x: 1430, y: 170, r: 38 },
      { id: "E", x: 1520, y: 250, r: 28 },
    ],
  ),
);

// 8 — Drip beside the same bubble (proud); Rock out of this shot
const P8 = drip({ emotion: "proud", look: "upLeft" });
PAGES.push(
  wide(
    8,
    [R, puff({ emotion: "happy", look: "upRight" }), P8],
    [by(P8, 1, "And water\noutside.\nThat is ME\nout there!", 76, OVER_SET, cheekTail(P8, 1))],
  ),
);

// 9 — Drip and Puff together under the five bubbles (both happy)
PAGES.push(
  (() => {
    const d = drip({ emotion: "happy", look: "up" });
    return wide(9, [R, puff({ emotion: "happy", look: "up" }), d], [by(d, 1, "We made\nfive!", 104, OVER_SET, cheekTail(d, 1))]);
  })(),
);

// 10 — Puff (excited), waving up at them; a closer two-shot
const P10 = puff({ x: 730, y: 700, scale: 1.2, emotion: "excited", look: "up", arms: "wave" });
const D10 = drip({ x: 1150, scale: 1.1, emotion: "happy", look: "up" });
PAGES.push(
  wide(
    10,
    [P10, D10],
    [by(P10, -1, "Hi, me!\nHi, me!\nHi, other\nme!", 76, 20)],
    { puddle: false, under: puddleBy(D10) },
  ),
);

// 11 — Blue streaks in from the right (excited)
{
  const b = air({ y: 760, look: "upLeft" });
  PAGES.push(
    wide(
      11,
      [R, drip({ emotion: "amazed", look: "right", quiet: true }), puff({ emotion: "amazed", look: "right", quiet: true }), b],
      [by(b, -1, "First! I am\nfirst to\nsee them!", 76, 40)],
      { under: () => <ZigZag pts={[{ x: 1640, y: 360 }, { x: 1470, y: 640 }, { x: 1560, y: 760 }, mid(b)]} /> },
    ),
  );
}

// 12 — POP: Blue goes straight through a bubble; Drip and Puff (scared)
{
  const d = place("D", 12);
  const b = air({ x: 900, y: 560, lean: -14, look: "left" });
  PAGES.push(
    wide(
      12,
      [R, drip({ emotion: "scared", look: "upRight", quiet: true }), puff({ emotion: "scared", look: "upRight", quiet: true }), b],
      // POP. beside the burst, clear of his zig-zag
      [{ sound: "POP.", x: 1415, y: 330, size: 92, tilt: 8 }],
      { under: () => <ZigZag pts={[{ x: 1640, y: 600 }, { x: 1340, y: 500 }, d, mid(b)]} /> },
    ),
  );
}

// 13 — close-up: Blue, looking back up at the burst (sad, briefly): a tear, eyes down-turned
{
  const d = place("D", 12);
  const pose = { x: 870, y: 1080, scale: 2.6, emotion: "sad", look: "upRight", quiet: true, lean: 6 } as ShardPose;
  const b = blue(pose);
  const h = BLUE.hull(pose);
  PAGES.push(
    close(
      13,
      [b],
      [{ who: "Blue", text: "Sorry,\nbubble!", x: 330, y: 440, size: 100 }],
      // the four left, far off behind him
      [
        { id: "A", x: 520, y: 140, r: 40 },
        { id: "B", x: 880, y: 110, r: 36 },
        { id: "C", x: 1500, y: 640, r: 48 },
        { id: "E", x: 1450, y: 140, r: 40 },
      ],
      { over: () => <><FallingDrops x={d.x + 80} y={d.y + 40} r={70} /><Tear x={h.cx - h.rx * 0.3} y={h.cy - h.ry * 0.12} s={2.2} /></> },
    ),
  );
}

// 14 — Drip (scared), arms up; Blue zig-zagging about; Puff in his place on the set (as on 12 and 15)
{
  const b = air({ x: 1040, y: 760, dir: 1, look: "left" });
  const P14 = drip({ emotion: "scared", look: "right", quiet: true, arms: "cheer" });
  const p = puff({ emotion: "scared", look: "upRight", quiet: true });
  // Her words above her and to her left, clear of Puff's head (just right of
  // his body box) and just above her tip; the tail comes down her left side to
  // just under her eye line (her cheek at mouth height would be a long tail).
  const size = 84;
  const text = "Blue!\nSlow\ndown!";
  const x0 = p.adapter.body(p.pose).x1 + 10;
  const bottom = P14.adapter.body(P14.pose).y0 - 8;
  const h = DRIP.hull(P14.pose as DripPose);
  const eyeY = DRIP.face!(P14.pose as DripPose)!.c.y;
  const words: Word[] = [
    { who: "Drip", text, x: x0 + bW(text, size) / 2, y: bottom - bH(text, size) / 2, size, tailTo: { x: Math.round(h.cx - h.rx - 14), y: Math.round(eyeY) } } as Word,
  ];
  PAGES.push(
    wide(14, [R, P14, p, b], words, {
      under: () => <ZigZag pts={[{ x: 1500, y: 330 }, { x: 1300, y: 600 }, { x: 1180, y: 380 }, mid(b)]} />,
    }),
  );
}
// 15 — Blue has bounced off the edge of the page and gone through another one
{
  const bb = place("B", 15);
  const b = air({ y: 700, dir: 1, look: "upLeft", emotion: "amazed", quiet: true });
  PAGES.push(
    wide(
      15,
      [R, drip({ emotion: "scared", look: "up", quiet: true }), puff({ emotion: "scared", look: "up", quiet: true }), b],
      [
        // POP. inside the V of his zig-zag under the burst, clear of the lines
        { sound: "POP.", x: 495, y: 400, size: 104, tilt: -8 },
        by(b, 1, "Sorry,\nother\nbubble!", 76, 60),
      ],
      {
        under: () => (
          <>
            <ZigZag pts={[{ x: 1640, y: 760 }, { x: 72, y: 600 }, bb, { x: 760, y: 560 }, mid(b)]} />
            <BounceTicks x={72} y={600} dir={-1} />
          </>
        ),
      },
    ),
  );
}

// 16 — Puff (scared), Blue (scared) with the zig-zag behind him; Puff first
{
  // a two-shot: Puff and Blue, his zig-zag behind him low on the right
  const b = air({ y: 760, emotion: "scared", look: "left", quiet: true });
  const p = puff({ x: 640, y: 700, scale: 1.0, emotion: "scared", look: "right", quiet: true });
  PAGES.push(
    wide(
      16,
      [p, b],
      // one row, level tops: Puff's question (left) reads first
      (() => {
        const q = by(p, -1, "Stop\nmoving!", 84, 20) as Word & { y: number };
        const top = q.y - bH("Stop\nmoving!", 84) / 2;
        const a = by(b, 1, "I can not\nstop.\nI am Blue.", 76, 0) as Word & { y: number };
        return [q, { ...a, y: top + bH("I can not\nstop.\nI am Blue.", 76) / 2 } as Word];
      })(),
      { puddle: false, under: () => <>{puddleAt(640, 200)()}<ZigZag pts={[{ x: 1640, y: 980 }, { x: 1480, y: 820 }, { x: 1300, y: 960 }, mid(b)]} /></> },
    ),
  );
}

// 17 — Blue's zig-zag crosses the page through two more: POP. POP.
{
  const a = place("A", 17);
  const e = place("E", 17);
  const b = air({ look: "upLeft", emotion: "amazed", quiet: true });
  PAGES.push(
    wide(
      17,
      [R, drip({ emotion: "scared", look: "up", quiet: true }), puff({ emotion: "scared", look: "up", quiet: true }), b],
      [
        { sound: "POP. POP.", x: 1150, y: 340, size: 100, tilt: -5 },
        by(b, -1, "Sorry!\nSorry!", 88, 80),
      ],
      { under: () => <ZigZag pts={[{ x: -40, y: 420 }, a, { x: 620, y: 330 }, e, { x: 1540, y: 540 }, mid(b)]} /> },
    ),
  );
}

// 18 — (no words) one bubble left, in the middle; everybody staring; Blue trying to hold still
const stare = (look: { drip: DripPose["look"]; puff: PuffPose["look"]; blue: ShardPose["look"] }) => [
  R,
  drip({ emotion: "scared", look: look.drip, quiet: true }),
  puff({ emotion: "scared", look: look.puff, quiet: true }),
  blue({ emotion: "scared", look: look.blue, shake: 1, quiet: true }),
];
const AT_MIDDLE = { drip: { x: 0.6, y: -1 }, puff: { x: 1, y: -0.8 }, blue: "upLeft" } as const;
PAGES.push(wide(18, stare(AT_MIDDLE)));

// 19 — close-up: Puff (scared) beside the last bubble, the puff of air inside clear to see
const P19 = { ...PUFF_AT, x: 1250, y: 820, scale: 2.3, flip: true, emotion: "scared", look: "left", quiet: true, opacity: 0.95, outline: 0.9 } as PuffPose;
PAGES.push(
  close(
    19,
    [on(PUFF, P19, { tint: TINT.puff })],
    [by(on(PUFF, P19, { tint: TINT.puff }), -1, "That is\nthe last me!", 88, 120)],
    [{ id: "C", x: 470, y: 380, r: 230, puff: 2.2 }],
  ),
);

// 20 — closer on Drip (scared), whispering, the last bubble right above her
// (a close-up, like 19 and 21 either side of it)
{
  const d = drip({ x: 1000, scale: 1.9, emotion: "scared", arms: "rest", look: { x: 0.1, y: -1 }, quiet: true });
  PAGES.push(
    close(20, [d], [by(d, -1, "Nobody\nmove.", 88, 40)], [{ id: "C", x: 1040, y: 220, r: 130, puff: 1.6 }], {
      ground: true,
      under: puddleBy(d),
    }),
  );
}

// 21 — close-up: Puff (scared), cheeks plainly puffed out, holding himself in
{
  const pose = { x: 950, y: 720, scale: 2.6, emotion: "scared", look: { x: 0.6, y: -0.6 }, quiet: true, swell: 1, opacity: 0.95, outline: 0.9 } as PuffPose;
  PAGES.push(
    close(
      21,
      [on(PUFF, pose, { tint: TINT.puff })],
      [by(on(PUFF, pose, { tint: TINT.puff }), -1, "Nobody\nbreathe.", 88, 40)],
      [{ id: "C", x: 1380, y: 220, r: 110 }],
      { over: () => <FullCheeks m={PUFF.mouth(pose)} k={pose.scale} /> },
    ),
  );
}

// 22 — (no words) the last bubble drifts slowly right, toward Rock; every eye follows it
PAGES.push(
  wide(22, stare({ drip: { x: 1, y: -0.6 }, puff: { x: 1, y: -0.5 }, blue: "upRight" }), [], {
    under: () => <DriftTrail a={C_MID} b={{ x: C_DRIFT.x - 95, y: C_DRIFT.y - 30 }} bow={-50} />,
  }),
);

// 23 — (no words) close-up on Rock's top: the bubble comes down and settles, very gently, on him
{
  const big = { ...R_POSE, x: 800, y: 1560, scale: 3.4 } as RockPose;
  const r = 230;
  const at = onRockOf(big, r);
  PAGES.push(
    close(23, [rock(big)], [], [{ id: "C", x: at.x, y: at.y, r, puff: 2.2 }], {
      ballsOver: true,
      over: () => (
        // soft "settling" marks: two little arcs either side of where it touches
        <g stroke="#5fa6da" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7}>
          <path d={`M ${at.x - r - 40} ${at.y + r * 0.75} q 20 22 48 26`} />
          <path d={`M ${at.x + r + 40} ${at.y + r * 0.75} q -20 22 -48 26`} />
          <path d={`M ${at.x - r - 90} ${at.y + r * 0.62} q 24 30 62 38`} />
          <path d={`M ${at.x + r + 90} ${at.y + r * 0.62} q -24 30 -62 38`} />
        </g>
      ),
    }),
  );
}

// 24 — Drip (happy), sagging with relief: a two-shot of her and Rock, the
// bubble on him (the same framing as 26; just right of his top, so his words on 26 sit on the dome at his left)
const TWO_ROCK = { ...R_POSE, x: 1400, scale: 1.2 } as RockPose;
const twoShotBall = () => {
  const r = Math.round((HOME.C.r * TWO_ROCK.scale) / ROCK_AT.scale);
  const at = onRockOf(TWO_ROCK, r, -0.1);
  return { id: "C", x: at.x, y: at.y, r, puff: 1.4 };
};
{
  const d = drip({ x: 230, scale: 1.0, emotion: "happy", arms: "rest", look: { x: 1, y: -0.4 }, lean: -8 });
  PAGES.push(close(24, [rock(TWO_ROCK), d], [by(d, 1, "Phew.", 100, 10)], [twoShotBall()], { ground: true, ballsOver: true }));
}

// 25 and 30 — Rock, large: the same framing (25 with the bubble on him, 30 without)
const BIG_ROCK = { ...R_POSE, x: 560, y: G + 60, scale: 1.7 } as RockPose;
/** Rock alone or in a two-shot, `closeUp`: only his face is his body, his tails aim at an ellipse round it. */
const cu = (p: RockPose) => ({ ...p, closeUp: true }) as RockPose;
/**
 * Rock's words on his empty dome, up and to `side` of his face: the bubble's
 * near edge just outside his face box, its bottom a little under his eyes,
 * so the kit's tail is short and ends on the dome beside that cheek.
 */
function rockWords(pose: RockPose, side: 1 | -1, text: string, size: number): Word {
  const b = ROCK.body(pose);
  const c = ROCK.face!(pose)!.c;
  const w = Math.max(...text.split("\n").map((l) => l.length)) * size * 0.52 + size * 1.24;
  const x = Math.max(SAFE.x0 + w / 2, Math.min(SAFE.x1 - w / 2, side > 0 ? b.x1 + 10 + w / 2 : b.x0 - 10 - w / 2));
  return { who: "Rock", text, x, y: c.y + 25 - bH(text, size) / 2, size };
}

// 25 — Rock, large (neutral), the bubble sitting on top of him
{
  const r = Math.round(HOME.C.r * (BIG_ROCK.scale / ROCK_AT.scale) * 0.95);
  const at = onRockOf(BIG_ROCK, r);
  PAGES.push(
    close(25, [rock(cu(BIG_ROCK))], [rockWords(cu(BIG_ROCK), 1, "Something\nis on me.", 76)], [{ id: "C", x: at.x, y: at.y, r, puff: 1.6 }], {
      ground: true,
      ballsOver: true,
    }),
  );
}

// 26 — Drip (scared), Rock (neutral); Drip first (her words high at her right, his up-left on his dome)
const P26 = drip({ x: 230, scale: 1.0, emotion: "scared", arms: "rest", look: { x: 1, y: -0.4 }, quiet: true });
// (a two-shot, closer than the set: room for Rock's line beside his face, short tail, full-size text)
{
  const rk = cu(TWO_ROCK);
  PAGES.push(
    close(
      26,
      [rock(rk), P26],
      [by(P26, 1, "Do NOT\nmove!", 84, -60), rockWords(rk, -1, "I do not\nmove.", 84)],
      [twoShotBall()],
      { ground: true, ballsOver: true },
    ),
  );
}

// 27, 28, 29 — the same drawing: watching; the pop; the little puff let out
PAGES.push(watching(27), watching(28), watching(29));

// 30 — Rock, large (neutral)
PAGES.push(close(30, [rock(cu(BIG_ROCK))], [rockWords(cu(BIG_ROCK), 1, "Sorry,\nbubble.", 88)], [], { ground: true }));

// 31 — Puff (amazed), the tiny wisp drifting past his nose
{
  const pose = { x: 900, y: 760, scale: 1.9, emotion: "amazed", look: { x: 1, y: -0.2 }, quiet: true, opacity: 0.95, outline: 0.9 } as PuffPose;
  PAGES.push(
    close(31, [on(PUFF, pose, { tint: TINT.puff })], [by(on(PUFF, pose, { tint: TINT.puff }), -1, "Oh.\nI got\nout.", 104, 40)], [], {
      over: () => <Wisp x={1160} y={1010} s={2.1} dir={1} />,
    }),
  );
}

// 32 — Drip (sad), looking up at the empty sky; the whole set (her words up at her right)
const P32 = drip({ emotion: "sad", look: "up", quiet: true });
PAGES.push(
  wide(
    32,
    [R, P32, puff({ emotion: "sad", look: "up", quiet: true }), blue({ emotion: "sad", look: "down", shake: 0.5, quiet: true })],
    [by(P32, 1, "But the\nbubbles\nare all\ngone.", 84, OVER_SET, cheekTail(P32, 1))],
  ),
);

// 33 — close-up: Blue (sad), for once nearly still, down low by the ground
{
  // low and close to the ground, never squashed and no sit mound (this book has no grass): he stands
  // well forward on the ground band with a drooping lean, head down, a tear; the one time he is (nearly) still
  const pose = { x: 1080, y: G + 175, scale: 2.3, emotion: "sad", look: "down", quiet: true, lean: -7 } as ShardPose;
  const h = BLUE.hull(pose);
  PAGES.push(
    close(33, [blue(pose)], [{ who: "Blue", text: "Sorry, Puff.\nSorry, Drip.", x: 430, y: 580, size: 96 }], [], {
      ground: true,
      over: () => <Tear x={h.cx - h.rx * 0.3} y={h.cy - h.ry * 0.05} s={2.2} />,
    }),
  );
}

// 34 — Drip (amazed): an idea; she looks at the puddle, then at Puff
{
  const d = drip({ emotion: "amazed", look: { x: -1, y: 0.8 }, quiet: true });
  const t = DRIP.top(d.pose as DripPose);
  PAGES.push(
    wide(
      34,
      // the same framing as 32: the whole set; her words up at her right, over Blue's head
      [R, puff({ emotion: "sad", look: "right", quiet: true }), d, blue({ emotion: "sad", look: "down", shake: 0.5, quiet: true })],
      [by(d, 1, "Puff.\nJump in\nagain.", 84, OVER_SET, cheekTail(d, 1))],
      { over: () => <ExclaimMark x={t.x - 110} y={t.y + 70} size={120} tilt={-12} /> },
    ),
  );
}

// 35 — Puff dives in, as on page 4; Drip (excited) this time
PAGES.push(dive(35, "excited"));

// 36 — (no words) the whole sky full of bubbles; everybody looking up (happy)
const UP = (o: { blue?: Partial<ShardPose>; drip?: Partial<DripPose>; puff?: Partial<PuffPose> } = {}) => [
  R,
  drip({ emotion: "happy", look: "up", ...o.drip }),
  puff({ emotion: "happy", look: "up", ...o.puff }),
  blue({ emotion: "happy", look: "up", shake: 0.5, ...o.blue }),
];
PAGES.push(lotsPage(36, UP(), []));

// 37 — Blue (excited), shaking with the effort of not moving
{
  // the whole set: Blue's words up at his right, over Rock's head
  const cast = UP({ blue: { emotion: "excited", look: "upLeft", shake: 1, restRibbon: true } });
  PAGES.push(lotsPage(37, cast, [by(cast[3], 1, "Can I\npop ONE?", 84, OVER_SET, { tailTo: beside(cast[3], 1) } as Partial<Word>)]));
}

// 38 — Drip (happy)
{
  // the whole set: Drip's words up at her right, over Blue's head
  const cast = UP({ drip: { look: "right" }, blue: { emotion: "excited", shake: 1, look: "left" } });
  PAGES.push(lotsPage(38, cast, [by(cast[1], 1, "You can\npop one.", 80, OVER_SET, cheekTail(cast[1], 1))]));
}

// 39 — Blue's zig-zag goes through four; Drip and Puff laughing
{
  // high at the right, over Rock (who is back in the shot)
  const b = air({ x: 1380, y: 480, dir: 1, emotion: "excited", look: "camera" });
  const pops: Ball[] = [
    { id: "p1", x: 150, y: 520, r: 50 },
    { id: "p2", x: 400, y: 400, r: 46 },
    { id: "p3", x: 690, y: 360, r: 52 },
    { id: "p4", x: 980, y: 330, r: 48 },
  ];
  const ZAG = [{ x: -40, y: 380 }, ...pops, mid(b)];
  PAGES.push(
    lotsPage(
      39,
      [R, drip({ emotion: "excited", look: "up", arms: "cheer" }), puff({ emotion: "excited", look: "up", arms: "cheer" }), b],
      // his bubble at his left under the zig-zag, its bottom above Drip's tip
      [{ sound: "POP. POP. POP. POP.", x: 520, y: 230, size: 72, tilt: -3 }, by(b, -1, "Sorry! Sorry!\nSorry! Sorry!", 76, 355)],
      { pops, path: ZAG, under: () => <ZigZag pts={ZAG} /> },
    ),
  );
}

// 40 — end page: bubbles everywhere; Blue a happy streak; Drip and Puff dancing; a bubble on Rock (neutral)
{
  const b = air({ x: 900, y: 620, emotion: "happy", look: "camera" });
  PAGES.push(
    lotsPage(
      40,
      [R, drip({ emotion: "happy", look: "camera", arms: "cheer", lean: 10 }), puff({ emotion: "happy", look: "camera", arms: "cheer", bank: -10 }), b],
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

// Tails: the kit aims every one beside the speaker's mouth (no hand-set tailTo).

// Drawing pages: Fredoka Bold's "B" reads as a bracket under its ink ring, so
// BLOOP. on 4 and 35 is drawn with `SoundB` (each "B" one weight lighter: two
// plain counters, ringed like the other letters); its words are dropped from
// the drawn page, book.json still comes from PAGES.
const sealed = (p: PageSpec): PageSpec => {
  const w = (p.words ?? []) as Word[];
  const s = soundsOf(w);
  return {
    ...p,
    words: w.filter((x) => !("sound" in x)),
    html: (
      <>
        {p.html}
        {s.map((x, i) => (
          <SoundB key={i} text={x.sound} x={x.x} y={x.y} size={x.size} rotate={x.tilt} color={x.color} ring={x.ring} />
        ))}
      </>
    ),
  };
};
const DRAWN = PAGES.map((p, i) => (i === 4 || i === 35 ? sealed(p) : p));
const META = { slug: "sorry-bubble", title: "Sorry, Bubble!" };

export const BOOK: BookDef = {
  ...makeBook({ ...META, pages: DRAWN }),
  bookJson: () => bookJsonOf({ ...META, pages: PAGES }),
};

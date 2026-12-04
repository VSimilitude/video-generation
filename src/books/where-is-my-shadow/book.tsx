import React from "react";
import {
  DRIP,
  GROUND_Y as G,
  LightPool,
  Lettering,
  RAY,
  ROCK,
  SmallText,
  SpeedStreaks,
  makeBook,
  on,
  shadowAway,
  shadowOf,
  type CastEntry,
  type DripPose,
  type PageSpec,
  type Pt,
  type RayPose,
  type RockPose,
  type Word,
} from "../lib";

// "Where Is My Shadow?" — Little Big World book 8. Words and staging:
// manuscript.md beside this file (the source of truth). Page N of the
// composition is page N.
//
// The set: Drip left of centre, Rock right of centre, the same spots and
// sizes on every wide page. Ray floats; where he is (LEFT, RIGHT, ABOVE,
// LOW_LEFT, CLOSE…) is the plot.
//
// THE RULE IS NEVER DRAWN BY HAND. Every ground character's shadow comes
// from `withShadows(light, cast)`: `shadowAway` (similar triangles from the
// light to the feet: away from Ray, long when he is low, short when he is
// high) spread into `shadowOf` (the character's own silhouette). A page
// passes Ray's own position as the light, or — on a close-up that leaves
// him off the page — a virtual light at the same place relative to the
// character, scaled with the close-up. Under Ray there is only `LightPool`.

const DRIP_AT = { x: 560, y: G, scale: 0.9 };
const ROCK_AT = { x: 1100, y: G, scale: 1.05 };
const RAY_S = 1;

/** Where Ray floats (his box centre = the light). */
const LEFT: Pt = { x: 230, y: 420 };
// RIGHT mirrors LEFT as far as the page allows: well right of Rock (so both
// shadows run clearly left and his light pool lies beside Rock's shadow, not
// on it), with Ray a little smaller there (RAY_EDGE) so his ribbon stays on
// the page.
const RIGHT: Pt = { x: 1440, y: 430 };
/** Ray's scale where he floats near the right edge (RIGHT, page 29). */
const RAY_EDGE = 0.85;
// ABOVE: high and centred between Drip and Rock, so both shadows are small
// pools under their own feet (with a lower depth floor, `ABOVE_SH`).
const ABOVE: Pt = { x: 800, y: 140 };
const LOW_LEFT: Pt = { x: 160, y: 820 };
/** Page 29 only: Ray to the right at mid-height, beside his reply. */
const P29: Pt = { x: 1420, y: 470 };
const CLOSE_DRIP: Pt = { x: 280, y: 870 };
const CLOSE_ROCK: Pt = { x: 1530, y: 870 };

const drip = (o: Partial<DripPose> = {}): CastEntry =>
  on(DRIP, { ...DRIP_AT, emotion: "happy", look: "left", ...o } as DripPose);
const rock = (o: Partial<RockPose> = {}): CastEntry =>
  on(ROCK, { ...ROCK_AT, emotion: "neutral", quiet: true, ...o } as RockPose);
const ray = (at: Pt, o: Partial<RayPose> = {}): CastEntry =>
  on(RAY, { ...at, scale: RAY_S, emotion: "neutral", ...o } as RayPose);

/** Height of a ground character (feet to head top). */
const heightOf = (e: CastEntry) => e.pose.y - e.adapter.top(e.pose).y;

/** Per-page shadow tuning (never the direction, which is always shadowAway's). */
type ShadowOpts = {
  /** Floor on how far down the ground band a shadow lies (default 0.3: legible on a phone). */
  squashMin?: number;
  /**
   * Cap on a shadow's length, in the character's heights: past ~2.5 the
   * sheared silhouette thins to a hairline streak along the ground (the far
   * end is off the page by then anyway).
   */
  maxLen?: number;
};
/** ABOVE pages: a lower depth floor, so the shadows are small pools under the feet. */
const ABOVE_SH: ShadowOpts = { squashMin: 0.14 };
/** The end page: still under the feet, a little deeper so Drip's arms-up shape reads. */
const END_SH: ShadowOpts = { squashMin: 0.3 };

/**
 * The cast with a shadow before every ground character, each one computed
 * from `light` (never by hand). `giant` (an id → scale) stands that one
 * character's shadow up on the paper behind instead (Ray low and close).
 */
function withShadows(light: Pt, cast: CastEntry[], giant: Record<string, number> = {}, sh: ShadowOpts = {}): CastEntry[] {
  const { squashMin = 0.3, maxLen = Infinity } = sh;
  const out: CastEntry[] = [];
  for (const e of cast) {
    if (e.adapter === DRIP || e.adapter === ROCK) {
      const a = shadowAway(light, e.pose, heightOf(e));
      // Only how far down the ground band it lies is floored (legible on a
      // phone) and an extreme length capped; direction is always shadowAway's.
      const s = { ...a, length: Math.min(a.length, maxLen * heightOf(e)), squash: Math.max(a.squash, squashMin) };
      const g = giant[e.id];
      if (g) {
        // Ray low and close: the silhouette stands up on the paper behind,
        // g times bigger and centred on the line from the light through the
        // character (centre = light + g·(feet − light)), so it lies AWAY
        // from Ray (the side comes from shadowAway; shift = length / 2).
                out.push(shadowOf(e, { ...s, length: 2 * (g - 1) * Math.abs(e.pose.x - light.x), giant: g, opacity: 0.34, blur: 3 }));
      } else out.push(shadowOf(e, { ...s, opacity: 0.72 }));
    }
  }
  return [...out, ...cast];
}

/** The soft pool of light on the ground under Ray (never a shadow). */
const Pool: React.FC<{ at: Pt; scale?: number; strength?: number; maxRx?: number }> = ({ at, scale = RAY_S, strength = 1, maxRx = Infinity }) => {
  // Lower Ray = a smaller, brighter pool; higher = wider and softer.
  const up = Math.max(0, G - at.y);
  const k = scale / RAY_S;
  return (
    <LightPool
      cx={at.x}
      cy={G + 34}
      rx={Math.min(maxRx, Math.max(130 * k, 150 + up * 0.12))}
      ry={Math.max(30, 36 + up * 0.012)}
      strength={Math.min(1, strength * (1.15 - up * 0.0005))}
    />
  );
};

/** A wide page: Ray at `at` (pose `r`), the friends `cast`, shadows from Ray. */
function wide(
  at: Pt,
  r: Partial<RayPose> | null,
  cast: CastEntry[],
  words: Word[] = [],
  o: Partial<PageSpec> = {},
  giant: Record<string, number> = {},
  sh: ShadowOpts = at === ABOVE ? ABOVE_SH : {},
): PageSpec {
  const edge = at.x > 1300 && at.y < 600;
  const all = r ? [...cast, ray(at, { ...(edge ? { scale: RAY_EDGE } : {}), ...r })] : cast;
  return {
    cast: withShadows(at, all, giant, sh),
    words,
    // On the right, and ABOVE (between them), the pool stays narrow so it
    // never lies on Drip, Rock or their shadows.
    under: () => <Pool at={at} maxRx={edge ? 120 : at === ABOVE ? 150 : Infinity} />,
    ...o,
  };
}

/**
 * A close-up of one ground character (Rock large, …): the light sits where
 * Ray would be relative to the wide set, scaled up with the character and
 * moved with it, so the shadow still obeys the rule.
 */
function closeLight(entry: CastEntry, wideOf: CastEntry, rayAt: Pt): Pt {
  const k = entry.pose.scale / wideOf.pose.scale;
  return { x: entry.pose.x + (rayAt.x - wideOf.pose.x) * k, y: G - (G - rayAt.y) * k };
}

const D = drip();
const R = rock();

// Pages 23 and 24 mirror each other (Ray LEFT / RIGHT, Rock's line beside him).
const goLeftRight = (at: Pt, text: string): PageSpec =>
  // Ray the same size on both (RAY_EDGE, what fits on the right), so 24 mirrors 23.
  wide(at, { emotion: "neutral", scale: RAY_EDGE, look: { x: at.x < 800 ? 0.6 : -0.6, y: 0.5 } }, [drip({ emotion: "neutral", look: at.x < 800 ? "left" : "right" }), R], [
    { who: "Rock", text, x: 880, y: 590, size: 84 },
  ]);

const PAGES: PageSpec[] = [
  // 0 — cover: Ray (amazed) looking at the pool of light under himself
  (() => {
    const at = { x: 260, y: 560 };
    return {
      kind: "cover" as const,
      cast: withShadows(at, [drip({ look: "camera" }), R, ray(at, { emotion: "amazed", look: { x: 0, y: 1 } })]),
      under: () => <Pool at={at} strength={1.1} />,
      html: (
        <>
          <Lettering lines={["Where Is My Shadow?"]} x={800} y={80} size={140} color="#f2a33a" />
          <SmallText text="A Little Big World book" x={800} y={280} size={52} />
        </>
      ),
    };
  })(),
  // 1 — Ray floats in at the top left
  wide(LEFT, { emotion: "happy", look: "right" }, [drip({ look: "left" }), R], [
    { who: "Ray", text: "Hello!\nI am Ray.\nI am new.", x: 640, y: 240, size: 76 },
  ]),
  // 2 — Ray, amazed, looking down at Drip's shadow
  wide(LEFT, { emotion: "amazed", look: { x: 0.7, y: 0.7 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "What is that\ndark thing?", x: 690, y: 230, size: 80 },
  ]),
  // 3 — Drip, proud, looking at her shadow
  wide(LEFT, { emotion: "happy", look: { x: 0.7, y: 0.6 } }, [drip({ emotion: "proud", look: { x: 0.6, y: 0.8 } }), R], [
    { who: "Drip", text: "That is\nmy shadow.\nIt goes\nwhere I go.", x: 700, y: 430, size: 76 },
  ]),
  // 4 — Drip mid-hop; her shadow hops with her
  wide(LEFT, { emotion: "happy", look: { x: 0.7, y: 0.6 } }, [drip({ emotion: "excited", wake: "startled", arms: "cheer", look: { x: 0.5, y: 0.8 } }), R], [
    { who: "Drip", text: "See?", x: 700, y: 480, size: 110 },
  ]),
  // 5 — Ray, amazed, looking at Rock's shadow
  wide(LEFT, { emotion: "amazed", look: { x: 0.9, y: 0.4 }, quiet: true }, [drip({ emotion: "happy", look: "left" }), R], [
    { who: "Ray", text: "Rock has\none too.", x: 650, y: 240, size: 88 },
  ]),
  // 6 — Rock alone, large, his shadow beside him (light from Ray's LEFT place, scaled)
  (() => {
    const big = rock({ x: 640, scale: 1.7 });
    const light = closeLight(big, R, LEFT);
    return { cast: withShadows(light, [big]), words: [{ who: "Rock", text: "Yes.", x: 520, y: 360, size: 110 }] };
  })(),
  // 7 — Ray looking straight down: under him, a pool of light, no shadow
  wide(LEFT, { emotion: "neutral", look: { x: 0, y: 1 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "Where is\nmine?", x: 680, y: 240, size: 96 },
  ]),
  // 8 — (no words) Ray twisted right round to look behind himself
  wide(LEFT, { emotion: "neutral", flip: true, look: { x: -0.6, y: 0.8 }, lean: -10 }, [drip({ emotion: "neutral", look: "left" }), R], [], {
    under: () => (
      <>
        <Pool at={LEFT} strength={1.1} />
        <LightPool cx={LEFT.x - 120} cy={G + 46} rx={110} ry={28} strength={0.7} />
      </>
    ),
  }),
  // 9 — Ray, close-up (sad), over his pool of light
  (() => {
    const at = { x: 980, y: 560 };
    return {
      cast: [on(RAY, { ...at, scale: 1.5, emotion: "sad", quiet: true } as RayPose)],
      words: [{ who: "Ray", text: "I do not\nhave a\nshadow.", x: 400, y: 330, size: 100 }],
      under: () => <Pool at={at} scale={1.5} />,
    };
  })(),
  // 10 — Drip (excited)
  wide(LEFT, { emotion: "neutral", look: { x: 0.7, y: 0.5 } }, [drip({ emotion: "excited", look: "left" }), R], [
    { who: "Drip", text: "Maybe it is\nhiding.\nLook behind\nRock!", x: 700, y: 420, size: 76 },
  ]),
  // 11 — (no words) Ray far right of Rock, looking at the ground; shadows point left
  wide(RIGHT, { emotion: "neutral", look: { x: -0.3, y: 1 } }, [drip({ emotion: "neutral", look: "right" }), R]),
  // 12 — Ray (sad)
  wide(RIGHT, { emotion: "sad", look: { x: -0.3, y: 0.9 }, quiet: true }, [drip({ emotion: "neutral", look: "right" }), R], [
    { who: "Ray", text: "Not here.", x: 1000, y: 200, size: 96 },
  ]),
  // 13 — Drip (amazed) looking at her shadow, on the wrong side of her now
  wide(RIGHT, { emotion: "neutral", look: { x: -0.7, y: 0.6 } }, [drip({ emotion: "amazed", look: { x: -1, y: 1 }, quiet: true }), R], [
    { who: "Drip", text: "Hey.\nMy shadow\nmoved.", x: 480, y: 450, size: 84 },
  ]),
  // 14 — (no words) Ray drifts back to the left; the shadows swing back right (11, swapped)
  wide(LEFT, { emotion: "neutral", look: { x: 0.3, y: 1 } }, [drip({ emotion: "neutral", look: "left" }), R], [], {
    over: () => <SpeedStreaks x={LEFT.x + 110} y={LEFT.y} dir={-1} length={160} spread={80} count={3} />,
  }),
  // 15 — Drip (amazed)
  wide(LEFT, { emotion: "neutral", look: { x: 0.7, y: 0.6 } }, [drip({ emotion: "amazed", look: { x: 0.6, y: 0.8 }, quiet: true }), R], [
    { who: "Drip", text: "It moved\nagain!", x: 700, y: 480, size: 96 },
  ]),
  // 16 — Ray (neutral), quite sure
  wide(LEFT, { emotion: "neutral", look: { x: 0.6, y: 0.5 }, quiet: true }, [drip({ emotion: "amazed", look: "left" }), R], [
    { who: "Ray", text: "I did not\ntouch it.", x: 690, y: 240, size: 92 },
  ]),
  // 17 — Ray high over their heads, looking down; the shadows tiny, straight underneath
  wide(ABOVE, { emotion: "neutral", look: { x: 0, y: 1 } }, [drip({ emotion: "scared", look: { x: 0.4, y: 0.9 }, quiet: true }), R], [
    { who: "Drip", text: "Now it is\ntiny!", x: 315, y: 500, size: 96 },
  ]),
  // 18 — Ray low at the far left; the shadows stretch right across the page
  wide(LOW_LEFT, { emotion: "neutral", look: { x: 1, y: 0.3 } }, [drip({ emotion: "excited", look: { x: 0.6, y: 0.8 } }), R], [
    { who: "Drip", text: "Now it is\nLONG!", x: 640, y: 450, size: 100 },
  ]),
  // 19 — Drip (excited), bouncing
  wide(LOW_LEFT, { emotion: "happy", look: { x: 1, y: 0.3 } }, [drip({ emotion: "excited", wake: "startled", arms: "cheer", look: "left" }), R], [
    { who: "Drip", text: "Do it\nagain!", x: 640, y: 450, size: 110 },
  ]),
  // 20 — Ray (sad), not playing
  wide(LEFT, { emotion: "sad", look: { x: 0.5, y: 0.6 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "You have\na shadow.\nRock has\na shadow.", x: 640, y: 330, size: 80 },
  ]),
  // 21 — Ray alone, small, on a lot of empty page (sad), over his pool of light
  (() => {
    const at = { x: 1060, y: 720 };
    return {
      cast: [on(RAY, { ...at, scale: 0.7, emotion: "sad", look: { x: 0, y: 1 }, quiet: true } as RayPose)],
      words: [{ who: "Ray", text: "I am the only\none with none.", x: 700, y: 400, size: 88 }],
      under: () => <Pool at={at} scale={0.7} />,
    };
  })(),
  // 22 — Rock alone, large
  (() => {
    const big = rock({ x: 640, scale: 1.7 });
    return { cast: withShadows(closeLight(big, R, LEFT), [big]), words: [{ who: "Rock", text: "Ray.", x: 520, y: 360, size: 110 }] };
  })(),
  // 23 — Ray has gone to the left; shadows point right
  goLeftRight(LEFT, "Go left."),
  // 24 — the same staging mirrored: Ray to the right; shadows point left
  goLeftRight(RIGHT, "Go right."),
  // 25 — (no words) Ray in the middle above them, looking down at both shadows, thinking
  wide(ABOVE, { emotion: "skeptical", look: { x: 0, y: 1 } }, [drip({ emotion: "neutral", look: { x: 0.5, y: -0.6 } }), R]),
  // 26 — Ray (neutral), working it out
  wide(LEFT, { emotion: "neutral", look: { x: 0.7, y: 0.6 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "They point\naway from me.", x: 770, y: 250, size: 88 },
  ]),
  // 27 — Ray (amazed)
  wide(RIGHT, { emotion: "amazed", look: { x: -0.7, y: 0.6 }, quiet: true }, [drip({ emotion: "neutral", look: "right" }), R], [
    { who: "Ray", text: "Every time.", x: 880, y: 220, size: 96 },
  ]),
  // 28 — Ray, close-up (excited): the biggest letters in the book
  (() => {
    const at = { x: 1260, y: 640 };
    return {
      cast: [on(RAY, { ...at, scale: 1.5, emotion: "excited" } as RayPose)],
      words: [{ who: "Ray", text: "I do not\nHAVE a shadow.\nI MAKE\nthe shadows!", x: 540, y: 400, size: 104 }],
      under: () => <Pool at={at} scale={1.5} />,
    };
  })(),
  // 29 — two bubbles: Drip (amazed) first, top-left over her; Ray to the
  // right at mid-height, his reply below-right of hers, its tail from the side
  wide(P29, { emotion: "happy", look: { x: -0.8, y: 0.3 } }, [drip({ emotion: "amazed", look: "right", quiet: true }), R], [
    { who: "Drip", text: "You made\nmine?", x: 430, y: 410, size: 84 },
    { who: "Ray", text: "I made\nhalf.\nYou made\nthe shape.", x: 1010, y: 520, size: 76 },
  ]),
  // 30 — Drip (proud)
  wide(LEFT, { emotion: "happy", look: { x: 0.6, y: 0.4 } }, [drip({ emotion: "proud", look: "left" }), R], [
    { who: "Drip", text: "Good team.", x: 760, y: 520, size: 100 },
  ]),
  // 31 — Ray close beside Drip, low: her shadow a giant Drip right across the page
  wide(CLOSE_DRIP, { emotion: "happy", look: { x: 0.8, y: -0.2 } }, [drip({ emotion: "excited", arms: "cheer", look: { x: 0.8, y: -0.4 } }), R], [
    { who: "Drip", text: "Look!\nI am BIG!", x: 320, y: 410, size: 96 },
  ], {}, { Drip: 3.2 }),
  // 32 — Rock (neutral)
  wide(LEFT, { emotion: "neutral", look: { x: 0.8, y: 0.3 } }, [drip({ emotion: "excited", look: "right" }), R], [
    { who: "Rock", text: "Make\nmine big.", x: 1080, y: 520, size: 100 },
  ]),
  // 33 — (no words) Ray close beside Rock, low: Rock's shadow the biggest thing in the book
  // Ray smaller here, so his ribbon clears Rock's edge and stays on the page.
  wide(CLOSE_ROCK, { emotion: "happy", look: { x: -0.8, y: -0.2 }, scale: 0.72 }, [drip({ emotion: "amazed", look: { x: 0.3, y: -0.8 } }), R], [], {}, { Rock: 2.6 }, { maxLen: 2.4 }),
  // 34 — Rock, large: his face changes for the first time
  (() => {
    const big = rock({ x: 700, scale: 1.4, emotion: "happy", quiet: false });
    const at = { x: big.pose.x + 620, y: 860 };
    return {
      cast: withShadows(at, [big, ray(at, { emotion: "happy", look: { x: -0.8, y: -0.2 } })], { Rock: 1.8 }),
      words: [{ who: "Rock", text: "Ohh yeah.\nThat is\nthe stuff.", x: 1060, y: 330, size: 92 }],
      under: () => <Pool at={at} />,
    };
  })(),
  // 35 — Ray (proud), looking down at the pool of light under him
  wide(LEFT, { emotion: "proud", look: { x: 0, y: 1 } }, [drip({ emotion: "happy", look: "left" }), rock({ emotion: "happy" })], [
    { who: "Ray", text: "Look down.\nThat is\nalso me.", x: 690, y: 250, size: 84 },
  ], { under: () => <Pool at={LEFT} strength={1.3} /> }),
  // 36 — end page: Ray ABOVE; Drip and Rock making shapes with their shadows
  // (pools under their feet, deep enough to show Drip's arms up)
  (() => {
    const at = ABOVE;
    return {
      kind: "end" as const,
      cast: withShadows(at, [drip({ emotion: "excited", arms: "cheer", look: { x: 0.3, y: 0.8 } }), rock({ emotion: "happy" }), ray(at, { emotion: "happy", look: { x: 0, y: 1 } })], {}, END_SH),
      under: () => <Pool at={at} maxRx={150} />,
      html: <SmallText text="The End" x={820} y={1140} size={72} />,
    };
  })(),
];

export const BOOK = makeBook({ slug: "where-is-my-shadow", title: "Where Is My Shadow?", pages: PAGES });

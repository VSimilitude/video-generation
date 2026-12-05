import React from "react";
import {
  BOOK_FONT,
  BOOK_WEIGHT,
  BOOK_WEIGHT_BOLD,
  BookBubble,
  DRIP,
  GROUND_Y as G,
  LightPool,
  Lettering,
  RAY,
  ROCK,
  SmallText,
  SpeedStreaks,
  bookJsonOf,
  makeBook,
  measure,
  on,
  shadowAway,
  shadowOf,
  tailTip,
  type BookDef,
  type BubbleLayout,
  type CastEntry,
  type DripPose,
  type PageSpec,
  type Pt,
  type RayPose,
  type RockPose,
  type Word,
} from "../lib";
import { kidTheme } from "../../lib/kid/theme";

// "Where Is My Shadow?" — Little Big World book 8. Words and staging:
// manuscript.md beside this file (the source of truth). Page N of the
// composition is page N.
//
// The set: Drip left of centre, Rock right of centre, the same spots and
// sizes on every wide page. Ray floats: where he is is the plot, and on the
// chase (16-22) he is somewhere new on every page.
//
// THE RULE IS NEVER DRAWN BY HAND. Every ground character's shadow comes
// from `withShadows(light, cast)`: `shadowAway` (similar triangles from the
// light to the feet: away from Ray, long when he is low, short when he is
// high) spread into `shadowOf` (the character's own silhouette). A page
// passes Ray's own position as the light, or — on a close-up that leaves
// him off the page — a virtual light at the same place relative to the
// character, scaled with the close-up. Under Ray there is only light (`Pool`).

const DRIP_AT = { x: 560, y: G, scale: 0.9 };
const ROCK_AT = { x: 1100, y: G, scale: 1.05 };
const RAY_S = 1;
/** Ray's scale near the right edge, so his ribbon stays on the page. */
const RAY_EDGE = 0.85;

/** Where Ray floats (his box centre = the light). */
const LEFT: Pt = { x: 230, y: 420 };
/** LEFT a little higher: 27 and 30 (room for two bubbles under him on 30). */
const LEFT_HI: Pt = { x: 290, y: 230 };
const RIGHT: Pt = { x: 1400, y: 470 };
const RIGHT_HI: Pt = { x: 1400, y: 340 };
const ABOVE: Pt = { x: 800, y: 140 };
const LOW_LEFT: Pt = { x: 240, y: 820 };
const CLOSE_DRIP: Pt = { x: 280, y: 870 };
const CLOSE_ROCK: Pt = { x: 1420, y: 650 };
// The chase (16-22): somewhere new on every page.
/** 16: right over where Drip's shadow lay on 15 (left of her). */
const SWOOP_L: Pt = { x: 330, y: 470 };
/** 17: dropped lower at the same spot, peering at the bare ground. */
const PEER_L: Pt = { x: 360, y: 540 };
/** 18: right over where Rock's shadow lay on 17 (right of him). */
const SWOOP_R: Pt = { x: 1410, y: 520 };
/** 19: lower at the right, scolding the shadow. */
const SCOLD_R: Pt = { x: 1400, y: 650 };
/** 22: low left, a little higher and further in than 21. */
const LOW_LEFT_2: Pt = { x: 250, y: 740 };
/** 30: LEFT_HI lowered a little (short tail to his bubble). */
const P30_AT: Pt = { x: 290, y: 330 };
/** 23: drooping at the left, lower than LEFT. */
const DROOP_L: Pt = { x: 240, y: 520 };
/** 37: low, just behind Drip's right shoulder, sneaking round her. */
const SNEAK_R: Pt = { x: 740, y: 700 };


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
   * sheared silhouette thins to a hairline streak along the ground.
   */
  maxLen?: number;
};
/** ABOVE pages: a lower depth floor, so the shadows are small pools under the feet. */
const ABOVE_SH: ShadowOpts = { squashMin: 0.14 };
/** The end page: still under the feet, a little deeper so Drip's arms-up shape reads. */
const END_SH: ShadowOpts = { squashMin: 0.3 };

/**
 * Rock is a wide low dome: a shadow as long as his height hides under his
 * own width. When the light is off to one side (not overhead), his shadow is
 * at least ROCK_MIN of his heights long, so it clearly sticks out on the
 * far side (direction still shadowAway's).
 */
const ROCK_MIN = 2.1;

/**
 * The cast with a shadow before every ground character, each one computed
 * from `light` (never by hand). `giant` (an id → scale) stands that one
 * character's shadow up on the paper behind instead (Ray low and close).
 */
function withShadows(light: Pt, cast: CastEntry[], giant: Record<string, number> = {}, sh: ShadowOpts = {}): CastEntry[] {
  const { squashMin = 0.3, maxLen = 2.6 } = sh;
  const out: CastEntry[] = [];
  for (const e of cast) {
    if (e.adapter === DRIP || e.adapter === ROCK) {
      const H = heightOf(e);
      const a = shadowAway(light, e.pose, H);
      let length = Math.min(a.length, maxLen * H);
      // Side-lit only: with the light overhead (higher than twice its
      // sideways offset) the shadow stays a short lip under him.
      const dx = Math.abs(e.pose.x - light.x);
      const sideLit = dx > 1.2 * H && G - light.y < 900 && G - light.y < 2 * dx;
      if (e.adapter === ROCK && sideLit) length = Math.max(length, ROCK_MIN * H);
      const s = { ...a, length, squash: Math.max(a.squash, squashMin) };
      const g = giant[e.id];
      if (g) {
        // Ray low and close: the silhouette stands up on the paper behind,
        // g times bigger and centred on the line from the light through the
        // character, so it lies AWAY from Ray (the side is shadowAway's).
        out.push(shadowOf(e, { ...s, length: 2 * (g - 1) * Math.abs(e.pose.x - light.x), giant: g, opacity: 0.4, blur: 3 }));
      } else out.push(shadowOf(e, { ...s, opacity: 0.72 }));
    }
  }
  return [...out, ...cast];
}

/**
 * The pool of light on the ground under Ray (never a shadow): warm gold with
 * a pale bright core, wide enough to see at phone size.
 */
const Pool: React.FC<{ at: Pt; scale?: number; strength?: number; maxRx?: number }> = ({ at, scale = RAY_S, strength = 1, maxRx = Infinity }) => {
  // Lower Ray = a smaller, brighter pool; higher = wider and softer.
  const up = Math.max(0, G - at.y);
  const k = scale / RAY_S;
  const rx = Math.min(maxRx, Math.max(170 * k, 190 + up * 0.1));
  const ry = Math.max(40, 46 + up * 0.012);
  const s = Math.min(1, strength * (1.2 - up * 0.0003));
  return (
    <g>
      <LightPool cx={at.x} cy={G + 38} rx={rx} ry={ry} strength={s} color="#ffc23d" core="#fff6d0" />
      <LightPool cx={at.x} cy={G + 38} rx={rx * 0.66} ry={ry * 0.66} strength={s} color="#ffd760" core="#fffbe8" />
    </g>
  );
};

/** Swoop streaks behind Ray: `from` is where he came from (a direction). */
const Swoop: React.FC<{ at: Pt; from: "left" | "right" | "up" | "upRight" | "down"; scale?: number }> = ({ at, from, scale = 1 }) => {
  const r = 170 * scale;
  if (from === "right") return <SpeedStreaks x={at.x + r} y={at.y - 10} dir={-1} length={200} spread={110} count={3} />;
  if (from === "left") return <SpeedStreaks x={at.x - r} y={at.y - 10} dir={1} length={200} spread={110} count={3} />;
  if (from === "up") return <SpeedStreaks x={at.x} y={at.y - 130 * scale} dir={1} length={160} spread={150} count={3} rotate={90} />;
  if (from === "down") return <SpeedStreaks x={at.x} y={at.y + 140 * scale} dir={1} length={150} spread={160} count={3} rotate={-90} />;
  // upRight: he dived down and left from the top right.
  return <SpeedStreaks x={at.x + 130 * scale} y={at.y - 120 * scale} dir={-1} length={200} spread={120} count={3} rotate={-40} />;
};

/** A "turned right round" arrow: a half circle over Ray's head with an arrowhead. */
const TurnArrow: React.FC<{ at: Pt; scale?: number }> = ({ at, scale = RAY_S }) => {
  const r = 120 * scale;
  const cx = at.x;
  const cy = at.y - 150 * scale;
  const ink = "#2a3346";
  // from the right, over the top, round to the left: the way he turned
  const x0 = cx + r;
  const x1 = cx - r;
  return (
    <g stroke={ink} strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.7}>
      <path d={`M ${x0} ${cy} A ${r} ${r * 0.45} 0 0 0 ${x1} ${cy}`} />
      <path d={`M ${x1 - 22} ${cy - 22} L ${x1} ${cy} L ${x1 + 26} ${cy - 14}`} />
    </g>
  );
};

/** A wide page: Ray at `at` (pose `r`), the friends `cast`, shadows from Ray. */
function wide(
  at: Pt,
  r: Partial<RayPose> | null,
  cast: CastEntry[],
  words: Word[] = [],
  o: Partial<PageSpec> & { swoop?: React.ComponentProps<typeof Swoop>["from"] } = {},
  giant: Record<string, number> = {},
  sh: ShadowOpts = at === ABOVE ? ABOVE_SH : {},
): PageSpec {
  const edge = at.x > 1300;
  const rs = r?.scale ?? (edge ? RAY_EDGE : RAY_S);
  const all = r ? [...cast, ray(at, { scale: rs, ...r })] : cast;
  const { swoop, ...rest } = o;
  return {
    cast: withShadows(at, all, giant, sh),
    words,
    // On the right, and ABOVE (between them), the pool stays narrow so it
    // never lies on Drip, Rock or their shadows.
    under: () => <Pool at={at} scale={rs} maxRx={edge ? 150 : at === ABOVE ? 170 : Infinity} />,
    over: swoop ? () => <Swoop at={at} from={swoop} scale={rs} /> : undefined,
    ...rest,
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

const R = rock();

/**
 * Pages 6 and 28: one drawing. Rock alone, large and centred (closeUp); the
 * bubble up and to his left, mostly off his dome, a short tail to his cheek.
 */
const ROCK_YES: PageSpec = (() => {
  const big = rock({ x: 800, scale: 1.7, closeUp: true } as Partial<RockPose>);
  const light = closeLight(big, R, LEFT);
  return { cast: withShadows(light, [big]), words: [{ who: "Rock", text: "Yes.", x: 420, y: 660, size: 110 }] };
})();

/** A close-up of Ray alone over his pool (9, 15, 24). */
const rayAlone = (at: Pt, scale: number, pose: Partial<RayPose>, words: Word[]): PageSpec => ({
  cast: [on(RAY, { ...at, scale, ...pose } as RayPose)],
  words,
  under: () => <Pool at={at} scale={scale} strength={1.1} />,
});

// --- page 29: the MAKE page, a hand-laid bubble (MAKE much bigger than HAVE) ---
const P29_AT: Pt = { x: 1250, y: 650 };
const P29_RAY = on(RAY, { ...P29_AT, scale: 1.5, emotion: "excited" } as RayPose);
const P29_WORDS: Word[] = [{ who: "Ray", text: "I do not\nHAVE a shadow.\nI MAKE\nthe shadows!", x: 0, y: 0, size: 92 }];
const BODY = 88;
const BIG = 176;
/** The MAKE bubble, laid out by hand (after the book face has loaded). */
const MakeBubble: React.FC = () => {
  const lines: { parts: { t: string; size: number; bold?: boolean }[] }[] = [
    { parts: [{ t: "I do not", size: BODY }] },
    { parts: [{ t: "HAVE a shadow.", size: BODY }] },
    { parts: [{ t: "I ", size: 130 }, { t: "MAKE", size: BIG, bold: true }] },
    { parts: [{ t: "the shadows!", size: BODY }] },
  ];
  const widthOf = (l: (typeof lines)[number]) =>
    l.parts.reduce((w, p) => w + measure(p.t, p.size, p.bold ? BOOK_WEIGHT_BOLD : BOOK_WEIGHT), 0);
  const heights = lines.map((l) => Math.max(...l.parts.map((p) => p.size)) * 1.14);
  const textW = Math.max(...lines.map(widthOf));
  const padX = BODY * 0.62;
  const padY = BODY * 0.46;
  const w = textW + padX * 2;
  const h = heights.reduce((a, b) => a + b, 0) + padY * 2;
  const cx = 560;
  const cy = 520;
  const layout: BubbleLayout = {
    rect: { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 },
    lines: [],
    size: BODY,
    radius: BODY * 0.9,
  };
  const tip = tailTip(layout, RAY.mouth(P29_RAY.pose), RAY.gap(P29_RAY.pose), RAY.hull(P29_RAY.pose));
  let y = layout.rect.y0 + padY;
  return (
    <g>
      <BookBubble layout={layout} tint={P29_RAY.tint} tip={tip} />
      {lines.map((l, i) => {
        const lh = heights[i];
        // One alphabetic baseline per line, so "I" and "MAKE" sit on it together.
        const big = Math.max(...l.parts.map((p) => p.size));
        const base = y + lh * 0.5 + big * 0.36;
        y += lh;
        const x0 = cx - widthOf(l) / 2;
        return (
          <text key={i} x={x0} y={base} dominantBaseline="alphabetic" fill={kidTheme.ink} style={{ fontFamily: BOOK_FONT, letterSpacing: -0.5 }}>
            {l.parts.map((p, j) => (
              <tspan key={j} fontSize={p.size} fontWeight={p.bold ? BOOK_WEIGHT_BOLD : BOOK_WEIGHT} fill={p.bold ? "#e0761a" : undefined}>
                {p.t.replace(/ /g, " ")}
              </tspan>
            ))}
          </text>
        );
      })}
    </g>
  );
};

const PAGES: PageSpec[] = [
  // 0 — cover: Ray (amazed), big, diving at Drip's shadow on the far side of her
  (() => {
    const at = { x: 250, y: 600 };
    return {
      kind: "cover" as const,
      cast: withShadows(at, [
        drip({ emotion: "excited", look: { x: -0.8, y: -0.2 } }),
        R,
        ray(at, { emotion: "amazed", scale: 1.15, lean: 14, look: { x: 0.8, y: 0.7 }, quiet: true }),
      ]),
      under: () => <Pool at={at} scale={1.15} strength={1.1} />,
      over: () => <SpeedStreaks x={at.x - 60} y={at.y - 150} dir={1} length={140} spread={110} count={3} rotate={40} />,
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
    { who: "Ray", text: "Hello!\nI am Ray.\nI am new.", x: 600, y: 330, size: 76 },
  ]),
  // 2 — Ray, amazed, looking down at Drip's shadow
  wide(LEFT, { emotion: "amazed", look: { x: 0.7, y: 0.7 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "What is that\ndark thing?", x: 690, y: 330, size: 80 },
  ]),
  // 3 — Drip, proud, looking at her shadow
  wide(LEFT, { emotion: "happy", look: { x: 0.7, y: 0.7 } }, [drip({ emotion: "proud", look: { x: 0.6, y: 0.8 } }), R], [
    { who: "Drip", text: "That is\nmy shadow.\nIt goes\nwhere I go.", x: 1030, y: 560, size: 72 },
  ]),
  // 4 — Drip mid-hop; her shadow slid out from under her feet
  wide(LEFT, { emotion: "happy", look: { x: 0.7, y: 0.6 } }, [drip({ emotion: "excited", wake: "startled", arms: "cheer", look: { x: 0.5, y: 0.8 } }), R], [
    { who: "Drip", text: "See?", x: 270, y: 730, size: 110 },
  ]),
  // 5 — Ray, amazed, looking at Rock's shadow
  wide(LEFT, { emotion: "amazed", look: { x: 0.9, y: 0.4 }, quiet: true }, [drip({ emotion: "happy", look: "left" }), R], [
    { who: "Ray", text: "Rock has\none too.", x: 670, y: 340, size: 88 },
  ]),
  // 6 — Rock alone, large, his shadow beside him
  ROCK_YES,
  // 7 — Ray looking straight down: under him, a pool of light, no shadow
  wide(LEFT, { emotion: "neutral", look: { x: 0, y: 1 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "Where is\nmine?", x: 690, y: 320, size: 96 },
  ]),
  // 8 — (no words) Ray flipped right round to look behind himself
  // upright (no tilt), facing the other way, with a turn arrow over him
  wide(LEFT, { emotion: "neutral", flip: true, look: { x: -1, y: 0.1 } }, [drip({ emotion: "neutral", look: "left" }), R], [], {
    under: () => <Pool at={LEFT} strength={1.15} />,
    over: () => <TurnArrow at={LEFT} />,
  }),
  // 9 — Ray, close-up (sad), over his pool of light
  rayAlone({ x: 980, y: 560 }, 1.5, { emotion: "sad", quiet: true }, [{ who: "Ray", text: "I do not\nhave a\nshadow.", x: 450, y: 420, size: 100 }]),
  // 10 — Drip (excited)
  wide(LEFT, { emotion: "neutral", look: { x: 0.7, y: 0.6 } }, [drip({ emotion: "excited", look: "left" }), R], [
    { who: "Drip", text: "Maybe it\nis hiding.\nLook behind\nRock!", x: 1050, y: 560, size: 72 },
  ]),
  // 11 — (no words) Ray far right of Rock, looking at the ground; shadows point left
  wide(RIGHT, { emotion: "neutral", look: { x: -0.3, y: 1 } }, [drip({ emotion: "neutral", look: "right" }), R]),
  // 12 — Ray (sad)
  wide(RIGHT, { emotion: "sad", look: { x: -0.3, y: 0.9 }, quiet: true }, [drip({ emotion: "neutral", look: "right" }), R], [
    { who: "Ray", text: "Not here.", x: 960, y: 300, size: 96 },
  ]),
  // 13 — Drip (amazed) looking at her shadow, on the wrong side of her now
  wide(RIGHT, { emotion: "neutral", look: { x: -0.7, y: 0.6 } }, [drip({ emotion: "amazed", look: { x: -1, y: 1 }, quiet: true }), R], [
    { who: "Drip", text: "Hey.\nMy\nshadow\nmoved.", x: 274, y: 682, size: 76 },
  ]),
  // 14 — Ray (neutral): quite sure
  wide(RIGHT, { emotion: "neutral", look: { x: -0.8, y: 0.2 }, quiet: true }, [drip({ emotion: "skeptical", look: "right" }), R], [
    { who: "Ray", text: "I did not\ntouch it.", x: 960, y: 320, size: 92 },
  ]),
  // 15 — Ray, close-up (excited): an idea
  rayAlone({ x: 1080, y: 580 }, 1.5, { emotion: "excited" }, [{ who: "Ray", text: "But I will!\nI will\ncatch one!", x: 510, y: 440, size: 100 }]),
  // 16 — (no words) the swoop left, right over where Drip's shadow was; it has swung right
  wide(SWOOP_L, { emotion: "excited", lean: -10, look: { x: 0.2, y: 1 } }, [drip({ emotion: "amazed", look: { x: -0.4, y: 0.6 }, quiet: true }), R], [], { swoop: "right" }),
  // 17 — Ray (amazed), lower, looking at the bare ground under him
  wide(PEER_L, { emotion: "amazed", look: { x: 0, y: 1 }, quiet: true }, [drip({ emotion: "amazed", look: { x: 0.5, y: 0.8 }, quiet: true }), R], [
    { who: "Ray", text: "It\njumped!", x: 830, y: 400, size: 110 },
  ]),
  // 18 — (no words) the swoop right, over where Rock's shadow was; both swing left
  wide(SWOOP_R, { emotion: "excited", lean: 10, look: { x: -0.2, y: 1 } }, [drip({ emotion: "excited", look: { x: -0.6, y: 0.8 } }), R], [], { swoop: "left" }),
  // 19 — Drip (excited) first; Ray (grumpy) scolding the shadow
  wide(SCOLD_R, { emotion: "grumpy", look: { x: -0.9, y: 0.7 }, quiet: true }, [drip({ emotion: "excited", arms: "rest", look: { x: -0.6, y: 0.8 } }), R], [
    { who: "Drip", text: "It\njumped\nagain!", x: 260, y: 700, size: 86 },
    { who: "Ray", text: "Stand still,\nshadow!", x: 950, y: 592, size: 88 },
  ]),
  // 20 — Ray high over their heads (skeptical); the shadows tiny, straight underneath
  wide(ABOVE, { emotion: "skeptical", look: { x: 0, y: 1 }, quiet: true }, [drip({ emotion: "excited", look: { x: 0.4, y: -0.8 } }), R], [
    { who: "Ray", text: "Now it is\nhiding\nunder you!", x: 1240, y: 300, size: 84 },
  ], { swoop: "down" }),
  // 21 — Ray low at the far left (amazed); the shadows stretch right across the page
  // Drip listens with her mouth shut; Ray's bubble sits up and right of him, clear of her tip.
  wide(LOW_LEFT, { emotion: "amazed", look: { x: 1, y: 0.3 }, quiet: true }, [drip({ emotion: "happy", look: "left", quiet: true }), R], [
    // Hand-aimed (BOOKS.md: same checks as the kit's): Ray's body box (his
    // wave) and Drip leave no room beside his face, so the bubble sits up
    // and right of him and the tail comes down to his right cheek, below the
    // eyes, instead of the kit's shoulder tip.
    { who: "Ray", text: "Now it is\nrunning!", x: 285, y: 570, size: 76, tailTo: { x: 322, y: 790 } },
  ]),
  // 22 — Drip (excited), bouncing; her long shadow bounces too
  wide(LOW_LEFT_2, { emotion: "happy", look: { x: 1, y: 0 } }, [drip({ emotion: "excited", wake: "startled", arms: "cheer", look: "left" }), R], [
    { who: "Drip", text: "Do it\nagain!", x: 980, y: 568, size: 110 },
  ]),
  // 23 — Ray (sad), drooping a little, not playing
  wide(DROOP_L, { emotion: "sad", lean: -8, brightness: 0.8, look: { x: 0.3, y: 0.8 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "I can not\ncatch it.", x: 710, y: 320, size: 92 },
  ]),
  // 24 — Ray alone, small on a lot of empty page (sad), over his pool of light
  rayAlone({ x: 1060, y: 720 }, 0.8, { emotion: "sad", look: { x: 0, y: 1 }, brightness: 0.85, quiet: true }, [
    { who: "Ray", text: "They all\nrun away\nfrom me.", x: 620, y: 420, size: 88 },
  ]),
  // 25 — (no words) Ray in the middle above them, looking down at both shadows, thinking
  wide(ABOVE, { emotion: "skeptical", look: { x: 0, y: 1 } }, [drip({ emotion: "neutral", look: { x: 0.5, y: -0.6 } }), R]),
  // 26 — Ray at the right (neutral), working it out; shadows point left
  wide(RIGHT_HI, { emotion: "neutral", look: { x: -0.7, y: 0.6 }, quiet: true }, [drip({ emotion: "neutral", look: "right" }), R], [
    { who: "Ray", text: "Away\nfrom me.", x: 990, y: 300, size: 96 },
  ]),
  // 27 — the same staging mirrored: Ray at the left (amazed); shadows point right
  wide(LEFT_HI, { emotion: "amazed", look: { x: 0.7, y: 0.6 }, quiet: true }, [drip({ emotion: "neutral", look: "left" }), R], [
    { who: "Ray", text: "Every\ntime.", x: 680, y: 220, size: 96 },
  ]),
  // 28 — Rock alone: the same drawing and lettering as page 6
  ROCK_YES,
  // 29 — Ray, close-up (excited): MAKE the biggest letters in the book (drawn by MakeBubble)
  {
    cast: [P29_RAY],
    words: P29_WORDS,
    under: () => <Pool at={P29_AT} scale={1.5} strength={1.1} />,
  },
  // 30 — Drip's question; Ray still at the left, above
  wide(P30_AT, { emotion: "happy", look: { x: 0.6, y: 0.7 } }, [drip({ emotion: "amazed", look: { x: -0.6, y: -0.6 }, quiet: true }), R], [
    { who: "Drip", text: "You made\nmine?", x: 1000, y: 650, size: 68 },
  ]),
  // 31 — the same picture; Ray's reply
  // Drip listening: mouth shut (a pleased smile, not the amazed O)
  wide(P30_AT, { emotion: "happy", look: { x: 0.6, y: 0.7 } }, [drip({ emotion: "happy", look: { x: -0.6, y: -0.6 } }), R], [
    { who: "Ray", text: "You stand.\nI shine.", x: 740, y: 400, size: 84 },
  ]),
  // 31 — Drip (proud)
  wide(LEFT_HI, { emotion: "happy", look: { x: 0.6, y: 0.4 } }, [drip({ emotion: "proud", look: "left" }), R], [
    { who: "Drip", text: "Good\nteam.", x: 270, y: 690, size: 100 },
  ]),
  // 33 — Ray close beside Drip, low: her shadow a giant Drip right across the page, behind Rock
  wide(CLOSE_DRIP, { emotion: "happy", look: { x: 0.8, y: -0.2 } }, [drip({ emotion: "excited", arms: "cheer", look: { x: 0.8, y: -0.4 } }), R], [
    // Hand-aimed: up and left over Ray, the tail drops steeply between her
    // raised left hand and her head to her cheek (the kit would end it on
    // her shoulder, above the eyes).
    { who: "Drip", text: "Look!\nI am BIG!", x: 308, y: 556, size: 96, tailTo: { x: 470, y: 866 } },
  ], {}, { Drip: 3.2 }),
  // 33 — Rock (neutral)
  wide(LEFT_HI, { emotion: "neutral", look: { x: 0.8, y: 0.3 } }, [drip({ emotion: "happy", look: "right", quiet: true }), rock({ closeUp: true } as Partial<RockPose>)], [
    { who: "Rock", text: "Make\nmine\nbig.", x: 1385, y: 650, size: 84 },
  ]),
  // 34 — (no words) Ray close beside Rock, low: Rock's shadow the biggest thing in the book
  wide(CLOSE_ROCK, { emotion: "happy", look: { x: -0.8, y: -0.2 }, scale: 0.85 }, [drip({ emotion: "excited", arms: "cheer", look: { x: 0.4, y: -0.8 } }), R], [], {}, { Rock: 2.1 }),
  // 35 — Rock alone, large (neutral); Ray close at his right, off the page: a giant shadow behind
  (() => {
    const big = rock({ x: 1060, scale: 1.6, closeUp: true } as Partial<RockPose>);
    const light = { x: 1660, y: 900 };
    return {
      cast: withShadows(light, [big], { Rock: 1.6 }),
      words: [{ who: "Rock", text: "Big.", x: 690, y: 640, size: 130 }],
      under: () => <LightPool cx={1600} cy={G + 40} rx={200} ry={50} color="#ffc23d" core="#fff6d0" />,
    };
  })(),
  // 36 — Ray (proud), still at the right, looking down at the pool of light under him
  wide(RIGHT, { emotion: "proud", look: { x: 0, y: 1 } }, [drip({ emotion: "happy", look: "right" }), R], [
    { who: "Ray", text: "Look down.\nThat is\nalso me.", x: 950, y: 300, size: 84 },
  ], { under: () => <Pool at={RIGHT} scale={RAY_EDGE} strength={1.3} maxRx={150} /> }),
  // 37 — Drip (grumpy, determined) pouncing at her shadow; Ray sneaking round behind her
  // (Ray drawn first, so he peeps out from behind her.)
  {
    cast: withShadows(SNEAK_R, [
      ray(SNEAK_R, { emotion: "happy", look: { x: -1, y: 0.3 }, lean: -8, scale: 0.8 }),
      drip({ x: 640, emotion: "grumpy", wake: "startled", arms: "hips", lean: -14, look: { x: -0.8, y: 0.8 }, quiet: true }),
      R,
    ]),
    words: [{ who: "Drip", text: "Stand\nstill,\nshadow!", x: 285, y: 700, size: 72 }],
    under: () => <Pool at={SNEAK_R} scale={0.8} maxRx={110} />,
  },
  // 38 — end page: Ray ABOVE; Drip and Rock making shapes with their shadows
  (() => {
    const at = ABOVE;
    return {
      kind: "end" as const,
      cast: withShadows(at, [drip({ emotion: "excited", arms: "cheer", look: { x: 0.3, y: 0.8 } }), rock(), ray(at, { emotion: "happy", look: { x: 0, y: 1 } })], {}, END_SH),
      under: () => <Pool at={at} maxRx={170} />,
      html: <SmallText text="The End" x={820} y={1140} size={72} />,
    };
  })(),
];

// Drawing pages: page 29's bubble is laid out by hand (MakeBubble), so its
// words are dropped from the drawn page; book.json still comes from PAGES.
const DRAWN = PAGES.map((p, i) => (i === 29 ? { ...p, words: [], over: () => <MakeBubble /> } : p));
const META = { slug: "where-is-my-shadow", title: "Where Is My Shadow?" };

export const BOOK: BookDef = {
  ...makeBook({ ...META, pages: DRAWN }),
  bookJson: () => bookJsonOf({ ...META, pages: PAGES }),
};

import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { DripArt, type Mood } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { blink, Bubble, FONT, lightOf, mixSky, pop, ramp, SKIES, toScreen, track, type Cam, type Sky } from "../../lib/cute/stage";
import { clamp01, soft, Cast, Crab, DOWN, Halo, HatRock, lerp, Mound, Pull, pulledPath, SeaHalf, Seaweed, SeaLetter, seaAt, SHIFT, ShellHat, skyAt, Through, Twinkle, WalkKid, WalkLegs, WalkWagon, type Pt } from "./act2props";
import { Hole } from "./act1props";
import { hold, Says, useS, type S, type SceneDef } from "./engine";
import { MOUTHS } from "./mouths";
import { ballX, bump, darkOf, during, eyes, Flag, LINE, live, MoonArt, near, ringPath, RoundWindow, Shore, Space, STRETCH, SunnyArt, Svg, TideDrip, wobble, World, WORLD_R } from "./sets";
import { SandBall } from "./cast";

/** Rock and Nipper after the sea has been: everybody stands where they stand when the camera goes down. */
const HOME: Cam = { x: 425, y: 895, z: 1.6 };
const HOME_EDGE = 376, HOME_X = 436;
const MOON_BELOW = { x: 1330, y: 760, s: 2.3 }, WINDOW_TOP = { x: 410, y: 380, r: 316 };
/** What the round window shows of him after the camera has gone through the world: the same sand, the same water. */
const HomeWindow: React.FC<{ s: S; x: number; y: number; r: number; k: number; look: Pt; cross: number; mood?: Mood; sq?: number }> = ({ s, x, y, r, k, look, cross, mood, sq = 0 }) => {
  if (k <= 0.01) return null;
  const { f } = s, L = lightOf(SKY5);
  return (
    <RoundWindow id="hw5" x={x} y={y} r={r} k={k} zoom={0.72} cx={960} cy={540}>
      <Shore id="HW" f={f} behind={<Hole />} cam={{ x: HOME_X + 20, y: 892, z: 1.6 }} house={false} sky={SKY5} edge={HOME_EDGE}>
        <Cast x={HOME_X} y={LINE + 66} w={78} tall={90} sun={-0.45} />
        <Crab id="nw" light={L} x={HOME_X} s={0.92} t={f / 30} sq={sq} cross={cross} mood={{ ...live(s, "nipper", 5, { look, smile: 0.3, frown: cross > 0.5 }), ...mood }} />
      </Shore>
    </RoundWindow>
  );
};

// 5. It is all mine.
const SKY5: Sky = { ...SKIES.day, lx: 0.45, ly: -0.9 };
const LIE_X = 620, WONKY = 12;
/** Where he starts the line, beside his hole, and how far to his left his free claw is. */
const START_X = 366, REACH = 118;
const Scene5: React.FC = () => {
  const s = useS(); const { f } = s;
  const wait = s.at("a2_03"), night = s.at("a2_04"), gone = s.end("a2_04"), mine = s.at("a2_05"), M = s.beat("busy"), hi = s.at("a2_06"), slide = s.end("a2_06") - 4, who = s.at("a2_07"), did = s.at("a2_08"), dive = s.beat("dive"), there = s.beat("there"), wrong = s.at("a2_09"), lie = M + 172, SET = [M + 44, M + 58];
    const sun = f < M ? ramp(f, 0, M, 1, 0.9) : f < lie ? lerp(0.9, 0.55, clamp01((f - M) / (lie - M))) : lerp(0.55, -0.55, clamp01((f - lie) / (hi - lie)));
  const sky: Sky = { ...mixSky(SKIES.dawn, SKIES.day, ramp(f, 0, mine)), lx: -sun, ly: -0.45 - 0.5 * (1 - Math.abs(sun)) }, L = lightOf(sky);
  const roar = Math.max(during(f, s.at("a2_01"), s.end("a2_01"), 5), 0.7 * during(f, s.at("a2_02"), s.end("a2_02"), 5));

  // --- the camera
  const cam = track<Cam>(f, [[0, { x: 610, y: 660, z: 1.06 }], [wait - 10, { x: 620, y: 665, z: 1.1 }], [night + 10, { x: 610, y: 700, z: 1.28 }], [mine - 8, { x: 560, y: 700, z: 1.28 }], [mine + 10, { x: 420, y: 790, z: 1.62 }], [M - 6, { x: 430, y: 790, z: 1.66 }], [M + 26, { x: 760, y: 790, z: 1.5 }], [M + 62, { x: 850, y: 820, z: 1.75 }], [M + 104, { x: 890, y: 820, z: 1.8 }], [M + 122, { x: 1060, y: 850, z: 2.3 }], [lie - 10, { x: 1062, y: 850, z: 2.36 }], [lie + 34, { x: 560, y: 660, z: 1.06 }], [slide, { x: 590, y: 670, z: 1.1 }], [slide + 60, { x: 430, y: 780, z: 1.42 }], [who + 20, { x: 427, y: 790, z: 1.5 }], [did - 40, HOME], [dive, HOME]]);
  const D = ramp(f, dive, there) * DOWN.moon, below = f > dive;
  // up out of the picture when we are close: nobody's hat or mountain in front of his face
  const sunX = 960 - sun * 640, sunY = 190 + sun * sun * 110 + (1 - ramp(f, -6, 26)) * 560 - 420 * soft(cam.z, 1.3, 1.55);

  // --- the sea: out, and back while nobody looks
  const edge = f < slide ? track(f, [[M, { e: 5200 }], [lie, { e: 2300 }], [lie + 40, { e: 1560 }], [hi, { e: 800 }], [slide, { e: 742 }]]).e : track(f, [[slide, { e: 742 }], [slide + 50, { e: 350 }], [slide + 78, { e: HOME_EDGE }]]).e;
  const drip = ramp(f, hi - 22, hi - 2), dripPush = 110 * ramp(f, slide, slide + 30) + 45 * ramp(f, slide + 40, who);
  // it was not her: she looks at the sky, and when he looks at her she shakes her head
  const no = during(f, did - 32, did - 4, 5), dripLook: Pt = f < slide + 60 ? [-0.8, 0.5] : f < did - 8 ? (no > 0.05 ? [Math.sin((f - did) / 2.6) * 1.5 * no, 0] : eyes(f, [[slide, -0.8, 0.4], [who + 56, -0.8, 0], [who + 84, 0.8, -1]])) : eyes(f, [[did - 9, 0, 0], [did - 6, -0.7, 1]]);

  // --- Nipper
  const bumpAt = M + 99, over = ramp(f, lie, lie + 24), down = ramp(f, lie + 24, lie + 34), floatK = clamp01((f - slide) / 50);
  const nx = f < M ? START_X : f < M + 74 ? track(f, [[M, { x: START_X }], [M + 34, { x: ballX(11) + REACH }], [M + 46, { x: ballX(11) + REACH }], [M + 51, { x: ballX(12) + REACH }], [M + 60, { x: ballX(12) + REACH }], [M + 68, { x: 1096 }]]).x : f < lie ? 1096 - 92 * pop(f, bumpAt - 5, 8) * (1 - ramp(f, bumpAt + 8, bumpAt + 18)) : f < slide + 6 ? lerp(1096, LIE_X, over) : Math.min(LIE_X, Math.max(HOME_X, edge + 72));
  const up = ramp(f, who + 2, who + 12), flat = down * (1 - up), carried = floatK > 0 && floatK < 1 ? 1 : 0;
  const ny = LINE + 64 + (f >= lie ? 34 * over * (1 - ramp(f, slide, slide + 50)) : 0) + flat * 22;
  const walking = (f > M && f < M + 34) || (f > M + 46 && f < M + 51) || (f > M + 60 && f < M + 68) || (f > lie && f < lie + 24) ? 1 : 0;
  const balls = f < M ? 0 : f < SET[0] ? Math.min(10, Math.max(0, (nx - REACH - 400) / 46 + 1)) : f < bumpAt ? 11 : 12;
  // one claw keeps the hundredth, the other one lays the line: up with it, over, and down
  const laying = f > M + 2 && f < M + 62, reach = 0.12 + 0.5 * (bump(f, M + 34, SET[0] - M - 33) + bump(f, M + 48, SET[1] - M - 47));
  const inClaw = (i: 0 | 1) => { const from = i ? M + 48 : M + 34, k = ramp(f, SET[i] - 5, SET[i]), to = i ? LINE + 34 : LINE - 14; return { x: lerp(nx - REACH, ballX(11 + i), k), y: lerp(ny - 98 - reach * 64, to, k), s: 0.66 * pop(f, from, 6) }; };
  const joy = during(f, mine + 2, M - 4, 7), startle = bump(f, s.at("a2_01") + 2, 16) + 0.8 * bump(f, hi + 5, 12);
  const breath = during(f, M + 118, M + 130, 3), rub = during(f, M + 132, M + 156, 4), proud = during(f, M + 156, lie - 2, 5);
  const checkL = gone + 24, checkR = gone + 44;
  const look: Pt = f < wait ? eyes(f, [[0, 0, 0.6], [8, -1, -0.7], [wait - 16, 0, 0]])
    : f < M ? eyes(f, [[wait, 1, -0.5], [night + 4, 1, -0.4], [gone + 10, 1, 0], [checkL, -1, -0.1], [checkR, 1, -0.1], [mine - 8, 0, 0], [M - 14, 0.8, 0.5]])
    : f < hi ? eyes(f, [[M, 0.6, 0.8], [M + 33, -1, 0.5], [M + 46, 0.3, 0.2], [M + 50, -1, 0.4], [M + 55, 0, 0], [M + 66, -0.9, 0.5], [bumpAt - 14, -1, 0.7], [bumpAt + 10, -0.8, 0.5], [M + 112, 0, 1], [M + 157, 0, -0.1], [lie, -0.7, 0.3], [lie + 24, 0, 0]])
    : eyes(f, [[hi, 0.8, -0.6], [slide + 4, 0.8, -0.5], [slide + 30, 0.4, 0.4], [slide + 66, 0, 0], [who + 38, 0.9, -0.8], [who + 54, -0.7, -0.9], [who + 70, 0, -1], [who + 86, 0, 0], [who + 100, -1, -0.1], [did - 24, 0.8, -0.2], [did - 10, 0, 1]]);
  const dozing = f > lie + 30 && f < hi + 4, dead = f > slide + 60 && f < who;
  const mood = live(s, "nipper", 5, { look, smile: f < wait ? 0.2 : f < mine ? 0 : dead ? -0.15 : f > hi ? 0 : 1.1, shut: dozing || (rub > 0.5 && f > M + 140) ? true : dead ? (f > slide + 84 && f < slide + 89) : undefined });
  if (breath > 0.2) mood.open = 0.35 * breath; else if (startle > 0.2 && s.mouth("nipper") === 0) mood.open = startle * 0.5;
  const tapFoot = f > wait && f < night ? 0.5 : 0;
  const hatOff = who + 24, hatK = pop(f, lie + 14, 14), hatFly = clamp01((f - hatOff) / 26);

  // --- the others
  const rockLook = eyes(f, [[0, -0.8, -0.8], [wait - 10, 0.8, -0.4], [checkL + 5, -1, 0], [checkR + 5, 1, 0], [mine + 4, 0.6, 0.3], [M + 30, 0.9, 0.2], [lie + 46, 1, -0.2], [lie + 84, 0.7, 0.5], [lie + 102, 1, -0.1], [hi - 40, 0, 0], [hi, 0.9, 0], [slide + 30, 0.7, 0.4], [who + 90, 0.8, 0.3], [who + 104, 0, 0], [did - 6, 0.6, 1]]);
  const rockMood: Mood = { look: rockLook, smile: f > hi - 40 && f < hi ? -0.1 : 0.3, open: 0.22 * during(f, lie + 86, lie + 100, 4), shut: blink(f, 2) || (f > who + 110 && f < who + 116) };
  const sinks = 120 * ramp(f, wait, night) + 700 * ramp(f, gone - 2, gone + 28), moonY = 300 + sinks;
  const moonMood = live(s, "moon", 1, { look: f < wait ? [-1, -0.1] : [-0.7, 0.5], smile: f < wait ? -0.1 : 0.5, shut: roar > 0.6 ? true : undefined });

  const weed = ramp(f, M + 64, M + 72) * (1 - ramp(f, M + 110, M + 118)), taut = pop(f, M + 70, 14) * (1 - ramp(f, M + 108, M + 116));
  const oneX = f < SET[1] ? inClaw(1).x : ballX(WONKY), oneY = f < SET[1] ? inClaw(1).y : LINE - 14 + 48 * (1 - pop(f, bumpAt, 9)) - bump(f, bumpAt, 9) * 24;
  const nb = (dx: number, dy: number, extra = {}) => near(cam, nx, ny - 70, dx, dy, 1, extra);
  return (
    <Svg>
      <g transform={`translate(0 ${-D})`}>
        {D < 1080 ? <Shore f={f} cam={cam} sky={sky} edge={edge} wet={f < M ? undefined : edge - 300} balls={balls} waves={0.6} volcano={{ look: [clamp01(-sun + 0.4) - 0.6, -0.6], shut: roar > 0.6 || (f + 40) % 131 < 4 }}
          inSky={<>
            <g transform={`translate(${sunX} ${sunY}) scale(${1.02 + roar * 0.12})`}><SunnyArt id="su" t={f} flare={roar} mood={live(s, "sunny", 2, { look: f < wait ? [0.6, 0.4] : [0.2 + sun * 0.4, 0.7], smile: 1 })} /></g>
            {f < mine ? <g transform={`translate(1560 ${moonY}) scale(1.3)`}><MoonArt id="mo" phase={0.09} {...darkOf(sky)} pale={0.94} mood={moonMood} /></g> : null}
          </>}
          behind={<>
            <Hole /><HatRock light={L} mood={rockMood} sun={sun} />
            {Array.from({ length: Math.floor(balls) }, (_, i) => (ballX(i + 1) < edge - 10 ? <Cast key={i} x={ballX(i + 1)} y={LINE + 4} w={15} tall={52} sun={sun} k={0.8} /> : null))}
            {drip > 0.01 ? <TideDrip f={f} edge={edge + dripPush} sky={sky} up={drip} wave={f < slide + 10 ? f / 3.4 : 0} mood={live(s, "drip", 3, { look: dripLook, smile: f > who + 84 ? 0.35 : 1, brow: f > who + 80 && f < did - 6 ? 0.6 : undefined })} /> : null}
          </>}>
          
          {weed > 0.01 ? <g opacity={Math.min(1, weed * 3)}><Seaweed x0={392 + (1 - weed) * 500} x1={lerp(980, 934, taut)} y={LINE + 14 + (1 - weed) * 60} taut={taut} f={f} /></g> : null}
          <Cast x={nx} y={ny + 2 - flat * 6} w={f >= lie ? 96 : 78} tall={96} sun={sun} k={1 - joy * 0.4 * Math.abs(Math.sin((f - mine) / 5))} />
          {/* a pillow of sand */}
          {flat > 0.05 && f < slide + 20 ? <path d={`M ${LIE_X - 126} ${LINE + 104} Q ${LIE_X - 90} ${LINE + 104 - 74 * down} ${LIE_X - 30} ${LINE + 104 - 34 * down} Q ${LIE_X + 10} ${LINE + 92} ${LIE_X + 30} ${LINE + 104} Z`} fill="#eccb98" /> : null}
          {carried ? <path d={`M ${nx - 130} ${ny + 6 + Math.sin(f / 3) * 4} q 60 -26 130 -6 q 70 20 150 -4 q 30 34 -30 40 q -140 20 -240 0 Z`} fill={mixSky(sky, sky, 0).seaA} opacity={0.9} /> : null}
          <Crab id="n" light={L} x={nx} y={ny} s={0.7} t={f / 30} walk={walking || tapFoot} ball={joy > 0.1 || laying ? "up" : "hug"} arms={laying ? reach : joy * (0.8 + 0.2 * Math.sin(f / 3))}
            lift={joy * Math.abs(Math.sin((f - mine) / 5)) * 46 + startle * 26 + bump(f, who + 23, 12) * 30} rot={-24 * flat + (carried ? Math.sin(f / 5) * 4 : 0) - 10 * bump(f, bumpAt - 5, 12) + (f > checkL && f < mine - 8 ? (f < checkR ? -7 : 7) : 0)}
            sq={0.1 * startle - 0.12 * during(f, M + 72, bumpAt - 8, 6) - 0.07 * (bump(f, SET[0] - 4, 9) + bump(f, SET[1] - 4, 9)) + 0.06 * proud} droop={0.8 * during(f, M + 73, bumpAt - 6, 6) + 0.5 * down * (f < hi ? 1 : 0)} cross={during(f, wait + 4, night - 6, 8) * 0.8 + ramp(f, who + 44, who + 50) * (1 - ramp(f, did + 2, did + 10))}
            mood={mood}>
            {rub > 0.05 ? <g transform={`translate(${Math.sin(f / 1.7) * 26} ${58 + Math.cos(f / 1.7) * 7})`} opacity={Math.min(1, rub * 2)}><path d="M -40 -6 Q -20 -24 6 -14 Q 34 -20 42 2 Q 30 22 0 16 Q -34 20 -40 -6 Z" fill="#3f9466" /><path d="M -26 -2 Q 0 -12 28 0" stroke="#7fd09a" strokeWidth={5} strokeLinecap="round" fill="none" /></g> : null}
            {hatK > 0.01 && hatFly < 1 ? <g transform={`translate(${hatFly * -294} ${-122 - (1 - hatK) * 90 - Math.sin(hatFly * Math.PI) * 130 + hatFly * 128}) rotate(${-6 - hatFly * 354}) scale(${1.02 * Math.min(1, hatK * 1.4) * (1 - 0.45 * soft(hatFly, 0.6, 1))})`} opacity={1 - soft(hatFly, 0.9, 1)}><ShellHat /></g> : null}
          </Crab>
          {f > M + 34 && f < SET[0] ? <g transform={`translate(${inClaw(0).x} ${inClaw(0).y}) scale(${inClaw(0).s})`}><SandBall id="eleven" light={L} /></g> : null}
          {f > M + 48 && f < bumpAt + 12 ? <g transform={`translate(${oneX} ${oneY}) scale(${f < SET[1] ? inClaw(1).s : 0.66})`}><SandBall id="wonky" light={L} /></g> : null}
          {breath > 0.05 ? <g fill="#fff" opacity={breath * 0.75}><ellipse cx={nx} cy={ny - 22} rx={16 + breath * 14} ry={9} /><ellipse cx={nx + 22} cy={ny - 14} rx={12} ry={7} /></g> : null}
          <Twinkle x={nx + 15} y={ny - 36} k={bump(f, M + 153, 18)} s={0.85} /><Twinkle x={nx - 16} y={ny - 14} k={bump(f, M + 160, 14)} s={0.5} />
        </Shore> : null}
        {/* where her voice comes up through the sand */}
        {f > did - 6 ? <g transform={`translate(957 954) scale(${pop(f, did - 6, 10)})`}><ellipse rx={46} ry={13} fill="#e6b98c" /><ellipse cy={1} rx={27} ry={7} fill="#8f5f4e" />{[-1, 1].map((d) => <circle key={d} cx={d * (40 + 26 * ramp(f, did - 6, did + 6))} cy={-4 - 30 * bump(f, did - 6, 14)} r={6} fill="#f3d9a4" />)}</g> : null}
        {below ? <Through f={f} /> : null}
      </g>
      {/* and there she is */}
      {D > DOWN.moon - 1300 ? <>
        <g opacity={ramp(f, there - 26, there + 4)}><Space f={f} /></g>
        <g transform={`translate(${MOON_BELOW.x} ${MOON_BELOW.y + DOWN.moon - D}) scale(${MOON_BELOW.s})`}>{Halo(230)}<MoonArt id="mb" phase={0} mood={{ look: [-0.5, -0.9], smile: 0.6, shut: (f > there + 6 && f < there + 11) || (f > s.end("a2_09") - 30 && f < s.end("a2_09") - 25) }} /></g>
      </> : null}
      <HomeWindow s={s} {...WINDOW_TOP} k={pop(f, there - 2, 18)} look={eyes(f, [[0, 0.3, 1], [wrong + 30, 0.6, 1], [wrong + 78, 0, 0.2], [wrong + 104, 0.4, 1]])} cross={ramp(f, wrong + 32, wrong + 40)} sq={0.05 * Math.sin(f / 3) * during(f, wrong + 34, wrong + 114, 6)} />
      <Grain />
      <g transform={`translate(0 ${-D * (f < there - 10 ? 1 : 0)})`}>
        <Says by={{ sunny: near(cam, sunX, sunY + 40, 450, -110, 0.35), moon: near(cam, 1560, 450, -500, -150, 0.35), nipper: nb(400, -390, { max: 13 }), drip: near(cam, edge + dripPush + 190, LINE - 70, 150, -330), a2_07: nb(135, -420, { max: 18 }), a2_08: { x: 960, y: 820, tx: 930, ty: 1500 }, a2_09: { x: 1190, y: 250, tx: WINDOW_TOP.x + 20, ty: WINDOW_TOP.y + 50, max: 26 } }} />
      </g>
    </Svg>
  );
};

// 6. The walk, and what is under our feet.
const A = STRETCH.moon;
/** The race: where the middle of the world stands before she pulls, and how big it all is. */
const RACE = { x: 760, y: 540, z: 1.9 };
/** Then we stand further back: the world, the Moon in line with it, his window at the bottom left. */
const TURN = { x: 1070, y: 540, z: 1.58 }, MOON_SIDE = { x: 1750, y: 540, s: 1.1 }, WINDOW_LOW = { x: 312, y: 756, r: 272 };
/** Degrees the world turns in a frame: a quarter of a turn in 80 frames. */
const QUARTER = 80;
const COL = { sea: "#4fb4e6", foam: "#d9f6ff" };
/** His four words are one recording: [first frame of the word in the clip, beat]. Each is played when the ring says so. */
const CALLS: [number, string, string][] = [[3, "in1", "In."], [23, "out1", "Out."], [44, "in2", "In."], [64, "out2", "Out."]];
/** He says it this many frames before the flag is right there, so that the word sits on the moment. */
const LEAD = 14;
/** The edge of the sea in the round window, at the thin part and at the top of a pile. */
const LOW = 1020, HIGH = 500;
const callMouth = (f: number, at: (b: string) => number) => { for (const [from, b] of CALLS) { const t = f - at(b) + LEAD; if (t >= 0 && t < 14) return clamp01(Number(MOUTHS.a2_19_nipper[from + t] ?? 0) / 9); } return 0; };

/** The way over the window's sky, up at the left and down at the right, for whoever is highest when the flag is at `top` degrees. */
const across = (turn: number, top: number) => { const q = (((turn - top) * Math.PI) / 180); return `translate(${950 - 350 * Math.sin(q)} ${620 - 265 * Math.cos(q)})`; };
/** His beach, live: the sea stands where the ring over the flag says. Going out he lays a line, coming in she takes it. */
const BeachLive: React.FC<{ s: S; f: number; turn: number; k: number; open: number; still?: boolean }> = ({ s, f, turn, k, open, still }) => {
  if (k <= 0.01) return null;
  // he hears his own name
  const named = still ? during(s.f, s.end("a2_17") - 22, s.at("a2_18") + 16, 5) : 0;
  const h = seaAt(turn, A), rising = seaAt(turn - 1, A) >= h, edge = lerp(LOW, HIGH, h), sky = skyAt(turn), L = lightOf(sky), x = edge - 165;
  const moving = !still && h > 0.02 && h < 0.98;
  return (
    <RoundWindow id="bl" {...WINDOW_LOW} k={k} zoom={0.62} cx={960} cy={540}>
      <Shore id="BL" f={f} cam={{ x: 640, y: 812, z: 1 }} sky={sky} edge={edge} wet={edge - (rising ? 60 : 330)} balls={still ? 0 : rising ? 9 : Math.max(0, Math.floor((x - 60 - 400) / 46) + 1)}
        inSky={<><g transform={`${across(turn, 0)} scale(.85)`}><MoonArt id="wm" phase={0.07} {...darkOf(sky)} mood={{ look: [0, 0.8] }} /></g><g transform={`${across(turn, 180)} scale(.52)`}><SunnyArt id="ws" t={f} mood={{ open: 0 }} /></g></>}>
        <TideDrip id="wd" f={f} edge={edge + 20} sky={sky} up={soft(h, 0.5, 0.9)} wave={h > 0.8 ? f / 4 : 0} mood={{ open: h > 0.8 ? 0.5 : 0, look: [-0.6, 0.2] }} s={0.95} />
        <Cast x={x} y={LINE + 66} w={90} tall={0} sun={0} />
        <Crab id="nl" light={L} x={x} s={0.95} t={f / 30} walk={moving ? 1 : 0} lift={bump(s.f, s.end("a2_17") - 20, 11) * 30 + (bump(s.f, s.beat("in1") - LEAD, 10) + bump(s.f, s.beat("in2") - LEAD, 10)) * 24} rot={moving ? (rising ? -5 : 5) : 0}
          mood={{ open, look: named > 0.3 ? [0, 0] : rising ? [0.9, -0.1] : [0.9, 0.5], smile: rising ? 0 : 1.1, shut: blink(f, 5) && open === 0 }} />
      </Shore>
    </RoundWindow>
  );
};

const Scene6: React.FC = () => {
  const s = useS(); const { f } = s;
  if (f >= s.beat("outside")) return <Outside s={s} />;
  if (f >= s.beat("card")) return <Card s={s} />;
  const thick = s.at("a2_10") + 62, walk = s.at("a2_11"), ran = walk + 56, left = walk + 96, still = s.at("a2_12"), melt = s.beat("melt"), n1 = s.at("a2_13"), n2 = s.at("a2_14"), n3 = s.at("a2_15"), waitFor = s.at("a2_16"), fz = s.beat("freeze"), sum = s.at("a2_17"), pile = sum + 64, today = sum + 134, stay = s.at("a2_18");
  // the freeze stops everything that moves by itself
  const g = f < fz ? f : f < sum ? fz : f - (sum - fz);
  const wide = ramp(f, today - 24, today + 14);
  const cx = lerp(RACE.x, TURN.x - SHIFT * TURN.z, wide), cy = lerp(RACE.y, TURN.y, wide), z = lerp(RACE.z, TURN.z, wide);
  const moon = track(f, [[0, { ...MOON_BELOW }], [50, { ...MOON_SIDE, x: 1700 }], [today - 24, { ...MOON_SIDE, x: 1700 }], [today + 14, MOON_SIDE]]);

  // --- first: the world comes down past us, with a sea as thin as it is
  const come = ramp(f, 4, 52), first = 1 - ramp(f, walk - 6, walk + 6), base = lerp(146, SEA_START, pop(f, thick, 26));
  // --- the walk: together, then not
  const paper = ramp(f, walk, walk + 5) * (1 - ramp(f, melt, melt + 16)), roll = ramp(f, walk, walk + 22);
  const kidX = 940 + 200 * ramp(f, ran - 6, ran + 44), legX = 785, wagX = 590 - 265 * ramp(f, left - 10, still + 24);
  const step = (g - walk) / 4.4, going = 1, ground = 726;
  // --- the melt: each into its own piece, in its own place
  const m2 = pop(f, melt, 24), m1 = pop(f, melt + 16, 24), m3 = pop(f, melt + 32, 24), whole = f > melt + 55;
  const p = { near: ramp(f, n1 + 60, n1 + 128), mid: ramp(f, n2 + 48, n2 + 92), far: ramp(f, n3 + 60, n3 + 118) };
  // where each piece is now, in world units
  const nearC = lerp(173, SHIFT + 194, p.near), farC = -lerp(173, 194 - SHIFT, p.far), midC = SHIFT * p.mid;
  const icons = 1 - ramp(f, waitFor - 14, waitFor), tags = Math.max(0, icons);
  const arrows = 1 - ramp(f, fz - 4, fz + 8);
  // --- Drip, at the very back
  const drip = pop(f, waitFor - 16, 16) * (1 - ramp(f, today - 34, today - 18)), dripX = cx + (SHIFT - 249) * z * 1 - 40;
  // --- the flag, and one day
  const turn = turnAt(s, f), flag = pop(f, today - 4, 18), axis = during(f, stay + 4, s.beat("in1") - 40, 14), win = pop(f, today + 12, 20);
  const say = Math.max(callMouth(f, s.beat), s.mouth("nipper")), glow = (at: number, len: number) => during(f, at, at + len, 8) * (0.7 + 0.3 * Math.sin(f / 5));
  const worldX = cx + midC * z, sixes = during(f, s.at("a2_20") + 160, s.beat("card") + 30, 8);
  return (
    <Svg>
      <Space f={g}>
        <defs>
          <clipPath id="paper"><rect x={90 + (1 - roll) * 660} y={310} width={1320 - (1 - roll) * 1320} height={530} rx={34} /></clipPath>
        </defs>
        {/* her line through the middle of everything */}
        {axis > 0.01 ? <path d={`M ${TURN.x - 249 * z - 70} ${TURN.y + 0} L ${moon.x - 130} ${lerp(TURN.y, moon.y, 0.9)}`} stroke="#fff0c4" strokeWidth={9} strokeLinecap="round" strokeDasharray="1 27" strokeDashoffset={-f * 1.4} opacity={axis} /> : null}
        <g transform={`translate(${moon.x} ${moon.y}) scale(${moon.s})`}>{Halo(230)}<MoonArt id="mb" phase={0} mood={{ look: f < walk ? [-0.7, -0.4] : [-1, 0], smile: f > n1 && f < fz ? 0.9 : 0.6, shut: blink(g, 1) }} /></g>

        {/* the world as it is, then the sea drawn much too thick */}
        {first > 0 ? <g opacity={first} transform={`translate(1110 ${lerp(-420, 540, come)}) scale(1.5)`}>
          <path d={ringPath(0, 0, base, f)} fill={COL.sea} opacity={0.92} /><path d={ringPath(0, 0, base, f)} fill="none" stroke={COL.foam} strokeWidth={5 + 2 * pop(f, thick, 26)} />
          <World id="w0" f={f} r={WORLD_R} lit={180} night={0.35} />
        </g> : null}

        {/* the three pieces */}
        {f > melt - 1 ? <g transform={`translate(${cx} ${cy}) scale(${z})`}>
          {/* where the sea was before she pulled */}
          <circle r={SEA_START} fill="none" stroke="#fff6d8" strokeWidth={3.5} strokeDasharray="3 13" strokeLinecap="round" opacity={0.6 * ramp(f, n1 + 40, n1 + 60) * (1 - ramp(f, today - 40, today - 20))} />
          {whole ? <><path d={`${pulledPath(p, A, g)}Z`} fill={COL.sea} opacity={0.94} /><path d={`${pulledPath(p, A, g)}Z`} fill="none" stroke={COL.foam} strokeWidth={7} strokeLinejoin="round" opacity={0.9} /></> : <>
            <SeaHalf side={1} k={ramp(f, melt + 16, melt + 40)} fill={COL.sea} foam={COL.foam} f={g} /><SeaHalf side={-1} k={ramp(f, melt + 32, melt + 56)} fill={COL.sea} foam={COL.foam} f={g} />
          </>}
          {/* gold on the pile we are talking about */}
          {[[sum + 30, 34, -52, 52], [pile + 10, 60, 128, 232]].map(([at, len, a0, a1]) => <path key={at} d={pulledPath(p, A, g, a0, a1)} stroke="#ffd45e" strokeWidth={15} strokeLinecap="round" fill="none" opacity={glow(at, len)} />)}
          <g transform={`translate(${midC} 0) scale(${m2})`}>
            <g transform={`rotate(${turn})`}><g transform="rotate(90)"><World id="w1" f={0} r={WORLD_R} lit={180 - turn - 90} night={0.35} /></g></g>
            {flag > 0.01 ? <g transform={`rotate(${turn}) translate(${WORLD_R - 6} 0) rotate(90) scale(${flag})`}><Flag f={g} /></g> : null}
          </g>
        </g> : null}

        {/* the walk, on paper */}
        {paper > 0 ? <g opacity={paper}>
          <rect x={90 + (1 - roll) * 660} y={310} width={Math.max(0, 1320 - (1 - roll) * 1320)} height={530} rx={34} fill="#fff6e2" />
          <g clipPath="url(#paper)">
            <path d={`M 60 ${ground} Q 400 ${ground - 8} 760 ${ground} T 1440 ${ground - 2} V 860 H 60 Z`} fill="#f3d7a2" /><path d={`M 60 ${ground} Q 400 ${ground - 8} 760 ${ground} T 1440 ${ground - 2}`} stroke="#c99a62" strokeWidth={7} fill="none" />
            {Array.from({ length: 9 }, (_, i) => { const x = 1480 - ((((f - walk) * 5 * going + i * 170) % 1500) + 1500) % 1500; return i % 3 ? <path key={i} d={`M ${x} ${ground + 44 + (i % 2) * 22} h 34`} stroke="#d9b27a" strokeWidth={7} strokeLinecap="round" /> : <path key={i} d={`M ${x} ${ground - 2} q -4 -26 -16 -40 M ${x} ${ground - 2} q 2 -30 2 -50 M ${x} ${ground - 2} q 6 -24 18 -38`} stroke="#7fb86a" strokeWidth={7} strokeLinecap="round" fill="none" />; })}
          </g>
        </g> : null}
        {/* the three walkers: on the paper first, then on a bit of it, inside the piece they have become */}
        {f > walk + 14 && tags > 0 ? <g opacity={tags * ramp(f, walk + 14, walk + 26)}>
          <Badge id="b2" k={m2} from={[legX, ground + 6]} to={[cx + midC * z, cy]} r={82} s={0.62} mid={-78}><WalkLegs t={step} go={going} /></Badge>
          <Badge id="b3" k={m3} from={[wagX, ground + 12]} to={[cx + farC * z, cy]} r={62} s={0.4} mid={-116}><WalkWagon id="wr" roll={(g - walk) * 2.4 * going} bounce={Math.abs(Math.sin(step * 0.8)) * 5 * going} mood={live(s, "rock", 5, { look: [0.8, 0], smile: 0.4 })} /></Badge>
          <Badge id="b1" k={m1} from={[kidX, ground + 8]} to={[cx + nearC * z, cy]} r={62} s={0.4} mid={-140}><WalkKid t={step * (f > ran ? 1.6 : 1)} go={going} /></Badge>
        </g> : null}

        {/* most, a bit less, least */}
        {arrows > 0 && f > n1 ? <g opacity={arrows}>
          <Pull x={cx + nearC * z + 88} y={cy} size={1} len={lerp(305, 182, p.near)} k={pop(f, n1 + 58, 16)} f={g} />
          <Pull x={cx + midC * z + 100} y={cy} size={0.5} len={128} k={pop(f, n2 + 46, 16)} f={g} />
          <Pull x={cx + farC * z + 72} y={cy} size={0.14} len={62} k={pop(f, n3 + 84, 16)} f={g} />
        </g> : null}
        {drip > 0.01 ? <g transform={`translate(${dripX} ${cy - 26 + Math.sin(g / 8) * 5}) rotate(${8 + Math.sin(g / 6) * 3}) scale(${0.92 * drip})`}><DripArt id="dr" light={{ x: 0.7, y: -0.6, shade: "#2a2466", rim: "#fff3cf", k: 0.7 }} wave={g / 3} mood={{ look: [1, 0], open: Math.max(s.mouth("drip"), f >= fz && f < sum ? 0.45 : 0.15), brow: 0.5 }} /></g> : null}
        {sixes > 0 ? <Sixes k={sixes} z={z} /> : null}
      </Space>
      <HomeWindow s={s} {...WINDOW_TOP} k={1 - ramp(f, walk - 4, walk + 10)} look={eyes(f, [[0, 0.4, 1], [8, 0.6, -1], [44, 1, -0.4], [thick + 6, 1, 0.2]])} cross={1 - ramp(f, 0, 10)} mood={{ open: 0.35 * during(f, 16, 60, 6) }} />
      <BeachLive s={s} f={g} turn={turn} k={win} open={say} still={f < stay} />
      {/* a photograph, for as long as nothing moves */}
      {f >= fz && f < sum + 6 ? <g><rect width={1920} height={1080} fill="#fff" opacity={0.75 * (1 - ramp(f, fz, fz + 8))} /><g opacity={1 - ramp(f, sum - 2, sum + 6)}><path fillRule="evenodd" d="M 0 0 H 1920 V 1080 H 0 Z M 46 46 V 1034 H 1874 V 46 Z" fill="#fffaf0" /><g transform="translate(112 112)" fill="#fffaf0"><rect x={0} y={0} width={20} height={62} rx={8} /><rect x={34} y={0} width={20} height={62} rx={8} /></g></g></g> : null}
      <Grain />
      <Says by={{ rock: { x: wagX + 240, y: 210, tx: wagX, ty: 545 }, drip: { x: 330, y: 190, tx: dripX + 10, ty: cy - 60 } }} />
      {CALLS.map(([, b, t], i) => <Bubble key={b} text={t} x={i % 2 ? 420 : 300} y={380} tx={WINDOW_LOW.x + (lerp(LOW, HIGH, seaAt(turn, A)) - 165 - 640) * 0.62} ty={WINDOW_LOW.y + 20} from={s.beat(b) - LEAD} to={s.beat(b) + 20} size={72} fill={i % 2 ? "#f7e2b4" : "#d5f1ff"} />)}
      {CALLS.map(([from, b]) => <Sequence key={b} from={s.beat(b) - LEAD} durationInFrames={17} layout="none"><Audio src={staticFile("narration/tides/a2_19_nipper.mp3")} startFrom={from} volume={0.8} /></Sequence>)}
    </Svg>
  );
};
const SEA_START = 208;
/** The flag's place: in the pile that is left behind until the world starts to turn, then a quarter in every 80 frames. */
const turnAt = (s: S, f: number) => {
  const go = s.beat("turn"), one = s.beat("in1"), w = 90 / QUARTER, t = f - go;
  if (t <= 0) return 180;
  if (f >= one) return (one - f) * w;
  // quickly up to part of the speed, then faster by degrees: half a turn, at full speed when he says his first "In."
  const up = 12, rest = one - go - up, part = (2 * QUARTER - rest / 2) / (up / 2 + rest / 2), u = t - up;
  return 180 - w * (t < up ? (part * t * t) / (2 * up) : (part * up) / 2 + part * u + ((1 - part) * u * u) / (2 * rest));
};
/** Somebody walking on the paper (`k` 0), or small on a round bit of that paper (1). (0, `mid`) is the middle of what the bit shows. */
const Badge: React.FC<React.PropsWithChildren<{ id: string; k: number; from: Pt; to: Pt; r: number; s: number; mid: number }>> = ({ id, k, from, to, r, s, mid, children }) => {
  const big = 1.2, sc = lerp(big, s, k), x = lerp(from[0], to[0], k), y = lerp(from[1], to[1] - mid * s, k);
  if (k <= 0.001) return <g clipPath="url(#paper)"><g transform={`translate(${x} ${y}) scale(${sc})`}>{children}</g></g>;
  const R = lerp(420, r, Math.min(1, k)), my = lerp(from[1] - 200, to[1], k);
  return <g><defs><clipPath id={id}><circle cx={x} cy={my} r={R} /></clipPath></defs><circle cx={x} cy={my} r={R} fill="#fff6e2" opacity={clamp01(k * 1.5 - 0.3)} /><g clipPath={`url(#${id})`}><g transform={`translate(${x} ${y}) scale(${sc})`}>{children}</g></g><circle cx={x} cy={my} r={R} fill="none" stroke="#2b2558" strokeWidth={5} opacity={clamp01(k * 2 - 1) * 0.35} /></g>;
};
/** From a pile to the thin part: about six hours. */
const Sixes: React.FC<{ k: number; z: number }> = ({ k, z }) => {
  const r = 300 * z, q = (a: number): Pt => [TURN.x + Math.cos((a * Math.PI) / 180) * r, TURN.y + Math.sin((a * Math.PI) / 180) * r * 0.94];
  return <g opacity={k}>{[45, 135, 225, 315].map((a, i) => { const [x0, y0] = q(a + 28), [x1, y1] = q(a - 28), [x, y] = q(a); return <g key={a}><path d={`M ${x0} ${y0} Q ${TURN.x + (x - TURN.x) * 1.09} ${TURN.y + (y - TURN.y) * 1.09} ${x1} ${y1}`} stroke="#fff0c4" strokeWidth={7} strokeLinecap="round" strokeDasharray="1 17" fill="none" /><g transform={`translate(${TURN.x + Math.sign(x - TURN.x) * 330} ${TURN.y + Math.sign(y - TURN.y) * 446}) scale(${pop(k * 20, i * 2, 12)})`}><text textAnchor="middle" y={25} fontFamily={FONT} fontWeight={700} fontSize={73} fill="#fff6d8" stroke="#2b2558" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">6 hours</text></g></g>; })}</g>;
};

/** The Big Word: the sea brings it, takes it away again, and brings it back. The flag is ready the second time. */
const FLAG_X = 452, CARD_X = 262;
const Card: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, t0 = s.beat("card"), in1 = s.beat("wash1"), out = s.beat("slide"), in2 = s.beat("wash2"), say = s.at("a2_21"), sky = SKIES.day, L = lightOf(sky);
  const sea = (d: number) => { const g = f - d; return track(g, [[in1, { k: 0 }], [in1 + 30, { k: 1 }], [out, { k: 1 }], [out + 28, { k: 0.02 }], [in2, { k: 0 }], [in2 + 32, { k: 1.07 }], [in2 + 60, { k: 1 }]]).k; };
  const edge = lerp(2250, 640, sea(0)), cam = track<Cam>(f, [[say - 12, { x: 960, y: 640, z: 1 }], [say + 18, { x: 268, y: 800, z: 1.6 }], [say + 70, { x: 268, y: 800, z: 1.66 }]]);
  const brolly = pop(f, in2 + 20, 16), back = bump(f, in2 + 22, 16), first = during(f, in1 + 10, out, 6);
  const look = eyes(f, [[t0, 0.9, -0.4], [out + 4, 1, -0.1], [in2, 1, -0.4], [in2 + 22, 0.9, -0.9], [say - 8, 1, 0], [say + 30, 0, 0], [say + 46, 0, 1]]);
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={edge} wet={Math.min(edge, 900) - 120} waves={0.4}>
        <g transform={`translate(${FLAG_X} ${LINE + 30}) rotate(${wobble(f, in2 + 22, 30) * 9}) scale(1.9)`}><Flag f={f} umbrella={brolly} /></g>
        <Cast x={CARD_X - back * 30} y={LINE + 66} w={90} tall={60} sun={0.6} />
        <Crab id="n" light={L} x={CARD_X - back * 30} s={0.8} t={f / 30} walk={back} lift={back * 26 + 14 * bump(f, in1 + 26, 12)} mood={live(s, "nipper", 5, { look, smile: 0.8, })} sq={0.04 * first} />
        {["T", "I", "D", "E"].map((c, i) => { const k = sea(3 * (f > out - 5 && f < in2 - 4 ? 3 - i : i)), x = [1010, 1212, 1428, 1668][i] + (1 - k) * 1700, b = Math.sin(f / 11 + i * 1.3); return x > 2600 ? null : <g key={c}><SeaLetter c={c} font={FONT} x={x} y={LINE + 10 + b * 7} size={390} rot={b * 3 + (1 - k) * 14} /><path d={`M ${x - 130} ${LINE + 14 + b * 5} q 34 -26 66 -4 q 34 24 66 0 q 34 -26 66 0 q 30 22 60 -2 l -20 44 q -110 26 -224 0 Z`} fill={sky.seaA} opacity={0.95} /><path d={`M ${x - 130} ${LINE + 14 + b * 5} q 34 -26 66 -4 q 34 24 66 0 q 34 -26 66 0 q 30 22 60 -2`} stroke="#fffaf0" strokeWidth={9} strokeLinecap="round" fill="none" /></g>; })}
      </Shore>
      <Grain />
      {(() => { const [tx, ty] = toScreen(cam, CARD_X, 846); return <Bubble text="So the sea is not coming to me." x={tx - 540} y={ty - 230} tx={tx} ty={ty} max={16} from={say} to={say + 61} />; })()}
    </Svg>
  );
};

/** The same crab, the same flag, seen from outside: he stands on the world, and it is carrying him into the pile. */
const Outside: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, t0 = s.beat("outside"), said = s.end("a2_21"), ask = s.at("a2_22");
  const cam = track(f, [[t0 + 4, { x: 1060, y: 1739, z: 4.6 }], [t0 + 44, { x: 1060, y: 1200, z: 3.4 }], [s.dur, { x: 1070, y: 1190, z: 3.35 }]]);
  const turn = -90 - 40 * ramp(f, t0 + 10, s.dur + 40) / ramp(s.dur, t0 + 10, s.dur + 40), grab = ramp(f, said - 6, said + 10);
  const q = (turn * Math.PI) / 180, r = 212, nx = cam.x + Math.cos(q - 0.12) * r * cam.z, ny = cam.y + Math.sin(q - 0.12) * r * cam.z;
  const L = { x: -0.8, y: -0.6, shade: "#2a2466", rim: "#fff3cf", k: 0.8 };
  const look = eyes(f, [[t0, 0, 1], [t0 + 14, -1, 0], [said, -1, 0.3], [said + 18, 0, 1], [said + 36, -1, 0], [ask, 0, 0]]);
  return (
    <Svg>
      <Space f={f}>
        <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.z})`}>
          <path d={ringPath(A, 0, SEA_START, f)} fill={COL.sea} opacity={0.94} />
          <g transform={`rotate(${turn + 90})`}><Mound /></g>
          <g transform={`rotate(${turn})`}><g transform="rotate(90)"><World id="w2" f={0} r={WORLD_R} lit={180 - turn - 90} night={0.35} /></g></g>
          <g transform={`rotate(${turn + 90})`}>
            <g transform={`translate(50 -184) rotate(${10 + Math.sin(f / 9) * 2}) scale(.62)`}><Flag f={f} umbrella={1} /></g>
            <g transform={`translate(-24 -190) scale(.29) translate(0 ${6 + grab * 14})`}><Crab id="n" light={L} x={0} y={0} s={1} t={f / 30} sq={-0.13 * grab + 0.02 * Math.sin(f / 2.5) * grab} rot={-4 * grab} droop={0.5 * grab} mood={live(s, "nipper", 5, { look, smile: grab > 0.5 ? -0.1 : 0.9, brow: grab > 0.5 ? 0.6 : undefined })} />
              {/* every leg dug in */}
              {grab > 0.02 ? [-1, 1].map((d) => [0, 1, 2].map((i) => <ellipse key={`${d}${i}`} cx={d * (156 - i * 34)} cy={-2} rx={20 * pop(f, said - 4 + i * 5 + (d > 0 ? 2 : 0), 8)} ry={11} fill="#dcb27c" />)) : null}
            </g>
          </g>
          <path d={ringPath(A, 0, SEA_START, f)} fill={COL.sea} opacity={0.32} /><path d={ringPath(A, 0, SEA_START, f)} fill="none" stroke={COL.foam} strokeWidth={5} opacity={0.95} />
        </g>
      </Space>
      <Grain />
      <Bubble text="I am going to the sea!" x={nx - 400} y={ny - 300} tx={nx} ty={ny} max={14} from={t0 + 8} to={said + 12} />
      <Says by={{ a2_22: { x: nx - 300, y: ny - 330, tx: nx, ty: ny, max: 15 } }} />
    </Svg>
  );
};

/** Seconds of busy morning between "It is all mine!" and "Hi!". */
const BUSY = 10.7;
export const ACT2: SceneDef[] = [
  { id: "s05", Comp: Scene5, items: [[0.8], "a2_01_sunny", "a2_02_sunny", [0.3], "a2_03_narrator", [0.5], "a2_04_moon", [2], "a2_05_nipper", [BUSY], "a2_06_drip", hold(3.4), "a2_07_nipper", hold(1.5), "a2_08_moon", [4.5], "a2_09_nipper", [0.8]],
    beats: (at, end) => ({ busy: end("a2_05") + 6, dive: end("a2_08") + 8, there: at("a2_09") - 14 }),
    sfx: (at, end, beat) => [[beat("busy") + 70, "zip", 0.25], [beat("busy") + 99, "plink", 0.5], [beat("busy") + 154, "plink", 0.35], [beat("busy") + 188, "pop-down", 0.3], [end("a2_06"), "splash", 0.35], [at("a2_07") + 24, "pop-up", 0.4], [beat("there") - 2, "pop-up", 0.35]] },
  { id: "s06", Comp: Scene6,
    // a2_19 ("In. Out. In. Out.") is not in this list on purpose: its four words are cut apart and played in the picture (CALLS), each when the ring says so
    items: [[0.6], "a2_10_narrator", [0.4], "a2_11_narrator", [0.9], "a2_12_rock", [2.8], "a2_13_narrator", [0.4], "a2_14_narrator", [0.4], "a2_15_narrator", [0.5], "a2_16_drip", hold(1.8), "a2_17_narrator", [0.6], "a2_18_narrator", [(20 + 3 * QUARTER + 8) / 30], "a2_20_narrator", [3.9], "a2_21_nipper", hold(2.2), "a2_22_nipper", [1.2]],
    beats: (at, end) => {
      const in1 = end("a2_18") + 9 + 20, card = at("a2_20") + 212;
      return { melt: end("a2_12") + 14, freeze: end("a2_16") + 3, turn: at("a2_18") + 52, in1, out1: in1 + QUARTER, in2: in1 + 2 * QUARTER, out2: in1 + 3 * QUARTER, card, wash1: card + 6, slide: card + 52, wash2: card + 82, outside: at("a2_21") + 62 };
    },
    cuts: (_at, _end, beat) => [beat("card"), beat("outside")],
    sfx: (at, end, beat) => [[at("a2_10") + 62, "pop-up", 0.35], [at("a2_11") + 4, "paper", 0.5], [at("a2_11") + 104, "squeak", 0.4], [end("a2_12") - 2, "squeak", 0.4], [beat("melt"), "plink", 0.4], [beat("melt") + 14, "plink", 0.4], [beat("melt") + 28, "plink", 0.4], [beat("freeze"), "click", 0.6], [at("a2_17") + 132, "pop-up", 0.4], [beat("wash1"), "splash", 0.3], [beat("wash2"), "splash", 0.3], [beat("wash2") + 20, "pop-up", 0.5]] },
];

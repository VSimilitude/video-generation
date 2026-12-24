import React from "react";
import { Grain } from "../../lib/cute/lawn";
import { blink, lightOf, mixSky, pop, ramp, rnd, SKIES, toScreen, track, type Cam } from "../../lib/cute/stage";
import type { Light, Mood } from "../../lib/cute/cast";
import { NipperArt, TINTS } from "./cast";
import { AtSky, Drops, Fly, Hole, HoleFront, InHole, Ocean, PlugCard, PullLine, RockHere, SandBall, Seaweed, ShellArt, ShopSign, skyAt, Suitcase, Thumb, WalkKid, WalkLegs, WalkWagon, Wavelet } from "./act1props";
import { hold, Says, useS, type SceneDef } from "./engine";
import { ballX, breathe, Bucket, bump, darkOf, DOOR, during, EDGE, eyes, halo, Hat, Letters, LINE, live, MoonArt, near, ROCK, Shadow, Shore, SPADE_X, Stamp, Svg, TideDrip, wobble } from "./sets";

// ACT 1 STATE: first full draft of all scenes written; checks and polish rounds to do.
// Cold open and act one: scenes 1 to 4 and the title. Staging in script.md, rules in BUILD.md.

type Pt = [number, number];
/** His feet stand here: in front of the line, so that he never hides a ball. */
const FOOT = 1036;
/** Nipper on the sand. (x, foot) is where he stands; everything else goes to the drawing. */
const Crab: React.FC<{ id?: string; L: Light; x: number; foot?: number; k?: number; hop?: number; rot?: number; sq?: number; shade?: boolean } & Partial<React.ComponentProps<typeof NipperArt>>> = ({ id = "n", L, x, foot = FOOT, k = 0.56, hop = 0, rot = 0, sq = 0, shade = true, ...art }) => (
  <g>{shade ? <Shadow x={x} y={foot + 2} w={132 * k * (1 - Math.min(0.5, hop / 200))} /> : null}<g transform={`translate(${x} ${foot - hop}) rotate(${rot}) scale(${k * (1 + sq)} ${k * (1 - sq)}) translate(0 -92)`}><NipperArt id={id} light={L} look="nipper" {...art} /></g></g>
);
/** His face, for bubbles. */
const FACE = 78;
const hopOf = (f: number, at: number, h = 40, len = 14) => bump(f, at, len) * h;

// 1. Shop's open.

/** The path from the house down to the sand: where feet and wheels go at x. */
const PATH: Pt[] = [[-1200, 790], [-1000, 838], [-760, 955], [-600, 1040], [-420, 1106], [-240, 1136], [200, 1150]];
const pathY = (x: number) => { let i = 1; while (i < PATH.length - 1 && x > PATH[i][0]) i++; const [a, b] = [PATH[i - 1], PATH[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
const onPath = (x: number) => `translate(${x} ${(pathY(x - 40) + pathY(x) + pathY(x + 40)) / 3})`;

const Scene1: React.FC = () => { const s = useS(); return s.f < s.cuts[0] ? <Open /> : s.f < s.cuts[1] ? <Walk /> : <Holiday />; };
const Open: React.FC = () => {
  const s = useS(), { f } = s, sky = SKIES.day, L = lightOf(sky);
  const out = s.at("co_01") + 23, who = s.at("co_02"), eat = s.at("co_03"), go = s.at("co_04"), thumb = who + 34, move = who + 131, roll = eat + 79;
  const line = go + 119;
  // where he is: out of the hole, about his business, along the sand eating, and then along his line
  const nx = track(f, [[out, { x: DOOR }], [out + 13, { x: 372 }], [thumb - 12, { x: 372 }], [thumb + 4, { x: 420 }], [who + 92, { x: 420 }], [who + 99, { x: 150 }], [who + 107, { x: 150 }], [who + 118, { x: 452 }], [move + 2, { x: 452 }], [move + 18, { x: 344 }], [eat - 4, { x: 344 }], [eat + 62, { x: 640 }], [roll, { x: 640 }], [roll + 70, { x: 500 }], [go + 29, { x: 500 }], [go + 50, { x: 500 + 46 }], [go + 88, { x: 546 }], [go + 109, { x: 592 }], [line, { x: 592 }], [s.end("co_04") + 6, { x: 592 + 46 * 7 }]]).x;
  const balls = f < line ? pop(f, go + 9, 12) + pop(f, go + 66, 12) + pop(f, go + 113, 12) : 3 + ramp(f, line, s.end("co_04") + 4) * 7;
  const eating = f > eat && f < eat + 66, rolling = f > roll - 6 && f < roll + 72, steps = during(f, go + 28, go + 51, 3) + during(f, go + 87, go + 110, 3) + during(f, line, s.end("co_04") + 6, 4);
  const scuttle = Math.max(during(f, who + 91, who + 119, 2), during(f, move, move + 19, 3), during(f, thumb - 12, thumb + 5, 3), eating ? 0.6 : 0, rolling ? 0.5 : 0, steps);
  const cam = track<Cam>(f, [[0, { x: 250, y: 858, z: 2.7 }], [out - 6, { x: 250, y: 858, z: 2.7 }], [out + 26, { x: 352, y: 842, z: 2.15 }], [who + 90, { x: 372, y: 842, z: 2.15 }], [eat, { x: 380, y: 846, z: 2.2 }], [eat + 66, { x: 560, y: 856, z: 2.35 }], [roll + 60, { x: 520, y: 856, z: 2.35 }], [go + 100, { x: 600, y: 850, z: 2.25 }], [line + 46, { x: 1240, y: 690, z: 0.92 }], [s.dur, { x: 1300, y: 690, z: 0.92 }]]);
  const inHole = f < out + 5, rise = ramp(f, 6, 20) * 74 + pop(f, s.at("co_01") - 2, 10) * 58;
  const tall = during(f, thumb + 16, thumb + 52, 8), th = ramp(f, thumb - 6, thumb + 8) * (1 - ramp(f, thumb + 56, thumb + 68)), case_ = f < move + 4 ? 356 : Math.max(DOOR, 356 - (f - move - 4) * 9), drop = ramp(f, move + 17, move + 24);
  const look = eyes(f, [[0, 0, 0], [20, -1, 0], [29, 1, 0], [s.at("co_01") - 3, 0, 0], [out + 14, 0, 0], [thumb - 4, 1, -0.9], [thumb + 46, 0, 0], [who + 92, -1, 0], [who + 107, 1, 0.2], [move - 2, -1, 0.7], [eat, 0.6, 1], [eat + 66, 0, 0.2], [roll - 4, 0, 1], [roll + 70, 0, 0], [go + 6, -0.8, 0.6], [go + 22, 0.9, 0], [go + 60, -0.8, 0.6], [go + 82, 0.9, 0], [go + 112, 0, 0.1], [line + 34, 1, -0.3]]);
  const munch = eating ? 0.25 + 0.4 * Math.abs(Math.sin(f / 2.3)) : 0, mood: Mood = { ...live(s, "nipper", 5, { look, smile: 1 }), ...(munch ? { open: munch, shut: false } : {}) };
  const held = f > roll + 68 && !(f > go + 8 && f < go + 20) && !(f > go + 65 && f < go + 77) && !(f > go + 112 && f < line), size = ramp(f, roll - 8, roll + 60, 0.15, 1), wob = Math.sin((f - roll) / 5) * 16;
  const crab = <Crab L={L} x={nx} rot={(rolling ? -wob * 0.25 : 0) + (scuttle > 0.5 ? Math.sin(f * 1.3) * 3 : 0)} hop={Math.max(hopOf(f, out, 56, 13), hopOf(f, thumb + 12, 24, 9), scuttle * Math.abs(Math.sin(f * 0.8)) * 7)} sq={breathe(f) - tall * 0.2 + (eating ? Math.sin(f / 2.3) * 0.05 : 0)} t={f / 30} walk={scuttle * 1.4} ball={held} arms={eating ? 0.25 + 0.25 * Math.sin(f / 2.3) : tall * 0.75 + during(f, out, out + 26, 5) * 0.9 + (rolling ? 0.05 : 0)} snap={f > out && f < out + 40 ? 0.5 + 0.5 * Math.sin(f / 2) : eating ? 0.5 + 0.5 * Math.sin(f / 2.3) : undefined} mood={mood} />;
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={2140 + Math.min(f, 600) * 0.2} wet={f < line ? 260 + f * 0.6 : undefined} balls={balls} volcano={{ look: [0.4, 0.4] }}>
        <Hole />
        <g transform={`translate(118 ${LINE + 24})`}><ShopSign turn={ramp(f, out + 6, out + 16)} swing={wobble(f, out + 16, 40) * 14 + bump(f, who + 100, 8) * -9 + Math.sin(f / 21) * 1.5} /></g>
        {/* he has eaten here: clean pale tracks */}
        {eating || (f > eat && f < line) ? <path d={`M 372 ${FOOT - 4} H ${Math.max(373, f < eat + 66 ? nx + 40 : 680)}`} stroke="#f0d3a2" strokeWidth={20} strokeLinecap="round" opacity={0.7} /> : null}
        {drop < 1 ? <g transform={`translate(${case_} ${LINE + 72 - (case_ < 330 ? 40 * ramp(case_, 330, 260) * 1 : 0) + drop * 70}) rotate(${drop * -50})`} opacity={1 - drop}><Suitcase light={L} /></g> : null}
        {inHole ? <><InHole><Crab L={L} shade={false} x={DOOR} foot={LINE + 172 - rise} mood={mood} /></InHole><HoleFront /></> : <><HoleFront />{crab}</>}
        {rolling || (f >= roll - 8 && !held && f < roll + 72) ? <g transform={`translate(${nx + wob * 1.3} ${FOOT + 4 - 20 * size}) rotate(${wob * 5}) scale(${0.72 * size})`}><SandBall id="A1ball" light={L} /></g> : null}
        {eating ? Array.from({ length: 9 }, (_, i) => { const k = ((f + i * 3.1) % 14) / 14, d = (i % 2 ? 1 : -1) * (30 + rnd(i, 3) * 52); return <circle key={i} cx={nx + d * (1 - k)} cy={FOOT - 4 - k * 46 - Math.sin(k * Math.PI) * 26} r={(3 + rnd(i, 4) * 3.4) * (1 - k * 0.6)} fill={i % 3 ? "#c08f5e" : "#7fae5e"} />; }) : null}
        {th > 0 ? <g transform={`translate(588 ${FOOT + 8 - (1 - th) * 560})`}><g transform="scale(.94) rotate(5)"><Thumb light={L} /></g></g> : null}
      </Shore>
      <Grain />
      <Says by={{ co_01: near(cam, nx, FOOT - FACE - (inHole ? 60 : 0), 350, -330), co_04: near(cam, nx, FOOT - FACE, f > line + 24 ? 130 : 300, -340, 1, { max: 24 }) }} />
    </Svg>
  );
};
/** The walk. The kid is far ahead, the legs are in the middle, and then nobody, nobody, nobody, and Rock. */
const Walk: React.FC = () => {
  const s = useS(), { f } = s, w = s.beat("walk"), n = f - w, sky = SKIES.day, L = lightOf(sky);
  const cx = track(n, [[0, { x: -400 }], [24, { x: -400 }], [84, { x: -930 }], [150, { x: -900 }]]).x, cam: Cam = { x: cx, y: pathY(cx) - 238, z: 1.45 };
  const kid = -330 + n * 15.5, legs = -770 + n * 8.6, roll = Math.max(0, n) * 1.5, wag = -1000 + roll;
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={2400}>
        <g transform={onPath(wag)}><g transform="rotate(20) scale(1.02)"><Shadow x={0} y={2} w={150} /><WalkWagon id="wg" light={L} roll={roll} f={f} rock={{ look: eyes(n, [[0, 0.6, 0.2], [78, 0, 0], [112, 0.9, 0]]), smile: 0.3, shut: blink(f + 30, 3) }} /></g></g>
        {n < 90 ? <g transform={onPath(kid)}><Shadow x={0} y={0} w={90} /><g transform="scale(.86)"><WalkKid id="k" light={L} t={f / 30} spade /></g></g> : null}
        {n < 110 ? <g transform={onPath(legs)}><Shadow x={0} y={2} w={130} /><WalkLegs light={L} t={f / 30} /></g> : null}
      </Shore>
      <Grain />
    </Svg>
  );
};
/** It tips him out, the kid puts the hat on him, and that is his holiday. */
const Holiday: React.FC = () => {
  const s = useS(), { f } = s, n = f - s.beat("rest"), sky = SKIES.day, L = lightOf(sky), say = s.at("co_06") - s.beat("rest"), hatOn = s.beat("hat") - s.beat("rest"), thud = s.beat("thud") - s.beat("rest");
  const cam = track<Cam>(n, [[0, { x: -210, y: 690, z: 1.24 }], [say - 34, { x: -170, y: 692, z: 1.26 }], [say + 6, { x: -40, y: 740, z: 1.72 }], [say + 100, { x: -40, y: 738, z: 1.78 }]]);
  const wx = -520 + Math.min(n, 30) * 3.4, tip = ramp(n, 36, thud - 6) * 47 * (1 - ramp(n, thud + 2, thud + 12)) - bump(n, thud + 12, 9) * 7, k = Math.min(1, Math.max(0, (n - (thud - 14)) / 14)), k2 = k * k;
  // from the wagon's rim, over it, to his place
  const rx = wx + 100 + (ROCK.x - wx - 100) * k, ry = ROCK.y - 150 + 150 * k2 - Math.sin(k * Math.PI) * 26, inWagon = n < thud - 14;
  const run = ramp(n, thud + 2, hatOn - 4), away = Math.max(0, n - hatOn - 34), kx = 860 - run * 716 + away * 15, busy = n < hatOn - 4 || away > 0 ? 1 : 0;
  const look = eyes(n, [[0, 0.6, 0.1], [30, 0, 0], [thud, 0, 0], [thud + 10, 0.9, -0.3], [hatOn + 1, 0, -1], [hatOn + 22, 0, 0], [hatOn + 52, 1, 0], [hatOn + 74, -1, 0], [say - 6, 0, 0]]);
  const hatY = n < hatOn ? 0 : wobble(n, hatOn, 26) * 5 + 34 * (1 - ramp(n, hatOn, hatOn + 4));
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={2500} balls={14} volcano={{ look: [0.2, 0.6] }}>
        <Hole />
        <Shadow x={wx} y={930} w={170} />
        <g transform={`translate(${wx} 930) rotate(${wobble(n, 30, 14) * 3}) scale(1.12)`}><WalkWagon id="wg" light={L} roll={Math.min(n, 30) * 3} tip={tip} f={f} rock={inWagon ? { look, smile: 0.3, shut: blink(f, 3) } : null} /></g>
        {inWagon ? null : <RockHere light={L} x={rx} y={ry} rot={(1 - k) * 34 + wobble(n, thud, 26) * 5} sq={bump(n, thud, 9) * 0.09 + bump(n, hatOn, 8) * 0.05} hat={n >= hatOn ? 1 : 0} hatUp={hatY} mood={live(s, "rock", 5, { look, smile: n > hatOn + 18 ? 0.75 : 0.25, shut: (n >= thud && n < thud + 6) || blink(f, 5) })} />}
        {[-1, 1].map((d) => { const q = ramp(n, thud, thud + 16); return q > 0 && q < 1 ? <g key={d} fill="#f0d3a2" opacity={1 - q}>{[0, 1, 2].map((i) => <circle key={i} cx={ROCK.x + d * (140 + q * (60 + i * 40))} cy={ROCK.y - Math.sin(q * Math.PI) * (20 + i * 16)} r={18 - i * 4} />)}</g> : null; })}
        {n > thud && away < 60 ? <g><Shadow x={kx} y={962} w={90} /><g transform={`translate(${kx} 960) scale(${away > 0 ? 0.96 : -0.96} .96)`}><WalkKid id="k" light={away > 0 ? L : { ...L, x: -L.x }} t={f / 30} run={busy} up={away > 0 ? 0 : 1} spade hand={n < hatOn ? <g transform="translate(40 -16) rotate(8) scale(.9)"><Hat /></g> : null} /></g></g> : null}
      </Shore>
      <Grain />
      <Says by={{ rock: near(cam, ROCK.x + 40, 800, 430, -230) }} />
    </Svg>
  );
};

// 2. Ninety-nine.
const STAND = ballX(99) - 38;
const Scene2: React.FC = () => {
  const s = useS(), { f } = s, h = s.at("co_07"), hi = s.at("co_08"), turn = s.beat("turn"), home = s.beat("home"), one = s.at("co_09"), full = h + 80;
  const balls = f < h ? 14 + ramp(f, -30, h - 8) * 82 : 96 + pop(f, h + 10, 12) + pop(f, h + 45, 12) + pop(f, full, 12);
  // the sea goes out in front of him until he has ninety-nine, waits, and comes back over all of them
  const u = Math.min(1, Math.max(0, (f - turn) / (home - turn))), back = ramp(Math.pow(u, 1.25), 0, 1), out = 2700 + ramp(f, -30, full) * (EDGE.day1 - 2700), edge = f < turn ? out + Math.sin(f / 16) * 6 * ramp(f, full, full + 20) : EDGE.day1 - back * (EDGE.day1 - EDGE.high);
  const night = ramp(f, h - 26, h + 96), sky = mixSky(mixSky(mixSky(SKIES.day, SKIES.gold, ramp(f, 0, 46)), SKIES.sunset, ramp(f, 40, h + 6)), mixSky(SKIES.night, SKIES.late, ramp(f, turn + 40, home) * 0.45), night), L = lightOf({ ...sky, lx: f > h + 60 ? -0.7 : sky.lx });
  // where he is
  const toe = ramp(f, full + 16, full + 27) - ramp(f, full + 36, full + 45), along = f < h ? ballX(balls) + 92 : track(f, [[h, { x: ballX(96) + 92 }], [h + 10, { x: ballX(97) + 70 }], [h + 38, { x: ballX(97) + 70 }], [h + 45, { x: ballX(98) + 60 }], [h + 70, { x: ballX(98) + 60 }], [full, { x: STAND + 30 }], [full + 14, { x: STAND }]]).x + toe * 176;
  const nx = f < turn ? along : Math.min(along, edge - 74), pushed = f > turn && nx < STAND - 2, speed = pushed && f < home + 4 ? Math.min(1, Math.max(0.25, Math.sin(u * Math.PI) * 1.3)) : 0;
  const cam = f < turn ? track<Cam>(f, [[0, { x: along + 260, y: 700, z: 0.92 }], [h - 6, { x: along + 200, y: 700, z: 0.98 }], [full - 10, { x: 4930, y: 716, z: 1.16 }], [hi - 16, { x: 4930, y: 716, z: 1.16 }], [hi + 8, { x: 4990, y: 690, z: 1.12 }]]) : track<Cam>(f, [[turn, { x: 4990, y: 690, z: 1.12 }], [turn + 60, { x: edge + 40, y: 680, z: 1 }], [home - 24, { x: edge + 60, y: 680, z: 1 }], [home + 8, { x: 330, y: 712, z: 1.2 }], [one - 34, { x: 330, y: 712, z: 1.2 }], [one - 6, { x: 230, y: 850, z: 1.95 }], [s.dur, { x: 228, y: 850, z: 2 }]]);
  const run = f < h ? 1 : Math.max(during(f, h, h + 10, 2), during(f, h + 37, h + 46, 2), during(f, h + 69, full + 2, 2), during(f, full + 15, full + 46, 3), speed);
  const mx = 640, my = 770 - ramp(f, h + 88, hi + 70) * 380 - ramp(f, turn, home) * 210, [msx, msy] = skyAt(cam, mx, my);
  const look = eyes(f, [[0, 0.8, 0.2], [h + 4, -0.7, 0.3], [h + 24, 0.7, 0], [h + 42, -0.7, 0.3], [h + 60, 0.7, 0], [full - 6, -0.7, 0.3], [full + 9, 0, 1], [full + 18, 1, 0.8], [full + 46, 0, 0], [full + 60, 1, 0.6], [hi - 20, 1, 0], [hi + 8, 1, -0.4], [turn + 16, 0.5, -0.8], [turn + 44, 0.8, -0.6], [turn + 62, 1, 0.2], [home - 40, 0.4, -0.7], [home + 6, 1, 0.1], [home + 22, 0.6, 0.2], [home + 36, 0, 1], [one - 8, 0, 0], [one + 22, 0, 0.8], [s.end("co_09") + 5, 0, 0]]);
  const shock = during(f, hi - 4, hi + 34, 5) + during(f, turn + 18, home + 4, 10) * 0.8, sorry = during(f, turn + 30, home - 10, 12);
  const up = ramp(f, hi - 26, hi + 4), dm = live(s, "drip", 3, { look: eyes(f, [[0, 0, 0], [turn + 6, -1, 0.4], [home - 30, -1, 0], [home + 12, -0.8, 0.5]]), smile: 1 });
  const [bx, by] = toScreen(cam, edge + 170, LINE - 40);
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={edge} wet={f > turn ? edge - 300 : undefined} balls={balls} reached={f > turn ? edge + 30 : undefined} spade={f > 40} volcano={{ look: [0.7, 0.2] }}
        inSky={<g transform={`translate(${mx} ${my}) scale(1.15)`}>{halo(250, 0.7 * night)}<MoonArt id="m" phase={0.07} {...darkOf(sky)} mood={{ look: [0.5, 0.7], smile: 0.8, shut: blink(f, 1) }} /></g>}>
        {f > turn + 60 ? <Hole dark={0.8} /> : null}
        {f > home - 40 ? <><g transform={`translate(-262 ${LINE + 24})`}><ShopSign turn={1} /></g><RockHere light={L} mood={{ look: [1, 0.3], smile: 0.4, shut: blink(f, 5) }} /></> : null}
        <Crab L={L} x={nx} ball={f > h - 4 ? f < h + 9 || (f > h + 17 && f < h + 44) || (f > h + 52 && f < full - 1) || f > full + 6 : balls % 1 < 0.6} t={f / 24} walk={run * 1.5} hop={Math.max(run * Math.abs(Math.sin(f * 0.8)) * 7, hopOf(f, full + 1, 34, 13), hopOf(f, hi - 3, 46, 13), speed * Math.abs(Math.sin(f * 0.5)) * 10)} rot={run * Math.sin(f * 1.1) * 3 - speed * 5 - toe * 4} sq={breathe(f) + bump(f, full + 14, 8) * 0.1} droop={Math.min(1, shock * 0.2 + ramp(f, home - 20, home + 20) * 0.9 * (1 - ramp(f, one - 8, one)))}
          mood={live(s, "nipper", 5, { look, smile: f < full + 40 ? 1 : shock > 0.1 ? -0.4 : f > one ? 0.7 : -0.2, frown: shock > 0.1 && f < one - 10, brow: f > full + 40 && f < one ? 0.7 : undefined })} />
        {up > 0 ? <TideDrip f={f} edge={edge} sky={sky} up={up} wave={f < turn + 20 ? f / 4 : sorry > 0.1 ? f / 6 : 0} mood={dm} /> : null}
        <Drops f={f} at={hi - 14} x={edge + 190} y={LINE - 60} n={9} up={9} />
        <Drops f={f} at={full + 25} x={nx + 80} y={FOOT} n={5} up={5} />
        {f > full + 48 && f < hi - 16 ? [0, 1].map((i) => { const q = ((f - full) / 26 + i / 2) % 1; return <ellipse key={i} cx={edge + 190} cy={LINE + 6} rx={50 + q * 150} ry={8 + q * 22} fill="none" stroke="#fffaf0" strokeWidth={8 * (1 - q)} opacity={0.8} />; }) : null}
      </Shore>
      <Grain />
      <Says by={{ nipper: near(cam, nx, FOOT - FACE, f > one - 10 ? 300 : -210, f > one - 10 ? -330 : -390, 1, { max: 24 }), drip: { x: bx + 240, y: by - 330, tx: bx, ty: by } }} />
      {void msx}{void msy}{void SPADE_X}
    </Svg>
  );
};
const Title: React.FC = () => {
  const { f } = useS(), sky = mixSky(SKIES.night, SKIES.late, 0.45), L = lightOf({ ...sky, lx: -0.7 }), cam: Cam = { x: 560, y: 640 - ramp(f, 0, 60) * 20, z: 1 };
  return (
    <Svg>
      <Shore f={f + 500} cam={cam} sky={sky} edge={EDGE.high} wet={EDGE.high - 300} inSky={<AtSky cam={cam} x={330} y={190} s={1.15}>{halo(250, 0.7)}<MoonArt id="m" phase={0.07} {...darkOf(sky)} mood={{ look: [0.4, 0.8], smile: 0.8, shut: blink(f, 1) }} /></AtSky>}>
        <Hole dark={0.8} /><g transform={`translate(-262 ${LINE + 24})`}><ShopSign turn={1} /></g><RockHere light={L} mood={{ look: [1, 0.3], smile: 0.4, shut: blink(f + 20, 5) }} />
        <Crab L={L} x={188} ball t={f / 30} sq={breathe(f)} hop={hopOf(f, 34, 30, 14)} mood={{ look: eyes(f, [[0, 0, 0.8], [26, 0.4, -1], [70, 0, 0]]), smile: 0.8, shut: blink(f + 9, 5) }} />
      </Shore>
      <Letters f={f} at={6} text="Nipper" x={1130} y={300} size={196} fill="#ffd45e" />
      <Letters f={f} at={24} text="and the Hundredth Ball" x={1130} y={470} size={112} />
      <Grain />
    </Svg>
  );
};

// 3. The middle of the night.

/** Night, the sea in, Rock, the bucket, his front door: everything of scenes 3 and 4 that does not act. */
const NIGHT = SKIES.late, NL = lightOf({ ...NIGHT, lx: 0.25 }), BUCKET: Pt = [36, 1050];
const Beach: React.FC<{ f: number; cam: Cam; edge: number; moon: { x: number; y: number; s: number; mood: Mood }; rock?: Mood; rockHat?: number; waves?: number; bucket?: boolean; back?: React.ReactNode; light?: Light; children?: React.ReactNode }> = ({ f, cam, edge, moon, rock, rockHat = 0, bucket = true, back, light = NL, children, waves = 0.5 }) => (
  <Shore f={f} cam={cam} sky={NIGHT} edge={edge} wet={edge - 340} waves={waves} volcano={{ look: [0.4, -0.7], shut: true }} inSky={<AtSky cam={cam} x={moon.x} y={moon.y} s={moon.s}>{halo(250, 0.75)}<MoonArt id="m" phase={0.07} {...darkOf(NIGHT)} mood={moon.mood} /></AtSky>}>
    {back}
    <Hole dark={1} /><g transform={`translate(-262 ${LINE + 24})`}><ShopSign turn={1} /></g>
    <RockHere light={light} hatUp={rockHat} mood={rock ?? {}} />
    {bucket ? <g transform={`translate(${BUCKET[0]} ${BUCKET[1]}) scale(.86)`}><ellipse cy={2} rx={56} ry={9} fill="#1c1a50" opacity={0.4} /><Bucket light={light} water /></g> : null}
    {children}
  </Shore>
);

const Scene3: React.FC = () => { const s = useS(); return s.f < s.cuts[0] ? <Midnight /> : <Elsewhere />; };
const Midnight: React.FC = () => {
  const s = useS(), { f } = s, p = s.beat("search"), big = s.beat("big"), myth = s.at("a1_09"), slow = s.at("a1_04"), oi = s.at("a1_05"), who = s.at("a1_06"), gone = s.end("a1_08");
  // Drip: small waves over her head, one a second, and then the big one; and she is slow, and wide, and underneath
  const small = [2, 32, 60, 88, 116].filter((a) => a < big - 8), after = Array.from({ length: 60 }, (_, i) => s.at("a1_03") - 10 + i * 34);
  const hit = Math.max(...small.map((a) => bump(f, a + 6, 14)), 0), under = ramp(f, big + 9, big + 14) * (1 - ramp(f, big + 24, big + 36)), swell = ramp(f, slow - 4, slow + 44) * (1 - ramp(f, oi + 8, oi + 70)), pull = during(f, who + 28, s.end("a1_06") + 8, 10);
  const edge = EDGE.high - swell * 44 + pull * -14 + Math.sin(f / 30) * 5, dx = edge + 190;
  const dripLook = eyes(f, [[0, 0, 0], [s.at("a1_02") - 2, 0, 0], [s.at("a1_03") + 6, 0.8, -0.9], [s.at("a1_03") + 48, 0, 0.1], [s.at("a1_03") + 90, 0.4, -1], [slow, 0, 0], [oi + 4, -1, 0.5], [who + 44, 0.2, -1], [s.at("a1_07"), -1, 0.4], [p + 20, -0.6, 0.6], [p + 100, -1, 0.3], [myth + 30, 0.6, -0.6], [myth + 56, 0, 0], [myth + 128, -0.4, 0.4]]);
  // Nipper: watches, asks, and then looks for the plughole
  const a = p + 12, b = p + 58, c = p + 100, d = p + 150, e = p + 184;
  const nx = track(f, [[0, { x: 176 }], [slow + 10, { x: 176 }], [slow + 44, { x: 130 }], [oi - 6, { x: 130 }], [oi + 6, { x: 182 }], [p, { x: 182 }], [a, { x: 286 }], [b - 6, { x: 286 }], [b + 8, { x: 140 }], [c, { x: 140 }], [c + 40, { x: -196 }], [d, { x: -290 }], [d + 8, { x: -250 }], [e - 4, { x: 130 }], [e + 8, { x: 214 }], [myth + 60, { x: 214 }], [myth + 80, { x: 186 }]]).x;
  const foot = track(f, [[p, { y: FOOT }], [c, { y: FOOT }], [c + 36, { y: FOOT - 10 }], [d, { y: 960 }], [d + 8, { y: 905 }], [e - 4, { y: 905 }], [e + 10, { y: FOOT - 10 }]]).y, behind = f > d + 4 && f < e;
  const scuttle = Math.max(during(f, slow + 10, slow + 45, 4), during(f, oi - 6, oi + 7, 2), during(f, p, a, 2), during(f, b - 6, b + 9, 2), during(f, c, e + 9, 4) * 0.7);
  const lift = during(f, a + 2, b - 6, 8), tiny = pop(f, a + 18, 10), peek = during(f, a + 24, b - 10, 4), wig = ramp(f, b + 12, b + 18), off = ramp(f, myth + 34, myth + 44);
  const look = eyes(f, [[0, 0.9, -0.2], [s.at("a1_02"), 0.9, -0.3], [s.at("a1_03") + 4, 1, -0.6], [slow, 1, -0.2], [oi + 30, 1, -0.3], [who + 44, 0.5, -1], [who + 66, 1, -0.2], [s.at("a1_07") + 10, 1, 0], [s.at("a1_07") + 52, 0, 0.2], [p - 2, 1, 1], [a + 20, 0.6, 1], [b - 6, -1, 0.7], [b + 14, 0, 0], [b + 24, 0, -0.3], [b + 34, 0, 0], [c, -1, 0.2], [c + 12, -0.8, -0.2], [e, -0.4, -0.2], [e + 12, -1, -0.8], [myth + 4, 0.6, -1], [myth + 40, 0, -1], [myth + 60, 0.9, 0], [myth + 140, 1, -0.2]]);
  const rockLook = eyes(f, [[0, 0.6, 0.1], [big + 6, 1, 0], [slow, 0.8, 0.1], [oi, 0.9, 0.5], [p + 6, 0.9, 0.7], [b, 0.7, 0.9], [c + 6, 0.4, 1], [c + 16, 0, 1.1], [c + 26, -0.5, 1], [c + 36, -1, 0.7], [d - 4, -1.3, 0.2], [d + 8, -1, -0.8], [d + 16, 0, -1.3], [d + 26, 1, -0.8], [e + 2, 1.3, 0.2], [e + 14, 0.9, 0.7], [s.at("a1_08") + 20, 0, 0], [myth + 6, 0.8, -1], [myth + 50, 0.4, 0.2], [myth + 80, 0, 0]]);
  const cam = track<Cam>(f, [[0, { x: 420, y: 730, z: 1.38 }], [big - 4, { x: 440, y: 740, z: 1.48 }], [s.at("a1_03") - 6, { x: 440, y: 740, z: 1.48 }], [s.at("a1_03") + 40, { x: 640, y: 690, z: 1.12 }], [slow - 6, { x: 620, y: 690, z: 1.12 }], [slow + 60, { x: 420, y: 720, z: 1.3 }], [oi + 40, { x: 370, y: 740, z: 1.42 }], [p - 12, { x: 330, y: 730, z: 1.36 }], [p + 10, { x: 220, y: 836, z: 1.72 }], [c - 6, { x: 190, y: 836, z: 1.72 }], [c + 24, { x: -40, y: 790, z: 1.46 }], [s.at("a1_08") - 6, { x: 0, y: 780, z: 1.46 }], [s.at("a1_08") + 14, { x: 20, y: 770, z: 1.56 }], [gone + 2, { x: 20, y: 770, z: 1.56 }], [myth + 6, { x: 250, y: 730, z: 1.3 }], [myth + 126, { x: 300, y: 720, z: 1.3 }], [myth + 176, { x: 640, y: 660, z: 0.94 }], [myth + 226, { x: 700, y: 660, z: 0.94 }], [s.cuts[0] + 4, { x: 5200, y: 660, z: 0.94 }]]);
  const card = pop(f, myth - 4, 12) * (1 - ramp(f, myth + 66, myth + 76)), shake = wobble(f, myth + 26, 16) * 9;
  const moon = { x: 1130, y: 150, s: 1.02, mood: { look: eyes(f, [[0, -0.2, 0.9], [who + 30, -0.4, 0.9], [who + 52, 1, -0.5], [s.end("a1_06") + 30, -0.3, 0.9]]), smile: f > who + 50 && f < s.end("a1_06") + 30 ? 0.1 : 0.7, shut: blink(f, 1) } };
  const crab = <g><Crab L={NL} x={nx} foot={foot} ball t={f / 24} walk={scuttle * 1.4} hop={Math.max(scuttle * Math.abs(Math.sin(f * 0.7)) * 7, hopOf(f, big + 10, 40, 14), hopOf(f, myth + 26, 26, 12))} rot={lift * 9 + scuttle * Math.sin(f) * 2 + during(f, c + 6, d, 6) * -7} sq={breathe(f) + lift * 0.1} cross={during(f, oi - 4, who + 10, 6) * 0.9} droop={off * 0.8 * (1 - ramp(f, myth + 90, myth + 110))}
    mood={live(s, "nipper", 5, { look, smile: f > e && f < myth + 80 ? -0.1 : f > oi - 6 && f < who ? 0 : 0.5, brow: f > p && f < myth ? 0.4 : undefined })} />
    {wig > 0 && off < 1 ? <g transform={`translate(${nx + off * 60} ${foot - 103 * 0.93 + off * 96 - (1 - wig) * 14}) rotate(${Math.sin(f / 5) * 3 * scuttle + off * 40}) scale(.72)`} opacity={1}><Seaweed f={f} wig={1 - off} /></g> : null}</g>;
  return (
    <Svg>
      <g transform={`translate(${shake} ${shake * 0.6})`}>
        <Beach f={f} cam={cam} edge={edge} moon={moon} bucket={f > myth} rock={live(s, "rock", 5, { look: rockLook, smile: 0.1, shut: blink(f, 5) && !(f > c && f < e + 20) })} back={behind ? crab : null}>
          <TideDrip f={f} edge={edge} sky={NIGHT} up={(1 - under) * (1 - hit * 0.12)} s={1.15 + swell * 0.42} mood={live(s, "drip", 3, { look: dripLook, shut: hit > 0.35 || (f > big && f < big + 40) || (blink(f, 3) && !s.talking("drip")), smile: f > big + 30 && f < s.at("a1_04") ? -0.2 : 0.9, brow: pull > 0.3 ? 0.8 : f > big + 34 && f < s.at("a1_03") + 60 ? 0.2 : undefined })} wave={0} />
          {small.map((q) => <Wavelet key={q} k={(f - q) / 26} h={0.86} sky={NIGHT} x={dx} y={LINE + 6} travel={470} />)}
          <Wavelet k={(f - big) / 40} h={2.05} sky={NIGHT} x={dx + 10} y={LINE + 14} travel={560} />
          <Drops f={f} at={big + 12} x={dx} y={LINE - 120} n={22} up={17} /><Drops f={f} at={big + 34} x={dx} y={LINE - 150} n={9} up={6} />
          {after.map((q, i) => <Wavelet key={q} k={(f - q) / 46} h={0.4 + rnd(i, 9) * 0.12} sky={NIGHT} x={dx + 60 + (i % 3) * 90} y={LINE + 34 + (i % 2) * 26 - swell * 30} travel={620} />)}
          {/* the wind that makes them */}
          {[0, 1, 2, 3, 4].map((i) => { const q = ((f - s.at("a1_03") - i * 17) % 85) / 60, on = f > s.at("a1_03") + i * 17 && f < slow - 10 + i * 6; return on && q > 0 && q < 1 ? <path key={i} transform={`translate(${1500 - q * 1050} ${640 + i * 34})`} d="M 0 0 q 60 -20 120 0 t 120 0 q 46 -14 44 -40 q -6 -26 -30 -16" stroke="#eef0ff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={Math.sin(q * Math.PI) * 0.7} pathLength={1} /> : null; })}
          {/* under the shell is a smaller shell, and somebody lives in it */}
          <g transform={`translate(372 ${FOOT + 6})`}><g transform={`translate(${-6} ${-tiny * 2}) scale(.5)`} opacity={lift > 0.05 ? 1 : 0}><ShellArt fill="#ffe3a8" line="#d9a54e" />{peek > 0.05 ? [-1, 1].map((q) => <g key={q}><path d={`M ${q * 20} 0 q 0 ${-30 * peek} ${-46} ${-34 * peek}`} stroke="#e8b06a" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0} /><circle cx={q * 21} cy={6 - peek * 34} r={15} fill="#fff" /><circle cx={q * 21 - 5} cy={3 - peek * 34} r={8} fill="#2b2440" /></g>) : null}</g>
            <g transform={`translate(${lift * -8} ${-lift * 62}) rotate(${lift * 24})`}><ShellArt /></g></g>
          {f < b + 14 ? <g transform={`translate(104 ${FOOT - 12}) scale(.72)`}><Seaweed f={f} /></g> : null}
          {behind ? null : crab}
          {f > myth + 130 ? Array.from({ length: 22 }, (_, i) => { const q = (((f - myth) * (0.9 + rnd(i, 3) * 0.6) + i * 53) % 100) / 100, x = 700 + i * 240 + q * 300, y = LINE - 150 + rnd(i, 4) * 300; return <path key={i} d={`M ${x} ${y} h ${130 * ramp(f, myth + 130, myth + 170)}`} stroke="#cfeaff" strokeWidth={8} strokeLinecap="round" opacity={Math.sin(q * Math.PI) * 0.65} />; }) : null}
        </Beach>
        {card > 0.01 ? <g transform={`translate(1130 330) scale(${card * 1.02}) rotate(2)`}><PlugCard f={f} /><Stamp f={f} at={myth + 26} x={0} y={6} top="MYTH" bottom="BUSTED" s={1.14} /></g> : null}
      </g>
      <Grain />
      <Says by={{ drip: near(cam, dx + 20, LINE - 40, 440, -320, 1, { max: 22 }), a1_04: near(cam, dx + 20, LINE - 40, 470, -330, 1, { max: 18 }), nipper: near(cam, nx, FOOT - FACE, -60, -440, 1, { max: 21 }), rock: near(cam, ROCK.x + 30, 800, 470, -250) }} />
    </Svg>
  );
};
/** A very long way along the coast: morning, the sea far out, and somebody who has all the beach there is. Drawn the other way round: the sea is on the left. */
const Elsewhere: React.FC = () => {
  const s = useS(), { f } = s, c = s.cuts[0], n = f - c, sky = mixSky(SKIES.dawn, SKIES.gold, 0.35), L = lightOf({ ...sky, lx: 0.8 }), E = 12600, X = E - 210, wave = n > 34;
  const cam = track<Cam>(n, [[-20, { x: 14900, y: 690, z: 0.94 }], [28, { x: 11960, y: 690, z: 0.94 }], [52, { x: 11900, y: 690, z: 0.94 }], [92, { x: X - 60, y: 880, z: 2.1 }], [200, { x: X - 60, y: 880, z: 2.2 }]]);
  return (
    <Svg>
      <g transform="translate(1920 0) scale(-1 1)">
        <Shore id="F" f={f} cam={cam} sky={sky} edge={E} wet={E - 900} waves={0.35}>
          {Array.from({ length: 60 }, (_, i) => <g key={i} transform={`translate(${X + 40 - i * 34} ${LINE + 40}) scale(.42)`}><circle r={30} fill="#d3ab74" /><circle cx={-4} cy={-5} r={24} fill="#f6dfae" /></g>)}
          <Crab id="far" L={L} x={X + 6} foot={LINE + 100} k={0.36} tint={TINTS.teal} t={f / 26} arms={wave ? 0.8 + 0.2 * Math.sin(n / 3) : 0.1} snap={wave ? 0.5 + 0.5 * Math.sin(n / 3) : 0.3} hop={wave ? Math.abs(Math.sin(n / 7)) * 12 : 0} rot={wave ? Math.sin(n / 5) * 5 : 0} mood={{ look: [n < 34 ? 0.4 : 0, 0], smile: 1.2, open: during(f, c + 62, c + 100, 6) * 0.6, shut: blink(f, 2) }} />
        </Shore>
      </g>
      <Grain />
    </Svg>
  );
};

// 4. Pull me, then.
const Scene4: React.FC = () => {
  const s = useS(), { f } = s;
  if (f >= s.cuts[0] && f < s.cuts[1]) return <Along />;
  return <PullMe />;
};
const Along: React.FC = () => {
  const s = useS(), { f } = s, a = s.at("a1_23"), go = a + 84, lean = ramp(f, a + 136, a + 214), d = s.at("a1_24"), slide = Math.max(0, f - go) / 130;
  const x = 250 + ramp(f, go, a + 214) * 190 + ramp(f, d - 10, s.cuts[1] + 14) * 700;
  const z = track(f, [[a - 8, { z: 1.12 }], [a + 40, { z: 1 }], [s.cuts[1], { z: 1 }]]).z;
  return (
    <Svg>
      <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}><Ocean f={f} sky={NIGHT} mx={1190} lean={lean} lines={ramp(f, a + 44, a + 84)} slide={slide} dripX={x} moonMood={{ shut: blink(f, 1) }} dripMood={live(s, "drip", 3, { look: f > d - 8 ? [0.5, 0] : f > go ? [1, 0.1] : eyes(f, [[a, 0, 0], [a + 44, 0.9, -1]]) })} /></g>
      <Grain />
      <Says by={{ drip: { x: x + 10, y: 330, tx: x + 20, ty: 690, max: 22 } }} />
    </Svg>
  );
};
const PullMe: React.FC = () => {
  const s = useS(), { f } = s, sun = s.at("a1_11"), third = s.at("a1_12"), rest = s.at("a1_13"), you = s.at("a1_14"), twice = s.at("a1_15"), how = s.at("a1_16"), every = s.at("a1_17");
  const me = s.at("a1_18"), r1 = s.end("a1_18") + 4, bk = s.at("a1_19"), r2 = s.end("a1_19") + 4, rk = s.at("a1_20"), r3 = s.end("a1_20") + 4, ohh = s.at("a1_21"), tiny = s.at("a1_22"), end = s.at("a1_25"), late = f >= s.cuts[1];
  const edge = EDGE.high + Math.sin(f / 30) * 5, dx = edge + 190;
  // she comes nearer when she speaks: the thing itself grows, never the lens
  const up = Math.max(during(f, rest - 14, you - 2, 14), during(f, twice - 10, how - 2, 14), during(f, every - 10, me - 4, 14));
  const WIDE_: Cam = { x: 250, y: 726, z: 1.26 }, CLOSE: Cam = { x: 190, y: 876, z: 2 }, SKYW: Cam = { x: 240, y: 470, z: 1.1 };
  const cam = late ? track<Cam>(f, [[s.cuts[1], { x: 270, y: 760, z: 1.46 }], [end - 4, { x: 230, y: 790, z: 1.66 }], [s.dur, { x: 220, y: 796, z: 1.74 }]]) : track<Cam>(f, [[0, { x: 300, y: 760, z: 1.5 }], [sun - 22, { x: 300, y: 760, z: 1.5 }], [sun - 4, { x: 330, y: 800, z: 1.34 }], [rest - 14, { x: 330, y: 800, z: 1.34 }], [rest + 4, SKYW], [you - 14, SKYW], [you + 2, CLOSE], [twice - 10, CLOSE], [twice + 8, SKYW], [how - 14, SKYW], [how + 2, CLOSE], [every - 10, CLOSE], [every + 8, SKYW], [me - 16, SKYW], [me + 2, WIDE_], [bk - 12, WIDE_], [bk + 6, { x: 110, y: 806, z: 1.56 }], [rk - 14, { x: 110, y: 806, z: 1.6 }], [rk + 6, { x: 60, y: 760, z: 1.46 }], [r3 + 10, { x: 60, y: 760, z: 1.46 }], [ohh, { x: 20, y: 768, z: 1.62 }], [tiny - 10, { x: 20, y: 768, z: 1.62 }], [tiny + 14, WIDE_], [s.cuts[0], { ...WIDE_, z: 1.3 }]]);
  const moonLook = eyes(f, [[0, -0.2, 0.9], [rest - 4, -0.2, 0.7], [rest + 34, 0, 0.1], [you - 6, -0.5, 0.9], [twice, -0.4, 0.8], [twice + 70, 0, 0], [twice + 112, 0.9, 0.2], [how, -0.5, 0.9], [every + 12, 0, 0.1], [every + 50, -0.2, 0.8], [every + 86, 0, 0.1], [me, -0.2, 1], [bk + 6, -0.8, 1], [rk + 6, -0.8, 0.9], [ohh + 4, 0, 0], [tiny, -0.4, 0.9]]);
  const lowM = late ? { x: 1190, y: 160, s: 1.05 } : { x: 1130, y: 160, s: 1.06 }, moon = { x: lowM.x + (780 - lowM.x) * up, y: lowM.y + (430 - lowM.y) * up, s: lowM.s + (2.7 - lowM.s) * up, mood: live(s, "moon", 1, { look: moonLook, smile: f > ohh && f < tiny ? 0.2 : 0.6, brow: f > twice + 60 && f < how ? 0.5 : undefined }) };
  // the pull, three times
  const face: Pt = toScreen(cam, 190, FOOT - 104), rim: Pt = toScreen(cam, BUCKET[0], BUCKET[1] - 78), top: Pt = toScreen(cam, ROCK.x + 14, ROCK.y - 340), sea: Pt = toScreen(cam, dx + 20, LINE - 232), from: Pt = [moon.x - 30, moon.y + 104 * moon.s];
  const lines: [Pt, number, number][] = [[face, r1, bk - 14], [rim, r2, rk - 14], [top, r3 - 2, ohh + 60], [face, tiny + 46, s.cuts[0]], [rim, tiny + 74, s.cuts[0]], [sea, tiny + 112, s.cuts[0]]];
  // Sunny, straight down under the sand
  const g = late ? 0 : ramp(f, sun - 20, sun) * (1 - ramp(f, third + 26, rest - 2)), gs = 1 - ramp(f, third + 4, third + 18) * 0.62, gold = s.mouth("sunny");
  const L: Light = g > 0.02 ? { x: 0.25 * (1 - g), y: -0.75 + 1.6 * g, shade: NL.shade, rim: g > 0.4 ? "#ffd27a" : NL.rim, k: NL.k } : NL;
  const hot = during(f, sun - 8, third + 10, 6), brace = during(f, r1 - 2, r1 + 30, 5), cross = during(f, you - 6, twice - 4, 6);
  // the fly
  const land = r2 + 24, off = rk - 6, hatAt = r3 + 34, q1 = ramp(f, r2 + 2, land), q2 = ramp(f, off, off + 26), q3 = ramp(f, hatAt - 26, hatAt), leave = ramp(f, tiny + 6, tiny + 40);
  const rimAt: Pt = [BUCKET[0] - 26, BUCKET[1] - 90], hatTop: Pt = [ROCK.x + 16, ROCK.y - 332], air: Pt = [150, 800], mixP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const flying = (q1 < 1 && f < land) || (f > off && f < hatAt) || leave > 0, base = f < off ? mixP([620, 640], rimAt, q1) : f < hatAt - 26 ? mixP(rimAt, air, q2) : leave > 0 ? mixP(hatTop, [-560, 420], leave) : mixP(air, hatTop, q3), fly: Pt = [base[0] + (flying ? Math.sin(f / 4) * 24 : 0), base[1] + (flying ? Math.cos(f / 3) * 18 : 0)];
  const thought = end - 14, look: Pt = late
    ? eyes(f, [[s.cuts[1], 0.9, 0], [s.cuts[1] + 16, 0.7, -1], [s.cuts[1] + 28, 1, 0.1], [s.cuts[1] + 38, 0.7, -1], [thought, 0, -0.2], [end + 24, 0, 0], [end + 46, 0.7, -1], [end + 68, 1, 0.1], [end + 94, 0.5, -0.8], [end + 116, 1, 0.1], [end + 142, 0, 0]])
    : eyes(f, [[0, 0.9, -0.1], [s.at("a1_10") + 8, 0.9, -0.3], [sun - 14, 0, 1], [third + 30, 0.3, 1], [rest - 4, 0.6, -1], [how - 4, 0.6, -1], [me + 4, 0.6, -1], [r1 + 34, 0, 1], [r1 + 46, 0, 0], [r1 + 58, 0.6, -1], [bk + 2, -1, 0.3], [land, -1, 0.2], [rk - 8, -0.6, -0.3], [rk + 2, -1, -0.6], [r3 + 60, 0.6, -1], [r3 + 74, -1, -0.6], [tiny - 6, 0, 0], [tiny + 42, 0.6, -0.8], [tiny + 74, -1, 0.3], [tiny + 114, 1, 0]]);
  const lean = during(f, r3 + 16, ohh + 40, 14), nx = 190 - lean * 40, arrive = late ? pop(f, thought, 14) : 0;
  const rockLook = eyes(f, [[0, 0.6, 0.3], [sun - 10, 0.2, 1], [rest, 0.6, -1], [you, 0.8, 0.5], [me, 0.8, 0.6], [bk + 4, 0.5, 1], [rk - 8, 0, 0.1], [rk + 2, 0.5, -1.1], [r3 + 40, 0, 0.1], [ohh - 12, 0, 0], [ohh + 40, 0, 0], [tiny, 0.6, 0.1], [s.cuts[1], 0.9, 0.3], [end + 140, 0.9, 0]]);
  return (
    <Svg>
      <Beach f={f + 1500} cam={cam} edge={edge} moon={moon} light={L} rock={live(s, "rock", 5, { look: rockLook, smile: f > ohh && f < tiny + 10 ? 1.4 : f > rk ? 0.5 : 0.2, shut: (f > ohh - 5 && f < ohh + 44) || (f > ohh + 72 && f < tiny - 16) || (blink(f, 5) && !s.talking("rock")) })}
        back={g > 0 ? <g style={{ mixBlendMode: "screen" }} opacity={g * (0.8 + gold * 0.2)}><defs><radialGradient id="A1sun"><stop offset="0" stopColor="#fff0a8" /><stop offset=".35" stopColor="#ffbf45" stopOpacity=".85" /><stop offset="1" stopColor="#ff8f2e" stopOpacity="0" /></radialGradient></defs><ellipse cx={230} cy={1190} rx={(900 + gold * 120) * gs} ry={(330 + gold * 60) * gs} fill="url(#A1sun)" />{[-64, -40, -18, 6, 28, 50, 70].map((r, i) => <path key={r} transform={`translate(230 1190) rotate(${r + Math.sin(f / 13 + i) * 3})`} d={`M -16 -120 L ${-52} ${-(430 + gold * 90 + (i % 2) * 60) * gs} H 52 L 16 -120 Z`} fill="#ffd45e" opacity={0.22 + gold * 0.14} />)}</g> : null}>
        <TideDrip f={f} edge={edge} sky={NIGHT} mood={live(s, "drip", 3, { look: late ? eyes(f, [[s.cuts[1], -1, 0.3], [end + 100, -1, 0.3], [end + 124, 0.6, -1], [end + 146, 0, 0]]) : eyes(f, [[0, -1, 0.4], [s.at("a1_10") + 30, 0.2, -1], [sun - 6, -0.7, 1], [rest, 0.2, -1], [you, -1, 0.4], [twice, 0.2, -1], [how, -1, 0.4], [every, 0.2, -1], [me, -1, 0.5], [r1 + 40, 0, -1], [bk, -1, 0.4], [rk, -1, -0.3], [tiny + 112, 0, 1], [tiny + 134, 0, 0]]), smile: late && f > end + 90 ? 0.1 : 0.7, brow: late && f > end + 92 ? 0.9 : undefined })} s={1.15} />
        {Array.from({ length: 60 }, (_, i) => <Wavelet key={i} k={(f - i * 36) / 46} h={0.38 + rnd(i, 9) * 0.12} sky={NIGHT} x={dx + 70 + (i % 3) * 90} y={LINE + 36 + (i % 2) * 24} travel={620} />)}
        <Crab L={L} x={nx} ball t={f / 24} walk={hot * 1.8 + cross * 0.5} hop={hot * Math.abs(Math.sin(f / 3.2)) * 26 + cross * Math.abs(Math.sin(f / 4.2)) * 13 + hopOf(f, r1 + 36, 34, 13) + hopOf(f, thought, 34, 14)} rot={hot * Math.sin(f / 3.2) * 7 - lean * 5 + (late ? 0 : during(f, bk + 4, rk - 10, 8) * -5)} sq={breathe(f) + brace * 0.13 - arrive * 0.06 * (f < end + 20 ? 1 : 0)} cross={cross}
          mood={live(s, "nipper", 5, { look, smile: cross > 0.3 ? -0.3 : late ? (f > thought ? 1.1 : 0.1) : f > sun - 10 && f < third ? -0.4 : 0.3, open: undefined, frown: cross > 0.3, brow: late && f > thought ? 0.9 : f > r1 && f < tiny ? 0.5 : undefined, shut: (f > r1 - 2 && f < r1 + 28) || (late && f > end + 145 && f < end + 164) || (blink(f, 5) && !s.talking("nipper")) })} />
        {f > r2 && f < tiny + 40 && !late ? <g transform={`translate(${fly[0]} ${fly[1]}) scale(1.25)`}><Fly f={f} fly={flying ? 1 : 0} look={f < off ? eyes(f, [[land, 0, 0], [land + 12, 1, -1], [land + 34, 0.9, 0], [land + 44, 0, 0]]) : [0, 0.9]} /></g> : null}
      </Beach>
      {late ? null : lines.map(([to, a, b], i) => <PullLine key={i} f={f} k={ramp(f, a, a + 14)} o={1 - ramp(f, b - 8, b)} from={from} to={to} />)}
      <Grain />
      <Says by={{ nipper: near(cam, nx, FOOT - FACE, -30, -400, 1, { max: 21 }), a1_14: near(cam, nx, FOOT - FACE, 60, -470, 1, { max: 17 }), a1_16: near(cam, nx, FOOT - FACE, 60, -470, 1, { max: 17 }), a1_25: near(cam, nx, FOOT - FACE, 120, -470, 1, { max: 21 }), sunny: { ...near(cam, 560, 1130, 230, -210, 1, { max: 18 }), size: 58 }, moon: { x: 1410, y: 330, tx: moon.x + 30, ty: moon.y + 60, max: 18 }, rock: near(cam, ROCK.x + 30, 800, 430, -270) }} />
    </Svg>
  );
};

export const ACT1: SceneDef[] = [
  { id: "s01", Comp: Scene1, items: [[1.4], "co_01_nipper", [0.4], "co_02_narrator", [0.2], "co_03_narrator", [0.4], "co_04_nipper", [7.4], "co_05_narrator", hold(2), "co_06_rock", [0.8]],
    beats: (at, end) => ({ walk: end("co_04") + 10, rest: end("co_04") + 140, thud: end("co_04") + 140 + 58, hat: at("co_05") - 6 }), cuts: (_a, _e, b) => [b("walk"), b("rest")],
    sfx: (at, end, b) => [[8, "pop-up", 0.25], [at("co_01") + 24, "pop-up", 0.35], [at("co_01") + 34, "click", 0.4], [at("co_02") + 36, "step-2", 0.4], [at("co_02") + 152, "pop-down", 0.4], [at("co_04") + 10, "plink", 0.3], ...[31, 36, 41, 46, 90, 95, 100, 105].map((d, i): [number, string, number] => [at("co_04") + d, i % 2 ? "step-1" : "step-2", 0.25]), [at("co_04") + 67, "plink", 0.3], [at("co_04") + 114, "plink", 0.3],
      ...[62, 86, 110].map((d): [number, string, number] => [b("walk") + d, "squeak", 0.4]), [b("rest") + 8, "squeak", 0.4], [b("rest") + 28, "squeak", 0.5], [b("thud"), "stamp", 0.4], [b("hat"), "pop-down", 0.4]] },
  { id: "s02", Comp: Scene2, items: [[3.3], "co_07_nipper", [2.1], "co_08_drip", [7.7], "co_09_nipper", [0.9]],
    beats: (at, end) => ({ turn: end("co_08") + 4, home: end("co_08") + 172 }),
    sfx: (at, end) => [[at("co_07") + 11, "plink", 0.35], [at("co_07") + 46, "plink", 0.35], [at("co_07") + 81, "plink", 0.4], [at("co_07") + 105, "splash", 0.15], [at("co_08") - 14, "splash", 0.35]] },
  { id: "title", Comp: Title, items: [[0.5], "co_10_narrator", [1.5]] },
  { id: "s03", Comp: Scene3, items: [[0.8], "a1_01_drip", [1.1], "a1_02_drip", [0.4], "a1_03_narrator", [0.2], "a1_04_drip", [0.6], "a1_05_nipper", [0.2], "a1_06_drip", [0.3], "a1_07_nipper", [6.8], "a1_08_rock", [0.5], "a1_09_narrator", [1.9]],
    beats: (at, end) => ({ big: end("a1_01") - 10, search: end("a1_07") + 6 }), cuts: (at) => [at("a1_09") + 256],
    sfx: (at, end, b) => [[b("big") + 8, "splash", 0.7], [b("search") + 18, "pop-up", 0.3], [b("search") + 54, "click", 0.3], [b("search") + 72, "pop-down", 0.35], [at("a1_09") + 26, "stamp-big", 0.6], [at("a1_09") + 240, "zip", 0.3]] },
  { id: "s04", Comp: Scene4, items: [[0.6], "a1_10_nipper", [0.9], "a1_11_sunny", [0.2], "a1_12_narrator", [0.3], "a1_13_moon", [0.6], "a1_14_nipper", [0.3], "a1_15_moon", [0.3], "a1_16_nipper", [0.2], "a1_17_moon", [0.4], "a1_18_nipper", hold(2.4), "a1_19_nipper", hold(2.5), "a1_20_rock", hold(3), "a1_21_rock", [0.4], "a1_22_narrator", [0.3], "a1_23_narrator", [0.3], "a1_24_drip", [1.9], "a1_25_nipper", [1]],
    cuts: (at, end) => [at("a1_23") - 6, end("a1_24") + 8],
    sfx: (at, end) => [[end("a1_18") + 52, "step-2", 0.35], [end("a1_19") + 28, "plink", 0.25], [at("a1_25") - 14, "plink", 0.4]] },
];

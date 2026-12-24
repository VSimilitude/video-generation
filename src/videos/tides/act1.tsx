import React from "react";
import { Grain } from "../../lib/cute/lawn";
import { Bubble, blink, lightOf, mixSky, pop, ramp, rnd, SKIES, toScreen, track, type Cam } from "../../lib/cute/stage";
import type { Light, Mood } from "../../lib/cute/cast";
import { NipperArt, TINTS } from "./cast";
import { AtSky, Drops, Fly, Hole, HoleFront, InHole, MiniTide, Ocean, PlugCard, PullLine, RockHere, SandBall, Seaweed, ShellArt, ShopSign, Suitcase, Thumb, WalkKid, WalkLegs, WalkWagon, Wavelet } from "./act1props";
import { hold, Says, useS, type SceneDef } from "./engine";
import { ballX, breathe, Bucket, bump, darkOf, DOOR, during, EDGE, eyes, halo, Hat, Letters, LINE, live, MoonArt, near, ROCK, Shadow, Shore, SPADE_X, Stamp, Svg, TideDrip, wobble } from "./sets";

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
  const nx = track(f, [[out, { x: DOOR }], [out + 13, { x: 478 }], [thumb - 12, { x: 478 }], [thumb + 4, { x: 496 }], [who + 92, { x: 496 }], [who + 99, { x: 150 }], [who + 107, { x: 150 }], [who + 118, { x: 456 }], [move + 2, { x: 456 }], [move + 18, { x: 330 }], [eat - 4, { x: 330 }], [eat + 62, { x: 640 }], [roll, { x: 640 }], [roll + 70, { x: 476 }], [go + 29, { x: 476 }], [go + 50, { x: 522 }], [go + 88, { x: 522 }], [go + 109, { x: 568 }], [line, { x: 568 }], [s.end("co_04") + 6, { x: 568 + 46 * 7 }]]).x;
  const balls = f < line ? pop(f, go + 9, 12) + pop(f, go + 66, 12) + pop(f, go + 113, 12) : 3 + ramp(f, line, s.end("co_04") + 4) * 7;
  const eating = f > eat && f < eat + 66, rolling = f > roll - 6 && f < roll + 72, steps = during(f, go + 28, go + 51, 3) + during(f, go + 87, go + 110, 3) + during(f, line, s.end("co_04") + 6, 4);
  const scuttle = Math.max(during(f, who + 91, who + 119, 2), during(f, move, move + 19, 3), during(f, thumb - 12, thumb + 5, 3), eating ? 0.6 : 0, rolling ? 0.5 : 0, steps);
  const cam = track<Cam>(f, [[0, { x: 250, y: 858, z: 2.7 }], [out - 6, { x: 250, y: 858, z: 2.7 }], [out + 26, { x: 400, y: 842, z: 2.15 }], [thumb + 20, { x: 480, y: 842, z: 2.15 }], [who + 88, { x: 480, y: 842, z: 2.15 }], [who + 106, { x: 372, y: 842, z: 2.15 }], [eat, { x: 380, y: 846, z: 2.2 }], [eat + 66, { x: 560, y: 856, z: 2.35 }], [roll + 60, { x: 520, y: 856, z: 2.35 }], [go + 100, { x: 600, y: 850, z: 2.25 }], [line + 46, { x: 1240, y: 690, z: 0.92 }], [s.dur, { x: 1300, y: 690, z: 0.92 }]]);
  const inHole = f < out + 5, rise = ramp(f, 6, 20) * 74 + pop(f, s.at("co_01") - 2, 10) * 58;
  const tall = during(f, thumb + 16, thumb + 52, 8), th = ramp(f, thumb - 6, thumb + 8) * (1 - ramp(f, thumb + 56, thumb + 68)), case_ = f < move + 4 ? 350 : Math.max(DOOR, 350 - (f - move - 4) * 8), drop = ramp(f, move + 19, move + 26);
  const look = eyes(f, [[0, 0, 0], [20, -1, 0], [29, 1, 0], [s.at("co_01") - 3, 0, 0], [out + 14, 0, 0], [thumb - 4, 1, -0.9], [thumb + 46, 0, 0], [who + 92, -1, 0], [who + 107, 1, 0.2], [move - 2, -1, 0.7], [eat, 0.6, 1], [eat + 66, 0, 0.2], [roll - 4, 0, 1], [roll + 70, 0, 0], [go + 6, -0.8, 0.6], [go + 22, 0.9, 0], [go + 60, -0.8, 0.6], [go + 82, 0.9, 0], [go + 112, 0, 0.1], [line + 34, 1, -0.3]]);
  const munch = eating ? 0.25 + 0.4 * Math.abs(Math.sin(f / 2.3)) : 0, mood: Mood = { ...live(s, "nipper", 5, { look, smile: 1 }), ...(munch ? { open: munch, shut: false } : {}) };
  const held = f > roll + 68 && !(f > go + 8 && f < go + 20) && !(f > go + 65 && f < go + 77) && !(f > go + 112 && f < line), size = ramp(f, roll - 8, roll + 60, 0.15, 1), wob = Math.sin((f - roll) / 5) * 16;
  const crab = <Crab L={L} x={nx} rot={(rolling ? -wob * 0.25 : 0) + (scuttle > 0.5 ? Math.sin(f * 1.3) * 3 : 0)} hop={Math.max(hopOf(f, out, 56, 13), hopOf(f, thumb + 12, 24, 9), scuttle * Math.abs(Math.sin(f * 0.8)) * 7)} sq={breathe(f) - tall * 0.2 + (eating ? Math.sin(f / 2.3) * 0.05 : 0)} t={f / 30} walk={scuttle * 1.4} ball={held} arms={eating ? 0.25 + 0.25 * Math.sin(f / 2.3) : tall * 0.75 + during(f, out, out + 26, 5) * 0.9 + (rolling ? 0.05 : 0)} snap={f > out && f < out + 40 ? 0.5 + 0.5 * Math.sin(f / 2) : eating ? 0.5 + 0.5 * Math.sin(f / 2.3) : undefined} mood={mood} />;
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={2140 + Math.min(f, 600) * 0.2} wet={260 + f * 0.6 + ramp(f, line - 6, line + 46) * 1230} balls={balls} volcano={{ look: [0.4, 0.4] }}>
        <Hole />
        <g transform={`translate(${98} ${LINE + 56})`}><ShopSign turn={ramp(f, out + 4, out + 16)} swing={wobble(f, out + 16, 40) * 14 + bump(f, who + 100, 8) * -9 + Math.sin(f / 21) * 1.5} /></g>
        {/* he has eaten here: clean pale tracks */}
        {eating || (f > eat && f < line) ? <path d={`M 372 ${FOOT - 4} H ${Math.max(373, f < eat + 66 ? nx + 40 : 680)}`} stroke="#f0d3a2" strokeWidth={20} strokeLinecap="round" opacity={0.7} /> : null}
        {drop < 1 && f < move + 19 ? <g transform={`translate(${case_} ${LINE + 72 - 62 * ramp(-case_, -340, -DOOR)})`}><Suitcase light={L} /></g> : null}
        {f >= move + 19 && drop < 1 ? <InHole><g transform={`translate(${DOOR} ${LINE + 10 - Math.sin(drop * Math.PI) * 26 + drop * 120}) rotate(${drop * -24})`}><Suitcase light={L} /></g></InHole> : null}
        {inHole ? <><InHole><Crab L={L} shade={false} x={DOOR} foot={LINE + 172 - rise} mood={mood} /></InHole><HoleFront /></> : <><HoleFront />{crab}</>}
        {rolling || (f >= roll - 8 && !held && f < roll + 72) ? <g transform={`translate(${nx + wob * 1.3} ${FOOT + 4 - 20 * size}) rotate(${wob * 5}) scale(${0.72 * size})`}><SandBall id="A1ball" light={L} /></g> : null}
        {/* the tasty bits: green, on the sand in front of him, until he gets there */}
        {f > who + 80 && f < eat + 70 ? Array.from({ length: 15 }, (_, i) => { const x = 404 + i * 23, gone = ramp(nx, x - 74, x - 52), y = FOOT - 6 + rnd(i, 3) * 26; return gone >= 1 ? null : <g key={i} transform={`translate(${x - gone * 40} ${y - Math.sin(gone * Math.PI * 0.6) * 44}) scale(${(1 - gone * 0.6) * pop(f, who + 80 + i, 10) * 1.15}) rotate(${rnd(i, 4) * 90})`}><path d="M -10 0 Q 0 -11 10 0 Q 0 11 -10 0 Z" fill={i % 3 ? "#57a84f" : "#8a6a3c"} /></g>; }) : null}
        {eating ? Array.from({ length: 10 }, (_, i) => { const k = ((f + i * 2.3) % 16) / 16; return <circle key={i} cx={nx - 84 - k * (30 + rnd(i, 3) * 80)} cy={FOOT - 6 - Math.sin(k * Math.PI) * (34 + rnd(i, 5) * 50)} r={5 + rnd(i, 4) * 6} fill={i % 2 ? "#fbe6b8" : "#c99a60"} opacity={1 - k ** 4} />; }) : null}
        {th > 0 ? <g transform={`translate(712 ${FOOT + 8 - (1 - th) * 560})`}><g transform="scale(.94) rotate(5)"><Thumb light={L} /></g></g> : null}
      </Shore>
      <Grain />
      <Says by={{ co_01: near(cam, nx, FOOT - FACE - (inHole ? 60 : 0), 350, -330) }} />
      {([["One ball. Ten steps.", 0, 56], ["One ball. Ten steps.", 58, 114], ["I am doing a hundred, all in one line!", 116, 213]] as [string, number, number][]).map(([t, a, b]) => { const q = near(cam, nx, FOOT - FACE, f > line + 24 ? 130 : 300, -340); return <Bubble key={a} text={t} x={q.x} y={q.y} tx={q.tx} ty={q.ty} max={20} from={go + a} to={go + b} />; })}
    </Svg>
  );
};
/** The walk. The kid is far ahead, the legs are in the middle, and then nobody, nobody, nobody, and Rock. */
const Walk: React.FC = () => {
  const s = useS(), { f } = s, w = s.beat("walk"), n = f - w, sky = SKIES.day, L = lightOf(sky);
  const cx = track(n, [[0, { x: -400 }], [18, { x: -400 }], [88, { x: -1310 }], [170, { x: -1262 }]]).x, cam: Cam = { x: cx, y: pathY(cx) - 238, z: 1.45 };
  const kid = -330 + n * 15.5, legs = -770 + n * 8.6, roll = Math.max(0, n) * 1.5, wag = -1500 + roll;
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={2400}>
        <g transform={onPath(wag)}><g transform={`rotate(${(Math.atan2(pathY(wag + 70) - pathY(wag - 70), 140) * 180) / Math.PI}) scale(1.02)`}><Shadow x={0} y={2} w={150} /><WalkWagon id="wg" light={L} roll={roll} f={f} rock={{ look: eyes(n, [[0, 0.6, 0.2], [100, 0, 0], [124, 0.9, 0]]), smile: 0.3, shut: blink(f + 30, 3) }} /></g></g>
        {n < 90 ? <g transform={onPath(kid)}><Shadow x={0} y={0} w={90} /><g transform="scale(.86)"><WalkKid id="k" light={L} t={f / 30} spade /></g></g> : null}
        {n < 110 ? <g transform={onPath(legs)}><Shadow x={0} y={2} w={130} /><WalkLegs light={L} t={f / 30} top={1200} /></g> : null}
      </Shore>
      <Grain />
    </Svg>
  );
};
/** It tips him out, the kid puts the hat on him, and that is his holiday. */
const Holiday: React.FC = () => {
  const s = useS(), { f } = s, n = f - s.beat("rest"), sky = SKIES.day, L = lightOf(sky), say = s.at("co_06") - s.beat("rest"), hatOn = s.beat("hat") - s.beat("rest"), thud = s.beat("thud") - s.beat("rest");
  const cam = track<Cam>(n, [[0, { x: -210, y: 690, z: 1.24 }], [say - 34, { x: -170, y: 692, z: 1.26 }], [say + 6, { x: -40, y: 740, z: 1.72 }], [say + 100, { x: -40, y: 738, z: 1.78 }]]);
  const wx = -556 + Math.min(n, 30) * 3.4, tip = ramp(n, 36, thud - 6) * 47 * (1 - ramp(n, thud + 2, thud + 12)) - bump(n, thud + 12, 9) * 7, k = Math.min(1, Math.max(0, (n - (thud - 14)) / 14)), k2 = k * k;
  // from the wagon's rim, over it, to his place
  const rx = wx + 100 + (ROCK.x - wx - 100) * k, ry = ROCK.y - 150 + 150 * k2 - Math.sin(k * Math.PI) * 26, inWagon = n < thud - 14;
  const run = ramp(n, thud + 2, hatOn - 4), away = Math.max(0, n - hatOn - 34), kx = 890 - run * 704 + away * 15, busy = n < hatOn - 4 || away > 0 ? 1 : 0;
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
        <g transform={`translate(134 ${LINE + 62})`}><ShopSign turn={1} swing={wobble(n, thud, 40) * 12} /></g>
        {n > thud && away < 60 ? <g><Shadow x={kx} y={1002} w={90} /><g transform={`translate(${kx} 1000) scale(${away > 0 ? 0.96 : -0.96} .96)`}><WalkKid id="k" light={away > 0 ? L : { ...L, x: -L.x }} t={f / 30} run={busy} up={away > 0 ? 0 : 1} spade hand={n < hatOn ? <g transform="translate(40 -16) rotate(8) scale(.9)"><Hat /></g> : null} /></g></g> : null}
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
  const u = Math.min(1, Math.max(0, (f - turn) / (home - turn))), back = ramp(Math.pow(u, 1.25), 0, 1), out = Math.min(EDGE.day1, ballX(balls) + 330 + 420 * (1 - ramp(f, 10, h - 20))), edge = f < turn ? out + Math.sin(f / 16) * 6 * ramp(f, full, full + 20) : EDGE.day1 - back * (EDGE.day1 - EDGE.high);
  const night = ramp(f, h - 26, h + 96), sky = mixSky(mixSky(mixSky(SKIES.day, SKIES.gold, ramp(f, 0, 46)), SKIES.sunset, ramp(f, 40, h + 6)), mixSky(SKIES.night, SKIES.late, ramp(f, turn + 40, home) * 0.45), night), L = lightOf({ ...sky, lx: f > h + 60 ? -0.7 : sky.lx });
  // where he is
  const toe = ramp(f, full + 16, full + 27) - ramp(f, full + 36, full + 45), along = f < h ? ballX(balls) + 92 : track(f, [[h, { x: ballX(96) + 92 }], [h + 10, { x: ballX(97) + 70 }], [h + 38, { x: ballX(97) + 70 }], [h + 45, { x: ballX(98) + 60 }], [h + 70, { x: ballX(98) + 60 }], [full, { x: STAND + 30 }], [full + 14, { x: STAND }]]).x + toe * 176;
  const nx = f < turn ? along : Math.min(along, edge - 74), pushed = f > turn && nx < STAND - 2, speed = pushed && f < home + 4 ? Math.min(1, Math.max(0.25, Math.sin(u * Math.PI) * 1.3)) : 0;
  const cam = f < turn ? track<Cam>(f, [[0, { x: along + 260, y: 700, z: 0.92 }], [h - 10, { x: along + 140, y: 744, z: 1.16 }], [h + 40, { x: along + 60, y: 756, z: 1.26 }], [full - 10, { x: 4900, y: 770, z: 1.4 }], [hi - 18, { x: 4910, y: 770, z: 1.4 }], [hi + 10, { x: 4960, y: 752, z: 1.36 }]]) : track<Cam>(f, [[turn, { x: 4960, y: 752, z: 1.36 }], [turn + 60, { x: edge - 60, y: 740, z: 1.24 }], [home - 30, { x: edge - 30, y: 740, z: 1.24 }], [home + 6, { x: 330, y: 730, z: 1.24 }], [one - 40, { x: 340, y: 730, z: 1.24 }], [one - 10, { x: 216, y: 908, z: 2.3 }], [s.dur, { x: 214, y: 908, z: 2.4 }]]);
  // the two of them follow the water out along its dry side; the kid leans over and puts the spade in at the edge; they go home together
  const plant = h - 19, leave = h - 8, kidX = f < leave ? Math.min(SPADE_X - 164, out - 142) : SPADE_X - 164 - (f - leave) * 16, still = f < leave ? ramp(out, EDGE.day1 - 90, EDGE.day1 - 4) : 0, reach = ramp(f, plant - 12, plant - 1) * (1 - ramp(f, leave - 6, leave)), way = f < leave ? 0.8 : -0.8;
  const run = f < h ? 1 : Math.max(during(f, h, h + 10, 2), during(f, h + 37, h + 46, 2), during(f, h + 69, full + 2, 2), during(f, full + 15, full + 46, 3), speed);
  const mx = 640, my = 770 - ramp(f, h + 88, hi + 70) * 380 - ramp(f, turn, turn + 70) * 95 - ramp(f, turn + 70, home) * 45;
  const look = eyes(f, [[0, 0.8, 0.2], [h + 4, -0.7, 0.3], [h + 24, 0.7, 0], [h + 42, -0.7, 0.3], [h + 60, 0.7, 0], [full - 6, -0.7, 0.3], [full + 9, 0, 1], [full + 18, 1, 0.8], [full + 46, 0, 0], [full + 60, 1, 0.6], [hi - 20, 1, 0], [hi + 8, 1, -0.4], [turn + 16, 0.5, -0.8], [turn + 44, 0.8, -0.6], [turn + 62, 1, 0.2], [home - 40, 0.4, -0.7], [home + 6, 1, 0.1], [home + 22, 0.6, 0.2], [home + 36, 0, 1], [one - 8, 0, 0], [one + 22, 0, 0.8], [s.end("co_09") + 5, 0, 0]]);
  const shock = during(f, hi - 4, hi + 34, 5) + during(f, turn + 18, home + 4, 10) * 0.8, sorry = during(f, turn + 30, home - 10, 12);
  const up = ramp(f, hi - 26, hi + 4) * (1 - ramp(f, one - 44, one - 14) * 0.36), dm = live(s, "drip", 3, { look: eyes(f, [[0, 0, 0], [turn + 6, -1, 0.4], [home - 30, -1, 0], [home + 12, -0.8, 0.5]]), smile: 1 });
  const [bx, by] = toScreen(cam, edge + 170, LINE - 40);
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={edge} wet={f > turn ? edge - 300 : undefined} balls={balls} reached={f > turn ? edge + 30 : undefined} spade={f >= plant} behind={f < h + 76 ? <g><Shadow x={kidX - 138} y={902} w={88} /><g transform={`translate(${kidX - 138} 900) scale(${way} .8)`}><WalkLegs light={L} t={f / 30} walk={1 - still} top={1150} /></g>
        <Shadow x={kidX} y={908} w={70} /><g transform={`translate(${kidX} 906) rotate(${reach * 12}) scale(${way} .8)`}><WalkKid id="k" light={L} t={f / 30} run={1 - still} up={reach * 0.62} spade={f < plant - 12} hand={f >= plant - 12 && f < plant ? <g transform={`rotate(${20 - reach * 16}) translate(0 26) scale(1.2)`}><rect x={-9} y={-20} width={18} height={130} rx={9} fill="#f2b84b" /><path d="M -34 -26 h 68" stroke="#f2b84b" strokeWidth={18} strokeLinecap="round" /><path d="M -44 108 Q 0 94 44 108 L 36 180 Q 0 200 -36 180 Z" fill="#e8574f" /></g> : null} /></g></g> : null} volcano={{ look: [0.7, 0.2] }}
        inSky={<g transform={`translate(${mx} ${my}) scale(1.15)`}>{halo(250, 0.7 * night)}<MoonArt id="m" phase={0.07} {...darkOf(sky)} mood={{ look: [0.5, 0.7], smile: 0.8, shut: blink(f, 1) }} /></g>}>
        {f > turn + 60 ? <Hole dark={0.8} /> : null}
        {f > home - 60 ? <RockHere light={L} mood={{ look: [1, 0.3], smile: 0.4, shut: blink(f, 5) }} /> : null}
        <Crab L={L} x={nx} ball={f > h - 4 ? f < h + 9 || (f > h + 17 && f < h + 44) || (f > h + 52 && f < full - 1) || f > full + 6 : balls % 1 < 0.6} t={f / 24} walk={run * 1.5} hop={Math.max(run * Math.abs(Math.sin(f * 0.8)) * 7, hopOf(f, full + 1, 34, 13), hopOf(f, hi - 3, 46, 13), speed * Math.abs(Math.sin(f * 0.5)) * 10)} rot={run * Math.sin(f * 1.1) * 3 - speed * 5 - toe * 4} sq={breathe(f) + bump(f, full + 14, 8) * 0.1} droop={Math.min(1, shock * 0.2 + ramp(f, home - 20, home + 20) * 0.9 * (1 - ramp(f, one - 8, one)))}
          mood={live(s, "nipper", 5, { look, smile: f < full + 40 ? 1 : shock > 0.1 ? -0.4 : f > one ? 0.7 : -0.2, frown: shock > 0.1 && f < one - 10, brow: f > full + 40 && f < one ? 0.7 : undefined })} />
        {up > 0 ? <TideDrip f={f} edge={edge} sky={sky} up={up} wave={f < turn + 20 ? f / 4 : sorry > 0.1 ? f / 6 : 0} mood={dm} /> : null}
        <Drops f={f} at={hi - 14} x={edge + 190} y={LINE - 60} n={9} up={9} />
        <Drops f={f} at={full + 25} x={nx + 80} y={FOOT} n={5} up={5} />
        {f > full + 48 && f < hi - 16 ? [0, 1].map((i) => { const q = ((f - full) / 26 + i / 2) % 1; return <ellipse key={i} cx={edge + 190} cy={LINE + 6} rx={50 + q * 150} ry={8 + q * 22} fill="none" stroke="#fffaf0" strokeWidth={8 * (1 - q)} opacity={0.8} />; }) : null}
      </Shore>
      <Grain />
      <Says by={{ nipper: near(cam, nx, FOOT - FACE, f > one - 10 ? 60 : -210, f > one - 10 ? -400 : -430, 1, { max: 24 }), drip: { x: bx + 250, y: by - 390, tx: bx + 20, ty: by - 60 } }} />
          </Svg>
  );
};
const Title: React.FC = () => {
  const { f } = useS(), sky = mixSky(SKIES.night, SKIES.late, 0.45), L = lightOf({ ...sky, lx: -0.7 }), cam: Cam = { x: 560, y: 640 - ramp(f, 0, 60) * 20, z: 1 };
  return (
    <Svg>
      <Shore f={f + 500} cam={cam} sky={sky} edge={EDGE.high} wet={EDGE.high - 300} inSky={<AtSky cam={cam} x={330} y={190} s={1.15}>{halo(250, 0.7)}<MoonArt id="m" phase={0.07} {...darkOf(sky)} mood={{ look: [0.4, 0.8], smile: 0.8, shut: blink(f, 1) }} /></AtSky>}>
        <Hole dark={0.8} /><RockHere light={L} mood={{ look: [1, 0.3], smile: 0.4, shut: blink(f + 20, 5) }} />
        <Crab L={L} x={188} ball t={f / 30} sq={breathe(f)} hop={hopOf(f, 34, 30, 14)} mood={{ look: eyes(f, [[0, 0, 0.8], [26, 0.4, -1], [70, 0, 0]]), smile: 0.8, shut: blink(f + 9, 5) }} />
      </Shore>
      <Letters f={f} at={6} text="Nipper" x={1130} y={250} size={196} fill="#ffd45e" />
      <Letters f={f} at={24} text="and the Hundredth Ball" x={1130} y={410} size={112} />
      <Grain />
    </Svg>
  );
};

// 3. The middle of the night.

/** Where the seaweed lies, and the shell. */
const WEED = -118, SHELL = 322;
/** How high she can stand in this shot: never sitting in the water. */
const skyTop = (cam: Cam) => Math.min(155, 540 + (690 - cam.y) * cam.z - 262);
/** Night, the sea in, Rock, the bucket, his front door: everything of scenes 3 and 4 that does not act. */
const NIGHT = SKIES.late, NL = lightOf({ ...NIGHT, lx: 0.25 }), BUCKET: Pt = [36, 1050];
const Beach: React.FC<{ f: number; cam: Cam; edge: number; moon: { x: number; y: number; s: number; mood: Mood }; rock?: Mood; rockHat?: number; waves?: number; bucket?: boolean; back?: React.ReactNode; light?: Light; children?: React.ReactNode }> = ({ f, cam, edge, moon, rock, rockHat = 0, bucket = true, back, light = NL, children, waves = 0.5 }) => (
  <Shore f={f} cam={cam} sky={NIGHT} edge={edge} wet={edge - 340} waves={waves} volcano={{ look: [0.4, -0.7], shut: true }} inSky={<AtSky cam={cam} x={moon.x} y={moon.y} s={moon.s}>{halo(250, 0.75)}<MoonArt id="m" phase={0.07} {...darkOf(NIGHT)} mood={moon.mood} /></AtSky>}>
    {back}
    <Hole dark={1} />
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
  // the tide comes along the coast to us, one small bulge after another, from somebody else
  const mini = (i: number) => 1290 + i * 400 - 10.5 * (f - myth - 146), high = ramp(f, myth + 196, myth + 240);
  const edge = EDGE.high - swell * 44 - high * 26 + pull * -14 + Math.sin(f / 30) * 5, dx = edge + 190;
  const dripLook = eyes(f, [[0, 0, 0], [s.at("a1_02") - 2, 0, 0], [s.at("a1_03") + 6, 0.8, -0.9], [s.at("a1_03") + 48, 0, 0.1], [s.at("a1_03") + 90, 0.4, -1], [slow, 0, 0], [oi + 4, -1, 0.5], [who + 44, 0.2, -1], [s.at("a1_07"), -1, 0.4], [p + 20, -0.6, 0.6], [p + 100, -1, 0.3], [myth + 30, 0.6, -0.6], [myth + 56, 0, 0], [myth + 128, 0.9, 0], [myth + 206, 0, 0]]);
  // Nipper: watches, asks, and then looks for the plughole
  const a = p + 12, b = p + 58, c = p + 100, d = p + 150, e = p + 184;
  const nx = track(f, [[0, { x: 146 }], [slow + 10, { x: 146 }], [slow + 44, { x: 104 }], [oi - 6, { x: 104 }], [oi + 6, { x: 160 }], [p, { x: 160 }], [a, { x: 218 }], [b - 6, { x: 218 }], [b + 9, { x: WEED }], [c, { x: WEED }], [c + 36, { x: -262 }], [d, { x: -300 }], [d + 8, { x: -250 }], [e - 4, { x: 130 }], [e + 8, { x: 172 }], [myth + 60, { x: 172 }], [myth + 80, { x: 160 }]]).x;
  const foot = track(f, [[p, { y: FOOT }], [c, { y: FOOT }], [c + 36, { y: FOOT - 10 }], [d, { y: 960 }], [d + 8, { y: 905 }], [e - 4, { y: 905 }], [e + 10, { y: FOOT - 10 }]]).y, behind = f > d + 4 && f < e;
  const scuttle = Math.max(during(f, slow + 10, slow + 45, 4), during(f, oi - 6, oi + 7, 2), during(f, p, a, 2), during(f, b - 6, b + 9, 2), during(f, c, e + 9, 4) * 0.7);
  const lift = during(f, a + 2, b - 6, 8), tiny = pop(f, a + 18, 10), peek = during(f, a + 24, b - 10, 4), wig = ramp(f, b + 12, b + 18), off = ramp(f, myth + 34, myth + 44);
  const look = eyes(f, [[0, 0.9, -0.2], [s.at("a1_02"), 0.9, -0.3], [s.at("a1_03") + 4, 1, -0.6], [slow, 1, -0.2], [oi + 30, 1, -0.3], [who + 44, 0.5, -1], [who + 66, 1, -0.2], [s.at("a1_07") + 10, 1, 0], [s.at("a1_07") + 52, 0, 0.2], [p - 2, 1, 1], [a + 20, 0.6, 1], [b - 6, -1, 0.7], [b + 14, 0, 0], [b + 24, 0, -0.3], [b + 34, 0, 0], [c, -1, 0.2], [c + 12, -0.8, -0.2], [e, -0.4, -0.2], [e + 12, -1, -0.8], [myth + 4, 0.6, -1], [myth + 40, 0, -1], [myth + 60, 0.9, 0], [myth + 140, 1, -0.2]]);
  const rockLook = eyes(f, [[0, 0.6, 0.1], [big + 6, 1, 0], [slow, 0.8, 0.1], [oi, 0.9, 0.5], [p + 6, 1.3, 1], [b, 0.4, 1.6], [b + 14, -0.6, 1.6], [c + 12, -1.2, 1.4], [c + 24, -1.9, 1], [d - 6, -2.6, 0], [d + 6, -2, -1.6], [d + 13, 0, -2.4], [d + 21, 2, -1.6], [e, 2.6, 0], [e + 12, 1.4, 1], [s.at("a1_08") + 20, 0, 0], [myth + 6, 0.8, -1], [myth + 50, 0.4, 0.2], [myth + 80, 0, 0]]);
  const seven = s.at("a1_07"), cam = track<Cam>(f, [[0, { x: 420, y: 730, z: 1.38 }], [big - 4, { x: 450, y: 740, z: 1.5 }], [s.at("a1_03") - 6, { x: 450, y: 740, z: 1.5 }], [s.at("a1_03") + 40, { x: 690, y: 690, z: 1.1 }], [slow - 6, { x: 660, y: 690, z: 1.1 }], [slow + 60, { x: 430, y: 726, z: 1.36 }], [oi - 14, { x: 420, y: 730, z: 1.38 }], [oi + 4, { x: 226, y: 870, z: 2.1 }], [who - 14, { x: 230, y: 868, z: 2.16 }], [who + 6, { x: 500, y: 712, z: 1.24 }], [seven - 14, { x: 500, y: 706, z: 1.26 }], [seven + 4, { x: 236, y: 860, z: 2 }], [p - 2, { x: 236, y: 860, z: 2.04 }], [p + 12, { x: 236, y: 910, z: 2.3 }], [b - 8, { x: 236, y: 910, z: 2.36 }], [b + 12, { x: -80, y: 870, z: 1.94 }], [c - 2, { x: -84, y: 868, z: 1.98 }], [c + 26, { x: -70, y: 800, z: 1.56 }], [s.at("a1_08") - 6, { x: 0, y: 796, z: 1.56 }], [s.at("a1_08") + 14, { x: 10, y: 790, z: 1.7 }], [gone + 2, { x: 10, y: 790, z: 1.7 }], [myth + 6, { x: 270, y: 740, z: 1.34 }], [myth + 70, { x: 270, y: 740, z: 1.34 }], [myth + 122, { x: 270, y: 750, z: 1.4 }], [myth + 158, { x: 760, y: 690, z: 1.02 }], [myth + 218, { x: 640, y: 690, z: 1.06 }], [s.cuts[0] + 12, { x: 5200, y: 680, z: 0.96 }]]);
  const card = pop(f, myth - 4, 12) * (1 - ramp(f, myth + 66, myth + 76)), shake = wobble(f, myth + 26, 16) * 9;
  const mk = during(f, who - 8, seven - 4, 14), moon = { x: 1050 + mk * 270, y: skyTop(cam) + mk * 70, s: 1.02 + mk * 0.6, mood: { look: eyes(f, [[0, -0.2, 0.9], [who + 30, -0.4, 0.9], [who + 52, 1, -0.5], [s.end("a1_06") + 30, -0.3, 0.9]]), smile: f > who + 50 && f < s.end("a1_06") + 30 ? 0.1 : 0.7, shut: blink(f, 1) } };
  const crab = <g><Crab L={NL} x={nx} foot={foot} ball t={f / 24} walk={scuttle * 1.4} hop={Math.max(scuttle * Math.abs(Math.sin(f * 0.7)) * 7, hopOf(f, big + 10, 40, 14), hopOf(f, myth + 26, 26, 12))} rot={lift * 9 + scuttle * Math.sin(f) * 2 + during(f, c + 6, d, 6) * -7} sq={breathe(f) + lift * 0.1} cross={during(f, oi - 4, who + 10, 6) * 0.9} droop={off * 0.8 * (1 - ramp(f, myth + 90, myth + 110))}
    mood={live(s, "nipper", 5, { look, smile: f > e && f < myth + 80 ? -0.1 : f > oi - 6 && f < who ? 0 : 0.5, brow: f > p && f < myth ? 0.4 : undefined })} />
    {wig > 0 && off < 1 ? <g transform={`translate(${nx + off * 60} ${foot - 103 * 0.93 + off * 96 - (1 - wig) * 14}) rotate(${Math.sin(f / 5) * 3 * scuttle + off * 40}) scale(.72)`} opacity={1}><Seaweed f={f} wig={1 - off} /></g> : null}</g>;
  return (
    <Svg>
      <g transform={`translate(${shake} ${shake * 0.6})`}>
        <Beach f={f} cam={cam} edge={edge} moon={moon} rock={live(s, "rock", 5, { look: rockLook, smile: 0.1, shut: blink(f, 5) && !(f > c && f < e + 20) })} back={behind ? crab : null}>
          <g transform={`translate(${dx} ${LINE + 10}) skewX(${-pull * (11 + Math.sin(f / 3) * 2)}) scale(1 ${1 + pull * 0.13}) translate(${-dx} ${-LINE - 10})`}><TideDrip f={f} edge={edge} sky={NIGHT} up={(1 - under) * (1 - hit * 0.12)} s={1.15 + swell * 0.42} mood={live(s, "drip", 3, { look: dripLook, shut: hit > 0.35 || (f > big && f < big + 40) || (blink(f, 3) && !s.talking("drip")), smile: f > big + 30 && f < s.at("a1_04") ? -0.2 : 0.9, brow: pull > 0.3 ? 0.8 : f > big + 34 && f < s.at("a1_03") + 60 ? 0.2 : undefined })} wave={0} /></g>
          {small.map((q) => <Wavelet key={q} k={(f - q) / 26} h={0.86} sky={NIGHT} x={dx + 70} y={LINE + 6} travel={560} />)}
          <Wavelet k={(f - big) / 40} h={2.05} sky={NIGHT} x={dx + 10} y={LINE + 42} travel={560} />
          <Drops f={f} at={big + 12} x={dx} y={LINE - 120} n={22} up={17} /><Drops f={f} at={big + 34} x={dx} y={LINE - 150} n={9} up={6} />
          {after.map((q, i) => <Wavelet key={q} k={(f - q) / 46} h={0.34 + rnd(i, 9) * 0.1} sky={NIGHT} x={dx + 170 + (i % 3) * 90} y={LINE + 58 + (i % 2) * 26} travel={620} />)}
          {/* the wind that makes them */}
          {[0, 1, 2, 3, 4].map((i) => { const q = ((f - s.at("a1_03") - i * 17) % 85) / 60, on = f > s.at("a1_03") + i * 17 && f < slow - 10 + i * 6; return on && q > 0 && q < 1 ? <path key={i} transform={`translate(${1500 - q * 1050} ${640 + i * 34})`} d="M 0 0 q 60 -20 120 0 t 120 0 q 46 -14 44 -40 q -6 -26 -30 -16" stroke="#eef0ff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={Math.sin(q * Math.PI) * 0.7} pathLength={1} /> : null; })}
          {/* under the shell is a smaller shell, and somebody lives in it */}
          <g transform={`translate(${SHELL} ${FOOT + 8}) scale(.86)`}><g transform={`translate(16 ${-tiny * 2}) scale(.6)`} opacity={lift > 0.05 ? 1 : 0}><ShellArt fill="#ffe3a8" line="#d9a54e" />{peek > 0.05 ? [-1, 1].map((q) => <g key={q}><path d={`M ${q * 20} 0 q 0 ${-30 * peek} ${-46} ${-34 * peek}`} stroke="#e8b06a" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0} /><circle cx={q * 21} cy={6 - peek * 34} r={15} fill="#fff" /><circle cx={q * 21 - 5} cy={3 - peek * 34} r={8} fill="#2b2440" /></g>) : null}</g>
            <g transform={`translate(${lift * -6} ${-lift * 98}) rotate(${lift * 26})`}><ShellArt /></g></g>
          {f < b + 14 ? <g transform={`translate(${WEED} ${FOOT - 12}) scale(.72)`}><Seaweed f={f} /></g> : null}
          {behind ? null : crab}
          {f > myth + 124 ? Array.from({ length: 12 }, (_, i) => { const x = mini(i), k = ramp(x, dx + 60, dx + 230); return k <= 0 || x > cam.x + 1300 ? null : <MiniTide key={i} id={`mt${i}`} f={f + i * 9} x={x} y={LINE - 20 + (i % 3) * 44} sky={NIGHT} up={k} wave={i % 3 === 1 ? f / 4 : 0} mood={{ look: [-0.9, 0], open: i % 2 ? 0.5 : 0, smile: 1, shut: blink(f, i) }} />; }) : null}
          {f > myth + 130 ? Array.from({ length: 22 }, (_, i) => { const q = (((f - myth) * (0.9 + rnd(i, 3) * 0.6) + i * 53) % 100) / 100, x = 700 + i * 240 + (1 - q) * 300 - 300, y = LINE - 130 + rnd(i, 4) * 300; return <path key={i} d={`M ${x} ${y} h ${130 * ramp(f, myth + 130, myth + 170)}`} stroke="#cfeaff" strokeWidth={8} strokeLinecap="round" opacity={Math.sin(q * Math.PI) * 0.65} />; }) : null}
        </Beach>
        {card > 0.01 ? <g transform={`translate(1580 420) scale(${card}) rotate(2)`}><PlugCard f={f} /><Stamp f={f} at={myth + 26} x={0} y={6} top="MYTH" bottom="BUSTED" s={1.14} /></g> : null}
      </g>
      <Grain />
      <Says by={{ drip: near(cam, dx + 20, LINE - 40, 440, -320, 1, { max: 22 }), a1_04: near(cam, dx + 20, LINE - 40, 470, -330, 1, { max: 18 }), a1_06: near(cam, dx + 30, LINE - 40, 520, -130, 1, { max: 18 }), nipper: near(cam, nx, FOOT - FACE, 100, -470, 1, { max: 17 }), rock: near(cam, ROCK.x + 30, 800, 470, -250) }} />
    </Svg>
  );
};
/** A very long way along the coast, the same night, the same Moon, low from here. The last of their sea is just leaving. Drawn the other way round: the sea is on the left. */
const Elsewhere: React.FC = () => {
  const s = useS(), { f } = s, c = s.cuts[0], n = f - c, sky = mixSky(SKIES.night, NIGHT, 0.45), L = lightOf({ ...sky, lx: 0.7 }), E = 15600, X = E - 260, wave = n > 40, out = E - 40 + ramp(n, 6, 74) * 760;
  const cam = track<Cam>(n, [[-24, { x: E + 2700, y: 690, z: 0.96 }], [30, { x: E - 250, y: 690, z: 0.96 }], [56, { x: E - 250, y: 700, z: 0.98 }], [96, { x: X + 40, y: 830, z: 1.72 }], [200, { x: X + 36, y: 832, z: 1.8 }]]);
  const hz = 540 + (690 - cam.y) * cam.z, last = E + 210 + ramp(n, 6, 90) * 1000;
  return (
    <Svg>
      <g transform="translate(1920 0) scale(-1 1)">
        <Shore id="F" f={f} cam={cam} sky={sky} edge={out} wet={E - 520} waves={0.35} inSky={<><AtSky cam={cam} x={1330} y={hz - 86} s={1.05}><g transform="scale(-1 1)">{halo(250, 0.8)}<MoonArt id="m" phase={0.07} {...darkOf(sky)} mood={{ look: [-0.5, 0.7], smile: 0.8, shut: blink(f, 1) }} /></g></AtSky><AtSky cam={cam} x={960 - (960 + (cam.x - 960) * 0.1) * cam.z} y={540 - cam.y * cam.z} s={cam.z}><rect x={2700} y={690} width={2400} height={1500} fill="url(#Fsea)" /></AtSky></>}>
          {Array.from({ length: 60 }, (_, i) => <g key={i} transform={`translate(${X - 50 - i * 34} ${LINE + 40}) scale(.42)`}><circle r={30} fill="#d3ab74" /><circle cx={4} cy={-5} r={24} fill="#f6dfae" /></g>)}
          {[0, 1, 2, 3, 4].map((i) => <MiniTide key={i} id={`mf${i}`} f={f + i * 9} x={last + i * 430} y={LINE - 6 + (i % 3) * 40} sky={sky} s={i ? 0.52 : 0.62} wave={i ? 0 : f / 4} mood={{ look: [i || n < 22 ? 0.9 : -0.9, i ? 0 : 0.3], open: i ? 0 : 0.45, smile: 1, shut: blink(f, i) }} />)}
          <Crab id="far" L={L} x={X + 6} foot={LINE + 104} k={0.4} tint={TINTS.teal} t={f / 26} arms={wave ? 0.8 + 0.2 * Math.sin(n / 3) : 0.1} snap={wave ? 0.5 + 0.5 * Math.sin(n / 3) : 0.3} hop={wave ? Math.abs(Math.sin(n / 7)) * 12 : 0} rot={wave ? Math.sin(n / 5) * 5 : 0} mood={{ look: [n < 76 ? 0.9 : 0, 0], smile: 1.2, open: during(f, c + 62, c + 100, 6) * 0.6, shut: blink(f, 2) }} />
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
  const s = useS(), { f } = s, a = s.at("a1_23"), go = a + 84, lean = ramp(f, go + 6, a + 206), d = s.at("a1_24"), last = s.cuts[1] + 14, v = (q: number) => Math.max(0, q) ** 2 / (Math.max(0, q) + 24), slide = v(f - go) / 112;
  const x = 150 + v(f - go) * 1.55 + Math.max(0, f - d) ** 1.35 * 1.75, ride = ramp(f, d - 12, d + 10);
  const z = track(f, [[a - 8, { z: 1.12 }], [a + 40, { z: 1 }], [s.cuts[1], { z: 1 }]]).z;
  return (
    <Svg>
      <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}><Ocean f={f} sky={NIGHT} mx={1560} mark={ramp(f, go - 14, go + 6)} ride={ride} lean={lean} lines={ramp(f, a + 44, a + 84)} slide={slide} dripX={Math.min(x, 1240)} moonMood={{ shut: blink(f, 1) }} dripMood={live(s, "drip", 3, { look: f > d - 8 ? [0.5, 0] : f > go ? [1, 0.1] : eyes(f, [[a, 0, 0], [a + 44, 0.9, -1]]) })} /></g>
      <Grain />
      <Says by={{ drip: { x: Math.min(x, 1240) - 150, y: 370, tx: Math.min(x, 1240) + 10, ty: 640, max: 18 } }} />
    </Svg>
  );
};
const PullMe: React.FC = () => {
  const s = useS(), { f } = s, sun = s.at("a1_11"), third = s.at("a1_12"), rest = s.at("a1_13"), you = s.at("a1_14"), twice = s.at("a1_15"), how = s.at("a1_16"), every = s.at("a1_17");
  const me = s.at("a1_18"), r1 = s.end("a1_18") + 4, bk = s.at("a1_19"), r2 = s.end("a1_19") + 4, rk = s.at("a1_20"), r3 = s.end("a1_20") + 4, ohh = s.at("a1_21"), tiny = s.at("a1_22"), end = s.at("a1_25"), late = f >= s.cuts[1], thought = end - 20;
  const edge = EDGE.high + Math.sin(f / 30) * 5, dx = edge + 190;
  // she comes nearer when she speaks: the thing itself grows, never the lens
  const up = Math.max(during(f, rest - 14, you - 2, 14), during(f, twice - 10, how - 2, 14), during(f, every - 10, me - 4, 14));
  const WIDE_: Cam = { x: 250, y: 726, z: 1.26 }, CLOSE: Cam = { x: 196, y: 912, z: 2.4 }, SKYW: Cam = { x: 240, y: 256, z: 1.1 };
  const cam = late ? track<Cam>(f, [[s.cuts[1], { x: 270, y: 760, z: 1.46 }], [thought - 14, { x: 270, y: 760, z: 1.48 }], [thought + 2, { x: 200, y: 928, z: 2.6 }], [end + 34, { x: 200, y: 928, z: 2.7 }], [end + 50, { x: 256, y: 786, z: 1.58 }], [s.dur, { x: 250, y: 790, z: 1.66 }]]) : track<Cam>(f, [[0, { x: 300, y: 760, z: 1.5 }], [sun - 22, { x: 300, y: 760, z: 1.5 }], [sun - 4, { x: 330, y: 800, z: 1.34 }], [rest - 14, { x: 330, y: 800, z: 1.34 }], [rest + 4, SKYW], [you - 14, SKYW], [you + 2, CLOSE], [twice - 10, CLOSE], [twice + 8, SKYW], [how - 14, SKYW], [how + 2, CLOSE], [every - 10, CLOSE], [every + 8, SKYW], [me - 16, SKYW], [me + 2, WIDE_], [bk - 12, WIDE_], [bk + 6, { x: 130, y: 786, z: 1.6 }], [rk - 14, { x: 126, y: 790, z: 1.66 }], [rk + 6, { x: -100, y: 664, z: 1.28 }], [r3 + 10, { x: -100, y: 664, z: 1.28 }], [ohh, { x: -96, y: 676, z: 1.38 }], [tiny - 10, { x: -96, y: 676, z: 1.38 }], [tiny + 14, WIDE_], [s.cuts[0], { ...WIDE_, z: 1.3 }]]);
  const moonLook = eyes(f, [[0, -0.2, 0.9], [rest - 4, -0.2, 0.7], [rest + 34, 0, 0.1], [you - 6, -0.5, 0.9], [twice, -0.4, 0.8], [twice + 42, 1, -0.7], [twice + 50, 0.2, -1], [twice + 58, -1, -0.5], [twice + 72, 0, 0.1], [twice + 112, 0.9, 0.2], [how, -0.5, 0.9], [every + 12, 0, 0.1], [every + 50, -0.2, 0.8], [every + 86, 0, 0.1], [me, -0.2, 1], [bk + 6, -0.8, 1], [rk + 6, -0.8, 0.9], [ohh + 4, 0, 0], [tiny, -0.4, 0.9]]);
  const lowM = { x: late ? 1350 : 1130 + during(f, rk - 12, tiny + 12, 16) * 190, y: skyTop(cam), s: 1.06 }, moon = { x: lowM.x + ((f > you && f < how ? 1240 : 780) - lowM.x) * up, y: lowM.y + (400 + Math.sin(f / 19) * 7 + (f > twice && f < how ? ramp(f, twice + 66, twice + 90) * 22 : 0) - lowM.y) * up, s: lowM.s + (2.45 + ((f - (f < you ? rest : f < how ? twice : every)) / 140) * 0.36 - lowM.s) * up, mood: live(s, "moon", 1, { look: moonLook, smile: f > ohh && f < tiny ? 0.2 : 0.6, brow: f > twice + 60 && f < how ? 0.5 : undefined }) };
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
  const look: Pt = late
    ? eyes(f, [[s.cuts[1], 0.9, 0], [s.cuts[1] + 16, 0.7, -1], [s.cuts[1] + 28, 1, 0.1], [s.cuts[1] + 38, 0.7, -1], [thought, 0, -0.2], [end + 24, 0, 0], [end + 46, 0.7, -1], [end + 68, 1, 0.1], [end + 94, 0.5, -0.8], [end + 116, 1, 0.1], [end + 142, 0, 0]])
    : eyes(f, [[0, 0.9, -0.1], [s.at("a1_10") + 8, 0.9, -0.3], [sun - 14, 0, 1], [third + 30, 0.3, 1], [rest - 4, 0.6, -1], [how - 4, 0.6, -1], [me + 4, 0.6, -1], [r1 + 34, 0, 1], [r1 + 46, 0, 0], [r1 + 58, 0.6, -1], [bk + 2, -1, 0.3], [land, -1, 0.2], [rk - 8, -0.6, -0.3], [rk + 2, -1, -0.6], [r3 + 60, 0.6, -1], [r3 + 74, -1, -0.6], [tiny - 6, 0, 0], [tiny + 42, 0.6, -0.8], [tiny + 74, -1, 0.3], [tiny + 114, 1, 0]]);
  const lean = during(f, r3 + 16, ohh + 40, 14), nx = 190 - lean * 40, arrive = late ? pop(f, thought, 14) : 0;
  const rockLook = eyes(f, [[0, 0.6, 0.3], [sun - 10, 0.2, 1], [rest, 0.6, -1], [you, 0.8, 0.5], [me, 0.8, 0.6], [bk + 4, 0.5, 1], [rk - 8, 0, 0.1], [rk + 2, 0.5, -1.1], [r3 + 40, 0, 0.1], [ohh - 12, 0, 0], [ohh + 40, 0, 0], [tiny, 0.6, 0.1], [s.cuts[1], 0.9, 0.3], [end + 140, 0.9, 0]]);
  return (
    <Svg>
      <Beach f={f + 1500} cam={cam} edge={edge} moon={moon} light={L} rock={live(s, "rock", 5, { look: rockLook, smile: f > ohh && f < tiny + 10 ? 1.4 : f > rk ? 0.5 : 0.2, shut: (f > ohh - 5 && f < ohh + 44) || (f > ohh + 72 && f < tiny - 16) || (blink(f, 5) && !s.talking("rock")) })}
        back={g > 0 ? <g opacity={g * (0.82 + gold * 0.18)}><defs><radialGradient id="A1sun"><stop offset="0" stopColor="#fff3b4" /><stop offset=".3" stopColor="#ffc94f" stopOpacity=".95" /><stop offset=".65" stopColor="#ff9f3a" stopOpacity=".5" /><stop offset="1" stopColor="#ff8f2e" stopOpacity="0" /></radialGradient></defs><ellipse cx={230} cy={1180} rx={(1050 + gold * 140) * gs} ry={(330 + gold * 70) * gs} fill="url(#A1sun)" />{[-78, -62, -44, -24, 0, 24, 44, 62, 78].map((r, i) => <path key={r} transform={`translate(230 1180) rotate(${r + Math.sin(f / 13 + i) * 3}) scale(${gs})`} d={`M -9 -150 Q 0 ${-(330 + gold * 80 + (i % 2) * 50 + Math.abs(r) * 3.4)} 9 -150 Z`} stroke="#ffe08a" strokeWidth={16} strokeLinejoin="round" fill="#ffe08a" opacity={0.75} />)}</g> : null}>
        <TideDrip f={f} edge={edge} sky={NIGHT} mood={live(s, "drip", 3, { look: late ? eyes(f, [[s.cuts[1], -1, 0.3], [end + 100, -1, 0.3], [end + 124, 0.6, -1], [end + 146, 0, 0]]) : eyes(f, [[0, -1, 0.4], [s.at("a1_10") + 30, 0.2, -1], [sun - 6, -0.7, 1], [rest, 0.2, -1], [you, -1, 0.4], [twice, 0.2, -1], [how, -1, 0.4], [every, 0.2, -1], [me, -1, 0.5], [r1 + 40, 0, -1], [bk, -1, 0.4], [rk, -1, -0.3], [tiny + 112, 0, 1], [tiny + 134, 0, 0]]), smile: late && f > end + 90 ? 0.1 : 0.7, brow: late && f > end + 92 ? 0.9 : undefined })} s={1.15} />
        {Array.from({ length: 60 }, (_, i) => <Wavelet key={i} k={(f - i * 36) / 46} h={0.34 + rnd(i, 9) * 0.1} sky={NIGHT} x={dx + 170 + (i % 3) * 90} y={LINE + 58 + (i % 2) * 24} travel={620} />)}
        <Crab L={L} x={nx} ball t={f / 24} walk={hot * 1.8 + cross * 0.5} hop={hot * Math.abs(Math.sin(f / 3.2)) * 26 + cross * Math.abs(Math.sin(f / 4.2)) * 13 + hopOf(f, r1 + 36, 34, 13) + hopOf(f, thought, 34, 14)} rot={hot * Math.sin(f / 3.2) * 7 - lean * 5 + (late ? 0 : during(f, bk + 4, rk - 10, 8) * -5)} sq={breathe(f) + brace * 0.13 - arrive * 0.06 * (f < end + 20 ? 1 : 0)} cross={cross}
          mood={live(s, "nipper", 5, { look, smile: cross > 0.3 ? -0.3 : late ? (f > thought ? 1.1 : 0.1) : f > sun - 10 && f < third ? -0.4 : 0.3, open: undefined, frown: cross > 0.3, brow: late && f > thought ? 0.9 : f > r1 && f < tiny ? 0.5 : undefined, shut: (f > r1 - 2 && f < r1 + 28) || (late && f > end + 145 && f < end + 164) || (blink(f, 5) && !s.talking("nipper") && !(late && f < end)) })} />
        {late && f > thought && f < end + 26 ? [-64, -32, 0, 32, 64].map((r) => { const q = pop(f, thought + 2, 12), o = 1 - ramp(f, end + 10, end + 26); return <path key={r} transform={`translate(${nx} ${FOOT - 96}) rotate(${r})`} d={`M 0 ${-46 - q * 18} V ${-46 - q * 48}`} stroke="#ffe08a" strokeWidth={9} strokeLinecap="round" opacity={o} />; }) : null}
        {f > r2 && f < tiny + 40 && !late ? <g transform={`translate(${fly[0]} ${fly[1]}) scale(1.25)`}><Fly f={f} fly={flying ? 1 : 0} look={f < off ? eyes(f, [[land, 0, 0], [land + 12, 1, -1], [land + 34, 0.9, 0], [land + 44, 0, 0]]) : [0, 0.9]} /></g> : null}
      </Beach>
      {late ? null : lines.map(([to, a, b], i) => <PullLine key={i} f={f} k={ramp(f, a, a + 14)} o={1 - ramp(f, b - 8, b)} from={from} to={to} />)}
      {/* somebody does go by, but does not say thank you */}
      {!late && f > twice + 40 && f < twice + 74 ? (() => { const q = (f - twice - 40) / 34, x = 1900 - q * 2100, y = 90 + q * 190; return <g opacity={Math.sin(q * Math.PI)}><path d={`M ${x} ${y} l 230 -21`} stroke="#fff6d8" strokeWidth={8} strokeLinecap="round" opacity={0.45} /><path transform={`translate(${x} ${y}) rotate(${q * 200}) scale(2.6)`} d="M0 -9 L2.6 -2.8 9 -2.5 4 1.8 5.6 8.4 0 4.8 -5.6 8.4 -4 1.8 -9 -2.5 -2.6 -2.8Z" fill="#fff6d8" stroke="#fff6d8" strokeWidth={3} strokeLinejoin="round" /></g>; })() : null}
      {/* everything, a little */}
      {late ? null : [[380, 760], [640, 800], [900, 830], [1160, 800], [1420, 760]].map(([x, y], i) => <PullLine key={i} f={f} k={ramp(f, every + 14 + i * 3, every + 40 + i * 3)} o={(1 - ramp(f, me - 24, me - 14)) * 0.6} w={9} from={from} to={[x, y]} />)}
      <Grain />
      <Says by={{ nipper: near(cam, nx, FOOT - FACE, 40, -420, 1, { max: 21 }), a1_14: near(cam, nx, FOOT - FACE, 90, -530, 1, { max: 15 }), a1_16: near(cam, nx, FOOT - FACE, 90, -540, 1, { max: 15 }), a1_25: { ...near(cam, nx, FOOT - FACE, 0, 0, 1, { max: 14 }), x: 960, y: 250 }, sunny: { ...near(cam, 340, 1140, 700, -150, 1, { max: 18 }), size: 58 }, moon: { x: 1410, y: 330, tx: moon.x + 30, ty: moon.y + 60, max: 18 }, a1_15: { x: 560, y: 360, tx: moon.x - 30, ty: moon.y + 60, max: 18 }, rock: near(cam, ROCK.x + 30, 800, 430, -270), a1_10: near(cam, nx, FOOT - FACE, 100, -330, 1, { max: 13 }), a1_18: near(cam, nx, FOOT - FACE, 44, -262, 1, { max: 9 }), a1_19: near(cam, nx, FOOT - FACE, 26, -300, 1, { max: 9 }) }} />
    </Svg>
  );
};

export const ACT1: SceneDef[] = [
  { id: "s01", Comp: Scene1, items: [[1.4], "co_01_nipper", [0.4], "co_02_narrator", [0.2], "co_03_narrator", [0.4], "co_04_nipper", [7.9], "co_05_narrator", hold(2), "co_06_rock", [0.8]],
    beats: (at, end) => ({ walk: end("co_04") + 14, rest: end("co_04") + 156, thud: end("co_04") + 156 + 58, hat: at("co_05") - 6 }), cuts: (_a, _e, b) => [b("walk"), b("rest")],
    sfx: (at, end, b) => [[8, "pop-up", 0.25], [at("co_01") + 24, "pop-up", 0.35], [at("co_01") + 34, "click", 0.4], [at("co_02") + 36, "step-2", 0.4], [at("co_02") + 152, "pop-down", 0.4], [at("co_04") + 10, "plink", 0.3], ...[31, 36, 41, 46, 90, 95, 100, 105].map((d, i): [number, string, number] => [at("co_04") + d, i % 2 ? "step-1" : "step-2", 0.25]), [at("co_04") + 67, "plink", 0.3], [at("co_04") + 114, "plink", 0.3],
      ...[66, 88, 110, 132].map((d): [number, string, number] => [b("walk") + d, "squeak", 0.4]), [b("rest") + 8, "squeak", 0.4], [b("rest") + 28, "squeak", 0.5], [b("thud"), "stamp", 0.4], [b("hat"), "pop-down", 0.4]] },
  { id: "s02", Comp: Scene2, items: [[3.3], "co_07_nipper", [2.1], "co_08_drip", [7.7], "co_09_nipper", [0.9]],
    beats: (at, end) => ({ turn: end("co_08") + 4, home: end("co_08") + 172 }),
    sfx: (at, end) => [[at("co_07") + 11, "plink", 0.35], [at("co_07") + 46, "plink", 0.35], [at("co_07") + 81, "plink", 0.4], [at("co_07") + 105, "splash", 0.15], [at("co_08") - 14, "splash", 0.35]] },
  { id: "title", Comp: Title, items: [[0.5], "co_10_narrator", [1.5]] },
  { id: "s03", Comp: Scene3, items: [[0.8], "a1_01_drip", [1.1], "a1_02_drip", [0.4], "a1_03_narrator", [0.2], "a1_04_drip", [0.6], "a1_05_nipper", [0.2], "a1_06_drip", [0.3], "a1_07_nipper", [6.8], "a1_08_rock", [0.5], "a1_09_narrator", [1.9]],
    beats: (at, end) => ({ big: end("a1_01") - 10, search: end("a1_07") + 6 }), cuts: (at) => [at("a1_09") + 256],
    sfx: (at, end, b) => [[b("big") + 8, "splash", 0.7], [b("search") + 18, "pop-up", 0.3], [b("search") + 54, "click", 0.3], [b("search") + 72, "pop-down", 0.35], [at("a1_09") + 26, "stamp-big", 0.6], [at("a1_09") + 240, "zip", 0.3]] },
  { id: "s04", Comp: Scene4, items: [[0.6], "a1_10_nipper", [0.9], "a1_11_sunny", [0.2], "a1_12_narrator", [0.3], "a1_13_moon", [0.6], "a1_14_nipper", [0.3], "a1_15_moon", [0.3], "a1_16_nipper", [0.2], "a1_17_moon", [0.4], "a1_18_nipper", hold(2.4), "a1_19_nipper", hold(2.5), "a1_20_rock", hold(3), "a1_21_rock", [0.4], "a1_22_narrator", [0.3], "a1_23_narrator", [0.3], "a1_24_drip", [2.1], "a1_25_nipper", [1]],
    cuts: (at, end) => [at("a1_23") - 6, end("a1_24") + 14],
    sfx: (at, end) => [[end("a1_18") + 52, "step-2", 0.35], [end("a1_19") + 28, "plink", 0.25], [at("a1_25") - 14, "plink", 0.4]] },
];

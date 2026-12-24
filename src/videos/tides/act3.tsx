import React from "react";
import { RockArt, type Mood } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { blink, Bubble, FONT, lightOf, mixSky, pop, ramp, SKIES, toScreen, track, type Cam } from "../../lib/cute/stage";
import { Arrow, Breaker, CarryDrip, Drops, FarLine, FarShore, FEET, Hearth, hz, InSky, Loose, Nip, part, Pinch, Prints, Pull, seaR, ShellSeat, Shine, Spade3, TwoRings } from "./act3props";
import { Hole, WalkKid, WalkLegs } from "./act1props";
import { hold, Says, useS, type Anchor, type S, type SceneDef } from "./engine";
import { ballX, bump, darkOf, DayCard, during, EDGE, eyes, halo, Hat, hop, LINE, MoonArt, ROCK, RoundWindow, Shadow, Shore, SKY, Space, SPADE_X, SunnyArt, Svg, TideDrip, wobble } from "./sets";

// Act three: scenes 7 to 10, and the day card. Staging in script.md, rules in BUILD.md.

/** Nipper's mouth while he talks. */
const say = (s: S, m: Mood): Mood => ({ ...m, open: s.mouth("nipper") || m.open });
/** Bubble over somebody standing on the stage. */
const over = (cam: Cam, x: number, y: number, dx: number, dy: number, extra: Partial<Anchor> = {}): Anchor => { const [tx, ty] = toScreen(cam, x, y); return { x: tx + dx, y: ty + dy, tx, ty, ...extra }; };

/** How many balls lie there when one is put down at each of these frames; the last one pops in. */
const laid = (f: number, n0: number, on: number[]) => on.reduce((n, a) => n + (f < a ? 0 : Math.min(1, (f - a + 1) / 14)), n0);

const Day2: React.FC = () => { const { f } = useS(); return <Svg><DayCard f={f} text="The next day" from={0.08} to={0.115} /><Grain /></Svg>; };

// 7a. Ninety-six, with a question mark.
const Scene7a: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKIES.gold, ask = s.at("a3_02");
  const on = [18, 40, 62];
  const x = track(f, [[0, { x: ballX(93) + 88 }], [on[0] - 4, { x: ballX(93) + 88 }], [on[0] + 6, { x: ballX(94) + 88 }], [on[1] - 4, { x: ballX(94) + 88 }], [on[1] + 6, { x: ballX(95) + 88 }], [on[2] - 4, { x: ballX(95) + 88 }], [on[2] + 6, { x: ballX(96) + 90 }]]).x;
  const edge = track(f, [[0, { e: EDGE.day2 - 60 }], [70, { e: EDGE.day2 }], [84, { e: EDGE.day2 }], [s.dur, { e: EDGE.day2 - 26 }]]).e;
  const cam = track<Cam>(f, [[0, { x: 4640, y: 700, z: 1.28 }], [66, { x: 4780, y: 730, z: 1.4 }], [ask - 8, { x: 4830, y: 760, z: 1.62 }], [s.dur, { x: 4836, y: 760, z: 1.68 }]]);
  const look = eyes(f, [[0, -0.4, 0.7], [66, 1, 0.1], [84, 1, -0.4], [ask - 4, 0, 0], [ask + 40, 1, 0.1], [ask + 58, 0, 0]]);
  return (
    <Svg>
      <Shore f={f + 200} cam={cam} sky={sky} edge={edge} balls={laid(f, 93, on)} waves={0.6} behind={<Spade3 f={f} x={5010} y={-60} sky={sky} wet />}>
        <Nip f={f} sky={sky} x={x} ball s={0.66} walk={f < on[2] + 6 ? 1 : 0} lift={on.reduce((a, o) => a + hop(f, o - 4, 14, 10), 0) + hop(f, 74, 26, 12)} rot={-5 * ramp(f, ask - 6, ask + 6)} droop={0.5 * ramp(f, ask + 30, ask + 50)} mood={say(s, { look, smile: f < 70 ? 1 : f < ask + 30 ? -0.1 : -0.5, brow: f > ask - 6 ? 0.8 : undefined })} />
      </Shore>
      <Grain />
      <Says by={{ nipper: over(cam, x, 905, -120, -330) }} />
    </Svg>
  );
};

// 7. Each day a bit less; half moon; the two pulls; back to the ball in his claw.
const Scene7: React.FC = () => { const s = useS(); return s.f < s.beat("noon") ? <Less /> : s.f < s.beat("space") ? <Noon /> : s.f < s.beat("tight") ? <Rings /> : <Tighter />; };

/** Three days in three windows: the same spade, and the sea stopping shorter of it every time. */
const DAYS = [{ n: 92, phase: 0.145 }, { n: 88, phase: 0.18 }, { n: 84, phase: 0.215 }];
const Less: React.FC = () => {
  const s = useS(); const { f } = s, t0 = s.at("a3_03");
  return (
    <Svg>
      <Space f={f}>
        {DAYS.map((d, i) => {
          const at = t0 - 6 + i * 20, k = pop(f, at, 18), x = 340 + i * 620, e1 = ballX(d.n) + 34, edge = e1 - 130 * (1 - ramp(f, at + 2, at + 34));
          const cam: Cam = { x: 4605, y: 800, z: 1 }, sky = SKIES.day, nx = ballX(d.n) + 78, L: [number, number] = f > at + 34 ? (f > at + 50 ? [0, 0] : [1, 0]) : [0.6, 0.2];
          return <g key={d.n} opacity={Math.min(1, k * 3)}>
            <g transform={`translate(${x} 160) scale(${0.82 * k})`}><circle r={102} fill="none" stroke="#6d66b4" strokeWidth={3} strokeDasharray="5 9" /><MoonArt id={`m${i}`} phase={d.phase} darkK={0} doug={0} face={false} /></g>
            <RoundWindow id={`day${i}`} x={x} y={570} r={272} zoom={0.56} cx={960} cy={560} k={k}>
              <Shore id={`D${i}`} f={f + i * 77} cam={cam} sky={sky} edge={edge} balls={d.n} behind={<Spade3 id={`sp${i}`} f={f} x={4990} sky={sky} wet s={1.25} />}>
                <Nip id={`n${i}`} f={f + i * 31} sky={sky} x={nx} ball s={1.02} fy={1010} droop={i * 0.4 * ramp(f, at + 34, at + 46)} cross={i === 2 ? ramp(f, at + 36, at + 44) : 0} mood={{ look: L, smile: f < at + 34 ? 0.8 : 0.1 - i * 0.4, brow: i === 1 && f > at + 34 ? 0.7 : undefined }} />
              </Shore>
            </RoundWindow>
            <text x={x} y={968} transform={`translate(${x} 968) scale(${pop(f, at + 30, 14)}) translate(${-x} -968)`} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={92} fill="#fff6d8">{d.n}</text>
          </g>;
        })}
      </Space>
      <Grain />
    </Svg>
  );
};

const HX = ballX(80) + 86;
/** Half moon at noon: Sunny right overhead, the Moon low in the west with her left half lit, and hardly any beach. */
const NOON = { sunny: [1010, 170] as const, moon: [1660] as const };
const NoonSky: React.FC<{ s: S; cam: Cam; sunny?: Mood; moon?: Mood; dy?: number }> = ({ s, cam, sunny, moon, dy = 0 }) => (
  <InSky cam={cam}>
    <g transform={`translate(${NOON.sunny[0]} ${hz(cam) - 422 + dy}) scale(.92)`}><SunnyArt id="s" t={s.f} flare={s.mouth("sunny")} mood={{ brow: 0.3, smile: 1, look: [-0.4, 0.6], shut: blink(s.f, 6) && !s.talking("sunny"), ...sunny, open: s.mouth("sunny") }} /></g>
    <g transform={`translate(${NOON.moon[0]} ${hz(cam) - 192 + dy}) scale(1.25)`}><MoonArt id="m" phase={0.25} tilt={-14} {...darkOf(SKY.noon)} mood={{ smile: 0.3, look: [-0.8, 0.3], shut: blink(s.f, 1), ...moon, open: s.mouth("moon") }} /></g>
  </InSky>
);
const Noon: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKY.noon, a = s.beat("noon"), shout = s.at("a3_04"), sun = s.at("a3_05");
  const cam = track<Cam>(f, [[a, { x: 4250, y: 790, z: 1.7 }], [shout - 22, { x: 4250, y: 790, z: 1.7 }], [shout + 14, { x: 4530, y: 640, z: 1.04 }], [s.beat("space"), { x: 4545, y: 632, z: 1.02 }]]);
  // "come on, come on": he waves it out; the sea thinks about it, and stays
  const beg = during(f, a + 12, shout - 22, 5), edge = EDGE.half + 22 * Math.sin(ramp(f, a, shout - 12) * Math.PI) - 8 * ramp(f, shout - 10, shout + 20);
  const cross = ramp(f, shout - 8, shout + 2) * (1 - ramp(f, sun + 4, sun + 14)), stamp = f > shout + 14 && f < sun ? Math.abs(Math.sin((f - shout) / 3.4)) * 16 : 0;
  const look = eyes(f, [[a, 1, 0.1], [shout - 20, 0, 0], [shout + 16, 1, -0.1], [shout + 40, 0, -0.2], [sun + 4, 0.7, -1]]);
  return (
    <Svg>
      <Shore f={f + 600} cam={cam} sky={sky} edge={edge} balls={80} waves={0.7} inSky={<NoonSky s={s} cam={cam} sunny={{ look: f > sun - 8 ? [-0.5, 0.9] : [0.2, 0.3] }} moon={{ look: f > sun + 12 ? [-1, -0.9] : [-0.8, 0.5], smile: f > sun + 12 ? -0.3 : 0.3, brow: f > sun + 12 ? -0.5 : undefined }} />} behind={<Spade3 f={f} x={SPADE_X} sky={sky} wet s={1.25} />}>
        <Nip f={f} sky={sky} x={HX} ball s={0.74} cross={cross} lift={stamp + beg * Math.abs(Math.sin((f - a) / 5)) * 10} rot={beg * (8 + Math.sin((f - a) / 5) * 9)} droop={0.7 * ramp(f, sun + 6, sun + 20)} walk={stamp > 0 ? 1.4 : 0} mood={say(s, { look, smile: f < shout ? 0.1 : -0.5, frown: f > shout, open: beg > 0.5 && Math.sin((f - a) / 5) > 0 ? 0.25 : 0 })} />
      </Shore>
      <Grain />
      <Says by={{ nipper: over(cam, HX, 890, 60, -330, { max: 18 }), sunny: { x: 1390, y: 130, tx: NOON.sunny[0] + 50, ty: NOON.sunny[1] + 10 } }} />
    </Svg>
  );
};

/** From outside. Everything about the sea in it comes from two numbers: where she is, and how much of his pull is added in. */
const WX = 930, WY = 575, WS = 1.08;
const Rings: React.FC = () => {
  const s = useS(); const { f } = s, a = s.at("a3_06"), not = s.at("a3_07"), stop = s.at("a3_08"), line = s.at("a3_09"), top = s.at("a3_10"), more = s.at("a3_11");
  const go = ramp(f, s.end("a3_09") + 6, top + 46), ang = -76 * go, R = 640 - 195 * go;
  const mx = WX + Math.cos((ang * Math.PI) / 180) * R, my = WY + Math.sin((ang * Math.PI) / 180) * R + Math.sin(f / 15) * 7, dm = -90 * go;
  const sx = WX - 128 * ramp(f, top - 10, top + 30), sy = 124 + Math.sin(f / 12) * 5 - during(f, a + 4, a + 56, 8) * Math.abs(Math.sin((f - a) / 5)) * 14;
  const own = ramp(f, a + 14, a + 40) * (1 - ramp(f, a + 128, a + 150)), k = ramp(f, a + 126, a + 172);
  const gold = 0.95 * (1 - 0.75 * ramp(f, a + 186, a + 206)) + 0.7 * ramp(f, top + 4, top + 24) * (1 - ramp(f, more - 4, more + 14)), fat = s.at("a3_10") + 62, thin = s.at("a3_10") + 111;
  const day = ramp(f, s.end("a3_09") + 8, top + 66), turn = -90 - 90 * day, h = seaR(turn, dm, -90, k) / 208 - 1; // the world turns on from noon, the way it always turns (scene 6), to the evening side; h is the sea at the flag
  const pull = during(f, a + 4, a + 210, 12) + during(f, line - 4, line + 66, 8) + ramp(f, top - 8, top + 10);
  const pulse = bump(f, a + 62, 20) + bump(f, a + 84, 20);
  // the window: what that does on the beach, live
  const run = ramp(f, s.at("a3_12") + 10, s.end("a3_12") - 16), big = ramp(f, s.at("a3_12") - 8, s.at("a3_12") + 22), wsky = mixSky(SKY.noon, SKIES.sunset, day), wedge = EDGE.half + Math.max(0, -h - 0.075) * 6200 + big * 1300, wc: Cam = { x: 4290 + 400 * big, y: 800 - 110 * big, z: 1.3 - 0.62 * big };
  const look = eyes(f, [[0, 0.6, -0.9], [stop - 4, 0, -0.2], [stop + 30, 0.7, -0.9], [line + 150, 0.9, -0.6], [line + 232, -0.6, -1], [line + 262, 0.9, -1], [top + 24, 1, 0], [more - 4, 0, 0], [more + 20, 1, 0]]);
  const see = line + 146, gone = line + 226, ghost = 1 - ramp(f, top - 8, top + 8);
  const sideEye = f > not - 6 && f < stop + 10;
  return (
    <Svg>
      <Space f={f}>
        {/* one line: from where she is round, through us, to where nobody can find her */}
        {f > line ? <path d={`M ${WX} 1000 V ${1000 - 800 * ramp(f, line + 8, line + 50)}`} stroke="#fff6d8" strokeWidth={7} strokeDasharray="4 22" strokeLinecap="round" opacity={0.75 * ghost} /> : null}
        <Pull f={f} x0={WX - 64} y0={sy + 116} x1={WX - 60} y1={WY - 236} color="#ffc94a" k={Math.min(1, pull) * (1 - ramp(f, top - 8, top + 6))} w={13 + pulse * 7} />
        <Pull f={f} x0={mx - 130} y0={my} x1={WX + 270} y1={WY} k={Math.min(1, pull) * (go < 0.02 ? 1 : 0)} w={13 + pulse * 7} />
        {go > 0.9 ? <><Pull f={f} x0={sx + 20} y0={sy + 112} x1={WX - 70} y1={WY - 300} color="#ffc94a" k={part(go, 0.9, 1) * (1 - big)} /><Pull f={f} x0={mx - 14} y0={my + 100} x1={WX + 60} y1={WY - 300} k={part(go, 0.9, 1) * (1 - big)} /></> : null}
        <g opacity={1 - big} transform={`translate(${WX} ${WY}) scale(${WS})`}><TwoRings f={f} dm={dm} ds={-90} own={own} k={k} gold={gold} turn={turn} /></g>
        {/* how she looks from the beach at the two ends of the line */}
        {f > see - 4 ? <g opacity={ghost}><g transform={`translate(${WX} 966) scale(${(0.62 + Math.sin(f / 7) * 0.025) * pop(f, see, 16)})`}>{halo(200, 0.7)}<MoonArt id="gm" phase={0} doug={0} mood={{ smile: 1, shut: false }} /></g></g> : null}
        {f > gone - 4 ? <g opacity={ghost} transform={`translate(${WX + 182} 140) scale(${pop(f, gone, 16)})`}><circle r={72} fill="#17153f" opacity={0.35} /><circle r={72} transform={`rotate(${f * 1.2})`} fill="none" stroke="#fff6d8" strokeWidth={6} strokeDasharray="3 17" strokeLinecap="round" opacity={0.9} /></g> : null}
        <g opacity={1 - big}>
        <g transform={`translate(${sx} ${sy}) scale(${0.68 + pulse * 0.03})`}><SunnyArt id="s" t={f} flare={during(f, a + 4, a + 50) * 0.4} mood={{ open: 0, smile: f > not && f < line ? 0.2 : 1.1, brow: f > not && f < line ? 0.8 : 0.3, look: go > 0.8 ? [0.8, 0.1] : f > gone && f < s.end("a3_09") ? [1, 0.1] : f > not && f < line + 60 ? [0.9, 0.6] : [0, 0.8], shut: blink(f, 6) }} /></g>
        <g transform={`translate(${mx} ${my - hop(f, line + 80, 26) - hop(f, line + 104, 18)}) scale(${1.12 - 0.32 * go})`}><MoonArt id="m" phase={0.25} dark="#948fcb" darkCrater="#807bb9" tilt={90 * (1 - part(go, 0.6, 1))} mood={{ open: s.mouth("moon"), smile: f < not - 6 ? 0.5 : sideEye ? -0.2 : 0.8, brow: sideEye ? -0.5 : undefined, look: sideEye ? [-0.9, -0.9] : go > 0.9 ? [-0.7, 0.3] : f > line + 76 && f < line + 130 ? [0, 0] : [-0.9, 0.1], shut: blink(f, 1) && !s.talking("moon") }} /></g>
        </g>
        {[[-1, 0], [1, 180]].map(([d], i) => <Arrow key={i} f={f} at={fat + i * 5} out={fat + 46} x={WX - 176} y={WY + d * 236} rot={d * 90} />)}
        {[-1, 1].map((d, i) => <Arrow key={d} f={f} at={thin + i * 5} out={thin + 56} x={WX + d * 262} y={WY + 74} rot={d > 0 ? 180 : 0} color="#8fe3ff" />)}
        <RoundWindow id="win" x={262 + 698 * big} y={760 - 220 * big} r={222 + 270 * big} zoom={0.62 + 0.2 * big} cx={960} cy={540} k={pop(f, s.beat("space") + 12, 18)}>
          <Shore id="W" f={f + 400} cam={wc} sky={wsky} edge={wedge} wet={EDGE.half - 420 + (wedge - EDGE.half) * 0.15} balls={80} behind={wedge > SPADE_X - 200 ? null : <Spade3 id="wsp" f={f} x={SPADE_X} sky={wsky} wet />}>
            <Nip id="wn" f={f} sky={wsky} x={HX + 40 + 420 * run} ball s={1.15} fy={1030} walk={run > 0.02 && run < 0.98 ? 1.5 : 0} lift={hop(f, more - 6, 30, 14) + hop(f, see + 4, 26, 12) + (run > 0.02 && run < 0.98 ? Math.abs(Math.sin(f / 3)) * 16 : 0) + hop(f, s.end("a3_12") - 14, 46, 14)} rot={4 * ramp(f, more - 4, more + 6) + during(f, gone + 4, gone + 60, 8) * Math.sin((f - gone) / 9) * 8} droop={0.4 * (1 - ramp(f, top + 20, top + 40))} mood={say(s, { look, smile: f < top + 20 ? 0 : 1, brow: f < top + 20 ? 0.6 : undefined, open: (f > top + 30 && f < top + 56) || big > 0.4 ? 0.45 : 0 })} />
          </Shore>
        </RoundWindow>
      </Space>
      <Grain />
      {/* her long answer, a piece at a time as she says it */}
      {([["When we pull in one line. Look for me.", 0, 142], ["When I am round,", 148, 204], ["or when you cannot find me at all.", 206, 322]] as [string, number, number][]).map(([t, a0, b0]) => <Bubble key={a0} text={t} x={1540} y={300} tx={mx} ty={my + 10} max={20} from={line + a0} to={line + b0} />)}
      <Says by={{ a3_07: { x: 1500, y: 330, tx: mx - 10, ty: my }, nipper: { x: 290, y: 420, tx: 290, ty: 770 } }} />
    </Svg>
  );
};

/** Out there, where the spade is; and then the ball. */
const Tighter: React.FC = () => {
  const s = useS(); const { f } = s, a = s.beat("tight"), sky = SKY.noon, end = s.end("a3_12");
  const cam = track<Cam>(f, [[a, { x: 4180, y: 838, z: 2 }], [s.dur, { x: 4166, y: 850, z: 2.25 }]]);
  const hug = ramp(f, end + 48, end + 58), look = eyes(f, [[a, 1, -0.1], [end + 30, 0, 1], [end + 60, 0, 0.9]]);
  return (
    <Svg>
      <Shore f={f + 600} cam={cam} sky={sky} edge={EDGE.half - 10} balls={80} waves={0.7} inSky={<NoonSky s={s} cam={cam} dy={26} sunny={{ look: [-0.5, 0.8] }} moon={{ look: [-0.9, 0.5], smile: 0.7 }} />} behind={<Spade3 f={f} x={SPADE_X} sky={sky} wet s={1.25} />}>
        <Nip f={f} sky={sky} x={HX} ball s={0.74} sq={hug * 0.07 + bump(f, end + 48, 12) * 0.08} rot={Math.sin(f / 16) * 3 * hug} droop={hug * 0.3} mood={{ look, smile: 0.4 + hug * 0.8, shut: f > end + 60 && f < end + 78 ? true : undefined }} />
      </Shore>
      <Grain />
    </Svg>
  );
};

// 8. The angler; then three mornings.
const Scene8: React.FC = () => { const s = useS(); return s.f < s.beat("dawn") ? <Angler /> : <Mornings />; };
const AX = 5420; // somewhere along the beach, nothing in the line today
const Angler: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKIES.day, j = s.end("a3_13");
  const cast = j + 4, eat1 = j + 50, nod1 = j + 84, draw = j + 104, eat2 = j + 150, nod2 = j + 180, lift3 = j + 206, nod3 = j + 238;
  const wave = (at: number, far: number, up = 16, hold_ = 6, back = 22) => far * ramp(f, at, at + up) * (1 - ramp(f, at + up + hold_, at + up + hold_ + back));
  const edge = AX + 262 + Math.sin(f / 20) * 9 - wave(eat1, 125) - wave(eat2, 300) - wave(lift3, 480, 18, 4, 24);
  const cam = track<Cam>(f, [[0, { x: AX + 130, y: 790, z: 1.5 }], [j, { x: AX + 110, y: 845, z: 1.82 }], [s.beat("dawn"), { x: AX + 105, y: 850, z: 1.9 }]]);
  // shouting, then thinking better of it
  const up = ramp(f, 10, 25), away = ramp(f, s.beat("dawn") - 20, s.beat("dawn") - 5), toss = up * (1 - away), mad = during(f, 26, 62, 6), sit = pop(f, j - 26, 16), floated = ramp(f, lift3 + 12, lift3 + 30), seat = f < lift3 + 12, off = ramp(f, lift3 + 20, lift3 + 58);
  const thud = lift3 + 40, air = f < thud ? 1 : 0, nod = [nod1, nod1 + 13, nod2, nod2 + 13, nod3, nod3 + 13].reduce((k, a) => k + bump(f, a, 12), 0);
  const bx = AX + 10 + 222 * ramp(f, cast, cast + 22), eaten = f > eat1 + 13, note = f < eat2 + 13 ? ramp(f, draw, draw + 34) : 0;
  const scrib = during(f, draw, draw + 36, 5);
  const look = eyes(f, [[0, 0.3, 0.6], [12, 0, -1], [27, 1, -0.2], [64, 0.9, 0.1], [j - 26, 0, 0.6], [j - 8, 1, 0.3], [cast + 24, 0.9, 0.5], [cast + 34, 0.2, -0.3], [eat1 - 2, 0.9, 0.5], [nod1 - 12, 0, 0], [draw - 2, 0.6, 1], [draw + 40, 1, 0.1], [eat2 + 10, 0.6, 1], [nod2 - 12, 0, 0], [lift3 - 2, 1, 0.2], [lift3 + 16, 0, 1], [thud - 6, 0, 0], [s.beat("dawn") - 20, 0, -1], [s.beat("dawn") - 6, 0, 0]]);
  return (
    <Svg>
      <Shore f={f + 300} cam={cam} sky={sky} edge={edge} waves={0.8} volcano={{}}>
        {note > 0 ? <g transform={`translate(${AX + 186} 1004) scale(1.45)`} stroke="#7a4a38" strokeWidth={8} strokeLinecap="round" fill="none"><path d="M -34 -8 a 15 12 0 1 0 0.1 0 Z" pathLength={1} strokeDasharray={`${note * 2} 2`} /><path d="M 4 4 h 26 m -10 -11 l 11 11 l -11 11" pathLength={1} strokeDasharray={`${Math.max(0, note * 2 - 0.6)} 2`} opacity={note > 0.35 ? 1 : 0} /><path d="M 50 6 q 12 -20 24 0 q 12 20 24 0" pathLength={1} strokeDasharray={`${Math.max(0, note * 2 - 1.1)} 2`} opacity={note > 0.6 ? 1 : 0} /></g> : null}
        {f > cast ? <g opacity={eaten ? 0 : 1}><Shadow x={bx} y={LINE + 12} w={24} /><Loose id="bait" sky={sky} x={bx} y={LINE - 10} s={0.74} rot={(bx - AX) * 1.6} /></g> : null}
        <Drops f={f} at={eat1 + 13} x={AX + 232} y={LINE - 6} n={7} size={0.4} len={18} />
        {f > j - 40 ? <g transform={`translate(${AX - 10 + 640 * off} ${FEET + 8 - Math.sin(off * 3.1) * 14 + Math.sin(f / 6) * 3 * floated}) rotate(${8 * off}) scale(${1.05 * pop(f, j - 40, 14)})`}><ShellSeat /></g> : null}
        <Nip f={f} sky={sky} x={AX - 10} fy={FEET - 24 * sit * air - (seat ? 0 : 4)} s={0.78} ball={toss <= 0} toss={toss > 0 && toss < 1 ? toss : undefined} onHead={toss >= 1} arms={Math.max(mad * (0.75 + 0.25 * Math.sin(f / 2.6)) + 0.12 * (1 - mad), Math.sin(toss * Math.PI) * 0.8)} snap={mad > 0.5 ? 0.5 + 0.5 * Math.sin(f / 2.2) : 0.3 + 0.4 * scrib * Math.abs(Math.sin(f / 2))} cross={mad} lift={mad * Math.abs(Math.sin(f / 4)) * 14} rot={scrib * (9 + Math.sin(f / 1.8) * 2) + 9 * during(f, cast - 4, cast + 14, 5)} sq={nod * 0.1 + bump(f, thud, 10) * 0.22 + bump(f, j - 14, 10) * 0.12} droop={nod * 0.7}
          mood={{ look, open: mad > 0.5 ? 0.8 + 0.2 * Math.sin(f / 3) : 0, frown: mad > 0.5, smile: f < j - 26 ? -0.2 : 0.25, brow: f > j ? 0.25 : undefined, shut: nod > 0.35 ? true : undefined }} />
        {floated > 0 && f < lift3 + 48 ? <g opacity={during(f, lift3 + 12, lift3 + 48, 8)}><path d={`M ${AX - 130} ${FEET - 8} q 30 -16 60 0 t 60 0 t 60 0 t 60 0`} stroke="#fffaf0" strokeWidth={9} strokeLinecap="round" fill="none" /></g> : null}
      </Shore>
      <Grain />
    </Svg>
  );
};
const MX = 1400;
const Mornings: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKIES.dawn, a = s.at("a3_14"), voice = s.at("a3_15"), t1 = a + 60, t2 = a + 77, t3 = a + 98;
  const cam = track<Cam>(f, [[a - 8, { x: MX + 40, y: 640, z: 1.12 }], [t3, { x: MX + 40, y: 640, z: 1.12 }], [t3 + 60, { x: MX + 40, y: 690, z: 1.24 }], [s.dur, { x: MX + 40, y: 690, z: 1.26 }]]);
  const H = hz(cam), m = track(f, [[t1 + 8, { x: 860, y: 190, p: 0.335 }], [t2 + 6, { x: 700, y: 262, p: 0.4 }], [t3 - 4, { x: 700, y: 262, p: 0.4 }], [t3 + 18, { x: 580, y: 330, p: 0.5 }]]);
  const sunny = H - 60 - 70 * ramp(f, a, t3), look = eyes(f, [[0, -0.5, -0.8], [t3 + 30, 1, -0.6], [t3 + 52, -1, -0.5], [t3 + 72, 0, -1], [voice + 6, -0.9, -0.8], [voice + 40, 0, 0], [voice + 58, -0.8, -0.8]]);
  const nx = MX + 330, start = hop(f, voice + 4, 54, 16);
  return (
    <Svg>
      <Shore f={f + 1200} cam={cam} sky={sky} edge={MX + 900} waves={0.5} inSky={<InSky cam={cam}>
        <g transform={`translate(300 ${sunny}) scale(.95)`}><SunnyArt id="s" t={f} mood={{ open: 0, smile: f > voice - 4 ? 1.2 : 0.8, look: f > t3 ? [0.8, -0.1] : [0.5, 0.2], brow: 0.3, shut: blink(f, 6) }} /></g>
        {m.p < 0.497 ? <g transform={`translate(${m.x} ${m.y}) scale(${1.4 * (f < t1 ? 1 : 1 + bump(f, t1, 12) * 0.08 + bump(f, t2, 12) * 0.08)})`} opacity={1 - part(m.p, 0.46, 0.497)}>{halo(170, 0.25)}<MoonArt id="m" phase={m.p} tilt={-28} {...darkOf(sky)} mood={{ smile: 0.8, look: [0.4, 0.8], shut: blink(f, 1) }} /></g> : null}
      </InSky>} behind={<Shine cam={cam} f={f} sx={300} k={0.5} />}>
        <Nip f={f} sky={sky} x={nx} ball s={0.98} fy={1005} lift={start} rot={look[0] * 6} sq={bump(f, voice + 20, 10) * 0.1} mood={{ look, smile: f < t3 + 20 ? 0.6 : f < voice + 30 ? -0.1 : 1, brow: f > t3 + 20 && f < voice + 30 ? 0.7 : undefined, open: f > voice + 3 && f < voice + 24 ? 0.5 : 0 }} />
      </Shore>
      <Grain />
      {/* she is there, but nobody can see her: the tail points at empty sky beside Sunny */}
      <Says by={{ moon: { x: 920, y: 170, tx: 560, ty: 320 } }} />
    </Svg>
  );
};

// 9. A hundred.
const Scene9: React.FC = () => { const s = useS(); const { f } = s; return f < s.beat("walk") ? <Out /> : f < s.beat("ride") ? <Walkers /> : f < s.beat("last") ? <Ride /> : <Hundred />; };
/** Sunny low in the west, on the screen; and the empty bit of sky where she is. */
const LOW = { x: 1560, up: 150 }, SHE = { x: 1270, up: 230 };
const Evening: React.FC<{ s: S; cam: Cam; mood?: Mood; up?: number; x?: number; pull?: number; k?: number }> = ({ s, cam, mood, up = LOW.up, x = LOW.x, pull = 0, k = 1 }) => { const H = hz(cam); return (
  <InSky cam={cam}>
    <g transform={`translate(${x} ${H - up}) scale(${k})`}><SunnyArt id="s" t={s.f} flare={s.mouth("sunny")} mood={{ smile: 0.9, look: [-0.7, 0.4], brow: 0.3, shut: blink(s.f, 6) && !s.talking("sunny"), ...mood, open: s.mouth("sunny") }} /></g>
    {/* where she is: the ring she drew for him in scene 7, and nothing in it */}
    <circle cx={SHE.x} cy={H - SHE.up} r={84} fill="none" stroke="#fff6d8" strokeWidth={6} strokeDasharray="3 17" strokeLinecap="round" opacity={0.8 * pull} />
  </InSky>); };
/** Both of them pulling the sea out, side by side. Over the picture, in screen pixels. */
const TwoPulls: React.FC<{ f: number; H: number; k: number }> = ({ f, H, k }) => <g><Pull f={f} x0={LOW.x - 84} y0={H - LOW.up + 118} x1={LOW.x - 230} y1={H + 130} color="#ffe27a" k={k} w={15} /><Pull f={f} x0={SHE.x - 44} y0={H - SHE.up + 100} x1={SHE.x - 238} y1={H + 130} color="#ffffff" k={k} w={15} /></g>;
const Out: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKIES.sunset, a = s.at("a3_16"), o1 = a + 84, o2 = a + 112, o3 = a + 130;
  const edge = track(f, [[0, { e: 4700 }], [o1 - 8, { e: 4760 }], [o1 + 20, { e: 5150 }], [o2 + 16, { e: 5700 }], [o3 + 50, { e: 7000 }]]).e;
  const cam = track<Cam>(f, [[0, { x: 4760, y: 640, z: 1.1 }], [o1 - 6, { x: 4800, y: 640, z: 1.08 }], [o3 + 44, { x: 5750, y: 600, z: 0.7 }], [s.beat("walk") + 1, { x: 5790, y: 600, z: 0.69 }]]);
  const n = 90 + Math.floor(ramp(f, 20, o1) * 2 + ramp(f, o1 + 20, o3 + 50) * 3), nx = ballX(n) + 90, run = f > 20 && f < o3 + 50 ? 1 : 0;
  const look = eyes(f, [[0, 1, -0.4], [40, 0.4, 0.6], [o1 - 20, 1, 0], [o1 + 26, 0, 0], [o1 + 40, 1, -0.1]]);
  return (
    <Svg>
      <Shore f={f + 2000} cam={cam} sky={sky} edge={edge} wet={4680} balls={n} waves={0.6} inSky={<Evening s={s} cam={cam} pull={during(f, a + 14, o3 + 60, 14)} mood={{ look: f < a + 70 ? [-1, -0.4] : [-0.6, 0.7] }} />} behind={<><FarShore f={f} cam={cam} edge={edge} /><Shine cam={cam} f={f} sx={LOW.x} k={0.8} /><Spade3 f={f} x={4970} y={-86} sky={sky} wet={edge < 5080} s={1.15} /></>}>
        <Nip f={f} sky={sky} x={nx} ball s={0.8} walk={run} lift={run * Math.abs(Math.sin(f / 5)) * 6 + hop(f, o1 + 22, 40, 16)} mood={{ look, smile: 1, open: during(f, o1 + 4, o3 + 40) * 0.6 }} />
      </Shore>
      <TwoPulls f={f} H={hz(cam)} k={during(f, a + 14, o3 + 60, 14)} />
      <Grain />
    </Svg>
  );
};
/** The two from scene 1, slowly, over the wet sand: his legs, as far as the shorts, and the kid right beside. */
const Walkers: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKIES.sunset, a = s.beat("walk"), t = (f - a + 20) / 30, L = lightOf(sky), close = ramp(f, s.at("a3_17") + 74, s.at("a3_17") + 118);
  const x = 5000 + t * 150, cam: Cam = { x: x + 96 - 6 * t, y: 806, z: 1.6 }, kx = x - 268 + close * 50;
  return (
    <Svg>
      <Shore f={f + 2300} cam={cam} sky={sky} edge={7600} wet={4300} waves={0.6} inSky={<Evening s={s} cam={cam} k={0.8} up={110} mood={{ look: [-0.9, 0.5] }} />} behind={<><FarShore f={f} cam={cam} edge={7600} /><Shine cam={cam} f={f} sx={LOW.x} /></>}>
        <Prints x0={4300} x={kx - 40} y={948} gap={76} s={0.8} /><Prints x0={4270} x={x - 60} y={1010} gap={190} s={1.7} />
        <Shadow x={kx} y={950} w={86} /><g transform={`translate(${kx} 950) scale(.94)`}><WalkKid id="k" light={L} t={t * 0.42} run={0.8} /></g>
        <Shadow x={x} y={1014} w={150} /><g transform={`translate(${x} 1012) scale(1.1)`}><WalkLegs light={L} t={t} walk={0.5} speed={2.4} top={2000} /></g>
      </Shore>
      <Grain />
    </Svg>
  );
};
/** Drip going out, and everything on top of her coming in. */
const Ride: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKIES.sunset, a = s.beat("ride"), hit = s.beat("splash"), n = s.at("a3_20");
  const edge = 5700 + (f - a) * 2.6, wide = ramp(f, n - 10, n + 30), cam: Cam = { x: edge + 150 - wide * 60 - (f - a) * 0.3, y: 800 - 90 * wide, z: 1.62 - 0.5 * wide };
  const w1 = a + 14, w2 = n + 40, w3 = n + 104, ov = [[w1, 34], [hit - 14, 30], [w2, 34], [w3, 32]].reduce((k, [at, len]) => (f >= at && f < at + len ? (f - at) / len : k), 0);
  const under = during(f, hit - 4, hit + 22, 7), under3 = during(f, w3 + 8, w3 + 30, 7), look = eyes(f, [[a, 0, 0], [a + 40, 1, 0.1], [a + 70, 0, 0], [n, 0, 0], [w2 - 10, 1, -0.4], [w2 + 26, -0.8, -0.3], [n + 78, 0, 0], [w3 - 8, 1, -0.4], [w3 + 30, 0, 0]]);
  return (
    <Svg>
      <Shore f={f + 2600} cam={cam} sky={sky} edge={edge} wet={4900} waves={1} inSky={<Evening s={s} cam={cam} up={110} k={0.8} mood={{ look: [-0.6, 0.9] }} />} behind={<Shine cam={cam} f={f} sx={LOW.x} k={0.8} />}>
        {[5640, 5760, 5850, 5960, 6060].map((x, i) => <g key={x} transform={`translate(${x} ${950 + (i % 3) * 34}) rotate(${i * 50}) scale(${0.5 + (i % 2) * 0.2})`}><ellipse rx={26} ry={16} fill={i % 2 ? "#f7d3c6" : "#8f7f96"} /><ellipse cx={-6} cy={-5} rx={9} ry={4} fill="#fff" opacity={0.5} /></g>)}
        <TideDrip f={f} edge={edge} sky={{ ...sky, seaA: "#8d86cf" }} s={1.25} up={1 - under * 0.5 - under3 * 0.3} wave={f < hit - 20 ? f / 4 : 0} mood={{ open: s.mouth("drip"), look, smile: f > hit + 20 && f < n + 20 ? -0.2 : f > w3 + 30 ? -0.2 : 0.8, brow: f > hit + 20 ? 0.7 : undefined, shut: (f > hit + 4 && f < hit + 18) || (f > w3 + 20 && f < w3 + 40) || (blink(f, 3) && s.mouth("drip") === 0) }} />
        <Breaker k={ov} x={edge + 190} y={952} s={f > n ? 0.95 : f > hit - 20 ? 1.35 : 0.8} />
        <Drops f={f} at={hit} x={edge + 190} y={840} n={26} size={1} /><Drops f={f} at={w3 + 14} x={edge + 190} y={850} n={14} size={0.7} />
      </Shore>
      <Grain />
      <Says by={{ drip: over(cam, edge + 170, 860, -420, -330, { max: 16 }) }} />
    </Svg>
  );
};
const X99 = ballX(99), X100 = ballX(100);
/** Where he stands to put down the hundredth. */
const PUT = X100 + 162;
const Hundred: React.FC = () => {
  const s = useS(); const { f } = s, sky = SKIES.sunset, c = s.at("a3_21"), stop = s.end("a3_21"), put = s.beat("put"), hun = s.at("a3_22"), ty = s.at("a3_23"), mo = s.at("a3_24"), my = s.at("a3_25");
  const on = [c + 2, c + 35, c + 67];
  const x = track(f, [[on[0] - 8, { x: ballX(96) + 92 }], [on[0] + 2, { x: ballX(97) + 92 }], [on[1] - 8, { x: ballX(97) + 92 }], [on[1] + 2, { x: ballX(98) + 92 }], [on[2] - 8, { x: ballX(98) + 92 }], [on[2] + 2, { x: X99 + 92 }], [stop + 2, { x: X99 + 92 }], [stop + 10, { x: X100 + 92 }], [put + 8, { x: X100 + 92 }], [put + 22, { x: PUT }]]).x;
  const peek = s.beat("peek"), wide = s.beat("wide"), back = s.beat("back");
  const near: Cam = { x: 5010, y: 815, z: 1.9 };
  const cam = track<Cam>(f, [[c - 14, { x: 4860, y: 760, z: 1.45 }], [stop, { x: 4920, y: 790, z: 1.6 }], [wide, { x: 4950, y: 810, z: 1.75 }], [wide + 40, { x: 6110, y: 600, z: 0.72 }], [back - 4, { x: 6130, y: 600, z: 0.715 }], [back + 34, near], [hun + 40, { ...near, z: 2.08 }], [ty - 34, { ...near, z: 2.1 }], [ty - 4, { x: 5270, y: 710, z: 1.36 }], [s.dur, { x: 5270, y: 710, z: 1.4 }]]);
  const brace = ramp(f, stop + 12, stop + 20) * (1 - ramp(f, peek - 2, peek + 8)), down = ramp(f, put - 24, put);
  const look = eyes(f, [[0, -0.5, 0.7], [stop + 2, 0, 0], [peek + 6, 1, 0], [peek + 24, 0.9, 0.2], [wide + 6, 1, -0.1], [back + 10, 1, 0], [back + 28, 0, 1], [back + 52, 0, 0], [back + 62, 0, 1], [put - 24, -0.4, 0.9], [put - 8, -0.8, 0.8], [put + 10, 1, 0], [put + 34, -0.8, 0.6], [put + 50, 1, -0.1], [hun - 8, -0.8, 0.6], [hun + 30, -0.9, 0.6], [hun + 62, 0, 0], [ty - 24, 1, -0.9], [my + 4, 1, -0.6], [my + 34, 0.5, -0.8]]);
  const held = f < put - 24, joy = ramp(f, hun + 16, hun + 40), bx = X100 + 92 * (1 - down), by = FEET - 0.7 * 30 + (LINE - 14 - (FEET - 21)) * down - Math.sin(down * Math.PI) * 6;
  const H = hz(cam);
  return (
    <Svg>
      <Shore f={f + 3000} cam={cam} sky={sky} edge={EDGE.furthest} wet={4300} balls={laid(f, 96, on)} waves={0.5}
        inSky={<Evening s={s} cam={cam} up={118} k={0.88} mood={{ look: f > mo + 4 ? [-1, -0.2] : [-0.8, 0.6], smile: f > mo + 20 && f < s.dur - 14 ? -0.2 : 0.9, brow: f > mo + 20 ? -0.6 : 0.3 }} />} behind={<><FarShore f={f} cam={cam} edge={EDGE.furthest} /><Shine cam={cam} f={f} sx={LOW.x} k={0.9} /><Spade3 f={f} x={X99 - 100} y={-86} sky={sky} /></>}>
        <Nip f={f} sky={sky} x={x} s={0.7} ball={held} walk={f < stop + 10 ? 0.8 : 0} arms={0.12 + 0.3 * joy * (1 - ramp(f, hun + 60, hun + 90))} wink={f > peek && f < peek + 22} lift={on.reduce((k, o) => k + hop(f, o - 6, 16, 10), 0) + hop(f, hun + 18, 26, 14)} sq={brace * 0.16 + during(f, put - 26, put + 6, 7) * 0.12} droop={brace * 0.9 + 0.15 * during(f, peek, back)} rot={-7 * during(f, put - 26, put + 8, 8)}
          mood={say(s, { look, shut: brace > 0.5 && f < peek ? true : undefined, smile: brace > 0.3 ? -0.5 : f > put && f < hun ? 0.1 : f > hun ? 0.8 + joy * 0.4 : 0.5 })} />
        {!held ? <><Shadow x={bx} y={LINE + 6} w={22} /><Loose id="hundredth" sky={sky} x={bx} y={by} s={0.8 - 0.14 * down} sq={bump(f, put, 8) * 0.14} /></> : null}
      </Shore>
      <Grain />
      <Says by={{ a3_21: over(cam, x, 890, 430, -110, { max: 14 }), a3_22: over(cam, PUT, 900, 170, -330), a3_23: over(cam, PUT, 905, -30, -330, { max: 14 }), moon: { x: 1000, y: H - 430, tx: SHE.x + 40, ty: H - SHE.up - 30 }, sunny: { x: 1240, y: H - 400, tx: LOW.x - 20, ty: H - 130 } }} />
    </Svg>
  );
};

// 10. I brought you something.
const DUSK = (k: number) => mixSky(SKIES.sunset, SKIES.night, k);
const HALT = 5380, X101 = X100 + 46, ROLL = X101 + 188, HEAP = 5130;
const Scene10: React.FC = () => { const s = useS(); const { f } = s; return f < s.beat("near") ? <Coming /> : f < s.beat("row") ? <Present /> : <Home />; };
const comingEdge = (s: S) => track(s.f, [[0, { e: 6900 }], [s.at("a3_26") + 20, { e: 6840 }], [s.beat("near") + 34, { e: HALT }]]).e;
const Coming: React.FC = () => {
  const s = useS(); const { f } = s, sky = DUSK(0.12), a = s.at("a3_26"), edge = comingEdge(s), leap = ramp(f, a + 48, a + 62);
  const cam = track<Cam>(f, [[0, { x: 5930, y: 620, z: 0.7 }], [a + 30, { x: 5930, y: 620, z: 0.7 }], [s.beat("near"), { x: 5560, y: 680, z: 1 }]]);
  const x = PUT - (PUT - X100) * leap, look = eyes(f, [[0, -0.8, 0.6], [a - 14, -0.8, 0.6], [a + 6, 1, -0.1], [a + 40, 1, 0]]);
  return (
    <Svg>
      <Shore f={f + 3300} cam={cam} sky={sky} edge={edge} wet={4300} balls={100} waves={0.5} inSky={<Evening s={s} cam={cam} up={46 - f * 0.35} k={0.92} x={1130} mood={{ look: [-0.8, 0.3], smile: 0.7 }} />} behind={<><FarShore f={f} cam={cam} edge={edge} /><Shine cam={cam} f={f} sx={1130} k={0.7} /><Spade3 f={f} x={X99 - 100} y={-86} sky={sky} /></>}>
        <CarryDrip f={f} edge={edge} sky={sky} mood={{ open: s.mouth("drip"), look: f < a - 4 ? [0, 0.9] : [-0.8, 0.2], smile: 1, shut: blink(f, 3) && s.mouth("drip") === 0 }} />
        <Nip f={f} sky={sky} x={x} fy={FEET - 18 * leap} s={0.78} arms={0.12 + 0.5 * bump(f, a + 48, 14)} lift={Math.sin(leap * Math.PI) * 90 + hop(f, a + 5, 34, 12)} sq={ramp(f, a + 60, a + 66) * 0.22} droop={ramp(f, a + 58, a + 66)} mood={{ look, smile: f < a + 5 ? 1.1 : -0.4, open: f > a + 5 && f < a + 60 ? 0.6 : 0, frown: true, shut: f > a + 58 ? true : undefined }} />
      </Shore>
      <Grain />
      <Says by={{ drip: over(cam, edge + 170, 850, -20, -300) }} />
    </Svg>
  );
};
const Present: React.FC = () => {
  const s = useS(); const { f } = s, sky = DUSK(0.12 + 0.3 * ramp(f, s.beat("near"), s.beat("row"))), edge = comingEdge(s), one = s.beat("one"), gift = s.at("a3_27"), bl = s.at("a3_28"), em = s.at("a3_29"), g = s.end("a3_29") + 4, fin = s.at("a3_30");
  const cam = track<Cam>(f, [[s.beat("near"), { x: 5230, y: 780, z: 1.4 }], [em - 4, { x: 5230, y: 780, z: 1.43 }], [em + 12, { x: 5230, y: 770, z: 1.38 }], [g, { x: 5230, y: 770, z: 1.38 }], [g + 26, { x: 5240, y: 860, z: 1.78 }], [fin, { x: 5190, y: 862, z: 1.86 }]]);
  const up = ramp(f, bl - 12, bl - 2), pour = ramp(f, em - 2, em + 22);
  // he rolls it like a snowman, there and back again, and it takes as long as it takes: look at it, not yet, some more
  const way = track(f, [[g, { x: HEAP }], [g + 18, { x: HEAP + 34 }], [g + 38, { x: HEAP - 40 }], [g + 54, { x: HEAP + 6 }], [g + 60, { x: HEAP + 6 }], [g + 92, { x: HEAP + 6 }], [fin - 8, { x: X101 }]]).x, bx = way;
  const grow = ramp(f, g + 2, g + 56), pick = during(f, g + 62, g + 92, 4), r = 0.16 + 0.54 * grow, held = pick > 0.5, home = ramp(f, g + 94, fin - 8), rolling = (f > g && f < g + 56) || (f > g + 92 && f < fin - 8) ? 1 : 0;
  const x = f < g - 8 ? X100 + (HEAP + 138 - X100) * ramp(f, em + 4, em + 28) : bx + 138 - 78 * pick + (ROLL - X101 - 138) * ramp(f, fin - 5, fin + 5), py = 1002 - 86 * home;
  const look = eyes(f, [[one, 0.9, 0], [one + 22, 0.9, 0.1], [bl - 6, 1, 0.4], [bl + 26, 0.9, 0.3], [em + 2, -0.8, -0.8], [em + 34, 0.6, -0.2], [g, -0.8, 0.9], [g + 64, 0, 1], [g + 94, -0.8, 0.9], [fin + 4, 0, 0]]);
  const squash = 0.22 * (1 - up);
  return (
    <Svg>
      <Shore f={f + 3300} cam={cam} sky={sky} edge={edge} wet={4300} balls={100} waves={0.4} inSky={<InSky cam={cam}><circle cx={1330} cy={hz(cam) + 20} r={420} fill="url(#Lglow)" opacity={0.8 * (1 - ramp(f, em, fin))} /></InSky>} behind={<Spade3 f={f} x={X99 - 100} y={-86} sky={sky} />}>
        <Hearth f={f} cam={cam} k={during(f, em - 6, g + 10, 10)} />
        <CarryDrip f={f} edge={edge} sky={sky} out={ramp(f, gift - 6, gift + 8) * (1 - ramp(f, em + 26, em + 40))} heap={1 - pour} mood={{ open: s.mouth("drip"), look: f < gift ? [-0.9, 0.2] : f > em + 4 && f < em + 40 ? [-0.7, -0.6] : f > g ? [-0.9, 0.6] : [-0.9, 0.3], smile: 1, shut: blink(f, 3) && s.mouth("drip") === 0 }} />
        <g transform={`translate(${HEAP} 1000)`}><Pinch s={0.95 * part(pour, 0.4, 1) * (1 - part(grow, 0, 0.6))} /></g>
        <Nip f={f} sky={sky} x={x} fy={FEET - 18 * (1 - ramp(f, em + 4, em + 26))} s={0.78} ball={held} black wink={f >= one && f < one + 22} arms={0.12 + 0.55 * during(f, bl - 6, bl + 24, 6)} walk={rolling || (f > em + 4 && f < em + 28) ? 1 : 0}
          lift={hop(f, bl - 6, 60, 16) + hop(f, bl + 10, 34, 12)} sq={squash + (f < one ? Math.sin(f / 1.6) * 0.012 : 0) + bump(f, g + 60, 10) * 0.1 + bump(f, fin - 4, 12) * 0.12} droop={1 - ramp(f, one, one + 30)} rot={rolling * (-7 + Math.sin(f / 3) * 3) + pick * Math.sin((f - g) / 6) * 8}
          mood={say(s, { look, shut: f < one ? true : undefined, smile: f < one + 24 ? -0.3 : f > bl - 8 ? 1.1 : 0.3, open: f > bl - 8 && f < em ? 0.5 : 0 })} />
        {f > g && !held ? <g><Shadow x={bx} y={py + 9} w={34 * r} /><Loose id="roll" sky={sky} black x={bx} y={py + 6 - 30 * r} s={r} rot={(bx - HEAP) * 3} /></g> : null}
        {pour > 0 && pour < 1 ? Array.from({ length: 16 }, (_, i) => { const k = Math.min(1, Math.max(0, pour * 1.7 - i * 0.045)); return k <= 0 || k >= 1 ? null : <circle key={i} cx={edge + 20 + (HEAP - edge - 20) * k + Math.sin(i * 3) * 8} cy={885 + 115 * k * k - 40 * Math.sin(k * 3.14)} r={5} fill="#40384f" />; }) : null}
      </Shore>
      <Grain />
      <Says by={{ drip: over(cam, edge + 160, 850, -40, -350), a3_28: over(cam, X100, 880, 150, -370), a3_30: over(cam, ROLL, 890, -300, -330), ember: { x: 640, y: 130, tx: 960 + (1085 - (960 + (cam.x - 960) * 0.1)) * cam.z, ty: 540 + (650 - cam.y) * cam.z, max: 26 } }} />
    </Svg>
  );
};
/** The whole line in one look; then the sea comes for it, and he watches from Rock's hat. One shot, no cut. */
const SEAT = { x: ROCK.x + 16, y: ROCK.y - 98 * ROCK.s - 146 * ROCK.s };
const Home: React.FC = () => {
  const s = useS(); const { f } = s, a = s.beat("row"), k0 = s.at("a3_31"), grab = s.beat("grab"), high = s.beat("high"), one = s.at("a3_32"), said = s.end("a3_32"), sky = DUSK(ramp(f, a, high, 0.42, 0.92)), L = lightOf(sky);
  const near = track(f, [[a, { k: 0 }], [k0 - 10, { k: 0.004 }], [grab - 8, { k: 1 }]]).k, tiny = 1 - part(near, 0.05, 0.9);
  // in the very wide look the two of them are drawn bigger than the line is, and stand a little further out, so that both are whole
  const edge = track(f, [[k0 + 4, { e: HALT }], [grab - 4, { e: HALT - 60 }], [grab + 26, { e: X101 + 70 }], [high, { e: EDGE.high }]]).e + 250 * tiny;
  // home along the line, with her at the right of the picture; it comes to rest at Rock while there are still balls to watch
  const lead = 190 + 420 * ramp(f, grab + 26, high - 70), over400 = (edge - lead - 400) / 130, along = 400 + 130 * Math.log(1 + Math.exp(Math.min(60, over400)));
  const z = f < grab + 12 ? 0.33 * Math.pow(1.05 / 0.33, near) : 1.05 - 0.05 * ramp(f, grab + 12, grab + 50), way = ramp(f, grab - 8, grab + 34);
  const wide: Cam = { x: 3165 + (4870 - 3165) * (1 - (1 / z - 1 / 1.05) / (1 / 0.33 - 1 / 1.05)), y: 440 + 280 * near, z };
  const still = track<Cam>(f, [[high + 14, { x: 400, y: 640, z: 1 }], [one - 2, { x: 292, y: 640, z: 1.62 }], [s.dur, { x: 286, y: 638, z: 1.7 }]]);
  const cam: Cam = f >= high + 14 ? still : { x: wide.x + (along - wide.x) * way, y: 720 + (640 - 720) * ramp(f, grab, high - 70) + (f < grab ? wide.y - 720 : 0), z };
  const go = f > grab + 6, foot = f > grab + 70;
  // he runs for it, is at Rock before the sea is, looks back, and one jump takes him up onto the hat
  const jump = high - 36, up = ramp(f, jump, jump + 24), land = jump + 24, runs = ramp(f, jump - 68, jump - 28), nx = foot ? 1150 + (112 - 1150) * runs : go ? ROLL - Math.pow(Math.max(0, f - grab - 6), 1.35) * 9 : ROLL + 110 * tiny - 44 * ramp(f, grab - 14, grab - 2);
  const look = eyes(f, [[0, -0.8, 0.4], [jump - 30, 0.9, 0.2], [jump - 14, -0.6, -1], [land + 4, 0.9, 0.5], [high + 22, 0.5, 0.6], [one - 14, -0.9, 0.2], [one - 1, 0, 0]]), glad = ramp(f, high + 8, high + 24);
  return (
    <Svg>
      <Shore f={f + 3800} cam={cam} sky={sky} edge={edge} wet={Math.min(4300, edge - 260)} balls={f < grab ? 101 : 100} black waves={0.5} inSky={<InSky cam={cam}><circle cx={1500} cy={hz(cam) + 30} r={420} fill="url(#Lglow)" opacity={0.7 * (1 - ramp(f, a, high))} /></InSky>}
        behind={<><Spade3 f={f} x={X99 - 100} y={-86} sky={sky} wet={edge < X99} />
          <Shadow x={ROCK.x} y={ROCK.y} w={150} /><g transform={`translate(${ROCK.x} ${ROCK.y - 98 * ROCK.s}) scale(${ROCK.s})`}><RockArt id="r" light={L} mood={{ smile: f > land ? 0.7 : 0.4, look: f < jump ? [0.8, 0.2] : f < land + 24 ? [0.1, -1] : f < one - 6 ? [0.8, 0.2] : [0.1, -1], shut: blink(f, 3) || (f > land && f < land + 6) }} /><g transform={`translate(12 -84) rotate(4) scale(.95 ${0.95 * (1 - bump(f, land - 1, 14) * 0.24)})`}><Hat /></g></g></>}>
        <Hole dark={0.8} />
        <TideDrip f={f} edge={edge} sky={sky} mood={{ look: f > land ? [-0.8, -0.8] : [-0.6, 0.3], smile: 1, shut: blink(f, 4) }} s={1.15 + 0.45 * tiny} />
        {cam.z < 0.8 ? <><Prints x0={300} x={4300} y={1560} gap={84} s={2.4} slope={-0.07} /><Prints x0={340} x={4300} y={1720} gap={150} s={3.6} slope={-0.08} /></> : null}
        <FarLine n={100} xOf={ballX} y={LINE - 14} k={1 - part(cam.z, 0.42, 0.62)} black />
        {!foot ? <Nip f={f} sky={sky} x={nx} s={0.78 + 0.6 * tiny} ball={f >= grab} black walk={go ? 1.6 : 0} arms={0.2} sq={bump(f, grab - 4, 12) * 0.14} lift={go ? Math.abs(Math.sin(f / 2.4)) * 9 : 0} rot={go ? -6 : 0} mood={{ look: f < k0 ? [0, 0] : f < grab - 10 ? [1, 0] : [-0.8, 0.5], smile: 1.1, open: f < k0 ? 0.4 : 0 }} />
          : <Nip f={f} sky={sky} x={nx + (SEAT.x - 112) * up} fy={FEET + (SEAT.y + 36 - FEET) * up - Math.sin(up * Math.PI) * 160} s={0.76 + 0.12 * ramp(f, jump, one - 2)} side arms={0.42 + 0.25 * Math.sin(up * Math.PI) + 0.1 * glad} walk={runs > 0.01 && runs < 0.98 ? 1.6 : 0} shadow={up > 0 ? 0 : 1}
            lift={runs > 0.01 && runs < 0.98 ? Math.abs(Math.sin(f / 2.4)) * 10 : 0} sq={0.05 * up + bump(f, land - 1, 14) * 0.2 + during(f, jump - 9, jump + 1, 5) * 0.22} rot={wobble(f, land + 2) * 6 - (runs > 0.01 && runs < 0.98 ? 6 : 0) + ramp(f, said + 2, said + 12) * Math.sin(f / 7) * 4} joy={f > said + 5}
            grin={f > high + 8 ? 0.08 + 0.3 * glad + 0.45 * s.mouth("nipper") + 0.6 * ramp(f, said - 4, said + 8) : 0} mood={{ look, smile: 0.9, open: up > 0 && f < land + 10 ? 0.5 : 0 }} />}
      </Shore>
      <Grain />
      <Says by={{ a3_32: over(cam, SEAT.x, SEAT.y - 30, 640, -120) }} />
      {f < s.end("a3_30") + 12 ? <CarriedBubble cam={cam} /> : null}
    </Svg>
  );
};
/** "A hundred and one." is still being said when the picture opens out to the whole line. */
const CarriedBubble: React.FC<{ cam: Cam }> = ({ cam }) => <Says by={{ a3_30: over(cam, ROLL + 110, 850, -190, -240) }} />;

export const ACT3: SceneDef[] = [
  { id: "day2", Comp: Day2, items: [[2]] },
  { id: "s07a", Comp: Scene7a, items: [[0.5], "a3_01_narrator", [0.9], "a3_02_nipper", [1.2]], sfx: () => [[18, "pop-up", 0.3], [40, "pop-up", 0.3], [62, "pop-up", 0.3]] },
  {
    id: "s07", Comp: Scene7, items: [[0.4], "a3_03_narrator", [2.7], "a3_04_nipper", [0.5], "a3_05_sunny", [0.5], "a3_06_narrator", [0.5], "a3_07_moon", [0.4], "a3_08_nipper", [0.3], "a3_09_moon", [0.4], "a3_10_narrator", [0.6], "a3_11_nipper", [0.3], "a3_12_narrator", [2.7]],
    beats: (at, end) => ({ noon: end("a3_03") + 24, space: at("a3_06") - 8, tight: end("a3_12") + 6 }),
    cuts: (_a, _e, beat) => [beat("noon"), beat("space"), beat("tight")],
    sfx: (at) => [[at("a3_03") - 6, "pop-up", 0.3], [at("a3_03") + 14, "pop-up", 0.3], [at("a3_03") + 34, "pop-up", 0.3], [at("a3_09") + 146, "pop-up", 0.3], [at("a3_09") + 226, "pop-down", 0.3]],
  },
  {
    id: "s08", Comp: Scene8, items: [[0.4], "a3_13_narrator", [9.6], "a3_14_narrator", hold(2.4), "a3_15_moon", [1.2]],
    beats: (at) => ({ dawn: at("a3_14") - 8 }), cuts: (_a, _e, beat) => [beat("dawn")],
    sfx: (_at, end) => { const j = end("a3_13"); return [[j + 63, "pop-down", 0.5], [j + 104, "pencil", 0.4], [j + 164, "pop-down", 0.4], [j + 246, "boing", 0.3]]; },
  },
  {
    id: "s09", Comp: Scene9, items: [[0.6], "a3_16_narrator", [1.4], "a3_17_narrator", [0.6], "a3_18_drip", [0.9], "a3_19_drip", [0.5], "a3_20_narrator", [0.8], "a3_21_nipper", [7.6], hold(2.5), "a3_22_nipper", hold(3), "a3_23_nipper", hold(1.5), "a3_24_moon", [0.3], "a3_25_sunny", [1.3]],
    beats: (at, end) => { const e = end("a3_21"); return { walk: at("a3_17") - 12, ride: end("a3_17") + 10, splash: Math.round((end("a3_18") + at("a3_19")) / 2), last: at("a3_21") - 14, peek: e + 66, wide: e + 92, back: e + 150, put: at("a3_22") - 75 }; },
    cuts: (_a, _e, beat) => [beat("walk"), beat("ride"), beat("last")],
    sfx: (at, _e, beat) => [[beat("splash"), "splash", 0.6], [at("a3_20") + 118, "splash", 0.3], [at("a3_21") + 2, "pop-up", 0.3], [at("a3_21") + 35, "pop-up", 0.3], [at("a3_21") + 67, "pop-up", 0.3], [beat("put"), "pop-up", 0.35]],
  },
  {
    id: "s10", Comp: Scene10, items: [[1.4], "a3_26_drip", [2.8], "a3_27_drip", [1.2], "a3_28_nipper", [0.5], "a3_29_ember", [4.4], "a3_30_nipper", [1.6], "a3_31_narrator", [7], hold(2.4), "a3_32_nipper", [2.4]],
    beats: (at, end) => ({ near: end("a3_26") + 12, one: at("a3_27") - 30, row: at("a3_30") + 24, grab: end("a3_31") - 18, high: at("a3_32") - 72 }),
    cuts: (_a, _e, beat) => [beat("near"), beat("row")],
    sfx: (at, _e, beat) => [[at("a3_26") + 60, "pop-down", 0.35], [at("a3_30") - 6, "pop-up", 0.4], [beat("grab"), "pop-up", 0.25], [beat("high") - 13, "boing", 0.25]],
  },
];

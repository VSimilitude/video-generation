import React from "react";
import { KidArt, MoonArt, SunnyArt, type Mood } from "../../lib/cute/cast";
import { Grain, groundY, HORIZON, SKY_DEPTH, Stand } from "../../lib/cute/lawn";
import { blink, FONT, Layer, lightOf, mixSky, pop, ramp, track, type Cam } from "../../lib/cute/stage";
import { darkOf } from "../moon/act1";
import { Letters, Stamp } from "../moon/props";
import { glide, MoreSea } from "./act3props";
import { boomVoice, crestY, Doorknob, DripPail, Footprints, fromScreen, Frown, KidAbove, lightsOn, LittleLights, Postcard, RockIs, RodneyFelt, SqueakyDuck, STEPS, Tonga } from "./act4props";
import { ON_RODNEY } from "./act3";
import { BoomArt, boomSize, EmberArt } from "./castMore";
import { Says, useS, type S } from "./engine";
import { Strike, strikeGlow, zigzag } from "./flash";
import { SOUND_CREDIT } from "./sound";
import { FOOTAGE } from "./footage";
import { DarkHouse, Garden, halo, hop, live, lit, mix, near, Rain, RODNEY, SKY, SPOT, Svg, worldClock } from "./sets";

// Scenes 10 to 13 and the end card: the same place twice, the answer, a guess, and the lights going out.

type Look = [number, number];
/** The storm after real speed: between yellow-grey and violet. */
const DAY = mixSky(SKY.yellow, SKY.storm, 0.25);

// 10. The same place, twice.
const SORRY: Cam = { x: 1270, y: -150, z: 1.5 }, SORRIER: Cam = { x: 1262, y: -158, z: 1.62 };
const AT_ROCK: Cam = { x: 1070, y: 780, z: 1.55 };
/** Rodney at left, room for a postcard at right. */
const CARD: Cam = { x: 1376, y: -205, z: 1.3 };
/** Her, his tip, and room for Boom beside him. */
const HIT: Cam = { x: 1330, y: -330, z: 0.8 };
export const Scene10: React.FC = () => {
  const s = useS(); const { f } = s;
  const at = s.beat("flash"), stamp = s.beat("stamp"), card = s.beat("card"), sky = lit(DAY, strikeGlow(f, at)), L = lightOf(sky);
  const never = s.at("a3_35"), twice = never + 108, who = s.at("a3_36"), twenty = s.at("a3_38"), nothing = s.at("a3_39"), then = s.at("a3_40");
  const down = s.end("a3_35") + 2, off = then - 16;
  const cam: Cam = f < down ? glide(f, [[0, { ...SORRY, z: 1.42 }], [never, SORRY], [down, SORRIER]]) : f < card ? glide(f, [[down, SORRIER], [down + 34, AT_ROCK]]) : f < then ? glide(f, [[card, AT_ROCK], [card + 44, CARD]]) : glide(f, [[then - 4, CARD], [then + 42, HIT]]);
  // the stamp lands and the picture jumps with it
  const t = f - stamp - 5, jolt = t >= 0 && t < 14 ? Math.sin(t * 2.2) * 12 * (1 - t / 14) : 0;
  // his face falls: the last of the smile, a breath, and down it goes
  const sad = f < twenty - 20 ? ramp(f, never - 2, never + 26, 0, 0.7) + 0.3 * ramp(f, twice, twice + 24) : 0;
  const rl: Look = f < never - 8 ? [0.5, -1.3] : f < never + 40 ? [0.5, -0.5] : f < never + 100 ? [-0.9, 0.9] : f < down ? [0, 0.9] : f < twenty + 26 ? [1.5, -0.2] : f < nothing - 10 ? [0.1, 0] : f < nothing + 22 ? [1.5, -0.2] : f < then - 12 ? [0, 0.1] : f < then + 22 ? [0.4, -1] : f < at + 24 ? [0.3, -2] : f < at + 34 ? [1.4, -0.3] : [0, -0.2];
  const bliss = f > at + 46;
  const mood = live(s, "rodney", 2, { look: rl, frown: f > never - 4 && f < down + 10, smile: f < never - 4 ? 0.9 : f < down + 20 ? 0.9 - 1.6 * sad : f < nothing ? 1 : f < then - 10 ? -0.05 : 1, brow: sad > 0.02 ? undefined : f > nothing && f < then - 14 ? 0 : 0.5, shut: bliss ? true : f > at - 3 && f < at + 40 ? false : undefined });
  if (f > at && f < at + 24) mood.open = 0.5; else if (sad > 0.3) mood.open = (mood.open ?? 0) * 0.5; // a sorry mouth stays small
  // Rock has been getting ready to say this since the first morning
  const ready = ramp(f, down + 22, who - 6), say = s.mouth("rock"), rock: Mood = { look: f < down + 40 ? [0.7, -1.2] : f < stamp + 4 ? [0.2, -0.6] : [0, 0], open: s.talking("rock") ? say : f < who ? 0.3 * ready : 0, smile: 0, brow: f > down + 20 && f < stamp ? 0.5 : undefined, shut: f > stamp + 20 && f < stamp + 26 };
  // Boom: there in the same frame, plum-sized, and off after her
  const born = f >= at ? pop(f, at - 5, 12) : 0, gone = Math.max(0, f - s.end("a3_41") + 2), bx = RODNEY.x + 262 + gone * 5.2, by = RODNEY.y - 40 - gone * 0.8, voice = boomVoice(s);
  // the postcard: over everything, then small beside him, then away
  const show = pop(f, card, 24), aside = ramp(f, twenty - 34, twenty - 8), lean = ramp(f, nothing - 6, nothing + 12), away = ramp(f, off, off + 18), dim = ramp(f, card, card + 16) * (1 - ramp(f, twenty - 34, twenty - 10));
  const tally = s.at("a3_37") + 148, n = f < tally ? 0 : Math.min(20, (f - tally) / 3.5);
  return (
    <Svg>
      <Garden f={f * 1.6} cam={{ ...cam, y: cam.y + jolt }} sky={sky} cover={1} wind={0.7} kid={{ duck: true, wave: 1 }}
        rodney={<>
          <RodneyFelt light={L} sad={sad} tie={f > at ? -4 + (1 - (1 - Math.min(1, (f - at) / 70)) ** 2) * 1440 : -4} mood={mood} />
          {f > at + 5 && f < at + 90 ? [0, 1, 2].map((i) => { const k = ((f - at) / 60 + i / 3) % 1; return <circle key={i} cx={Math.sin(k * 6 + i) * 13} cy={-160 - k * 96} r={9 + k * 17} fill="#f1ecff" opacity={0.6 * (1 - k) * (1 - ramp(f, at + 55, at + 88))} />; }) : null}
        </>}
        over={<Strike id="k" f={f} at={at} way={ON_RODNEY.way} ends={ON_RODNEY.ends} w={14} />}>
        <RockIs x={SPOT.rock} light={L} mood={rock} />
        <DripPail x={SPOT.bucket} light={L} f={f} mood={{ look: [-0.8, f < down ? -1 : 0], shut: blink(f, 3) }} />
        {born > 0 ? <g transform={`translate(${bx} ${by}) scale(${1.25 * born})`}><BoomArt id="bm" light={L} t={f / 30} voice={voice.ring} distance={Math.min(1, gone / 260) * 0.8} walking={gone > 0 ? 1 : 0} mood={{ open: voice.open, look: [f < at + 14 ? 0 : 1.2, 0], smile: 1 }} /></g> : null}
      </Garden>
      <Rain f={f} cam={cam} amount={0.8} />
      {f < card + 26 ? <g opacity={1 - ramp(f, card + 4, card + 22)}><Stamp f={f} at={stamp} x={1390} y={300 + jolt} top="MYTH" bottom="BUSTED" crack s={1.15} /></g> : null}
      {dim > 0.01 ? <rect width={1920} height={1080} fill="#221d52" opacity={0.62 * dim} /> : null}
      {f >= card && away < 1 ? <g transform={`translate(${960 + aside * 500 + away * 500} ${540 + (1 - show) * 1100 - aside * 90 + away * 900}) rotate(${-3 + aside * 8 + away * 30}) scale(${1 - aside * 0.44 + lean * 0.1})`}><Postcard n={n} pencil={ramp(f, tally - 14, tally - 1) * (1 - ramp(f, tally + 74, tally + 88))} /></g> : null}
      <Grain />
      <Says by={{ rodney: { x: 1500, y: 250, tx: 830, ty: 490, max: 22 }, a3_38: { x: 420, y: 190, tx: 700, ty: 520, max: 20 }, a3_40: near(cam, RODNEY.x, RODNEY.y, -520, -240), rock: near(cam, SPOT.rock, 880, 60, -390), boom: near(cam, bx, by, 330, -120) }} />
    </Svg>
  );
};

// 11. The answer. He is on his way over the hill, as always. Then he is not.
const HERE = 2130, SIZE = 1.3, STEP = 2.8;
export const Scene11: React.FC = () => {
  const s = useS(); const { f } = s;
  const still = s.beat("still"), hears = s.at("a3_43") + 20, told = s.end("a3_43"), heard = s.at("a3_44"), done = s.end("a3_44"), at = s.beat("flash"), go = s.at("a3_45"), leave = go + 38;
  // when he stops, so does everything else, until she calls
  const t = worldClock(f, (g) => ramp(g, still, still + 34) - ramp(g, at, at + 20));
  const day = mixSky(DAY, SKY.clearing, ramp(f, 0, told)), sky = lit(day, 0.45 * strikeGlow(f, at)), L = lightOf(sky);
  const x = HERE - STEP * Math.max(0, still - f) + Math.max(0, f - leave) * STEP * 1.6, away = Math.max(0, f - leave), gone = Math.min(0.4, away / 260), y = crestY(x) - 92 - (boomSize(gone) - boomSize(0)) * SIZE * 118;
  const walking = f < still ? 1 : ramp(f, leave - 6, leave + 4);
  const CLOSE: Cam = { x: HERE - 20, y: crestY(HERE) - 116, z: 3 };
  const cam = f < still + 6 ? glide(f, [[0, { x: 1800, y: 330, z: 0.92 }], [still + 6, { x: 1990, y: 350, z: 1.1 }]]) : f < at + 6 ? glide(f, [[still + 6, { x: 1990, y: 350, z: 1.1 }], [heard - 46, CLOSE]]) : glide(f, [[at + 6, CLOSE], [go + 30, { x: HERE + 230, y: 350, z: 1.12 }]]);
  const voice = boomVoice(s);
  // the waves: smaller when he stops, smooth and close when he hears it, back again when she calls
  const hush = Math.max(0.4 * ramp(f, still, still + 12), ramp(f, hears, hears + 34)) * (1 - ramp(f, at + 6, at + 30));
  const listening = f >= still - 6 && f < at + 2, look: Look = f < still - 6 ? [0.9, 0] : f < at + 4 ? [-0.2, -0.7] : f < go - 4 ? [1.2, -0.7] : f < leave - 6 ? [-0.2, -0.4] : [1.1, -0.1];
  const smile = f < still - 6 ? 1 : f < heard ? 0.25 : 0.25 + 0.85 * ramp(f, heard + 14, done + 10);
  const slowBlink = f > told + 34 && f < told + 40;
  const breath = 1 + 0.007 * Math.sin(f / 17) * hush, swell = 1 + 0.12 * pop(f, at + 6, 26), halt = f >= still && f < still + 18 ? Math.sin(((f - still) / 18) * Math.PI * 2) * 3 * (1 - (f - still) / 18) : 0;
  const near1 = ramp(f, still + 20, heard - 46) * (1 - ramp(f, at, at + 26)), far = fromScreen(CLOSE, 1640, 250, SKY_DEPTH), [bx, by] = [960 + (x - cam.x) * cam.z, 540 + (y - cam.y) * cam.z];
  return (
    <Svg>
      <defs><radialGradient id="S11v" gradientUnits="userSpaceOnUse" cx={bx} cy={by} r={1150}><stop offset="0" stopColor="#ffe9b0" stopOpacity=".55" /><stop offset=".42" stopColor="#ffd9a0" stopOpacity=".1" /><stop offset="1" stopColor="#3d2f70" stopOpacity=".62" /></radialGradient></defs>
      <Garden f={t * 1.2} cam={cam} sky={sky} cover={1 + ramp(f, 0, told) * 0.72 + ramp(f, at, s.dur) * 0.12} wind={0.3} water inSky={<><MoreSea cam={cam} /><Strike id="k" f={f} at={at} way={zigzag(far[0], far[1], 250)} w={4} /></>} />
      <Rain f={f} cam={cam} amount={0.55 * (1 - ramp(f, 6, still + 26))} />
      {near1 > 0.01 ? <rect width={1920} height={1080} fill="url(#S11v)" opacity={near1} /> : null}
      <Layer cam={cam}>
        <ellipse cx={x} cy={crestY(x) + 27} rx={112} ry={15} fill="#1e2456" opacity={0.24} />
        <g transform={`translate(${x} ${y}) rotate(${halt}) scale(${SIZE * swell * breath})`}>
          <BoomArt id="bm" light={L} t={f / 30} walking={walking} hush={hush} voice={voice.ring} distance={gone} mood={{ open: voice.open, look, smile, brow: listening ? 0.9 : 0.15, shut: slowBlink || (!listening && voice.v === 0 && blink(f, 2)) }} />
        </g>
      </Layer>
      <Grain />
      <Says by={{ a3_44: { x: 330, y: 250, tx: bx - 60, ty: by + 40, size: 44 }, boom: near(cam, x, y, -470, -250, 1, { max: 20 }) }} />
    </Svg>
  );
};

// 12. Take a guess.
/** Rodney, Rock, Drip and a window with a duck in it, all in one picture. */
const ALL: Cam = { x: 1250, y: 345, z: 0.8 }, DRIP: Cam = { x: 1530, y: 800, z: 1.75 }, RODN: Cam = { x: 1300, y: -165, z: 1.5 }, ROCK: Cam = { x: 1000, y: 830, z: 1.9 };
export const Scene12: React.FC = () => {
  const s = useS(); const { f } = s;
  const c = s.cuts;
  if ((f >= c[0] && f < c[1]) || (f >= c[2] && f < c[3])) return <InTonga s={s} first={f < c[1]} />;
  if (f >= c[3]) return <Horizon s={s} />;
  const sky = SKY.clearing, L = lightOf(sky);
  if (f >= c[1]) {
    // "Say how do you do."
    const say = s.at("rc_08"), told = s.at("rc_09"), long = s.at("rc_10"), down = s.end("rc_10") + 6, proud = ramp(f, down + 30, down + 74);
    const cam = f < down ? glide(f, [[c[1], { ...RODN, x: 1180, y: -175, z: 1.5 }], [long, { ...RODN, x: 1180, y: -175, z: 1.58 }]]) : glide(f, [[down, { ...RODN, x: 1180, y: -175, z: 1.58 }], [down + 30, { ...ROCK, x: 930, z: 1.85 }], [c[2], { ...ROCK, x: 930, z: 2.05 }]]);
    const look: Look = f < say - 10 ? [0, -0.6] : f < say + 22 ? [0, 0] : f < told ? [-1.2, -0.8] : f < told + 60 ? [-1.4 + 2.9 * ramp(f, told, told + 58), -1.1 - 0.3 * Math.sin(ramp(f, told, told + 58) * Math.PI)] : [0, 0.1];
    return (
      <Svg>
        <Garden f={f} cam={cam} sky={sky} cover={1.72} water rodney={<RodneyFelt light={L} mood={live(s, "rodney", 2, { look, brow: f > say + 24 && f < long - 12 ? 0.9 : 0.4, smile: f > say + 24 ? 0.05 : 0.9 })} />}>
          <RockIs x={SPOT.rock} light={L} sq={-0.05 * proud} mood={{ look: f < down + 34 ? [0.6, -1.2] : f < down + 52 ? [0, 0] : [0, -0.5], smile: -0.1 + 1 * proud, brow: proud > 0.3 ? 0.5 : undefined, shut: f > down + 68 }} />
          <DripPail x={SPOT.bucket} light={L} f={f} mood={{ look: [-1, -0.2] }} />
        </Garden>
        <LittleLights f={f} at={say + 1} dur={21} off={long - 14} />
        <Grain />
        <Says by={{ rodney: near(cam, RODNEY.x, RODNEY.y, 480, 130) }} />
      </Svg>
    );
  }
  const ask = s.at("rc_01"), guess = ask + 184, hold = s.end("rc_01") - 2, wake = s.at("rc_02") - 20, d = s.at("rc_02"), r = s.at("rc_03"), four = s.at("rc_04"), thanks = s.at("rc_05");
  const t = worldClock(f, (g) => (g >= hold && g < wake ? 1 : 0));
  const cam = f < hold ? glide(f, [[0, { x: 1250, y: 332, z: 0.835 }], [guess - 10, ALL]]) : f < r - 34 ? glide(f, [[wake, ALL], [d - 2, DRIP]]) : f < four - 38 ? glide(f, [[s.end("rc_02") + 3, DRIP], [r - 3, RODN]]) : glide(f, [[s.end("rc_03") + 2, RODN], [four - 8, ROCK]]);
  // they turn to us one after another on "Take a guess", and then nobody so much as blinks
  const us = (i: number, look: Look): Look => (f < guess + i * 5 ? look : [0, 0]), awake = f < hold || f > wake;
  const drip: Look = f < d - 10 ? us(0, [-0.6, -0.5]) : f < s.end("rc_02") + 4 ? [0, -0.1] : [-0.8, -1.2];
  const rod: Look = f < wake ? us(1, [0.4, -0.5]) : f < r - 6 ? [0.8, 1.6] : f < r + 34 ? [0, 0] : [0.2, -0.4];
  return (
    <Svg>
      <Garden f={t} cam={cam} sky={sky} cover={1.72} water kid={{ duck: true, wave: 1 }} volcano={{ look: f < guess + 12 ? [0.7, 0] : [0, 0], shut: awake && blink(f, 9) }}
        rodney={<RodneyFelt light={L} tie={-4 + (f > r + 48 && f < r + 86 ? Math.sin(f / 2) * 10 : 0)} mood={live(s, "rodney", 2, { look: rod, brow: f > r - 6 && f < r + 40 ? 0.9 : 0.35, smile: 0.9, shut: awake ? undefined : false })} />}>
        <RockIs x={SPOT.rock} light={L} mood={{ look: f < wake ? us(2, [0.4, -0.8]) : f < r - 20 ? [0.9, 0] : f < four - 10 ? [0.7, -1.3] : [0, 0], open: s.mouth("rock"), smile: 0, shut: awake && (f > thanks + 10 && f < thanks + 20 || blink(f, 5) && f < four - 40) }} />
        <DripPail x={SPOT.bucket} light={L} f={t} up={hop(f, d - 4, 1, 20) + hop(f, d + 18, 0.5, 14)} wave={f > d - 8 && f < d + 40 ? f / 2.6 : 0} mood={live(s, "drip", 3, { look: drip, shut: awake ? undefined : false, brow: f > d - 10 ? 0.5 : undefined })} />
      </Garden>
      <Grain />
      <Says by={{ drip: near(cam, SPOT.bucket, 850, -480, -230), rodney: near(cam, RODNEY.x, RODNEY.y, 560, -130, 1, { max: 26 }), rock: near(cam, SPOT.rock, 880, 430, -330) }} />
    </Svg>
  );
};

/** Its head, from close by: the first time, that is all we get to see. */
const HEAD: Cam = { x: 960, y: 352, z: 1.3 }, HEAD2: Cam = { x: 960, y: 330, z: 1.2 }, WHOLE: Cam = { x: 1090, y: 1010, z: 0.5 }, UNDER: Cam = { x: 1080, y: 1500, z: 0.86 }, STEM: Cam = { x: 960, y: 1130, z: 2.8 };
const InTonga: React.FC<{ s: S; first: boolean }> = ({ s, first }) => {
  const { f } = s, c = s.cuts;
  if (first) {
    const from = c[0] + 12, say = s.at("rc_06"), all = s.end("rc_06") - from, k = f - say - 2;
    return <Svg><Tonga f={f} cam={glide(f, [[c[0], HEAD], [c[1], HEAD2]])} n={lightsOn(f - from, all)} />{k > 0 ? <g opacity={1 - ramp(f, c[1] - 26, c[1] - 12)}><Letters f={f} at={say + 3} text="2,600" x={960} y={905} size={230} fill="#ffd45e" step={3} /><Letters f={f} at={say + 34} text="in one minute" x={960} y={1020} size={84} step={1} /></g> : null}<Grain /></Svg>;
  }
  const a = s.at("rc_11"), ash = a + 134, rub = a + 187, same = a + 240;
  const cam = f < a + 112 ? glide(f, [[c[2], HEAD2], [a + 38, WHOLE], [a + 82, UNDER]]) : f < same - 20 ? glide(f, [[a + 116, UNDER], [a + 146, STEM], [same - 20, { ...STEM, y: 1090, z: 2.95 }]]) : glide(f, [[same - 20, { ...STEM, y: 1090, z: 2.95 }], [same + 26, WHOLE]]);
  const jump = (i: number) => hop(f, ash + i * 16, 1, 18);
  return <Svg><Tonga f={f} cam={cam} n={2600} named={[jump(0), jump(1), jump(2)]} rub={ramp(f, rub - 4, rub + 12)} name={a + 82} /><Grain /></Svg>;
};

/** Everybody turns and looks at our own volcano. So does Ember. */
const FARSIDE: Cam = { x: 826, y: 700, z: 2.7 };
const Horizon: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, from = s.cuts[3], ask = s.at("rc_12"), asked = s.end("rc_12"), pres = s.at("rc_13"), after = s.end("rc_13"), knob = s.beat("knob"), sky = SKY.clearing, L = lightOf(sky);
  const cam = glide(f, [[from + 26, ALL], [ask - 12, FARSIDE]]), turn = (i: number): Look => (f < from + 8 + i * 6 ? [0, 0] : [-1.3, 0.5 - i * 0.5]);
  const up = pop(f, ask - 24, 24), hops = f < asked ? Math.abs(Math.sin((f - ask) / 5)) * 16 * ramp(f, ask - 2, ask + 4) : f < pres ? Math.abs(Math.sin((f - asked) / 7)) * 7 : 0, sulk = ramp(f, after + 2, after + 12);
  const ex = 985, ey = HORIZON - 68;
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} cover={1.72} water kid={{ duck: true, wave: 1 }}
        volcano={{ look: f < asked + 22 ? [0, 0] : f < after + 16 ? [1.3, 0] : [0, 0.2], open: s.mouth("volcano"), smile: 0.5, shut: (f > asked + 10 && f < asked + 22) || (f > asked + 38 && f < asked + 42) || (f > after + 16 && f < after + 24) }}
        rodney={<RodneyFelt light={L} mood={live(s, "rodney", 2, { look: f < from + 20 ? [0, 0] : [-1.4, 1.4], smile: 0.7, brow: 0.6 })} />}>
        <RockIs x={SPOT.rock} light={L} mood={{ look: f < from + 14 ? [0, 0] : [-1.6, -1.3], smile: 0.2, shut: blink(f, 5) }} />
        <DripPail x={SPOT.bucket} light={L} f={f} mood={live(s, "drip", 3, { look: turn(0) })} />
      </Garden>
      {up > 0.01 ? <Layer cam={cam} depth={0.5}><clipPath id="isle"><rect x={ex - 200} y={ey - 260} width={400} height={300} /></clipPath><g clipPath="url(#isle)"><g transform={`translate(${ex} ${ey - hops + 70 * (1 - Math.min(1, up))}) rotate(${f < asked ? Math.sin((f - ask) / 5) * 5 : 0}) scale(${0.5 * Math.min(1.08, up)} ${0.5 * Math.min(1.08, up) * (1 - 0.08 * sulk)})`}><EmberArt id="em" light={L} t={f / 30} mood={{ open: s.mouth("ember") * 0.7, brow: undefined, look: f < ask + 14 ? [-1.2, -0.3] : f < asked ? [-0.4, 0] : f < after + 4 ? [-1.3, -0.3] : [0, 0.3], smile: f < asked ? -0.2 : -0.7, shut: f > after + 8 && f < after + 15 }} /><Frown look={f < ask + 14 ? [-1.2, -0.3] : f < asked ? [-0.4, 0] : f < after + 4 ? [-1.3, -0.3] : [0, 0.3]} /></g></g></Layer> : null}
      {f >= knob ? <><rect width={1920} height={1080} fill="#2a2360" opacity={0.42 * ramp(f, knob, knob + 14)} /><Doorknob f={f} from={knob} reach={s.at("rc_14") + 128} snap={s.beat("snap")} bow={s.beat("bow")} /></> : null}
      <Grain />
      <Says by={{ ember: near(cam, ex, ey, 390, -290, 0.5), volcano: near(cam, 700, HORIZON - 70, -330, -300, 0.5) }} />
    </Svg>
  );
};

// 13. The lights go out.
/** Out over the hill, and back to the house. */
const HILL: Cam = { x: 1760, y: 380, z: 0.78 }, HOME: Cam = { x: 345, y: 742, z: 2.15 };
export const Scene13: React.FC = () => {
  const s = useS(); const { f } = s, [inn, out] = s.cuts;
  if (f >= out) return <OneLight s={s} />;
  if (f >= inn) return <Inside s={s} />;
  const e = s.end("rc_15"), a = s.at("rc_15"), w = [0, 1, 2, 3].map((i) => ramp(f, s.beat(`w${i}`), s.beat(`w${i}`) + 3));
  const night = ramp(f, a + 40, s.beat("w3") + 10), sky = mixSky(SKY.dusk, SKY.dark, night * 0.85), L = lightOf(sky), cam = glide(f, [[a + 44, HILL], [a + 104, HOME]]);
  // the last one: it dips, thinks it has been missed, and comes up a little brighter
  const last = (1 - w[3]) * (1 - 0.35 * hop(f, s.beat("w2") + 8, 1, 14) + 0.08 * ramp(f, s.beat("w2") + 24, s.beat("w2") + 32));
  const walk = ramp(f, 0, a + 84), bx = 1330 + f * 1.7;
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={{ ...sky, win: 0 }} cover={1.5 + 0.4 * ramp(f, 0, e)} water windows={[1 - w[2], Math.min(1, last), 1 - w[0], 1 - w[1]]} kid={{ duck: true, wave: f > s.beat("w0") ? Math.sin(f / 9) * 0.6 : 1 }}
        inSky={<g transform={`translate(${bx} ${440 + walk * 190})`} opacity={0.92 * (1 - ramp(f, a + 58, a + 92))}><BoomArt id="bm" light={L} t={f / 30} distance={0.95} walking={1} voice={0.12} mood={{ look: [1, -0.1], smile: 1, shut: blink(f, 2) }} /></g>}
        rodney={<RodneyFelt light={L} mood={{ look: [1.2, 0.4], smile: 0.8, shut: blink(f, 2) }} />}>
        {/* the kid's window goes properly dark: kid, duck and all */}
        <rect x={SPOT.house + 66 * 0.7} y={822 - 100 * 0.7} width={92 * 0.7} height={92 * 0.7} rx={11} fill="#14153c" opacity={0.74 * w[3]} />
        <RockIs x={SPOT.rock} light={L} mood={{ look: f < e ? [0.9, -0.8] : [-1, -0.1], smile: 0, shut: blink(f, 5) }} />
        <DripPail x={SPOT.bucket} light={L} f={f} mood={{ look: f < a + 60 ? [0.8, -1] : [-1, -0.2], shut: blink(f, 3) }} />
      </Garden>
      <Grain />
    </Svg>
  );
};
/** From above, in the dark: a step, a stop, a feel. Nobody says what it reminds them of. */
const Inside: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, from = s.beat("walk"), each = s.beat("each"), door = s.beat("door"), squeak = s.beat("squeak"), strike = strikeGlow(f, s.beat("flash"));
  const legs = STEPS.length - 1, u = Math.min(legs - 0.001, Math.max(0, (f - from) / each)), i = Math.floor(u), q = u - i, k = ramp(q, 0, 0.42), ang = (j: number) => { const n = Math.min(legs - 1, Math.max(0, j)); return (Math.atan2(STEPS[n + 1][1] - STEPS[n][1], STEPS[n + 1][0] - STEPS[n][0]) * 180) / Math.PI; };
  const [a, b] = [STEPS[i], STEPS[i + 1]], end = f >= from + legs * each - 1, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
  const facing = i === legs - 1 ? ang(i) + (0 - ang(i)) * ramp(q, 0.4, 0.8) : ang(i) + (ang(i + 1) - ang(i)) * ramp(q, 0.76, 1), feel = q > 0.42 && !end ? Math.sin(((q - 0.42) / 0.34) * Math.PI * 2) * (q < 0.76 ? 1 : 0) : 0;
  const fright = f >= squeak && f < squeak + 14 ? Math.sin(((f - squeak) / 14) * Math.PI) : 0, open = ramp(f, door, door + 26), dir = (ang(2) * Math.PI) / 180;
  return (
    <Svg>
      <DarkHouse f={f} door={open} light={mix("#c9d6ff", "#ffffff", strike)}>
        <Footprints i={i} k={k} glow={Math.max(0.55 * open, strike)} />
        <SqueakyDuck f={f} at={squeak} x={STEPS[3][0] + Math.cos(dir) * 92} y={STEPS[3][1] + Math.sin(dir) * 92} />
        <g transform={`translate(${x - Math.cos(dir) * fright * 26} ${y - Math.sin(dir) * fright * 26})`}><KidAbove turn={facing} step={k > 0 && k < 1 ? Math.sin(q * 30) : 0} feel={end ? 0 : feel} jump={fright} /></g>
        {/* what is out there, far away: do not open the what? */}
        <Strike id="k" f={f} at={s.beat("flash")} way={zigzag(1886, 610, 170)} w={4} />
      </DarkHouse>
      <Grain />
    </Svg>
  );
};
/** Everything dark but her. The first picture of the moon episode, seen from next door. */
const OneLight: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, out = s.cuts[1], sky = SKY.silver, L = lightOf(sky), cam = glide(f, [[out - 20, { x: 640, y: 610, z: 1.08 }], [s.dur + 10, { x: 620, y: 606, z: 1.14 }]]);
  const [mx, my] = fromScreen(cam, 250, 668 - 92 * ramp(f, out - 10, s.dur), SKY_DEPTH), [sx, sy] = fromScreen(cam, 250, 610, 0.12), [gx] = fromScreen(cam, 250, 0, 0.5);
  return (
    <Svg>
      <Garden f={f + 400} cam={cam} sky={sky} cover={0} windows={[0, 0, 0, 0]} door={1} bucket="in" glint={{ x: gx, k: 0.9, color: "#fff2cc" }} clear={{ x: sx, y: sy, r: 130 }}
        inSky={<g transform={`translate(${mx} ${my}) scale(.5)`}>{halo(330)}<MoonArt id="m" phase={0} {...darkOf(sky)} face={false} doug={0} /></g>}>
        <RockIs x={SPOT.rock} light={L} mood={{ look: [-1.4, -0.7], smile: 0.2, shut: blink(f, 5) }} />
        <Stand x={520} foot={172} s={0.6} dy={70} w={90}><KidArt id="k" light={L} up={0} /></Stand>
        <DripPail x={682} y={groundY(682) + 132} s={1.15} light={L} f={f} mood={{ look: [-1.4, -0.9], smile: 0.7, shut: blink(f, 3) }} />
      </Garden>
      <Grain />
    </Svg>
  );
};

/** End card. */
export const EndCard: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKY.silver, cam: Cam = { x: 960, y: -30, z: 1 }, ask = s.at("rc_17") + 32, rise = pop(f, s.at("rc_18") - 8, 24), him = s.at("rc_19");
  const [mx, my] = fromScreen(cam, 960, 215, SKY_DEPTH), [sx, sy] = fromScreen(cam, 960, 215, 0.12);
  return (
    <Svg>
      <Garden f={f + 520} cam={cam} sky={sky} pole={false} bucket="in" clear={{ x: sx, y: sy, r: 130 }} glint={{ x: 960, k: 0.8, color: "#fff2cc" }} inSky={<g transform={`translate(${mx} ${my}) scale(1.2)`}>{halo(300)}<MoonArt id="m" phase={0.02 + ramp(f, ask, s.dur) * 0.17} {...darkOf(sky)} mood={{ smile: 0.6, look: f > s.at("rc_18") && f < him + 60 ? [0.7, 0.5] : [0, 0.5], shut: blink(f, 1) }} doug={0} /></g>} />
      <Letters f={f} at={ask} text="Why does the moon" x={960} y={535} size={130} step={1} /><Letters f={f} at={ask + 18} text="change shape?" x={960} y={700} size={160} fill="#ffd45e" step={1} />
      <circle cx={1780} cy={1060} r={900 * Math.min(1.05, rise)} fill="url(#Lglow)" opacity={0.75} />
      <g transform={`translate(1690 ${1300 - rise * 370}) scale(1.05)`}><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.6} mood={live(s, "sunny", 6, { look: f < him ? [-0.5, -0.2] : f < him + 20 ? [0, -0.7] : [0, 0] })} /></g>
      <g fontFamily={FONT} fontWeight={500} fontSize={26} fill="#fff" opacity={0.75}><text x={40} y={1010}>{FOOTAGE.credit}</text><text x={40} y={1046}>{SOUND_CREDIT}</text></g>
      <Grain />
      <Says by={{ sunny: { x: 1130, y: 880, tx: 1620, ty: 940, max: 16 } }} />
    </Svg>
  );
};

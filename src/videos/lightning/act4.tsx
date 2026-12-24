import React from "react";
import { CuteFace, KidArt, MoonArt, SunnyArt, type Mood } from "../../lib/cute/cast";
import { Grain, groundY, HORIZON, SKY_DEPTH, Stand } from "../../lib/cute/lawn";
import { blink, FONT, Layer, lightOf, mixSky, pop, ramp, track, type Cam } from "../../lib/cute/stage";
import { darkOf } from "../moon/act1";
import { Letters, Stamp } from "../moon/props";
import { glide, MoreSea } from "./act3props";
import { StairBlocks } from "./act12props";
import { Beach, blowing, boomVoice, crestY, DarkRoom, Dig, Doorknob, DripPail, Footprints, fromScreen, Gale, KidMoves, Museum, Obsidian, onFloor, Postcard, Reveal, RevealCard, RockIs, RodneyFelt, SqueakyDuck, STEPS, StormPile } from "./act4props";
import { ON_RODNEY } from "./act3";
import { BoomArt, boomSize, EmberArt } from "./castMore";
import { Says, useS, type S } from "./engine";
import { Strike, strikeGlow, zigzag } from "./flash";
import { SOUND_CREDIT } from "./sound";
import { FOOTAGE } from "./footage";
import { Garden, halo, hop, live, lit, near, Rain, RODNEY, SKY, SPOT, Svg, worldClock } from "./sets";

// Scenes 10 to 13 and the end card: the same place twice, the answer, what she leaves behind, and the lights going out.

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

// 12. What she leaves behind.
/** Rodney at left, looking at where she was; the same with a card beside him; and everybody. */
const GONE: Cam = { x: 1330, y: -215, z: 1.35 }, SHOWN: Cam = { x: 1400, y: -200, z: 1.3 }, ALL: Cam = { x: 1250, y: 345, z: 0.8 };
export const Scene12: React.FC = () => {
  const s = useS(); const { f } = s, c = s.cuts;
  if (f < c[0]) return <Left s={s} />;
  if (f < c[1]) return <IntoSand s={s} />;
  if (f < c[2]) return <Svg><Dig f={f} from={s.beat("brush")} to={s.beat("brushed")} /><Grain /></Svg>;
  if (f < c[3]) return <Glass s={s} />;
  if (f < c[4]) return <InMuseum s={s} />;
  if (f < c[5]) return <TooGlass s={s} />;
  return <PeaSized s={s} />;
};
/** "Does she ever leave anything behind?", to an empty sky. */
const Left: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, sky = SKY.clearing, L = lightOf(sky), ask = s.at("rc_01"), asked = s.end("rc_01"), some = s.at("rc_02");
  const cam = glide(f, [[0, { ...GONE, z: 1.28 }], [some + 20, GONE]]);
  const look: Look = f < ask + 14 ? [1.2, -1.2] : f < asked + 6 ? [0.2, -0.1] : f < some - 2 ? [1.1, -1.3] : [0, 0];
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} cover={1.72} water kid={{ duck: true, wave: 1 }} rodney={<RodneyFelt light={L} sad={0.35 * (1 - ramp(f, some, some + 12))} mood={live(s, "rodney", 2, { look, smile: f < some ? 0.35 : 0.9, brow: f >= some ? 0.9 : undefined })} />} />
      <Grain />
      <Says by={{ rodney: { ...near(cam, RODNEY.x, RODNEY.y, 560, 40), max: 20 } }} />
    </Svg>
  );
};
/** Nobody there. She goes into the sand, a long way off; then the beach is cut like a cake and we see where she went. */
const IntoSand: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, at = s.beat("flash"), cut = s.beat("slice"), cool = s.at("rc_03");
  const cam = glide(f, [[s.cuts[0], { x: 1840, y: 600, z: 0.54 }], [at + 6, { x: 1870, y: 610, z: 0.56 }], [cut + 42, { x: 1770, y: 1375, z: 1.0 }], [cool, { x: 1760, y: 1395, z: 1.05 }]]);
  // white while the light runs, then orange, then out
  const heat = 1 - 0.5 * ramp(f, s.beat("reached"), s.beat("reached") + 44) - 0.5 * ramp(f, cool - 16, cool + 40), sky = lit(SKY.dusk, 0.8 * strikeGlow(f, at));
  return <Svg><Beach f={f} cam={cam} sky={sky} at={at} open={ramp(f, cut, cut + 40)} reach={ramp(f, cut + 14, s.beat("reached"))} heat={heat} night={ramp(f, cool - 8, cool + 34)} /><Grain /></Svg>;
};
/** The glass; and then it is a picture on a card, and Rodney has seen it. */
const Glass: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, small = s.beat("small"), run = s.beat("run"), hands = s.at("rc_05"), k = ramp(f, small, small + 26), sky = SKY.clearing, L = lightOf(sky);
  const picture = <Reveal f={f} up={pop(f, s.beat("lift"), 40)} run={Math.min(1, Math.max(0, (f - run) / 62))} />;
  if (k <= 0) return <Svg>{picture}<Grain /></Svg>;
  const lean = ramp(f, hands - 10, hands + 6), look: Look = f < hands - 4 ? [1.4, 0.1] : f < hands + 14 ? [1.5, 0.3] : f < s.end("rc_05") + 6 ? [0, 0] : [1.4, 0.2];
  return (
    <Svg>
      <Garden f={f} cam={SHOWN} sky={sky} cover={1.72} water rodney={<g transform={`rotate(${7 * lean})`}><RodneyFelt light={L} tie={-4 + (f > hands - 4 && f < hands + 40 ? Math.sin(f / 2) * 12 : 0)} mood={live(s, "rodney", 2, { look, smile: 1, brow: 0.9 })} /></g>} />
      <RevealCard k={k} x={1395} y={600} s={0.5} rot={4}>{picture}</RevealCard>
      <Grain />
      <Says by={{ rodney: { x: 660, y: 190, tx: 672, ty: 470 } }} />
    </Svg>
  );
};
/** Its name; a quiet room; and she goes by outside, as she does. The glass stays. */
const InMuseum: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, from = s.cuts[3], name = s.beat("name"), room = s.beat("room"), go = s.beat("flash2"), stays = s.beat("stays");
  const cam = glide(f, [[from, { x: 1130, y: 352, z: 1.3 }], [room - 14, { x: 1130, y: 350, z: 1.34 }], [room + 34, { x: 960, y: 540, z: 1 }], [go + 10, { x: 965, y: 538, z: 1.02 }], [stays + 26, { x: 1120, y: 500, z: 1.62 }], [s.cuts[4] + 20, { x: 1120, y: 496, z: 1.68 }]]);
  return <Svg><Museum f={f} cam={cam} flash={go} name={room + 4} /><StairBlocks f={f} at={name} text="FULGURITE" x={960 - 4 * 158} y={150} dx={158} dy={0} size={138} every={3} off={room - 18} /><Grain /></Svg>;
};
/** Ember will not be outdone. */
const BOTH: Cam = { x: 800, y: 640, z: 4.6 }, HERS: Cam = { x: 900, y: 640, z: 5 };
const TooGlass: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, from = s.cuts[4], me = s.at("rc_12"), mine = s.end("rc_12"), she = s.at("rc_13"), told = s.end("rc_13"), sky = SKY.clearing, L = lightOf(sky);
  const cam = glide(f, [[from, { ...BOTH, z: 4.3 }], [mine + 6, BOTH], [she + 34, HERS], [s.cuts[5], { ...HERS, z: 5.2 }]]);
  const up = pop(f, me - 16, 24), hold = pop(f, me + 4, 20), ex = 985, ey = HORIZON - 72, bounce = f > me && f < mine + 4 ? Math.abs(Math.sin((f - me) / 5)) * 12 : 0;
  // round and round with her hand; and between two goes, a look at herself in it
  const rubs = f > she + 14 && f < told - 6, a = (f - she) / 3.4, wipe: Look = rubs ? [62 + Math.cos(a) * 24, -58 + Math.sin(a) * 18] : [90, 66], gleam = f < she ? (f - me - 14) / 22 : f < told - 8 ? (f - s.beat("shine")) / 26 : (f - told + 8) / 24;
  const look: Look = f < me + 16 ? [-0.7, -0.2] : f < mine + 2 ? [0, 0] : f < told - 4 ? [1.3, 0.1] : [0, 0], say = s.mouth("ember") * 0.7, proud = f > told - 4;
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} cover={1.72} water kid={{ duck: true, wave: 1 }}
        volcano={{ look: f < me - 6 ? [0.6, 0.1] : [1.4, 0], smile: f < me ? 0.6 : 1, brow: f > me + 8 ? 0.6 : undefined, shut: (f > told - 26 && f < told + 12) || blink(f, 9) }} />
      {up > 0.01 ? <Layer cam={cam} depth={0.5}><clipPath id="isle"><rect x={ex - 200} y={ey - 260} width={600} height={400} /></clipPath><g clipPath="url(#isle)"><g transform={`translate(${ex} ${ey - bounce + 90 * (1 - Math.min(1, up))}) scale(${0.5 * Math.min(1.08, up)})`}>
        <EmberArt id="em" light={L} t={f / 30} mood={{ open: say, look, smile: 1, brow: proud ? 0.4 : -0.1, shut: f > told + 6 && f < told + 14 }} />
        {/* what she has made, and herself in it, the other way round */}
        <g transform={`translate(${74 + 116 * hold} ${70 - 66 * hold}) rotate(${-24 * (1 - hold) + 5 + Math.sin(f / 15) * 2}) scale(${Math.max(0.01, hold) * 1.06})`}>
          <Obsidian gleam={gleam} hot={1 - ramp(f, me + 20, she + 50)}><g opacity={0.95} transform="translate(8 8) scale(-.74 .74)"><circle r={118} fill="#ff8a3a" opacity={0.13} /><circle r={104} fill="none" stroke="#ff9a3c" strokeWidth={9} opacity={0.75} /><CuteFace y={10} gap={41} r={20} blush="#ff5f5f" ink="#ffb648" mood={{ open: say, look: f < mine + 2 ? [0, 0] : [0.6, 0.1], smile: 1 }} mouth={1.5} /></g></Obsidian>
          {[[-84, 74, 1], [wipe[0], wipe[1], 0]].map(([x, y, still], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r={21} fill="#ff9a3c" stroke="#7c3040" strokeWidth={6} /><circle cx={-6} cy={-7} r={6} fill="#ffeaa6" />{!still && rubs ? <><path d="M -46 -26 Q -8 -44 38 -30 Q 54 4 34 36 Q -8 46 -42 32 Q -58 0 -46 -26 Z" fill="#8fd0e8" stroke="#4f93b4" strokeWidth={5} strokeLinejoin="round" /><path d="M -30 -14 Q -6 -24 24 -16 M -34 8 Q -4 0 32 8 M -24 24 Q 0 18 22 22" stroke="#d8f2fb" strokeWidth={5} strokeLinecap="round" fill="none" /></> : null}</g>)}
        </g>
      </g></g></Layer> : null}
      <Grain />
      <Says by={{ ember: near(cam, ex, ey, -150, -330, 0.5) }} />
    </Svg>
  );
};
/** The garden again, all of them; and in a round window over it, how to make one yourself. */
const PeaSized: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, knob = s.beat("knob"), sky = SKY.clearing, L = lightOf(sky), us = f < knob - 12;
  return (
    <Svg>
      <Garden f={f} cam={glide(f, [[s.cuts[5], ALL], [knob + 10, { ...ALL, z: 0.83 }]])} sky={sky} cover={1.72} water kid={{ duck: true, wave: 1 }} volcano={{ look: us ? [0, 0] : [0.8, -0.4], shut: blink(f, 9) }} rodney={<RodneyFelt light={L} mood={{ look: us ? [0, 0] : [0, 1.2], smile: 1, shut: blink(f, 2) }} />}>
        <RockIs x={SPOT.rock} light={L} mood={{ look: us ? [0, 0] : [0.4, -1], smile: 0.2, shut: blink(f, 5) }} />
        <DripPail x={SPOT.bucket} light={L} f={f} mood={{ look: us ? [0, 0] : [-0.9, -0.8], shut: blink(f, 3) }} />
      </Garden>
      {f >= knob ? <><rect width={1920} height={1080} fill="#2a2360" opacity={0.42 * ramp(f, knob, knob + 14)} /><Doorknob f={f} from={knob} reach={s.beat("reach")} snap={s.beat("snap")} bow={s.beat("bow")} /></> : null}
      <Grain />
    </Svg>
  );
};

// 13. One more big one, and all the lights.
/** The house, the hill and what is behind it; then the house. */
const HILL: Cam = { x: 1400, y: 470, z: 0.7 }, HOUSE: Cam = { x: 500, y: 705, z: 1.6 };
/** Six frames of light inside the cloud, and nobody sees where it goes. */
const SIX = [0.75, 1, 0.9, 0.7, 0.5, 0.25];
export const Scene13: React.FC = () => {
  const s = useS(); const { f } = s, [inn, out] = s.cuts;
  if (f >= out) return <OneLight s={s} />;
  if (f >= inn) return <Inside s={s} />;
  const gather = s.beat("gather"), big = s.beat("flashBig"), dark = s.beat("dark"), t = f - big;
  // the storm: up out of nowhere, hardest as it strikes, and spent by the time the lights are out
  const up = ramp(f, gather, big - 12), blow = ramp(f, gather + 14, big - 22) * (1 - 0.75 * ramp(f, big + 40, dark + 60)), glow = strikeGlow(f, big), inside = t >= 0 && t < 6 ? SIX[t] : 0;
  const sky = lit(mixSky(mixSky(SKY.dusk, mixSky(SKY.storm, SKY.dark, 0.45), up), SKY.dark, 0.8 * ramp(f, dark - 6, dark + 30)), 0.7 * glow), L = lightOf(sky);
  const cam = f < big + 8 ? glide(f, [[0, { ...HILL, x: 1440 }], [big + 8, HILL]]) : glide(f, [[big + 8, HILL], [big + 40, HOUSE], [inn + 20, { ...HOUSE, z: 1.68 }]]);
  // the power: two dips, everywhere at once; back, and holding; then nothing, everywhere at once
  const dip = (a: number, n: number) => 0.88 * ramp(t, a, a + 2) * (1 - ramp(t, a + n, a + n + 3)), power = f >= dark ? 1 - ramp(f, dark, dark + 2) : Math.max(0, 1 - dip(4, 4) - dip(34, 6));
  // Boom: nearly over the hill; then up from behind it, as big as he gets
  const [px, py] = fromScreen(HILL, 1500, 652, SKY_DEPTH), leaving = (1 - ramp(f, gather, gather + 30)), jump = f >= big ? pop(f, big - 4, 16) * (1 - ramp(f, dark - 20, dark + 10)) : 0, roar = f >= big ? Math.max(0, 1 - Math.max(0, t - 22) / 26) : 0;
  const to: Look = f < gather + 10 ? [0.6, -0.4] : f < big + 34 ? [1.5, -0.8] : [-1.4, -0.3], hair = Math.sin(f / 2.2);
  return (
    <Svg>
      {blowing(<Garden f={f} cam={cam} sky={{ ...sky, win: 0 }} cover={2} water windows={[power, power, power, power]} kid={{ duck: true, wave: f > big ? 0 : Math.sin(f / 9) * 0.6 }}
        inSky={<>
          <g transform={`translate(${px} ${py})`}><StormPile f={f} sky={sky} up={up * (1 - 0.35 * ramp(f, dark, inn))} glow={Math.max(inside, 0.4 * glow)} /></g>
          {leaving > 0.01 ? <g transform={`translate(${px - 170 + f * 1.4} ${py - 215 + f * 1.5}) scale(.5)`} opacity={0.92 * leaving}><BoomArt id="bm" light={L} t={f / 30} distance={0.95} walking={1} voice={0.1} mood={{ look: [1, -0.1], smile: 1, shut: blink(f, 2) }} /></g> : null}
          {jump > 0.01 ? <g transform={`translate(${px - 20 + Math.sin(f * 1.3) * 5 * roar} ${py - 20 - 190 * jump}) scale(${1.5 * jump})`}><BoomArt id="bg" light={L} t={f / 30} distance={0.35} voice={roar} mood={{ look: t < 34 ? [-0.3, 0] : [-1.4, 0.6], open: 0.95 * roar, smile: t < 40 ? 1 : 0.1, brow: 0.7, shut: false }} /></g> : null}
        </>}
        rodney={<RodneyFelt light={L} tie={-4 - blow * 74 + hair * 12 * blow} mood={{ look: f > big ? [-1.4, 1.3] : [1.4, 0.3], smile: 0.8 - 0.7 * up, brow: up > 0.4 ? 0.8 : undefined, shut: blink(f, 2) && f < big }} />}>
        {/* with the light gone the window is only dark glass: no kid, no duck */}
        <rect x={SPOT.house + 66 * 0.7} y={822 - 100 * 0.7} width={92 * 0.7} height={92 * 0.7} rx={11} fill="#14153c" opacity={0.8 * (1 - power)} />
        <Gale f={f} sky={sky} blow={blow} />
        <RockIs x={SPOT.rock} light={L} mood={{ look: to, smile: 0, shut: blink(f, 5) && f < big }} />
        <DripPail x={SPOT.bucket} light={L} f={f} mood={{ look: to, smile: 1 - 0.8 * up, brow: up > 0.4 ? 0.7 : undefined, shut: blink(f, 3) && f < big }} />
      </Garden>, L, f, blow)}
      <g transform={`rotate(${13 * blow} 960 540) translate(960 540) scale(1.3) translate(-960 -540)`}><Rain f={f} amount={1.5 * ramp(f, gather + 36, big - 6) * (1 - 0.7 * ramp(f, dark, inn))} /></g>
      <Grain />
    </Svg>
  );
};
/** From behind the kid, in the dark: a step, a stop, a feel. A step, a stop, a feel. */
const Inside: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, walk = s.beat("walk"), second = s.beat("second"), each = s.beat("each"), door = s.beat("door"), squeak = s.beat("squeak"), flash = s.beat("flash"), strike = strikeGlow(f, flash), L = { ...lightOf(SKY.dark), k: 0.9 };
  const legs = STEPS.length - 1, start = (j: number) => (j === 0 ? walk : second + (j - 1) * each);
  let i = 0; while (i < legs - 1 && f >= start(i + 1)) i++;
  // as she did it: eight quick frames, and a dead stop. Then both hands ask.
  const n = f - start(i), k = n <= 0 ? 0 : 1 - Math.pow(1 - Math.min(1, n / 9), 2), moving = n > 0 && n < 9, stood = Math.min(n - 11, start(i + 1) - f), feel = f < walk ? ramp(f, s.cuts[0] + 16, s.cuts[0] + 28) * (1 - ramp(f, walk - 10, walk)) : i === legs - 1 ? ramp(n, 9, 14) * 0.4 : ramp(stood, 0, 4);
  const [a, b] = [STEPS[i], STEPS[i + 1]], u = a[0] + (b[0] - a[0]) * k, v = a[1] + (b[1] - a[1]) * k, p = onFloor(u, v), side = Math.sign(b[0] - a[0]), size = 1.3 * p.s;
  const fright = f >= squeak && f < squeak + 14 ? Math.sin(((f - squeak) / 14) * Math.PI) : 0, open = ramp(f, door, door + 26), grope = Math.sin(f / 3.4) * 24 * feel, reach = (q: number) => (moving || feel > 0.05) && side === q && f >= walk ? 22 * Math.max(feel, moving ? 1 : 0) : 0;
  const out = moving ? Math.sin((n / 9) * Math.PI) : 0, duck = onFloor(0.55, 0.4);
  const kid = (
    <g transform={`translate(${p.x} ${p.y - out * 16 * p.s - fright * 46 * p.s}) rotate(${side * (moving ? 7 : 0) + Math.sin(f / 6.8) * 2.2 * feel}) scale(${size * (1 - 0.03 * out)} ${size * (1 + 0.04 * fright)}) translate(0 -170)`}>
      <KidMoves id="k" f={f} light={L} fingers lift={out * side} left={{ x: -132 - reach(-1), y: -6 + grope - fright * 60, bend: 14 }} right={{ x: 132 + reach(1), y: -6 - grope - fright * 60, bend: 14 }} />
    </g>
  );
  return (
    <Svg>
      <DarkRoom door={open} flash={strike}
        floor={<><Footprints i={i} k={k} glow={Math.max(0.6 * open, strike)} /><ellipse cx={p.x} cy={p.y} rx={96 * p.s} ry={20 * p.s} fill="#0c0d2c" opacity={0.5} /></>}
        // what is out there, far away: do not open the what?
        out={<Strike id="k" f={f} at={flash} way={zigzag(onFloor(STEPS[6][0], 1.12).x - 52, onFloor(0, 1.12).y - 286, 150)} w={4} />}
        things={[[v, kid], [0.4, <g key="duck" transform={`scale(1.25)`} style={{ transformOrigin: `${duck.x}px ${duck.y}px` }}><SqueakyDuck f={f} at={squeak} x={duck.x} y={duck.y - 24} /></g>]]} />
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

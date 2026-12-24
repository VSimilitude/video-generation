import React from "react";
import { KidArt, RockArt, SunnyArt, VolcanoArt } from "../../lib/cute/cast";
import { Grain, groundY, SKY_DEPTH, Stand } from "../../lib/cute/lawn";
import { blink, Layer, lightOf, mixSky, pop, ramp, rnd, track, type Cam } from "../../lib/cute/stage";
import { Letters } from "../moon/props";
import { Bird, bump, during, eyes, FarShore, Lids, RodneySays, SHORE_DEPTH, ringing, stretch, wobble, lineOf } from "./act12props";
import { RodneyArt, type Pt } from "./cast";
import { BoomArt } from "./castMore";
import { Says, useS, type S } from "./engine";
import { Strike, strikeGlow, zigzag } from "./flash";
import { breath, fighting, Sleeper, Snore, Z, Zzz } from "./sleep";
import { breathe, Garden, GardenHouse, hop, live, lit, mix, near, Rain, RODNEY, SKY, SPOT, Svg, TimeCard } from "./sets";

// Scenes 1 to 3: the dark bay, the shed and Rodney, the storm coming in. Staging in script.md.

/** Who is in the garden most of the time. */
export const Rock: React.FC<{ s: S; L: ReturnType<typeof lightOf>; look?: [number, number] }> = ({ s, L, look = [0.3, -0.2] }) => (
  <Stand x={SPOT.rock} foot={98} s={1.05} dy={80} w={140}><RockArt id="r" light={L} mood={live(s, "rock", 5, { look, smile: 0 })} /></Stand>
);
export const Rodney: React.FC<{ s: S; L: ReturnType<typeof lightOf>; look?: [number, number]; tie?: number; brow?: number; smile?: number }> = ({ s, L, look = [0, 0.3], tie = -4, brow, smile = 0.8 }) => <RodneyArt id="ro" light={L} tie={tie} mood={live(s, "rodney", 2, { look, brow, smile })} />;

/** The bay at night: the garden from further back, with nobody in it. */
const BAY: Cam = { x: 620, y: 470, z: 0.92 };
/** How far away he is when he comes three counts after her. */
const FAR_OFF = 0.86;

/** Where his feet are on the far shore, in the sea's units, and the height of his face. */
const FEET = 752, HEAD = FEET - 230;
/** Boom far off: on the shore, whole, in front of sea and cloud; `up` stretches him upwards from his feet. */
const Shore: React.FC<React.PropsWithChildren<{ cam: Cam; x: number; size: number; up?: number; L: ReturnType<typeof lightOf> }>> = ({ cam, x, size, up = 0, L, children }) => (
  <FarShore cam={cam}><ellipse cx={x} cy={FEET + 2} rx={165 * size} ry={13} fill={L.shade} opacity={0.45} /><g transform={`translate(${x} ${FEET}) scale(${size * (1 + up * 0.5)} ${size * (1 + up)}) translate(0 -238)`}>{children}</g></FarShore>
);
/** The house stands nearer than he does: once more, over him. */
const HouseAgain: React.FC<{ L: ReturnType<typeof lightOf>; on: number; door?: number; kid?: { duck?: boolean; wave?: number }; weather?: number }> = ({ L, on, ...rest }) => <g transform={`translate(${SPOT.house} 822) scale(.7)`}><GardenHouse light={L} on={[on, on, on, on]} {...rest} /></g>;

// 1. The dark bay.
export const Scene1: React.FC = () => {
  const s = useS(); const { f } = s;
  const a = s.beat("flash"), b = s.beat("flash2"), sky = lit(SKY.bay, strikeGlow(f, a) + 0.7 * strikeGlow(f, b)), L = lightOf(sky);
  // we blink at exactly the wrong moment, and again when we are told
  const told = s.end("co_02"), lids = Math.max(ramp(f, a + 3, a + 9) * (1 - ramp(f, a + 11, a + 21)), 0.5 * during(f, told + 3, told + 21, 9));
  // three counts after her he walks in along the far shore, stops, and says so; then he goes after her until she is gone again
  const from = a + 12, here = s.at("co_03") - 3, off = s.end("co_03") + 6, stop = b + 16, go = Math.max(0, Math.min(f, stop) - off);
  const x = -430 + 670 * Math.pow(Math.min(1, Math.max(0, (f - from) / (here - from))), 0.86) + go * 4.35 - Math.max(0, Math.min(f, stop) - (stop - 14)) * 2;
  const walking = ramp(f, from, from + 4) * (1 - ramp(f, here - 8, here)) + ramp(f, off, off + 8) * (1 - ramp(f, stop - 10, stop + 4));
  const hear = s.end("co_07"), ask = s.at("co_07"), small = (0.75 * ramp(f, ask - 24, ask - 4) + 0.25 * ramp(f, hear + 4, hear + 34)) * (1 - 0.5 * ramp(f, s.at("co_10"), s.at("co_10") + 14)), v = ringing(s, "boom") * (f > ask - 10 ? 0.4 : 1);
  const push = ramp(f, s.at("co_06"), s.at("co_07") + 10) * (1 - ramp(f, s.at("co_11"), s.dur)), big = 0.09 * bump(f, here, 34), size = 0.94 * (1 + 0.07 * push);
  const look = eyes(f, [[0, 0.8, 0.1], [here - 4, 0, 0], [s.at("co_04") + 6, 0.2, 0.3], [s.at("co_05") - 12, 1, -0.1], [b + 8, 1.2, 0.3], [stop + 26, 0.4, 0.5], [s.at("co_06") + 10, 0, 0.1], [hear + 8, 0.2, 1], [s.at("co_08"), 0, 0.2], [s.at("co_08") + 44, 0.9, 0.1], [s.end("co_08") + 4, 0.1, 0.9], [s.at("co_09") + 12, 0, -0.1]]);
  const sad = f > stop + 20 && f < s.at("co_09") + 16;
  const vol = eyes(f, [[0, -0.5, -0.9], [a + 26, 0, 0.4], [from + 40, -1, -0.3], [s.at("co_04") + 40, 0, -0.9], [s.at("co_05"), 1, -0.7], [b + 40, 0.9, -0.6]]);
  const cam = { ...BAY, y: BAY.y - 30 * ramp(f, 0, 160) };
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} cover={0.96} pole={false} volcano={{ look: vol, shut: f < a + 22 ? false : blink(f, 4), smile: 0.4 }}
        inSky={<>
          <Strike id="k1" f={f} at={a} way={zigzag(300, 330, 370)} w={7} /><Strike id="k2" f={f} at={b} way={zigzag(1600, 440, 250)} w={4} />
        </>}>
        {f > from ? <Shore cam={cam} x={x} size={size} up={big} L={L}><BoomArt id="bm" light={L} t={f / 30} distance={FAR_OFF} walking={walking} voice={v} hush={0.88 * small} mood={{ ...live(s, "boom", 2, { look, frown: f > s.at("co_07") - 6 && f < s.end("co_08") + 8, smile: sad ? -0.35 : 0.8, brow: sad || f > ask - 20 ? 0.9 : 0.15 }) }} /></Shore> : null}
        {f > from ? <HouseAgain L={L} on={sky.win} /> : null}
      </Garden>
      <Rain f={f} amount={0.22} cam={cam} />
      <Lids k={lids} />
      <Grain />
      <Says by={{ boom: near(cam, x, HEAD, 500, -120, SHORE_DEPTH), co_05: near(cam, x, HEAD, -540, -130, SHORE_DEPTH, { max: 18 }), co_07: near(cam, x, HEAD, -590, -130, SHORE_DEPTH), co_08: near(cam, x, HEAD, -580, -110, SHORE_DEPTH, { max: 21 }), co_10: near(cam, x, HEAD, -580, -120, SHORE_DEPTH, { max: 18 }) }} />
    </Svg>
  );
};
export const Title: React.FC = () => {
  const { f } = useS();
  const cam: Cam = { ...BAY, y: 440 - ramp(f, 0, 44) * 230 }, L = lightOf(SKY.bay);
  return (
    <Svg>
      <Garden f={f + 991} cam={cam} sky={SKY.bay} cover={0.96} pole={false} volcano={{ look: [0.9, -0.4], smile: 0.5 }}>
        {f < 44 ? <g opacity={1 - ramp(f, 0, 44)}><Shore cam={cam} x={978 + Math.max(0, f - 10) * 4.6} size={0.94} L={L}><BoomArt id="bm" light={L} t={(f + 991) / 30} distance={FAR_OFF} walking={ramp(f, 8, 16)} mood={{ look: [1, 0], smile: 0.8 }} /></Shore></g> : null}
      </Garden>
      <Rain f={f + 991} amount={0.22} cam={cam} />
      <Letters f={f} at={8} text="One Question" x={960} y={400} size={176} fill="#ffd45e" />
      <Letters f={f} at={30} text="for Flash" x={960} y={590} size={134} />
      <Grain />
    </Svg>
  );
};
export const Morning: React.FC = () => { const { f } = useS(); return <Svg><TimeCard f={f} text="The next morning" /><Grain /></Svg>; };

// 2. The shed, and what is new.

/** While we are close, the pole is this much longer than it looks from across the garden. */
const EXTRA = 2100;
const TOP2 = { x: 1240, y: -190 - EXTRA, z: 1.35, e: EXTRA }, FOOT = { x: 1060, y: 770, z: 1.35 }, TALL = { x: 1180, y: 292, z: 0.735, e: 0 };
/** The one place in the film where the pole stretches: the piece that is not in the set. */
const MorePole: React.FC<{ e: number }> = ({ e }) => (e < 2 ? null : (
  <g>
    <rect x={SPOT.pole - 8} y={-180 - e} width={16} height={e + 6} fill="url(#Gpole)" />
    {Array.from({ length: Math.floor((e - 40) / 270) }, (_, i) => <path key={i} d={`M ${SPOT.pole - 13} ${-230 - i * 270} h 26`} stroke="#767fae" strokeWidth={12} strokeLinecap="round" />)}
  </g>
));
const WISPS: [number, number, number][] = [[760, -420, 1], [1560, -760, 1.3], [820, -1330, 1.2], [1530, -1640, 0.9], [900, -1960, 1]];

export const Scene2: React.FC = () => {
  const s = useS(), { f } = s;
  return f >= s.cuts[2] && f < s.cuts[3] ? <Speech s={s} /> : <Shed s={s} />;
};
const Shed: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s;
  const sky = SKY.morning, L = lightOf(sky), c = s.beat("climb"), birdAt = (e: number) => 96 - e * 0.5;
  const hand = s.end("a1_06"), no = s.at("a1_07"), no2 = s.end("a1_07"), nine = s.at("a1_09a"), go = s.at("a1_11"), five = s.at("a1_05");
  const self0 = no2 + 112;
  const bucket = f >= s.cuts[0] && f < s.cuts[1];
  const cam: Cam & { e: number } = bucket ? { x: SPOT.shed - 6 + (f - s.cuts[0]) * 0.12, y: 862, z: 3 + (f - s.cuts[0]) * 0.004, e: 0 } : track(f, [
    [s.at("a1_02") + 24, { x: 980, y: 560, z: 1, e: EXTRA }], [s.at("a1_03") + 34, { x: 1290, y: 690, z: 1.35, e: EXTRA }], [c - 2, { x: 1200, y: 740, z: 1.35, e: EXTRA }],
    // up; the bird; up; straight past him; nothing there; back
    [c + 56, { x: 1210, y: birdAt(EXTRA) - 40, z: 1.35, e: EXTRA }], [c + 74, { x: 1210, y: birdAt(EXTRA) - 60, z: 1.35, e: EXTRA }], [c + 142, { ...TOP2, y: TOP2.y - 830 }], [c + 172, { ...TOP2, y: TOP2.y - 842 }], [c + 196, TOP2],
    [s.cuts[0], TOP2], [s.cuts[0] + 1, TALL], [five + 156, TALL], [five + 186, TOP2], [hand + 10, TOP2], [no - 5, { ...FOOT, e: EXTRA }], [no2 + 16, { ...FOOT, e: EXTRA }], [no2 + 74, TOP2], [self0, TOP2], [self0 + 16, { ...TOP2, y: TOP2.y + 230 }], [self0 + 22, { ...TOP2, y: TOP2.y + 230 }], [s.at("a1_08") - 4, TOP2],
    // the speech is a picture of its own; we come back when it is over
    [s.cuts[2], TOP2], [s.cuts[2] + 1, { x: 1000, y: -70, z: 1.2, e: 0 }]]);
  const e = cam.e, ry = RODNEY.y - e;
  // Rodney
  const past = c + 118, back = c + 196, line = s.at("a1_04"), self = no2 + 114;
  const look = eyes(f, [[0, 0, 0.3], [past, 0, 1], [past + 14, 0, -1.4], [back - 6, 0, -0.3], [back + 6, 0, 0.1], [line + 98, 0.4, 0.9], [line + 160, 0.2, 1.1], [line + 190, 0, 0.1], [five + 10, 0, 0.2], [five + 100, 0.1, 1.2], [five + 160, 0, 0.1], [s.at("a1_06") + 2, -1, -0.8], [s.at("a1_06") + 56, 0, 0],
    [hand + 6, 0.1, 1.2], [no2 + 78, -1.4, 0.1], [no2 + 96, 1.4, 0.1], [self, 0, 1.8], [s.at("a1_08") - 5, 0, 0], [nine - 6, -0.9, -0.7], [nine + 40, 0, 0], [go + 30, 0, 0], [go + 120, -1, -0.8], [go + 200, 0, 0.1]]);
  const nod = bump(f, line + 2, 22) + bump(f, nine + 40, 24) + 0.5 * bump(f, line + 168, 18) + 0.4 * bump(f, s.at("a1_08") + 4, 14) + 1.3 * during(f, self, s.at("a1_08") - 8, 9);
  const shake = bump(f, s.at("a1_06") + 60, 12) + bump(f, s.at("a1_06") + 72, 12), proud = during(f, five + 178, s.at("a1_06"), 10), lean = Math.sin(f / 23) * 1.5 + shake * 6 + (look[0] < -1.2 ? -5 : look[0] > 1.2 ? 5 : 0);
  const dreamy = f > s.at("a1_06") && f < s.at("a1_06") + 50;
  const rodney = (
    <g transform={`translate(${RODNEY.x} ${ry}) scale(${RODNEY.s})`}>
      <g transform={`translate(0 ${100 + nod * 9 - proud * 7}) rotate(${lean}) scale(${1 + nod * 0.03} ${1 - nod * 0.06 + proud * 0.05}) translate(0 -100)`}>
        <RodneyArt id="ro" light={L} tie={-4 + wobble(f, back, 26) * 16 + lean * 0.8} mood={live(s, "rodney", 2, { look, smile: f > no - 10 && f < nine ? 0 : 0.9, brow: f > past && f < back ? 0.8 : f > no - 10 && f < nine - 8 ? (f > self ? -0.1 : 0.7) : dreamy ? 0.7 : f > go ? 0.6 : 0.3 })} />
      </g>
    </g>
  );
  // the bird sees us go by four times
  const by = birdAt(e), first = c + 50;
  const shock = Math.max(during(f, first, c + 96, 5), 0.5 * during(f, hand + 22, hand + 54, 6));
  const birdLook = eyes(f, [[0, -0.6, 0.4], [first, 0, 0], [c + 78, 0, -1.4], [c + 200, 0, -0.5], [hand + 24, 0, -1], [hand + 36, 0, 1.4], [no2 + 30, 0, 1], [no2 + 46, 0, -1.4], [nine, 0, 0.2], [go, 0.2, -1]]);
  const rockLook = eyes(f, [[0, -0.5, -0.6], [s.at("a1_01") + 14, -0.7, -0.7], [s.at("a1_02") + 20, 0, 0.1], [s.at("a1_03") + 40, 0.9, -0.4], [no - 12, 0.6, -1.3], [no2 + 6, 0.6, -1.3]]);
  const shout = Math.max(during(f, s.at("a1_01"), s.end("a1_01"), 5), during(f, s.at("a1_02"), s.end("a1_02"), 5));
  const up = ramp(f, 0, 30), sun: Pt = [470, 690 - up * 270 - bump(f, s.at("a1_01"), 20) * 34];
  const bead = ramp(f, five + 92, five + 146, 0, 1), foot = groundY(SPOT.pole) + 62;
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} bucket="in" shedOpen={ramp(f, line + 30, line + 60)} glint={{ x: 470, k: 0.4 }} volcano={{ smile: 0.6, shut: blink(f, 4), look: f < 120 ? [-1, -0.4] : [0.6, -0.8] }}
        inSky={<g transform={`translate(${sun[0]} ${sun[1]}) scale(${1.05 + shout * 0.1})`}><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.7} mood={{ ...live(s, "sunny", 6, { look: f < s.end("a1_02") ? [0.2, 0.1] : [0.8, -0.3], smile: 1 }) }} /></g>}>
        {e > 60 ? WISPS.map(([x, y, k], i) => <path key={i} transform={`translate(${x + f * 0.25 * k} ${y}) scale(${k})`} d="M -120 0 q 26 -44 74 -26 q 34 -40 78 -10 q 52 -18 66 36 Z" fill="#fff" opacity={0.75} />) : null}
        {/* the only thing up there */}
        {e > 60 ? <path transform={`translate(${1330 - f * 0.2} ${TOP2.y - 800}) scale(.42)`} d="M -120 0 q 26 -44 74 -26 q 34 -40 78 -10 q 52 -18 66 36 Z" fill="#fff" opacity={0.85} /> : null}
        <MorePole e={e} />
        {/* what he is for: it comes down him and goes into the ground */}
        {bead > 0 && f < five + 176 ? <g><path d={`M ${SPOT.pole} ${SPOT.tip[1] + 150} V ${SPOT.tip[1] + 150 + (foot - SPOT.tip[1] - 150) * bead}`} stroke="#fff3b8" strokeWidth={13} strokeLinecap="round" opacity={0.85 * (1 - ramp(f, five + 148, five + 174))} />
          {bead < 1 ? <circle cx={SPOT.pole} cy={SPOT.tip[1] + 150 + (foot - SPOT.tip[1] - 150) * bead} r={22} fill="#fffbe0" stroke="#ffd45e" strokeWidth={8} /> : null}
          {[0, 1, 2].map((i) => { const k = ramp(f, five + 142 + i * 6, five + 168 + i * 6); return k > 0 && k < 1 ? <ellipse key={i} cx={SPOT.pole} cy={foot + 6} rx={30 + k * 190} ry={8 + k * 34} fill="none" stroke="#ffe9a0" strokeWidth={9 * (1 - k)} /> : null; })}</g> : null}
        <g transform={`translate(${SPOT.pole + 2} ${by - 7})`}><path d="M -24 6 H 24" stroke="#767fae" strokeWidth={12} strokeLinecap="round" /><Bird id="bird" light={L} look={birdLook} shock={shock} shut={blink(f, 3) && shock < 0.1} /></g>
        {rodney}
        <Stand x={SPOT.rock} foot={98} s={1.05} dy={80} w={140}><RockArt id="r" light={L} mood={{ ...live(s, "rock", 5, { look: rockLook, smile: 0, shut: shout > 0.3 ? true : undefined })}} /></Stand>
        {bucket ? <g>
          <g filter="url(#Lb5)"><path d={`M ${SPOT.shed - 50} 800 L ${SPOT.shed + 6} 796 L ${SPOT.shed + 50} 958 L ${SPOT.shed - 34} 964 Z`} fill="#fff3c4" opacity={0.42} /><ellipse cx={SPOT.shed + 6} cy={966} rx={62} ry={9} fill="#fff3c4" opacity={0.5} /></g>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={SPOT.shed - 44 + rnd(i, 1) * 90 + Math.sin(f / 22 + i) * 7} cy={790 + ((rnd(i, 2) * 150 + f * 0.25) % 150)} r={1.6 + rnd(i, 3) * 1.8} fill="#fff8d8" opacity={0.85} />)}
          {[[-26, 846, 0], [44, 868, 12]].map(([x, y, d]) => { const k = bump(f, s.cuts[0] + 22 + d, 26); return <path key={x} transform={`translate(${SPOT.shed + x} ${y}) scale(${k}) rotate(${k * 40})`} d="M 0 -17 Q 2 -2 17 0 Q 2 2 0 17 Q -2 2 -17 0 Q -2 -2 0 -17 Z" fill="#fffef0" />; })}
        </g> : null}
      </Garden>
      <Grain />
      <Says by={{ sunny: { ...near(cam, sun[0], sun[1] + 30, 560, -170, SKY_DEPTH), size: 60 }, rodney: near(cam, RODNEY.x, ry, 510, -220, 1, { max: 24 }), a1_09a: near(cam, RODNEY.x, ry, 480, -130, 1, { max: 23 }), a1_11: { ...near(cam, RODNEY.x, ry, 0, 0), x: 1610, y: 262, max: 17 }, rock: near(cam, SPOT.rock, 880, 60, -290) }} />
    </Svg>
  );
};

/** The pole is shorter in this one picture, and the bird and the volcano bigger, so that five faces can be read on a phone. */
/** The speech starts at the top of the long pole, on the picture the scene before leaves off with, and slides down it with him. */
const HIGH = EXTRA + 431, ATOP = { x: 1256.7, y: TOP2.y, z: TOP2.z * RODNEY.s, e: HIGH };
const STAGE = { rodney: [1190, 236] as Pt, bird: 572, sunny: [400, 268] as Pt, volcano: 1.5 };
/** Eyelids by the frame: [frame, how shut]. */
const lidsOf = (f: number, keys: [number, number][]) => track(f, keys.map(([at, k]): [number, { k: number }] => [at, { k }])).k;
/** Rodney practises, all of it. They go one by one, each on a line of their own, and he sees none of it. */
const Speech: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s;
  const nine = s.at("a1_09a"), b = s.at("a1_09b"), c = s.at("a1_09c"), d = s.at("a1_09d"), last = s.at("a1_09e"), quiet = s.end("a1_09e"), small = s.at("a1_10"), after = s.end("a1_10"), go = s.at("a1_11") + 5;
  const awake = f >= go, wake = (k: number) => k * (1 - ramp(f, go, go + 3)), jump = (h: number, i: number) => hop(f, go + i * 2, h, 15);
  // heavy, a slow blink, a fight, gone; the bird, Rock, Sunny, the volcano
  const bird = wake(lidsOf(f, [[b + 2, 0], [b + 22, 0.55], [b + 34, 1], [b + 42, 1], [b + 52, 0.5], [b + 58, 0.5], [b + 63, 0], [b + 78, 0.1], [b + 98, 0.72], [b + 108, 1]]));
  const rock = wake(lidsOf(f, [[c - 14, 0], [c + 12, 0.5], [c + 24, 1], [c + 34, 1], [c + 44, 0.55], [c + 50, 0.55], [c + 55, 0.05], [c + 66, 0.1], [c + 84, 0.75], [c + 94, 1]]));
  const sunny = wake(lidsOf(f, [[d - 12, 0], [d + 14, 0.5], [d + 28, 0.62], [d + 42, 1], [d + 96, 1], [d + 100, 0], [d + 130, 0], [d + 152, 0.6], [d + 160, 0.35], [d + 176, 1]]));
  const volcano = wake(lidsOf(f, [[last - 46, 0], [last - 32, 0.5], [last - 25, 1], [last - 19, 1], [last - 12, 0.5], [last - 8, 0], [last + 2, 0.1], [last + 12, 0.8], [last + 22, 1]]));
  // he nods, sinks, is up again wide awake, and sinks for good; the morning goes with him
  const sink = wake(ramp(f, d + 34, d + 92) * (1 - ramp(f, d + 96, d + 106)) + ramp(f, d + 164, d + 226)), jerk = wobble(f, d + 98, 30);
  const sky = mixSky(SKY.morning, { ...SKY.dusk, stars: 0, win: 0, lx: SKY.morning.lx, ly: SKY.morning.ly }, 0.62 * sink), L = lightOf(sky);
  const cam = track(f, [[nine + 22, ATOP], [b - 8, { x: 960, y: 540, z: 1, e: 0 }], [b + 24, { x: 1080, y: 510, z: 1.13, e: 0 }], [c - 14, { x: 1080, y: 512, z: 1.14, e: 0 }], [c + 14, { x: 985, y: 590, z: 1.14, e: 0 }], [d - 16, { x: 985, y: 592, z: 1.15, e: 0 }], [d + 16, { x: 890, y: 505, z: 1.08, e: 0 }], [last - 78, { x: 890, y: 505, z: 1.09, e: 0 }], [last - 50, { x: 890, y: 545, z: 1.13, e: 0 }], [quiet - 8, { x: 890, y: 545, z: 1.14, e: 0 }], [quiet + 26, { x: 960, y: 540, z: 1, e: 0 }], [go - 1, { x: 960, y: 540, z: 1, e: 0 }], [go + 30, { x: 990, y: 500, z: 1.06, e: 0 }]]); const e = cam.e;
  // Rodney, delighted: a nod for every fact, a pause for the good ones, and at the end he waits for the applause
  const rx = STAGE.rodney[0], ry = STAGE.rodney[1] - e, by = STAGE.bird - e * 0.5, say = s.mouth("rodney");
  const beats = [b + 34, b + 96, c + 14, c + 62, d + 8, d + 52, d + 108, d + 156, last + 12, last + 58], nod = beats.reduce((a, at) => a + bump(f, at, 18), 0) + 1.5 * bump(f, quiet + 6, 26);
  const proud = Math.max(during(f, c - 24, c - 2, 6), during(f, d - 30, d - 4, 6), during(f, last - 34, last - 6, 6), during(f, quiet + 32, quiet + 56, 6)), listen = during(f, quiet + 56, small - 3, 7), doubt = f > small - 8 && !awake;
  const at = after + 34, zx = 1010 + Math.sin((f - after) / 13) * 16, zy = 690 - (f - after + 14) * 8.4, pass = f > after + 18 && f < after + 74 && !awake;
  const look = eyes(f, [[0, 0, -0.1], [b + 30, 0.6, -0.3], [b + 88, 0, 0], [c + 10, -0.5, -0.6], [c + 58, 0.3, -0.1], [d, 0.8, -0.3], [d + 50, 0, 0], [d + 104, -0.4, -0.7], [d + 150, 0.5, -0.2], [last + 2, 0, 0], [quiet + 58, 1.1, 0], [quiet + 70, 0, 0], [small - 8, 0, 0.7], [after + 18, -1.2, 1.2], [at, -1.3, 0], [at + 14, -0.9, -1.2], [after + 74, 0, 0]]);
  const tilt = Math.sin(f / 19) * 2.5 * (doubt ? 0.3 : 1) + listen * 11 + wobble(f, go, 20) * 6;
  // who is still up watches the one who is going
  const rl = eyes(f, [[0, 0.8, -1.3], [b + 60, 0.8, -0.9], [c - 6, 0, 0], [go, 0.6, -1.2]]), sl = eyes(f, [[0, 1.1, 0], [b + 40, 1.1, 0.4], [c + 30, 0.9, 1], [d - 8, 0.6, 0.2], [d + 100, 0, 0], [d + 122, 0.9, 0.2], [go, 0.9, 0]]), vl = eyes(f, [[0, 0.9, -0.9], [b + 50, 0.9, -0.3], [c + 30, 0.9, 0.5], [d + 30, -1, -0.8], [last - 78, 0, 0.1], [last - 10, 0.6, -0.8], [go, 0.8, -0.9]]), bl = eyes(f, [[0, 0, -1.4], [b - 4, 0, 0], [b + 62, 0.2, -1.4], [go, 0, -1.4]]);
  const deep = breath(f - c, 84), quick = breath(f - b, 46), warm = breath(f - d, 66), huge = breath(f - last + 40, 104);
  const bs = bird > 0.9 ? 1 : 0, bt = ramp(f, b + 98, b + 116) * (awake ? 1 - ramp(f, go, go + 4) : 1), rt = ramp(f, c + 86, c + 108) * (awake ? 1 - ramp(f, go, go + 4) : 1), vt = ramp(f, last + 12, last + 32) * (awake ? 1 - ramp(f, go, go + 4) : 1);
  const foot = groundY(SPOT.pole) + 62, sx = STAGE.sunny[0], sy = STAGE.sunny[1] + sink * 112 - jerk * 46 - jump(40, 1), vs = STAGE.volcano;
  const pole = mix("#6d76a4", sky.shade, 0.2);
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} bucket="in" shedOpen={0} pole={false} glint={{ x: sx, k: 0.4 * (1 - 0.7 * sink) }} volcano={{ shut: true }}
        inSky={<g transform={`translate(${sx} ${sy}) rotate(${sunny > 0.9 ? -11 * sink : 0}) scale(${1.05 + 0.03 * warm * sink} ${1.05 + 0.03 * warm * sink - 0.03 * sink})`}><Sleeper k={sunny} air={warm}><SunnyArt id="s" t={f * 0.4} flare={-1.1 * sink + Math.max(0, jerk) * 1.4} mood={{ ...fighting({ open: awake || (f > d + 98 && f < d + 116) ? 0.7 : 0, look: sl, smile: 0.7 }, sunny), brow: f > d + 98 && f < d + 128 ? 1 : awake ? 0.9 : 0.2, shut: sunny < 0.03 && !awake && f < d - 12 && blink(f, 6) }} /></Sleeper></g>}>
        {/* the volcano, a size up, over the one that lives there */}
        <FarShore cam={cam}><g transform={`translate(700 700) rotate(${vt * -3}) scale(${vs * (1 + 0.03 * huge * vt)} ${vs * (1 - 0.07 * vt + 0.09 * huge * vt) + jump(0.12, 3)})`}><Sleeper k={volcano} air={huge} big={1.4}><VolcanoArt id="vz" light={L} t={f} mood={{ look: vl, smile: awake ? 0 : 0.5, open: awake ? 0.5 : 0, brow: awake ? 0.8 : volcano > 0.05 && volcano < 0.95 ? 0.4 : undefined, shut: volcano < 0.03 && !awake && blink(f, 4) }} /></Sleeper></g></FarShore>
        <HouseAgain L={L} on={0} />
        {/* the wisps of the long pole, where the scene before had them */}
        {e > 60 ? <g transform={`translate(${ATOP.x - TOP2.x / RODNEY.s} ${ATOP.y - TOP2.y / RODNEY.s}) scale(${1 / RODNEY.s})`}>{WISPS.map(([x, y, k], i) => <path key={i} transform={`translate(${x + f * 0.25 * k} ${y}) scale(${k})`} d="M -120 0 q 26 -44 74 -26 q 34 -40 78 -10 q 52 -18 66 36 Z" fill="#fff" opacity={0.75} />)}</g> : null}
        <g>
          <path d={`M ${rx - 9} ${ry + 90} L ${rx - 13} ${foot} H ${rx + 13} L ${rx + 9} ${ry + 90} Z`} fill="url(#Gpole)" /><path d={`M ${rx - 14} ${foot - 210} H ${rx + 14} M ${rx} ${foot - 90} H ${SPOT.shed - 146} M ${rx} ${foot - 190} H ${SPOT.shed - 146}`} stroke={pole} strokeWidth={10} strokeLinecap="round" />
          {e > 2 ? Array.from({ length: Math.floor(e / 300) }, (_, i) => <path key={i} d={`M ${rx - 14} ${ry + 330 + i * 300} h 28`} stroke={pole} strokeWidth={13} strokeLinecap="round" />) : null}
          <path d={`M ${rx - 34} ${foot + 6} Q ${rx} ${foot - 22} ${rx + 34} ${foot + 6} Z`} fill={pole} />
        </g>
        <g transform={`translate(${rx + 2} ${by})`}><path d="M -46 4 H 46" stroke="#767fae" strokeWidth={15} strokeLinecap="round" />
          <g transform={`translate(${-10 * bt} ${-3 - jump(26, 0)}) rotate(${-24 * bt - bird * 5 * (1 - bt)}) scale(${1.62 * (1 + 0.03 * quick * bs)} ${1.62 * (1 - 0.1 * bt + 0.09 * quick * bs)})`}><Sleeper k={bird}><Bird id="bird" light={L} look={bl} ajar={bt * (0.4 + quick)} shock={0.35 * during(f, b + 61, b + 80, 5) + (awake ? 0.9 * (1 - ramp(f, go + 14, go + 30)) : 0)} shut={bird < 0.03 && !awake && f < b && blink(f, 3)} /></Sleeper></g></g>
        <g transform={`translate(${rx} ${ry - jump(10, 0)})`}><g transform={`translate(0 ${104 + nod * 8 - proud * 8}) rotate(${tilt}) scale(${(1 + nod * 0.03) * (doubt ? 0.95 : 1)} ${(1 - nod * 0.06 + proud * 0.05) * (doubt ? 0.93 : 1)}) translate(0 -104)`}>
          <RodneyArt id="ro" light={L} tie={-4 + nod * 9 + Math.sin(f / 9) * 3} mood={{ look, open: say, smile: doubt ? (pass ? -0.5 : 0.05) : 1, brow: doubt ? 1.1 : awake ? 0.6 : listen > 0.4 ? 0.8 : 0.35, shut: blink(f, 2) && say === 0 && (f < last || awake) }} />
        </g></g>
        <Stand x={SPOT.rock - 40} foot={98} s={1.3} dy={80} w={150} rot={-7 * rt} sq={rt * 0.09 - deep * rt * 0.1} lift={jump(24, 1)}><Sleeper k={rock} air={deep}><RockArt id="r" light={L} mood={{ look: rl, smile: 0, open: awake ? 0.4 : 0, frown: true, brow: awake ? 0.7 : rock > 0.05 && rock < 0.95 ? 0.4 : undefined, shut: rock < 0.03 && !awake && blink(f, 5) }} /></Sleeper>{rt > 0.9 && !awake ? <g transform="translate(13 42)"><Snore r={22} air={deep} /></g> : null}</Stand>
        {/* each has their own size of Z */}
        <Zzz f={f} from={b + 116} wake={go} x={rx - 62} y={STAGE.bird - 104} s={32} color="#cfe6ff" edge="#3d5fa0" every={19} life={62} rise={112} drift={-66} />
        <Zzz f={f} from={c + 104} wake={go} x={SPOT.rock + 24} y={690} s={74} color="#e6d5f0" edge="#5f4c78" every={52} life={120} rise={215} drift={34} />
        {doubt && f > after - 10 ? <g transform={`translate(${zx} ${zy}) rotate(${Math.sin(f / 11) * 12}) scale(${pop(f, after - 10, 16)})`}><Z s={74} color="#e6d5f0" edge="#5f4c78" /></g> : null}
      </Garden>
      <Layer cam={cam} depth={SKY_DEPTH}>
        <Zzz f={f} from={d + 56} wake={d + 97} x={sx + 130} y={sy - 90} s={86} color="#ffd64f" edge="#a8601c" every={30} life={90} rise={150} drift={90} />
        <Zzz f={f} from={d + 188} wake={go} x={sx + 130} y={sy - 90} s={86} color="#ffd64f" edge="#a8601c" every={40} life={96} rise={210} drift={70} />
      </Layer>
      <Layer cam={cam} depth={SHORE_DEPTH}><Zzz f={f} from={last + 30} wake={go} x={735} y={410} s={250} color="#ff9a7a" edge="#6b3158" every={400} life={260} rise={250} drift={70} /></Layer>
      <Grain />
      <Says by={{ a1_09a: near(cam, rx, ry, 420, 26, 1, { max: 17 }), rodney: { ...near(cam, rx, ry + 20, 0, 0), x: 1610, y: 262, max: 17 }, ...Object.fromEntries(["a1_09d", "a1_09e"].map((k) => [k, { ...near(cam, rx, ry + 20, 0, 0), x: 1900, y: 270, max: 14 }])), a1_10: { ...near(cam, rx, ry + 20, 0, 0), x: 1530, y: 300, size: 40 } }} />
    </Svg>
  );
};

// 3. The storm comes in.
const WIDE3: Cam = { x: 900, y: 330, z: 0.72 }, TOP3: Cam = { x: 1000, y: -130, z: 1.12 };
/** The flash he describes: left, then right, then left again. */
const ZIG: Pt[] = [[600, 250], [410, 420], [660, 540], [440, 790]];
export const Scene3: React.FC = () => {
  const s = useS(); const { f } = s;
  const one = s.beat("flash0"), two = s.beat("flash"), sky = lit(mixSky(SKY.morning, SKY.yellow, ramp(f, 0, 40, 0.6, 1)), strikeGlow(f, one) + strikeGlow(f, two)), L = lightOf(sky);
  const here = s.at("a1_12"), rule = s.at("a1_13"), home = s.end("a1_13"), ask = s.at("a1_14"), told = s.end("a1_15"), how = s.at("a1_16"), again = s.at("a1_16b"), best = how + 34, left = s.at("a1_17");
  const win: Cam = { x: 400, y: 800, z: 2.9 };
  const cam = track(f, [[0, { x: 1130, y: -150, z: 2 }], [one - 6, { x: 1130, y: -150, z: 1.95 }], [one + 34, WIDE3], [rule + 6, WIDE3], [rule + 44, { x: 500, y: 800, z: 1.6 }], [home - 10, { x: 470, y: 800, z: 1.7 }], [home + 14, win], [home + 62, win], [ask - 4, TOP3], [told + 6, TOP3], [told + 26, { x: 1060, y: -140, z: 1.3 }], [how - 4, { x: 1060, y: -140, z: 1.3 }], [how + 44, { x: 1010, y: -130, z: 1.75 }], [again - 16, { x: 1012, y: -130, z: 1.8 }], [again + 10, { x: 1040, y: -140, z: 2 }], [left - 24, { x: 1040, y: -140, z: 2.03 }], [left, TOP3]]);
  // Boom, three counts after her, over the edge of the sea
  const from = one + 14, bx = -260 + Math.max(0, f - from) * 5.6, size = 0.94, gone = ramp(f, rule - 4, rule + 30);
  // the kid: hears him, runs, is in the window
  const run = ramp(f, rule + 4, home - 22), kx = SPOT.kid - run * (SPOT.kid - SPOT.house + 14), running = run > 0 && run < 1, inside = f > home + 6;
  const door = ramp(f, rule + 40, rule + 56) * (1 - ramp(f, home - 6, home + 4)), wave = f / 3.4;
  // Rodney
  const stand = ramp(f, told + 26, told + 40), hope = during(f, ask - 8, told - 4, 6), gulp = bump(f, told + 14, 12);
  const w1 = left + 3, w2 = left + 41, w3 = left + 73;
  // the tie is a propeller until he straightens it; she blows it straight up; it flops down again for "I only got as far as"
  const neat = ramp(f, best, best + 8) * (1 - ramp(f, left - 8, left + 6)), spin = f < two ? 1 - neat : 0.35 * (1 - neat);
  const blown = ramp(f, two, two + 3) * (1 - ramp(f, again - 20, again - 11)), proud = during(f, best, two, 7);
  // his mouth stops in the shape of "do", and makes it once more when he tells us
  const ooh = Math.max(ramp(f, how + 61, how + 64) * (1 - ramp(f, again - 8, again - 4)), during(f, again + 64, again + 84, 3));
  const look = eyes(f, [[0, 0, 0.3], [24, 0, 1.6], [44, 0.2, 1.7], [one + 5, -1.5, 0.1], [one + 40, -1.2, 0.5], [here + 6, -1.3, 0.8], [ask - 10, -0.5, 1], [ask - 2, 0, 0], [told + 2, 0, 0], [told + 12, 0.1, 0.8], [told + 28, 0, -0.2], [how - 9, -1.5, -0.4], [best, 0, 0], [how + 52, -1.1, -0.2], [two + 4, -1.5, 0.1], [again - 10, 0, 0], [w1, -1.6, -0.1], [w2, -0.7, 0.3], [w3, -1.6, 0.9], [left + 114, 0, 0], [left + 168, -1, 0.7], [s.end("a1_17") + 6, 0, 0]]);
  const face = live(s, "rodney", 2, { look, smile: hope > 0.5 ? 1 : f > told && f < how - 8 ? -0.5 : f > two ? 0.1 : f >= how - 8 ? 1 : f < one ? 0.1 : 0.7, brow: f < one + 40 ? 0.7 : hope > 0.5 ? 0.9 : f > told + 2 && f < told + 26 ? 1.1 : f > how - 9 && f < best ? 0.9 : f > two && f < left ? 1 : f > left + 110 ? 0.9 : 0.4 });
  const mood = ooh > 0.5 && f < again ? { ...face, shut: f > two + 22 && f < two + 26 } : f < ask && f > one ? { ...face, open: during(f, one + 4, one + 30, 4) * 0.35 } : face;
  const tieA = neat >= 1 ? wobble(f, best + 8, 18) * 14 + wobble(f, again - 11, 24) * 16 : f * (f < two ? 47 : 11) * (1 - neat), lean = Math.sin(f / 7) * 1.6 + (f > left + 160 ? 6 * ramp(f, left + 160, left + 170) : 0);
  const memory = f > left && f < s.dur ? 1 - ramp(f, s.end("a1_17") + 8, s.dur) : 0;
  return (
    <Svg>
      <Garden f={f * 1.6} cam={cam} sky={sky} wind={1} cover={ramp(f, 0, 80, 0.62, 1)} weather={f / 6} door={door} kid={inside ? { duck: true, wave } : undefined} volcano={{ look: f < rule + 40 ? [-0.6, -1] : [-0.6, -0.8], smile: 0.3 }}
        inSky={<>
          <Strike id="k1" f={f} at={one} way={zigzag(600, 270, 430)} w={8} /><Strike id="k2" f={f} at={two} way={ZIG} w={10} />
        </>}>
        {f > from && gone < 1 ? <g opacity={1 - gone}><Shore cam={cam} x={bx} size={size} up={0.09 * bump(f, here - 3, 34)} L={L}><BoomArt id="bm" light={L} t={f / 30} distance={FAR_OFF} walking={1} voice={ringing(s, "boom")} mood={live(s, "boom", 2, { look: [0.9, 0.2], smile: 1 })} /></Shore></g> : null}
        {f > from && gone < 1 ? <HouseAgain L={L} on={sky.win} door={door} kid={inside ? { duck: true, wave } : undefined} weather={f / 6} /> : null}
        {[0, 1, 2].map((i) => { const u = ((f * (0.011 + i * 0.002) + i * 0.37) % 1); return <path key={i} transform={`translate(${-500 + u * 3100} ${300 + i * 260 + Math.sin(f / 7 + i * 2) * 60}) rotate(${f * 9 + i * 80})`} d="M -26 4 Q -6 -22 28 -4 Q 4 20 -26 4 Z" fill={["#e9a24a", "#c9b04a", "#d9744a"][i]} />; })}
        <Stand x={SPOT.rock} foot={98} s={1.05} dy={80} w={140}><RockArt id="r" light={L} mood={live(s, "rock", 5, { look: eyes(f, [[0, 0.3, -0.2], [here + 12, -0.8, -0.8], [rule + 30, -1, 0]]), smile: 0 })} /></Stand>
        {!inside ? <g opacity={1 - ramp(run, 0.9, 1)}><Stand x={kx} foot={172} dy={65 - run * 52} s={0.8 - run * 0.4} sq={breathe(f)} lift={hop(f, here + 6, 54, 14) + (running ? Math.abs(Math.sin(f / 3.2)) * 16 : 0)} rot={running ? Math.sin(f / 3.2) * 6 - 5 : 0}><KidArt id="kid" light={L} up={0.5 * during(f, here + 6, rule + 8, 6)} wave={f / 3} /></Stand></g> : null}
        <g transform={`translate(${RODNEY.x} ${RODNEY.y}) scale(${RODNEY.s})`}>
          <g transform={`translate(0 100) rotate(${lean * (1 - stand * (1 - ramp(f, again - 10, again + 10)))}) scale(${1 - stand * 0.05 + gulp * 0.05 - proud * 0.02} ${1 + stand * 0.1 - gulp * 0.08 + proud * 0.05}) translate(0 -100)`}>
            <RodneySays id="ro" light={L} tie={tieA} mood={mood} blown={blown} ooh={ooh} f={f} />
            {/* fast enough to be a wheel */}
            <g opacity={spin}><circle cy={116} r={63} fill="#e8475f" opacity={0.34} />{[0, 60, 120].map((a) => <path key={a} transform={`translate(0 116) rotate(${tieA * 0.7 + a})`} d="M 14 0 A 60 34 0 0 1 60 -14 M -14 0 A 60 34 0 0 1 -60 14" stroke="#ff9aa8" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />)}<circle cy={116} r={13} fill="#c23552" /></g>
          </g>
        </g>
      </Garden>
      {/* what he remembers of her: one bend for each word */}
      {memory > 0 ? <Layer cam={cam} depth={SKY_DEPTH}><g opacity={memory} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={lineOf(stretch(ZIG, 0, 0.0001 + 0.3 * ramp(f, w1, w1 + 13) + 0.32 * ramp(f, w2, w2 + 12) + 0.38 * ramp(f, w3, w3 + 15)))} stroke="#5a4a86" strokeWidth={24} opacity={0.4} strokeDasharray="1 40" /><path d={lineOf(stretch(ZIG, 0, 0.0001 + 0.3 * ramp(f, w1, w1 + 13) + 0.32 * ramp(f, w2, w2 + 12) + 0.38 * ramp(f, w3, w3 + 15)))} stroke="#fffbe6" strokeWidth={16} strokeDasharray="1 40" />
      </g></Layer> : null}
      <Rain f={f} amount={ramp(f, 40, 150)} cam={cam} clear={f > ask - 10 ? [[960 + (RODNEY.x - cam.x) * cam.z, 540 + (RODNEY.y - cam.y) * cam.z, 170]] : []} />
      <Grain />
      <Says by={{ boom: near(cam, bx, HEAD, 460, -120, SHORE_DEPTH), rodney: near(cam, RODNEY.x, RODNEY.y, 450, -200, 1, { max: 24 }), a1_16: near(cam, RODNEY.x, RODNEY.y, 490, -230, 1, { max: 16 }), a1_16b: near(cam, RODNEY.x, RODNEY.y, 470, -230, 1, { max: 14 }) }} />
    </Svg>
  );
};

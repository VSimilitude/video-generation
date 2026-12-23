import React from "react";
import { KidArt, RockArt, SunnyArt } from "../../lib/cute/cast";
import { Grain, groundY, SKY_DEPTH, Stand } from "../../lib/cute/lawn";
import { blink, Layer, lightOf, mixSky, ramp, rnd, track, type Cam } from "../../lib/cute/stage";
import { Letters } from "../moon/props";
import { Bird, bump, during, eyes, FarShore, Lids, SHORE_DEPTH, ringing, stretch, wobble, lineOf } from "./act12props";
import { RodneyArt, type Pt } from "./cast";
import { BoomArt } from "./castMore";
import { Says, useS, type S } from "./engine";
import { Strike, strikeGlow, zigzag } from "./flash";
import { breathe, Garden, GardenHouse, hop, live, lit, near, Rain, RODNEY, SKY, SPOT, Svg, TimeCard } from "./sets";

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
  const s = useS(); const { f } = s;
  const sky = SKY.morning, L = lightOf(sky), c = s.beat("climb"), birdAt = (e: number) => 96 - e * 0.5;
  const hand = s.end("a1_06"), no = s.at("a1_07"), no2 = s.end("a1_07"), nine = s.at("a1_09"), go = s.at("a1_11"), done = s.end("a1_11"), five = s.at("a1_05");
  const self0 = no2 + 112;
  const bucket = f >= s.cuts[0] && f < s.cuts[1];
  const cam: Cam & { e: number } = bucket ? { x: SPOT.shed - 6 + (f - s.cuts[0]) * 0.12, y: 862, z: 3 + (f - s.cuts[0]) * 0.004, e: 0 } : track(f, [
    [s.at("a1_02") + 24, { x: 980, y: 560, z: 1, e: EXTRA }], [s.at("a1_03") + 34, { x: 1290, y: 690, z: 1.35, e: EXTRA }], [c - 2, { x: 1200, y: 740, z: 1.35, e: EXTRA }],
    // up; the bird; up; straight past him; nothing there; back
    [c + 56, { x: 1210, y: birdAt(EXTRA) - 40, z: 1.35, e: EXTRA }], [c + 74, { x: 1210, y: birdAt(EXTRA) - 60, z: 1.35, e: EXTRA }], [c + 142, { ...TOP2, y: TOP2.y - 830 }], [c + 172, { ...TOP2, y: TOP2.y - 842 }], [c + 196, TOP2],
    [s.cuts[0], TOP2], [s.cuts[0] + 1, TALL], [five + 156, TALL], [five + 186, TOP2], [hand + 10, TOP2], [no - 5, { ...FOOT, e: EXTRA }], [no2 + 16, { ...FOOT, e: EXTRA }], [no2 + 74, TOP2], [self0, TOP2], [self0 + 16, { ...TOP2, y: TOP2.y + 230 }], [self0 + 22, { ...TOP2, y: TOP2.y + 230 }], [s.at("a1_08") - 4, TOP2],
    // the speech, from one face to the whole garden, because it goes on that long
    [nine + 44, TOP2], [nine + 236, TALL], [go - 2, TALL], [go + 20, { x: 1290, y: -160, z: 1.2, e: 0 }], [done + 6, { x: 1290, y: -160, z: 1.2, e: 0 }], [done + 40, { x: 1010, y: 800, z: 1.7, e: 0 }]]);
  const e = cam.e, ry = RODNEY.y - e;
  // Rodney
  const past = c + 118, back = c + 196, line = s.at("a1_04"), self = no2 + 114;
  const look = eyes(f, [[0, 0, 0.3], [past, 0, 1], [past + 14, 0, -1.4], [back - 6, 0, -0.3], [back + 6, 0, 0.1], [line + 98, 0.4, 0.9], [line + 160, 0.2, 1.1], [line + 190, 0, 0.1], [five + 10, 0, 0.2], [five + 100, 0.1, 1.2], [five + 160, 0, 0.1], [s.at("a1_06") + 2, -1, -0.8], [s.at("a1_06") + 56, 0, 0],
    [hand + 6, 0.1, 1.2], [no2 + 78, -1.4, 0.1], [no2 + 96, 1.4, 0.1], [self, 0, 1.8], [s.at("a1_08") - 5, 0, 0], [nine - 6, -0.9, -0.7], [nine + 40, 0, 0], [nine + 82, 0.5, 1], [nine + 130, 0.6, 1.1], [nine + 195, 0, 0.4], [nine + 248, 0.5, 1.1], [s.at("a1_10") + 8, -0.6, 1.2], [go + 30, -0.4, 0.9], [go + 54, 0, 0], [go + 120, -1, -0.8], [go + 200, 0, 0.1], [done + 4, -0.7, 1.3]]);
  const nod = bump(f, line + 2, 22) + bump(f, nine + 40, 24) + 0.5 * bump(f, line + 168, 18) + 0.4 * bump(f, s.at("a1_08") + 4, 14) + 1.3 * during(f, self, s.at("a1_08") - 8, 9);
  const shake = bump(f, s.at("a1_06") + 60, 12) + bump(f, s.at("a1_06") + 72, 12), proud = during(f, five + 178, s.at("a1_06"), 10) + bump(f, go + 2, 16), lean = Math.sin(f / 23) * 1.5 + shake * 6 + (look[0] < -1.2 ? -5 : look[0] > 1.2 ? 5 : 0);
  const dreamy = f > s.at("a1_06") && f < s.at("a1_06") + 50;
  const rodney = (
    <g transform={`translate(${RODNEY.x} ${ry}) scale(${RODNEY.s})`}>
      <g transform={`translate(0 ${100 + nod * 9 - proud * 7}) rotate(${lean}) scale(${1 + nod * 0.03} ${1 - nod * 0.06 + proud * 0.05}) translate(0 -100)`}>
        <RodneyArt id="ro" light={L} tie={-4 + wobble(f, back, 26) * 16 + wobble(f, go, 24) * 12 + lean * 0.8} mood={live(s, "rodney", 2, { look, smile: f > no - 10 && f < s.at("a1_09") ? 0 : f > s.at("a1_10") && f < go ? 0.1 : 0.9, brow: f > past && f < back ? 0.8 : f > no - 10 && f < nine - 8 ? (f > self ? -0.1 : 0.7) : dreamy ? 0.7 : f > go ? 0.6 : 0.3 })} />
      </g>
    </g>
  );
  // the bird sees us go by four times
  const by = birdAt(e), first = c + 50, asleep = f > nine + 150 && f < go + 3;
  const shock = Math.max(during(f, first, c + 96, 5), 0.5 * during(f, hand + 22, hand + 54, 6), bump(f, go, 18));
  const birdLook = eyes(f, [[0, -0.6, 0.4], [first, 0, 0], [c + 78, 0, -1.4], [c + 200, 0, -0.5], [hand + 24, 0, -1], [hand + 36, 0, 1.4], [no2 + 30, 0, 1], [no2 + 46, 0, -1.4], [nine, 0, 0.2], [go + 2, 0.2, -1]]);
  const sleepy = (at: number) => f > at && f < go + 3;
  const rockUp = f > done + 30, slowly = ramp(f, done + 46, s.dur - 4);
  const rockLook = eyes(f, [[0, -0.5, -0.6], [s.at("a1_01") + 14, -0.7, -0.7], [s.at("a1_02") + 20, 0, 0.1], [s.at("a1_03") + 40, 0.9, -0.4], [no - 12, 0.6, -1.3], [no2 + 6, 0.6, -1.3], [nine + 120, 0.6, -1], [go + 4, 0.6, -1], [done + 34, 0.6, -1.2], [done + 60, 0.2, -0.3]]);
  const shout = Math.max(during(f, s.at("a1_01"), s.end("a1_01"), 5), during(f, s.at("a1_02"), s.end("a1_02"), 5));
  const up = ramp(f, 0, 30), sun: Pt = [470, 690 - up * 270 - bump(f, s.at("a1_01"), 20) * 34];
  const bead = ramp(f, five + 92, five + 146, 0, 1), foot = groundY(SPOT.pole) + 62;
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} bucket="in" shedOpen={ramp(f, line + 30, line + 60)} glint={{ x: 470, k: 0.4 }} volcano={{ smile: 0.6, shut: sleepy(nine + 196) || blink(f, 4), look: f < 120 ? [-1, -0.4] : [0.6, -0.8] }}
        inSky={<g transform={`translate(${sun[0]} ${sun[1]}) scale(${1.05 + shout * 0.1})`}><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.7} mood={{ ...live(s, "sunny", 6, { look: f < s.end("a1_02") ? [0.2, 0.1] : [0.8, sleepy(nine + 100) ? 0 : -0.3], smile: 1 }), ...(sleepy(nine + 210) ? { shut: true, smile: 0.3 } : {}) }} /></g>}>
        {e > 60 ? WISPS.map(([x, y, k], i) => <path key={i} transform={`translate(${x + f * 0.25 * k} ${y}) scale(${k})`} d="M -120 0 q 26 -44 74 -26 q 34 -40 78 -10 q 52 -18 66 36 Z" fill="#fff" opacity={0.75} />) : null}
        {/* the only thing up there */}
        {e > 60 ? <path transform={`translate(${1330 - f * 0.2} ${TOP2.y - 800}) scale(.42)`} d="M -120 0 q 26 -44 74 -26 q 34 -40 78 -10 q 52 -18 66 36 Z" fill="#fff" opacity={0.85} /> : null}
        <MorePole e={e} />
        {/* what he is for: it comes down him and goes into the ground */}
        {bead > 0 && f < five + 176 ? <g><path d={`M ${SPOT.pole} ${SPOT.tip[1] + 150} V ${SPOT.tip[1] + 150 + (foot - SPOT.tip[1] - 150) * bead}`} stroke="#fff3b8" strokeWidth={13} strokeLinecap="round" opacity={0.85 * (1 - ramp(f, five + 148, five + 174))} />
          {bead < 1 ? <circle cx={SPOT.pole} cy={SPOT.tip[1] + 150 + (foot - SPOT.tip[1] - 150) * bead} r={22} fill="#fffbe0" stroke="#ffd45e" strokeWidth={8} /> : null}
          {[0, 1, 2].map((i) => { const k = ramp(f, five + 142 + i * 6, five + 168 + i * 6); return k > 0 && k < 1 ? <ellipse key={i} cx={SPOT.pole} cy={foot + 6} rx={30 + k * 190} ry={8 + k * 34} fill="none" stroke="#ffe9a0" strokeWidth={9 * (1 - k)} /> : null; })}</g> : null}
        <g transform={`translate(${SPOT.pole + 2} ${by - 7})`}><path d="M -24 6 H 24" stroke="#767fae" strokeWidth={12} strokeLinecap="round" /><Bird id="bird" light={L} look={birdLook} shock={shock} shut={asleep || (blink(f, 3) && shock < 0.1)} /></g>
        {rodney}
        <Stand x={SPOT.rock} foot={98} s={1.05} dy={80} w={140}><RockArt id="r" light={L} mood={{ ...live(s, "rock", 5, { look: rockLook, smile: 0, shut: sleepy(nine + 120) && f < s.at("a1_10") - 6 ? true : shout > 0.3 ? true : undefined }), ...(rockUp ? { open: slowly * 0.34, shut: false } : {}) }} /></Stand>
        {bucket ? <g>
          <g filter="url(#Lb5)"><path d={`M ${SPOT.shed - 50} 800 L ${SPOT.shed + 6} 796 L ${SPOT.shed + 50} 958 L ${SPOT.shed - 34} 964 Z`} fill="#fff3c4" opacity={0.42} /><ellipse cx={SPOT.shed + 6} cy={966} rx={62} ry={9} fill="#fff3c4" opacity={0.5} /></g>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={SPOT.shed - 44 + rnd(i, 1) * 90 + Math.sin(f / 22 + i) * 7} cy={790 + ((rnd(i, 2) * 150 + f * 0.25) % 150)} r={1.6 + rnd(i, 3) * 1.8} fill="#fff8d8" opacity={0.85} />)}
          {[[-26, 846, 0], [44, 868, 12]].map(([x, y, d]) => { const k = bump(f, s.cuts[0] + 22 + d, 26); return <path key={x} transform={`translate(${SPOT.shed + x} ${y}) scale(${k}) rotate(${k * 40})`} d="M 0 -17 Q 2 -2 17 0 Q 2 2 0 17 Q -2 2 -17 0 Q -2 -2 0 -17 Z" fill="#fffef0" />; })}
        </g> : null}
      </Garden>
      <Grain />
      <Says by={{ sunny: { ...near(cam, sun[0], sun[1] + 30, 560, -170, SKY_DEPTH), size: 60 }, rodney: near(cam, RODNEY.x, ry, 510, -220, 1, { max: 24 }), a1_09: near(cam, RODNEY.x, ry, f > nine + 140 ? 470 : 480, f > nine + 140 ? 40 : -130, 1, { max: 23 }), rock: near(cam, SPOT.rock, 880, 60, -290), a1_10: near(cam, SPOT.rock, 870, -330, -130) }} />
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
  const here = s.at("a1_12"), rule = s.at("a1_13"), home = s.end("a1_13"), ask = s.at("a1_14"), told = s.end("a1_15"), how = s.at("a1_16"), left = s.at("a1_17");
  const win: Cam = { x: 400, y: 800, z: 2.9 };
  const cam = track(f, [[0, { x: 1130, y: -150, z: 2 }], [one - 6, { x: 1130, y: -150, z: 1.95 }], [one + 34, WIDE3], [rule + 6, WIDE3], [rule + 44, { x: 500, y: 800, z: 1.6 }], [home - 10, { x: 470, y: 800, z: 1.7 }], [home + 14, win], [home + 62, win], [ask - 4, TOP3], [told + 6, TOP3], [told + 26, { x: 1060, y: -140, z: 1.3 }], [how - 4, { x: 1060, y: -140, z: 1.3 }], [two + 34, TOP3]]);
  // Boom, three counts after her, over the edge of the sea
  const from = one + 14, bx = -260 + Math.max(0, f - from) * 5.6, size = 0.94, gone = ramp(f, rule - 4, rule + 30);
  // the kid: hears him, runs, is in the window
  const run = ramp(f, rule + 4, home - 22), kx = SPOT.kid - run * (SPOT.kid - SPOT.house + 14), running = run > 0 && run < 1, inside = f > home + 6;
  const door = ramp(f, rule + 40, rule + 56) * (1 - ramp(f, home - 6, home + 4)), wave = f / 3.4;
  // Rodney
  const stand = ramp(f, told + 26, told + 40), hope = during(f, ask - 8, told - 4, 6), gulp = bump(f, told + 14, 12);
  const w1 = left + 3, w2 = left + 41, w3 = left + 73, spin = f < two ? 1 : 0.35;
  const look = eyes(f, [[0, 0, 0.3], [24, 0, 1.6], [44, 0.2, 1.7], [one + 5, -1.5, 0.1], [one + 40, -1.2, 0.5], [here + 6, -1.3, 0.8], [ask - 10, -0.5, 1], [ask - 2, 0, 0], [told + 2, 0, 0], [told + 12, 0.1, 0.8], [told + 28, 0, -0.2], [two + 4, -1.5, 0.1], [w1, -1.6, -0.1], [w2, -0.7, 0.3], [w3, -1.6, 0.9], [left + 114, 0, 0], [left + 168, -1, 0.7], [s.end("a1_17") + 6, 0, 0]]);
  const face = live(s, "rodney", 2, { look, smile: hope > 0.5 ? 1 : f > told && f < how ? -0.5 : f > two ? 0.1 : f < one ? 0.1 : 0.7, brow: f < one + 40 ? 0.7 : hope > 0.5 ? 0.9 : f > told + 2 && f < told + 26 ? 1.1 : f > left + 110 ? 0.9 : 0.4 });
  const mood = f >= two && f < left ? { ...face, open: 0.42, shut: f > two + 22 && f < two + 26 } : f < ask && f > one ? { ...face, open: during(f, one + 4, one + 30, 4) * 0.35 } : face;
  const tieA = f * (f < two ? 47 : 11), lean = Math.sin(f / 7) * 1.6 + (f > left + 160 ? 6 * ramp(f, left + 160, left + 170) : 0);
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
          <g transform={`translate(0 100) rotate(${lean * (1 - stand * (f < two + 60 ? 1 : 0))}) scale(${1 - stand * 0.05 + gulp * 0.05} ${1 + stand * 0.1 - gulp * 0.08}) translate(0 -100)`}>
            <RodneyArt id="ro" light={L} tie={tieA} mood={mood} />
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
      <Says by={{ boom: near(cam, bx, HEAD, 460, -120, SHORE_DEPTH), rodney: near(cam, RODNEY.x, RODNEY.y, 450, -200, 1, { max: 24 }), a1_16: near(cam, RODNEY.x, RODNEY.y, 420, -170) }} />
    </Svg>
  );
};

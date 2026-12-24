import React from "react";
import { DripArt, KidArt, RockArt, type Light } from "../../lib/cute/cast";
import { Grain, HORIZON, SKY_DEPTH } from "../../lib/cute/lawn";
import { blink, Layer, lightOf, mixSky, pop, ramp, rnd, SKIES, track, type Cam } from "../../lib/cute/stage";
import { NipperArt } from "./cast";
import { hold, Says, useS, type SceneDef } from "./engine";
import { S11_ITEMS, S11_SFX, Scene11 } from "./scene11";
import { bump, DayCard, during, eyes, Hat, Letters, LINE, live, near, ROCK, Shadow, Shore, SunnyArt, Svg, TideDrip } from "./sets";

// Recap: scene 11 (approved as a sketch), the stone, the edge of the deep, and the end card. Staging in script.md.

const Card: React.FC = () => { const { f } = useS(); return <Svg><DayCard f={f} text="The next evening" from={0.5} to={0.53} /><Grain /></Svg>; };

/** A flat grey stone to put down. Bottom at y 0. */
const Stone: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M -40 0 C -56 -26 -26 -46 6 -44 C 40 -42 58 -20 44 0 Q 0 10 -40 0 Z" fill="#8f86a6" /><path d="M -26 -26 Q -4 -40 22 -34" stroke="#c9c2dc" strokeWidth={8} strokeLinecap="round" fill="none" /></g>;
/** Knee-length shorts and what is under them. Feet at y 0. */
const Legs: React.FC<{ step?: number }> = ({ step = 0 }) => (
  <g>{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 44} 0)`}><path d={`M 0 -330 L ${s * 2 + step * s * 14} -14`} stroke="#d99a78" strokeWidth={44} strokeLinecap="round" /><path d={`M ${-14 + step * s * 14} -2 h 46`} stroke="#c78865" strokeWidth={26} strokeLinecap="round" /></g>)}
    <path d="M -96 -640 H 96 L 104 -250 Q 54 -236 8 -250 L 0 -420 L -8 -250 Q -54 -236 -104 -250 Z" fill="#4f6fae" /><path d="M -102 -272 Q -54 -258 -8 -272 M 8 -272 Q 54 -258 102 -272" stroke="#3d5890" strokeWidth={8} fill="none" /></g>
);
/** Land that gets in the way: a headland out in the water. Foot at y 0. */
const Headland: React.FC<{ light: Light }> = ({ light }) => (
  <g><path d="M -330 30 C -320 -90 -270 -150 -240 -250 C -180 -330 40 -350 150 -300 C 250 -250 290 -120 330 30 Z" fill="#8d7288" /><path d="M -240 -250 C -180 -330 40 -350 150 -300 C 210 -270 220 -230 200 -214 q -30 26 -58 0 q -34 34 -72 4 q -38 32 -78 2 q -36 26 -70 -4 q -40 26 -70 -2 q -40 18 -46 -10 Z" fill="#7fbf7a" />
    <path d="M -180 -120 q 60 26 110 4 M 40 -80 q 70 24 130 -6 M -250 -30 q 70 24 150 2" stroke="#6d5570" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.7} /><path d="M 150 -300 C 250 -250 290 -120 330 30 L 240 30 C 220 -120 190 -210 150 -300 Z" fill={light.rim} opacity={0.22} />
    <path d="M -360 34 Q -170 6 0 30 Q 170 6 360 34" stroke="#fffaf0" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.9} /></g>
);

/** Frames inside rc_11 where its three sentences begin. */
const HOUR = 118, LAND = 214;
const E0 = 1500, E1 = 2180;
const Stone12: React.FC = () => {
  const s = useS(), { f } = s, a = s.at("rc_11"), back = a + HOUR, land = a + LAND, no = s.at("rc_12"), out = s.end("rc_12") + 12;
  // an hour in two seconds: the light moves, the sea goes, the stone stays where it is
  const hour = ramp(f, back - 12, back + 62), sky = mixSky(SKIES.day, SKIES.gold, hour), L = lightOf(sky);
  const edge = E0 + (E1 - E0) * hour, put = a + 74;
  const cam = track<Cam>(f, [[0, { x: 1360, y: 640, z: 1.12 }], [back + 40, { x: 1420, y: 640, z: 1.08 }], [land - 8, { x: 1640, y: 640, z: 1 }], [land + 26, { x: 2620, y: 620, z: 1 }], [no - 26, { x: 2680, y: 620, z: 1 }], [no - 2, { x: 80, y: 660, z: 1.18 }], [out, { x: 80, y: 660, z: 1.18 }]]);
  const kx = track(f, [[0, { x: 1180 }], [a + 36, { x: 1380 }], [put + 30, { x: 1380 }], [back, { x: 1180 }], [back + 56, { x: 1330 }]]).x, bend = during(f, put - 12, put + 24, 10), step = Math.sin(f / 3.2) * (Math.abs(kx - track(f - 3 < 0 ? 0 : f - 3, [[0, { x: 1180 }], [a + 36, { x: 1380 }], [put + 30, { x: 1380 }], [back, { x: 1180 }], [back + 56, { x: 1330 }]]).x) > 0.6 ? 1 : 0);
  // round the headland the long way, and late
  const go = ramp(f, land + 34, no - 34), dx = 3330 - go * 900, dip = Math.sin(Math.min(1, go * 1.3) * Math.PI) * 74, puff = f > land + 20;
  const rk = live(s, "rock", 3, { look: eyes(f, [[0, 0.8, 0], [no - 20, 1, -0.1], [no + 4, 0, 0]]), smile: f > s.end("rc_12") ? 0.9 : 0.3 });
  return (
    <Svg>
      <Shore f={f} cam={cam} sky={sky} edge={edge} wet={Math.max(E0 - 380, edge - 900)}
        inSky={<g transform={`translate(${300 + hour * 250} ${230 + hour * 60}) scale(1.05)`}><SunnyArt id="su" t={f} mood={{ look: [0.3, 0.6], open: 0, smile: 1, shut: blink(f, 6) }} /></g>}
        behind={<><Shadow x={ROCK.x} y={ROCK.y} w={150} /><g transform={`translate(${ROCK.x} ${ROCK.y - 98 * ROCK.s}) scale(${ROCK.s})`}><RockArt id="r" light={L} mood={rk} /><g transform="translate(12 -84) rotate(4) scale(.95)"><Hat /></g></g></>}>
        {f < land + 30 ? <>
          <Shadow x={kx - 290} y={918} w={150} /><g transform={`translate(${kx - 290} 914) scale(1.42)`}><Legs step={step} /></g>
          {f > put ? <g transform={`translate(${E0 - 30} ${LINE + 22 - (1 - pop(f, put, 12)) * 60})`}><Stone s={1.25} /></g> : null}
          <Shadow x={kx} y={966} w={90} /><g transform={`translate(${kx} ${804 + bend * 34 - Math.abs(step) * 8}) scale(1 ${1 - bend * 0.14})`}><KidArt id="k" light={L} up={f > put ? ramp(f, back + 58, back + 70) * 0.9 : bend * 0.2} wave={f / 4} /></g>
        </> : null}
        {f > land - 6 && f < no ? <g transform="translate(2720 842)"><Headland light={L} /></g> : null}
        {puff && f < no ? <>
          <g transform={`translate(${dx} ${dip - 40})`}><g><TideDrip f={f} edge={-190} sky={sky} s={0.9} mood={{ look: [-0.8, go < 0.5 ? 0.3 : -0.1], brow: 0.8, open: 0.35 + 0.25 * Math.sin(f / 4), smile: 0.2, shut: blink(f, 2) }} /></g></g>
        </> : null}
      </Shore>
      <Grain />
      <Says by={{ rock: near(cam, ROCK.x, 800, 430, -300, 1, { max: 16 }) }} />
    </Svg>
  );
};

/*
 * PLACE 4. The edge of the deep: at the lowest tide the sand ends in a black lip, and beyond it the bottom goes on down.
 */
const LIP = 1010;
const Edge12: React.FC = () => {
  const s = useS(), { f: g } = s, f = g - s.cuts[0], say = s.at("rc_13") - s.cuts[0], end = s.end("rc_13") - s.cuts[0], sky = SKIES.dawn, L = lightOf(sky);
  const cam = track<Cam>(f, [[0, { x: -260, y: 600, z: 1 }], [say - 12, { x: 900, y: 610, z: 1.02 }], [end, { x: 960, y: 640, z: 1.12 }]]);
  const nx = track(f, [[say + 14, { x: 130 }], [end - 6, { x: 640 }]]).x, tip = end + 4, fall = Math.max(0, f - tip);
  const run = f > say + 14 && f < end - 6;
  return (
    <Svg>
      <defs><linearGradient id="Esky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={HORIZON}><stop offset="0" stopColor={sky.top} /><stop offset=".6" stopColor={sky.mid} /><stop offset="1" stopColor={sky.low} /></linearGradient><radialGradient id="Eglow"><stop offset="0" stopColor="#ffe3b0" stopOpacity=".8" /><stop offset="1" stopColor="#ffe3b0" stopOpacity="0" /></radialGradient><linearGradient id="Esand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c39a86" /><stop offset="1" stopColor="#e8c79e" /></linearGradient><linearGradient id="Esea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky.seaA} /><stop offset=".25" stopColor="#3fa6b4" /><stop offset="1" stopColor="#155070" /></linearGradient><filter id="Lb5"><feGaussianBlur stdDeviation="5" /></filter></defs>
      <rect width={1920} height={1080} fill="url(#Esky)" />
      <Layer cam={{ ...cam, x: 960 + (cam.x - 960) * 0.1 }} depth={SKY_DEPTH}><ellipse cx={300} cy={HORIZON} rx={700} ry={260} fill="url(#Eglow)" /></Layer>
      <Layer cam={cam}>
        <rect x={-3000} y={HORIZON} width={7000} height={900} fill="url(#Esea)" />
        {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${-1900 + rnd(i, 21) * 4600 + Math.sin(f / 25 + i) * 14} ${HORIZON + 18 + rnd(i, 22) * 90} q 16 -9 32 0 q 16 9 32 0`} stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.25} />)}
        <path d="M -3000 1700 L -3000 800 C -1500 786 -400 800 300 812 L 700 838 L 700 1700 Z" fill="url(#Esand)" />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${-1900 + i * 176} ${850 + rnd(i, 4) * 170} q 60 -12 130 0`} stroke="#fff2dc" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.35} />)}
        {[[-1500, 0.8], [-1130, 0.6], [-520, 0.9], [-60, 0.7]].map(([x, k], i) => <g key={i} transform={`translate(${x} ${880 + i * 22}) scale(${k})`}>{i % 2 ? <path d="M -40 0 C -50 -40 -10 -62 0 -62 C 10 -62 50 -40 40 0 Q 0 12 -40 0 Z M -18 -4 L -8 -54 M 18 -4 L 8 -54 M 0 0 V -58" fill="#ffd9cf" stroke="#d99a8c" strokeWidth={5} strokeLinejoin="round" /> : <path d="M -80 6 q 20 -44 40 -8 q 20 -56 44 0 q 26 -40 44 4 q 24 -20 40 8 Z" fill="#5d8f5c" />}</g>)}
        <path d={`M 480 1700 C 500 1000 420 860 560 832 C 640 800 700 838 780 826 C 860 806 920 840 ${LIP} 834 C 1070 850 1030 930 1060 990 C 1020 1100 1090 1200 1050 1300 L 1080 1700 Z`} fill="#332c48" />
        <path d={`M 500 852 C 600 812 700 846 780 834 C 860 814 920 848 ${LIP - 6} 842`} stroke="#6d6390" strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d={`M ${LIP + 22} 868 q 120 -14 260 0 q 200 14 420 0 q 300 -12 900 0`} stroke="#fffaf0" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.6} />
        <g transform={`translate(${LIP - 40} ${818 + (f > tip - 8 ? -bump(f, tip - 8, 14) * 10 : 0) + (fall * fall) * 0.55}) translate(${Math.min(120, fall * 7)} 0) rotate(${fall * 9})`}><Stone s={0.8} /></g>
        <Shadow x={890} y={838} w={80} /><g transform={`translate(890 ${724}) scale(.86) rotate(${ramp(f, 4, 30) * 5 + during(f, tip - 8, tip + 6, 5) * 6} 0 120)`}><DripHere f={f} s={s} L={L} say={say} end={end} /></g>
        {f > say + 10 ? <><Shadow x={nx} y={862} w={76} /><g transform={`translate(${nx} ${806 - (run ? Math.abs(Math.sin(f / 2.4)) * 7 : 0)}) scale(.6)`}><NipperArt id="n" light={L} look="nipper" t={f / 30} walk={run ? 1 : 0} arms={run ? 0.4 : 0.1} mood={{ look: [0.9, run ? -0.2 : 0.7], open: run ? 0 : 0.35, smile: 0.4, shut: blink(f, 5) }} /></g></> : null}
      </Layer>
      <Grain />
      <Says by={{ drip: near(cam, 890, 730, -330, -330, 1, { max: 16 }) }} />
    </Svg>
  );
};

const DripHere: React.FC<{ f: number; s: ReturnType<typeof useS>; L: Light; say: number; end: number }> = ({ f, s, L, say, end }) => <DripArt id="d" light={L} mood={live(s, "drip", 3, { look: eyes(f, [[0, 0.9, 0.9], [say - 8, 0.9, 0.9], [say - 2, -0.9, 0], [say + 26, -0.7, 0], [say + 40, 0.9, 1], [end, 0.9, 1.1]]), brow: 0.6, smile: 0.5 })} />;
const Scene12: React.FC = () => { const s = useS(); return s.f < s.cuts[0] ? <Stone12 /> : <Edge12 />; };

/** How deep we are, in metres of picture: 0 at the lip, 1 where Sunny gives up, 2 the black. */
const DEEP: [number, string, string][] = [[0, "#4fc3b8", "#1f7f98"], [0.35, "#2b8fb0", "#1a5a8c"], [0.8, "#1c4f8c", "#152f66"], [1.1, "#142a5c", "#0e1a40"], [2, "#070b1e", "#03050f"]];
const at = (d: number, k: 1 | 2) => { for (let i = 1; i < DEEP.length; i++) if (d <= DEEP[i][0]) { const t = (d - DEEP[i - 1][0]) / (DEEP[i][0] - DEEP[i - 1][0]); return mixHex(DEEP[i - 1][k], DEEP[i][k], t); } return DEEP[DEEP.length - 1][k]; };
const mixHex = (a: string, b: string, t: number) => { const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)).join(",")})`; };
const Fish: React.FC<{ c: string; f: number; dark?: number }> = ({ c, f }) => <g><path d={`M -40 0 L -78 ${-24 + Math.sin(f / 4) * 8} L -70 0 L -78 ${24 + Math.sin(f / 4) * 8} Z`} fill={c} /><ellipse rx={50} ry={29} fill={c} /><ellipse cx={6} cy={12} rx={32} ry={12} fill="#fff" opacity={0.3} /><circle cx={24} cy={-6} r={8} fill="#2b2440" /><circle cx={21} cy={-9} r={2.8} fill="#fff" /><path d="M 34 8 q 6 4 12 0" stroke="#2b2440" strokeWidth={3} strokeLinecap="round" fill="none" /></g>;
const DROP = 5200; // pixels of water from the lip to the black
const End: React.FC = () => {
  const s = useS(), { f } = s, sun = s.at("rc_15"), down = s.end("rc_15") + 16, blinkAt = s.beat("blink");
  const d = track(f, [[0, { d: 0.02 }], [56, { d: 0.62 }], [sun, { d: 0.78 }], [down, { d: 0.88 }], [blinkAt - 4, { d: 1.96 }], [s.dur, { d: 2 }]]).d, y = (d / 2) * DROP;
  const up = (yy: number, depth = 1) => yy - y * depth; // where something at that depth is on the screen
  const card = pop(f, 26, 20), away = up(1640) - up(1640) + (y - (0.78 / 2) * DROP) * -1;
  const lamp = (t0: number) => ramp(f, t0, t0 + 5) * (1 - ramp(f, t0 + 13, t0 + 26)), glow = Math.max(...[0, 34, 50, 104, 122].map((k) => lamp(blinkAt + k)), 0), stone = ramp(f, 0, down, 0, 1);
  const rays = Math.max(0, 1 - d / 0.9);
  return (
    <Svg>
      <defs><linearGradient id="Dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={at(d, 1)} /><stop offset="1" stopColor={at(Math.min(2, d + 0.12), 2)} /></linearGradient><linearGradient id="Dray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6c8" stopOpacity=".5" /><stop offset="1" stopColor="#fff6c8" stopOpacity="0" /></linearGradient><radialGradient id="Dlamp"><stop offset="0" stopColor="#d9fbff" /><stop offset=".12" stopColor="#7ce6ff" stopOpacity=".95" /><stop offset=".45" stopColor="#37a8f2" stopOpacity=".32" /><stop offset="1" stopColor="#37a8f2" stopOpacity="0" /></radialGradient></defs>
      <rect width={1920} height={1080} fill="url(#Dw)" />
      {rays > 0 ? <g opacity={rays * 0.8}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${560 + i * 260} ${-60 - y * 0.25} l ${-300 + i * 60 + Math.sin(f / 40 + i) * 40} ${1300} l ${170 + i * 16} 0 l ${190 - i * 60} ${-1300} Z`} fill="url(#Dray)" />)}</g> : null}
      {/* the wall we go down beside */}
      {Array.from({ length: 9 }, (_, i) => { const yy = up(i * 640 - 100, 1.0); return yy > 1200 || yy < -760 ? null : <path key={i} d={`M -60 ${yy - 8} L ${250 + rnd(i, 1) * 120} ${yy} C ${330 + rnd(i, 2) * 90} ${yy + 160} ${190 + rnd(i, 3) * 90} ${yy + 300} ${280 + rnd(i, 4) * 120} ${yy + 420} C ${340} ${yy + 520} ${230 + rnd(i, 5) * 60} ${yy + 600} ${250 + rnd(i + 1, 1) * 120} ${yy + 650} L -60 ${yy + 660} Z`} fill={mixHex("#2c3a5e", "#04060f", Math.min(1, d / 1.7))} />; })}
      {Array.from({ length: 70 }, (_, i) => { const yy = ((rnd(i, 7) * 1400 - y * (0.7 + rnd(i, 8) * 0.5) - f * 0.5) % 1400 + 1400) % 1400 - 100; return <circle key={i} cx={rnd(i, 9) * 1920 + Math.sin(f / 30 + i) * 12} cy={yy} r={2 + rnd(i, 10) * 3.5} fill="#d9f4ff" opacity={0.28 * (d > 1.3 ? 0.35 : 1)} />; })}
      {[[1500, 560, "#ffb45e", 1.1, -1], [1250, 700, "#ffb45e", 0.8, -1], [1660, 760, "#ffb45e", 0.9, -1], [620, 900, "#ff8a9a", 1.2, 1], [1500, 3010, "#7f8fd8", 1.5, -1]].map(([x, yy, c, k, dir], i) => { const sy = up(yy as number); return sy < -100 || sy > 1180 ? null : <g key={i} transform={`translate(${(x as number) + (dir as number) * f * 1.6} ${sy + Math.sin(f / 14 + i) * 10}) scale(${(dir as number) * (k as number)} ${k})`}><Fish c={c as string} f={f + i * 7} /></g>; })}
      {f < down + 40 ? <g transform={`translate(${1010 + Math.sin(f / 9) * 34} ${330 + stone * 560 + Math.max(0, f - down) * 16}) rotate(${f * 5})`} opacity={0.95}><Stone s={0.8} /></g> : null}
      <g transform={`translate(0 ${f > down ? away : 0})`} opacity={1}>
        {card > 0 ? <><Letters f={f} at={24} text="What is at the bottom" x={1060} y={430} size={112} step={1} /><Letters f={f} at={46} text="of the sea?" x={1060} y={590} size={150} fill="#ffd45e" step={1} /></> : null}
      </g>
      {f > sun - 16 && f < down + 30 ? <g transform={`translate(1560 ${-150 + ramp(f, sun - 16, sun + 4) * 130 - ramp(f, down, down + 26) * 330}) scale(1.05)`}><SunnyArt id="su" t={f} flare={s.mouth("sunny") * 0.5} mood={live(s, "sunny", 6, { look: [-0.4, 1], brow: 0.8 })} /></g> : null}
      {f > blinkAt - 2 ? <g transform={`translate(${1090 + Math.sin(f / 22) * 16} ${700 + Math.cos(f / 27) * 10})`}><circle r={330} fill="url(#Dlamp)" opacity={glow} /><circle r={15} fill="#e8fdff" opacity={glow} /></g> : null}
      <Grain />
      <Says by={{ sunny: { x: 1010, y: 210, tx: 1450, ty: 90, max: 22 } }} />
    </Svg>
  );
};

export const ACT4: SceneDef[] = [
  { id: "card4", Comp: Card, items: [[2]] },
  { id: "s11", Comp: Scene11, sfx: () => S11_SFX, items: S11_ITEMS },
  { id: "s12", Comp: Scene12, cuts: (_, end) => [end("rc_12") + 24], sfx: (a, end) => [[a("rc_11") + 74, "pop-down", 0.35], [end("rc_13") + 26, "plink", 0.4]], items: [[0.9], "rc_11_narrator", [0.7], "rc_12_rock", [2.3], "rc_13_drip", [1.1]] },
  { id: "end", Comp: End, beats: (_, end) => ({ blink: end("rc_15") + 78 }), items: [[1.1], "rc_14_narrator", [0.3], "rc_15_sunny", hold(3.6), "rc_16_narrator", [2.8]] },
];

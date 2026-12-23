import React from "react";
import { DripArt, KidArt, MoonArt, SunnyArt } from "../../lib/cute/cast";
import { Grain, groundY, HORIZON, Stand } from "../../lib/cute/lawn";
import { blink, FONT, lightOf, mixSky, pop, ramp, rnd, track, type Cam } from "../../lib/cute/stage";
import { darkOf } from "../moon/act1";
import { Letters, Stamp } from "../moon/props";
import { Rock, Rodney } from "./act1";
import { ON_RODNEY } from "./act3";
import { Says, useS, type S } from "./engine";
import { Strike, strikeGlow, zigzag } from "./flash";
import { FOOTAGE } from "./footage";
import { breathe, DarkHouse, Duck, Garden, GARDEN, GARDEN_WIDE, halo, HOUSE_STEPS, live, lit, mix, near, Rain, RODNEY, SKY, SPOT, StandIn, Svg } from "./sets";

// Scenes 10 to 13 and the end card. STUBS: staging in script.md.

const TOP: Cam = { x: 1230, y: -120, z: 1.1 }, AT_ROCK: Cam = { x: 1060, y: 790, z: 1.5 };
/** The storm after real speed: between yellow-grey and violet. */
const DAY = mixSky(SKY.yellow, SKY.storm, 0.25);

/** The Empire State Building on a postcard, tallies down the edge. */
const Postcard: React.FC<{ f: number; from: number }> = ({ f, from }) => {
  const n = Math.round(ramp(f, from + 60, from + 150) * 20);
  return (
    <g>
      <rect width={1920} height={1080} fill="#4a3f86" />{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${-200 + i * 170} 1100 L ${100 + i * 170} -20`} stroke="#5a4f98" strokeWidth={44} opacity={0.5} />)}
      <g transform={`translate(960 ${540 + (1 - pop(f, from, 22)) * 700}) rotate(-3)`}>
        <rect x={-640} y={-420} width={1280} height={840} rx={18} fill="#1f1a4a" opacity={0.3} transform="translate(10 18)" /><rect x={-640} y={-420} width={1280} height={840} rx={18} fill="#fff6e2" />
        <clipPath id="pc"><rect x={-600} y={-380} width={900} height={760} rx={10} /></clipPath>
        <g clipPath="url(#pc)"><rect x={-600} y={-380} width={900} height={760} fill="#6d78b8" /><rect x={-600} y={60} width={900} height={330} fill="#8f94cc" />
          {Array.from({ length: 12 }, (_, i) => { const h = 150 + rnd(i, 8) * 190; return <g key={i}><rect x={-610 + i * 80} y={390 - h} width={74} height={h} fill={i % 2 ? "#4f558f" : "#5b629e"} />{Array.from({ length: 9 }, (_, j) => <rect key={j} x={-598 + i * 80 + (j % 3) * 20} y={404 - h + Math.floor(j / 3) * 30} width={10} height={15} fill="#ffdf8a" opacity={0.75} />)}</g>; })}
          <g fill="#d9cfe0"><rect x={-240} y={-30} width={190} height={420} /><rect x={-216} y={-160} width={142} height={140} /><rect x={-196} y={-214} width={102} height={60} /><path d="M -172 -214 L -160 -262 H -130 L -118 -214 Z" /></g><path d="M -145 -258 V -346" stroke="#d9cfe0" strokeWidth={9} strokeLinecap="round" />
          {Array.from({ length: 48 }, (_, i) => <rect key={i} x={-222 + (i % 6) * 29} y={-10 + Math.floor(i / 6) * 46} width={12} height={24} fill="#8d83ae" />)}</g>
        <text x={460} y={-300} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill="#6a5aa6">This year</text>
        {Array.from({ length: n }, (_, i) => { const g = Math.floor(i / 5), j = i % 5, x = 350 + (g % 2) * 130, y = -240 + Math.floor(g / 2) * 170; return <path key={i} d={j < 4 ? `M ${x + j * 24} ${y} l 3 92` : `M ${x - 16} ${y + 74} L ${x + 92} ${y + 16}`} stroke="#5a5570" strokeWidth={9} strokeLinecap="round" />; })}
      </g>
    </g>
  );
};
// 10. The same place, twice.
export const Scene10: React.FC = () => {
  const s = useS(); const { f } = s;
  if (f >= s.cuts[0] && f < s.cuts[1]) return <Svg><Postcard f={f} from={s.cuts[0]} /><Grain /></Svg>;
  const at = s.beat("flash"), sky = lit(DAY, strikeGlow(f, at)), L = lightOf(sky), late = f >= s.cuts[1];
  const cam = late ? track(f, [[s.at("a3_40") - 10, TOP], [s.at("a3_40") + 8, GARDEN_WIDE]]) : track(f, [[s.end("a3_35") - 4, TOP], [s.at("a3_36") - 12, AT_ROCK]]);
  const bx = RODNEY.x + 170, by = RODNEY.y - 60;
  return (
    <Svg>
      <Garden f={f * 1.4} cam={cam} sky={sky} cover={1} wind={0.7} water rodney={<Rodney s={s} L={L} look={late ? [0.2, 0.2] : [-0.3, 0.6]} smile={late ? 0.9 : -0.3} />} over={<Strike id="k" f={f} at={at} way={ON_RODNEY.way} ends={ON_RODNEY.ends} w={14} />}>
        <Rock s={s} L={L} />
        <g transform={`translate(${SPOT.bucket} ${groundY(SPOT.bucket) - 62}) scale(.56)`}><DripArt id="d" light={L} mood={live(s, "drip", 3, { look: [-0.8, 0] })} /></g>
        {f >= at ? <g transform={`translate(${bx} ${by}) scale(.62)`}><StandIn name="BOOM" color="#a99be0" f={f} mouth={s.mouth("boom")} look={[1, 0]} /></g> : null}
      </Garden>
      <Rain f={f} cam={cam} amount={0.8} />
      {late ? null : <Stamp f={f} at={s.beat("stamp")} x={1330} y={330} top="MYTH" bottom="BUSTED" crack s={1.05} />}
      <Grain />
      <Says by={{ rodney: near(cam, RODNEY.x, RODNEY.y, 450, -180, 1, { max: 22 }), rock: near(cam, SPOT.rock, 890, -260, -260), boom: near(cam, bx, by, 330, 60), a3_40: near(cam, RODNEY.x, RODNEY.y, -500, -30) }} />
    </Svg>
  );
};

// 11. The answer.
export const Scene11: React.FC = () => {
  const s = useS(); const { f } = s;
  const at = s.beat("flash"), sky = lit(mixSky(DAY, SKY.clearing, ramp(f, 0, s.at("a3_44"))), 0.5 * strikeGlow(f, at)), L = lightOf(sky);
  const cam = track(f, [[0, { x: 1300, y: 420, z: 0.8 }], [s.end("a3_42") + 40, { x: 1500, y: 520, z: 1 }], [s.at("a3_45"), { x: 1500, y: 520, z: 1 }], [s.dur, { x: 1420, y: 480, z: 0.9 }]]);
  const go = ramp(f, s.end("a3_45") - 20, s.dur + 40), swell = 1.25 + 0.2 * pop(f, at + 8, 26), bx = 1500 + ramp(f, 0, s.end("a3_42")) * 90 + go * 700, by = 420 - go * 60;
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} cover={1 + ramp(f, 0, s.dur) * 0.6} wind={0.3} water glint={{ x: 500, k: 0.5 * ramp(f, 60, 200) }} rodney={<Rodney s={s} L={L} look={[0.8, 0.8]} />}
        inSky={<Strike id="k" f={f} at={at} way={zigzag(1960, 250, 230)} w={4} />}>
        <Rock s={s} L={L} look={[0.8, -0.8]} />
        <g transform={`translate(${bx} ${by}) scale(${swell})`}><StandIn name="BOOM" color="#a99be0" f={f > s.end("a3_42") && f < at ? 0 : f} mouth={s.mouth("boom")} look={f < s.end("a3_42") ? [1, 0] : f < at ? [0, 0] : [1, -0.2]} /></g>
      </Garden>
      <Rain f={f} cam={cam} amount={0.5 * (1 - ramp(f, 20, s.at("a3_44")))} />
      <Grain />
      <Says by={{ boom: near(cam, bx, by, -470, -150, 1, { max: 20 }) }} />
    </Svg>
  );
};

/** Place 4: a flat sea under one huge grey cloud, standing on it. Lights come on inside and stay: `n` of them. */
const Tonga: React.FC<{ f: number; n: number; drop: number }> = ({ f, n, drop }) => {
  const y = -drop * 330, c = "#6d6a88", d = "#8d8aa8";
  return (
    <g>
      <defs><linearGradient id="TOs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f2c55" /><stop offset="1" stopColor="#a08fb4" /></linearGradient><linearGradient id="TOw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a6aa0" /><stop offset="1" stopColor="#2a2f66" /></linearGradient><radialGradient id="TOl"><stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor="#dfe6ff" stopOpacity=".9" /><stop offset="1" stopColor="#a9b8ff" stopOpacity="0" /></radialGradient><linearGradient id="TOc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d} /><stop offset="1" stopColor={c} /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#TOs)" />
      <g transform={`translate(0 ${y})`}>
        <path d="M 780 1130 C 800 980 740 860 700 760 H 1220 C 1180 860 1120 980 1140 1130 Z" fill={c} />
        {[[960, 1090, 230, 70], [960, 900, 200, 90], [900, 800, 250, 110], [1050, 790, 240, 110]].map(([x, q, rx, ry], i) => <ellipse key={i} cx={x} cy={q} rx={rx} ry={ry} fill="url(#TOc)" />)}
        {[[960, 330, 860, 250], [420, 460, 400, 170], [1500, 450, 420, 180], [960, 600, 620, 190], [700, 230, 420, 200], [1260, 220, 440, 200]].map(([x, q, rx, ry], i) => <ellipse key={i} cx={x + Math.sin(f / 70 + i) * 8} cy={q} rx={rx} ry={ry} fill="url(#TOc)" />)}
        <g fill={mix(d, "#ffffff", 0.16)} opacity={0.5}>{Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={240 + rnd(i, 1) * 1440} cy={150 + rnd(i, 2) * 440} rx={90 + rnd(i, 3) * 110} ry={40 + rnd(i, 4) * 40} />)}</g>
        {Array.from({ length: Math.floor(n) }, (_, i) => { const a = rnd(i, 61) * 6.283, r = Math.sqrt(rnd(i, 62)); return <circle key={i} cx={960 + Math.cos(a) * r * 780} cy={390 + Math.sin(a) * r * 260} r={9 + rnd(i, 63) * 15} fill="url(#TOl)" opacity={0.85} />; })}
        <rect y={1090} width={1920} height={500} fill="url(#TOw)" /><path d="M 700 1100 Q 960 1070 1220 1100 Q 960 1130 700 1100 Z" fill="#e6e0f0" opacity={0.7} />
        {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${rnd(i, 7) * 1900 + Math.sin(f / 24 + i) * 10} ${1120 + rnd(i, 9) * 240} q 16 -9 32 0 q 16 9 32 0`} stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.3} />)}
      </g>
    </g>
  );
};
/** Finger, brass doorknob, snap. */
const Doorknob: React.FC<{ s: S; from: number }> = ({ s, from }) => {
  const { f } = s, snap = s.beat("snap"), k = pop(f, from, 20), reach = ramp(f, from + 20, snap - 2), on = f >= snap && f < snap + 9;
  return (
    <g transform={`translate(960 520) scale(${k})`}>
      <clipPath id="dk"><circle r={400} /></clipPath><circle r={418} fill="#fff6e2" />
      <g clipPath="url(#dk)"><rect x={-400} y={-400} width={800} height={800} fill="#6f4468" /><path d="M -400 -140 H 400 M 60 -400 V 400" stroke="#5a3558" strokeWidth={12} /><circle cx={170} cy={0} r={104} fill="#c98a3a" /><circle cx={160} cy={-10} r={90} fill="#ffc95e" /><ellipse cx={128} cy={-46} rx={26} ry={16} fill="#fff3c4" transform="rotate(-36 128 -46)" />
        <path d={`M -480 ${70} L ${-130 + reach * 110} 20`} stroke="#f3b58e" strokeWidth={66} strokeLinecap="round" /><path d={`M ${-128 + reach * 110} 6 q 18 -2 24 12`} stroke="#fbd9c4" strokeWidth={13} fill="none" strokeLinecap="round" />
        {on ? <path d="M 16 14 l 16 -20 l 4 18 l 24 -14" stroke="#fff" strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
        {f > snap + 6 ? <g transform={`translate(-20 ${-90}) scale(${0.3 * pop(f, snap + 6, 16)}) rotate(${Math.sin(ramp(f, snap + 30, snap + 60) * Math.PI) * 24})`}><StandIn name="BOOM" color="#a99be0" /></g> : null}
      </g>
    </g>
  );
};
// 12. Take a guess.
export const Scene12: React.FC = () => {
  const s = useS(); const { f } = s;
  const c = s.cuts, tonga = (f >= c[0] && f < c[1]) || (f >= c[2] && f < c[3]);
  if (tonga) {
    const first = f < c[1];
    return <Svg><Tonga f={f} n={first ? ramp(f, c[0] + 16, s.at("rc_06") + 50) * 260 : 260} drop={first ? 0 : ramp(f, c[2] + 6, c[2] + 80)} /><Grain /></Svg>;
  }
  const sky = SKY.clearing, L = lightOf(sky), horizon = f >= c[3];
  const cam: Cam = horizon ? track(f, [[c[3], GARDEN], [s.at("rc_12") - 4, { x: 1030, y: 610, z: 1.5 }]]) : f < c[1] ? GARDEN_WIDE : track(f, [[c[1], GARDEN_WIDE], [s.end("rc_10") + 4, GARDEN_WIDE], [s.end("rc_10") + 26, { x: SPOT.rock + 40, y: 860, z: 1.9 }]]);
  const look: [number, number] = horizon ? [-0.9, -0.3] : [0, 0];
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} cover={1.6} water glint={{ x: 560, k: 0.5 }} volcano={{ look: [0.6, 0], open: s.mouth("volcano") }} rodney={<Rodney s={s} L={L} look={look} />}>
        <Rock s={s} L={L} look={horizon ? [-0.9, -0.3] : [0, 0]} />
        <Stand x={SPOT.bucket + 200} foot={135} s={0.85} dy={110} sq={breathe(f)}><DripArt id="d" light={L} mood={live(s, "drip", 3, { look })} /></Stand>
        <Stand x={SPOT.kid} foot={172} s={0.7} dy={60}><KidArt id="k" light={L} up={0} /></Stand>
      </Garden>
      {horizon ? (() => { const at = near(cam, 985, HORIZON - 60, 0, 0, 0.5); return <g transform={`translate(${at.tx} ${at.ty}) scale(.42)`}><StandIn name="EMBER" color="#ff9a5c" f={f} mouth={s.mouth("ember")} /></g>; })() : null}
      {horizon && f >= s.beat("knob") ? <Doorknob s={s} from={s.beat("knob")} /> : null}
      <Grain />
      <Says by={{ drip: near(cam, SPOT.bucket + 200, 900, 330, -170), rodney: near(cam, RODNEY.x, RODNEY.y, 420, -20), rock: near(cam, SPOT.rock, 890, -40, -170), ember: near(cam, 985, HORIZON - 60, 330, -230, 0.5), volcano: near(cam, 700, HORIZON - 60, -330, -250, 0.5) }} />
    </Svg>
  );
};

/** The kid from above, arms out, facing along `turn` degrees. */
const KidAbove: React.FC<{ turn: number; step: number }> = ({ turn, step }) => (
  <g transform={`rotate(${turn})`}>
    <ellipse cx={6} cy={8} rx={70} ry={84} fill="#0c0d2c" opacity={0.45} /><path d={`M 4 -52 Q 60 ${-86 + step * 8} 104 -58 M 4 52 Q 60 ${86 + step * 8} 104 58`} stroke="#c06a78" strokeWidth={30} strokeLinecap="round" fill="none" /><circle cx={108} cy={-58} r={16} fill="#c99488" /><circle cx={108} cy={58} r={16} fill="#c99488" />
    <ellipse rx={46} ry={70} fill="#c06a78" /><path d="M 44 0 C 44 40 14 54 -10 52 C -44 48 -56 20 -54 -2 C -52 -36 -28 -54 -4 -52 C 24 -50 44 -30 44 0 Z" fill="#5a3a4a" /><path d="M -10 -6 q -18 -6 -22 8 q 6 14 20 6 M 8 -30 q -20 -6 -30 0 M 10 30 q -16 8 -30 2" stroke="#47303f" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
// 13. The lights go out.
export const Scene13: React.FC = () => {
  const s = useS(); const { f } = s;
  const strike = s.beat("flash"), [inn, out] = s.cuts;
  if (f >= inn && f < out) {
    const n = HOUSE_STEPS.length - 1, each = (s.beat("door") - inn - 24) / n, u = Math.min(n, Math.max(0, (f - inn - 12) / each)), i = Math.min(n - 1, Math.floor(u)), k = ramp(u - i, 0, 0.55);
    const [a, b] = [HOUSE_STEPS[i], HOUSE_STEPS[i + 1]], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, open = ramp(f, s.beat("door"), s.beat("door") + 24);
    const dots = HOUSE_STEPS.slice(0, i + 1).flatMap(([px, py], j) => { const q = j < i ? HOUSE_STEPS[j + 1] : [x, y], len = Math.hypot(q[0] - px, q[1] - py), m = Math.floor(len / 46), ang = (Math.atan2(q[1] - py, q[0] - px) * 180) / Math.PI; return Array.from({ length: m }, (_, d) => ({ x: px + ((q[0] - px) * d) / m, y: py + ((q[1] - py) * d) / m, ang, side: d % 2 ? 1 : -1 })); });
    return (
      <Svg>
        <DarkHouse f={f} door={open} light={mix("#c9d6ff", "#ffffff", strikeGlow(f, strike))}>
          {dots.map((d, j) => <ellipse key={j} rx={13} ry={7} transform={`translate(${d.x} ${d.y}) rotate(${d.ang}) translate(0 ${d.side * 13})`} fill="#cfd6ff" opacity={0.6} />)}
          <g transform={`translate(${HOUSE_STEPS[2][0] - 66} ${HOUSE_STEPS[2][1] + 40}) scale(1 ${1 - 0.25 * ramp(f, inn + 12 + each * 1.9, inn + 12 + each * 2) * (1 - ramp(f, inn + 12 + each * 2.1, inn + 12 + each * 2.3))})`}><Duck /></g>
          <g transform={`translate(${x} ${y})`}><KidAbove turn={(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI} step={Math.sin(f / 3) * (k > 0 && k < 1 ? 1 : 0)} /></g>
        </DarkHouse>
        <Grain />
      </Svg>
    );
  }
  const moon = f >= out, w = [0, 1, 2, 3].map((i) => 1 - ramp(f, s.beat(`w${i}`), s.beat(`w${i}`) + 3)), dark = 1 - (w[0] + w[1] + w[2] + w[3]) / 4;
  const sky = moon ? SKY.silver : mixSky(SKY.dusk, SKY.dark, dark), L = lightOf(sky), mx = 560, my = 520;
  const cam: Cam = moon ? { x: 900 + ramp(f, out, s.dur) * 30, y: 640, z: 1.08 } : track(f, [[0, { x: 900, y: 560, z: 0.85 }], [s.end("rc_15"), { x: 560, y: 660, z: 1.45 }]]);
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} cover={moon ? 0 : 1.5 + ramp(f, 0, s.end("rc_15")) * 0.5} windows={moon ? [0, 0, 0, 0] : [w[0], w[1], w[2], w[3]]} door={moon ? 1 : 0} water glint={moon ? { x: mx + 40, k: 0.9 } : undefined} clear={moon ? { x: mx, y: my, r: 80 } : undefined}
        inSky={moon ? <g transform={`translate(${mx} ${my - ramp(f, out, s.dur) * 24}) scale(.42)`}>{halo(330)}<MoonArt id="m" phase={0} {...darkOf(sky)} face={false} doug={0} /></g> : undefined} rodney={<Rodney s={s} L={L} look={moon ? [-0.9, 0] : [0, 0.4]} />}>
        <Rock s={s} L={L} look={[-0.7, -0.6]} />
        <g transform={`translate(${SPOT.bucket} ${groundY(SPOT.bucket) - 62}) scale(.56)`}><DripArt id="d" light={L} mood={live(s, "drip", 3, { look: [-0.9, -0.7], smile: 0.6 })} /></g>
        {moon ? <Stand x={SPOT.house + 4} foot={172} s={0.42} dy={-2}><KidArt id="k" light={L} up={0} /></Stand> : null}
      </Garden>
      <Grain />
    </Svg>
  );
};

/** End card. */
export const EndCard: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKY.silver, cam: Cam = { x: 560, y: 400, z: 1 };
  const rise = pop(f, s.at("rc_18") - 6, 22);
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} clear={{ x: 820, y: 180, r: 230 }} glint={{ x: 760, k: 0.8 }} inSky={<g transform="translate(820 150) scale(1.05)">{halo(300)}<MoonArt id="m" phase={0.02 + ramp(f, 0, s.dur) * 0.2} {...darkOf(sky)} mood={{ smile: 0.5, look: [0, 0.5], shut: blink(f, 1) }} doug={0} /></g>} />
      <Letters f={f} at={s.at("rc_17") + 22} text="Why does the moon" x={960} y={490} size={120} step={1} /><Letters f={f} at={s.at("rc_17") + 42} text="change shape?" x={960} y={640} size={140} fill="#ffd45e" step={1} />
      <g transform={`translate(210 ${1260 - rise * 330}) scale(.95)`}><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.6} mood={live(s, "sunny", 6, { look: [0.6, -0.3] })} /></g>
      <text x={1890} y={1050} textAnchor="end" fontFamily={FONT} fontWeight={500} fontSize={26} fill="#fff" opacity={0.75}>{FOOTAGE.credit}</text>
      <Grain />
      <Says by={{ sunny: { x: 640, y: 850, tx: 300, ty: 930, max: 16 } }} />
    </Svg>
  );
};

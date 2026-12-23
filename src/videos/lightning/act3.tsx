import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { DripArt, type Light } from "../../lib/cute/cast";
import { Grain, groundY } from "../../lib/cute/lawn";
import { FONT, lightOf, mixSky, pop, ramp, rnd, track, type Cam } from "../../lib/cute/stage";
import { Rock, Rodney } from "./act1";
import { Crackle, PuffArt, RodneyArt, type Pt } from "./cast";
import { Says, useS } from "./engine";
import { Blaze, FACE, Flash, grow, HIGH, LEFTY, RIGHT, Strike, strikeGlow, strikeOn, TIP, TRUNK, WAY } from "./flash";
import { FOOTAGE } from "./footage";
import { Gap, Garden, GARDEN_WIDE, live, lit, near, PoleSpark, PoleTop, PoolRuler, Rain, RODNEY, SKY, SPOT, StandIn, Svg, type Clear } from "./sets";

// Scenes 7 to 9b. STUBS: staging in script.md.

const FACE_AT: Pt = [TIP[0], TIP[1] + 150];
/** Lefty is out of the top of this one; both faces are in it, hers at the right edge. */
export const TWO_SHOT: Cam = { x: 1218, y: 826, z: 1.25 };
/** The whole unbroken arm, from her to his hand. */
export const REVEAL: Cam = { x: 1040, y: 430, z: 1 };
/** From Rodney to the cloud. */
export const FULL: Cam = { x: 1330, y: 130, z: 0.55 };
const sky = SKY.storm, L: Light = { ...lightOf(sky), k: 0.85 };

// 7. One swimming pool.
export const Scene7: React.FC = () => {
  const s = useS(); const { f } = s;
  if (f < s.cuts[0]) {
    // the shed roof and one hanging drop above the bucket
    const cam: Cam = { x: 1400, y: 700, z: 1.7 }, drip: Pt = [SPOT.bucket, 690];
    return (
      <Svg>
        <Garden f={0} cam={cam} sky={sky} cover={1} kid={{ duck: true, wave: 1.2 }}><g transform={`translate(${drip[0]} ${drip[1]}) scale(.62)`}><DripArt id="d" light={L} mood={live(s, "drip", 3, { look: [0, 0] })} /></g></Garden>
        <Rain f={f} slow={1} cam={cam} clear={[[1130, 520, 230], [700, 300, 300]]} /><Grain />
        <Says by={{ drip: near(cam, drip[0], drip[1], -470, -190) }} />
      </Svg>
    );
  }
  if (f >= s.cuts[1] && f < s.cuts[2]) {
    // the slow slide: washing line pole, weathercock, Rock
    const a = s.beat("line"), b = s.beat("cock"), c = s.beat("rock");
    const cam = track(f, [[s.cuts[1], { x: 1740, y: 760, z: 1.7 }], [b - 12, { x: 1700, y: 760, z: 1.7 }], [b + 14, { x: SPOT.house + 60, y: 640, z: 1.9 }], [c - 12, { x: SPOT.house + 90, y: 640, z: 1.9 }], [c + 14, { x: SPOT.rock, y: 850, z: 1.9 }]]);
    return (
      <Svg>
        <Garden f={0} cam={cam} sky={sky} cover={1} kid={{ duck: true, wave: 1.2 }} effort={{ line: ramp(f, a, a + 20), cock: ramp(f, b + 6, b + 24) }}><Rock s={s} L={L} look={[0, 0]} />
          {Array.from({ length: 22 }, (_, i) => { const x = 200 + rnd(i, 3) * 1900; return <Crackle key={i} kind="plus" x={x} y={groundY(x) + 10 + rnd(i, 4) * 120 - ramp(f, s.at("a3_03") - 20, s.at("a3_03") + 60) * 50} r={9} />; })}
        </Garden>
        <Rain f={f} slow={1} cam={cam} clear={[[960, 560, 330]]} /><Grain />
        <Says by={{ rock: near(cam, SPOT.rock, 890, 420, -260) }} />
      </Svg>
    );
  }
  const first = f < s.cuts[1], look1 = s.beat("down"), look2 = s.beat("right"), pan = s.beat("left");
  const cam = first ? TWO_SHOT : track(f, [[s.cuts[2], { x: 760, y: 756, z: 1.5 }], [s.at("a3_07") - 12, { x: 760, y: 756, z: 1.5 }], [s.at("a3_07") + 8, TWO_SHOT], [pan + 10, TWO_SHOT], [pan + 78, REVEAL]]);
  const hand = first ? 0 : ramp(f, s.beat("grow"), s.beat("grow") + 60) * (0.62 + 0.38 * ramp(f, pan + 60, pan + 80));
  const reach = first ? 0.86 + 0.14 * ramp(f, s.cuts[0], s.cuts[0] + 24) : 1, still = f >= pan + 78;
  const clear: Clear[] = [[1750, 420, 260], [1200, 460, 240]];
  const look: [number, number] = first ? [-0.5, 0.8] : f < look1 ? [-1.3, 0.2] : f < look2 ? [0, 1.6] : f < pan ? [1.5, 0.4] : [-1.5, -0.8];
  return (
    <Svg>
      <PoleTop f={f} cam={cam} sky={sky} pluses={ramp(f, s.at("a3_05"), s.at("a3_05") + 60) || (first ? 0.4 : 0)} clear={clear} garden={{ kid: { duck: true, wave: 1.2 } }}
        rodney={<RodneyArt id="ro" light={L} tie={-6} mood={live(s, "rodney", 2, { look: first ? [0.8, -0.2] : still ? [1.2, -2] : f < s.at("a3_07") ? [0, -2] : [1.4, -0.4], brow: 0.35, smile: 0.9 })} />}>
        {still ? <Gap x={712} y={362} /> : null}
        <Flash id="fl" limbs={[grow({ ...TRUNK, p: TRUNK.p.map(([x, y, w], i) => [x, i === TRUNK.p.length - 1 ? y + 90 * ramp(f, look1, look1 + 8) * (1 - ramp(f, look1 + 24, look1 + 32)) : y, w]) }, 9 * reach), LEFTY, HIGH, f > look2 && !first ? grow(RIGHT, 3 * ramp(f, look2, look2 + 8)) : null]} face={{ at: FACE, s: 0.9, mood: live(s, "flash", 3, { look, brow: 0.35 }) }} />
        {first ? <g transform={`translate(${1130 + (1 - pop(f, s.at("a3_02") - 26, 26)) * 1100} ${880}) rotate(90) translate(0 -80)`}><PoolRuler len={360} w={130} duckLook={-1} /></g> : null}
        <PoleSpark reach={hand} f={f} turn={still ? -38 : -20} />
      </PoleTop>
      <Grain />
      <Says by={{ rodney: near(cam, FACE_AT[0], FACE_AT[1], 400, 250, 1, { max: 18 }), a3_06: near(cam, FACE_AT[0], FACE_AT[1], 540, 60, 1, { max: 18 }), flash: near(cam, FACE[0], FACE[1], -480, 330, 1, { max: 22 }) }} />
    </Svg>
  );
};

/** Where the Puffs sit in the way she came: x, y, scale. */
const INSIDE: [number, number, number][] = [[1360, 60, 0.8], [1090, 120, 0.86], [1300, 300, 0.9], [980, 330, 0.8], [1160, 500, 1.12], [860, 560, 0.84], [1040, 740, 0.92], [760, 800, 0.9], [930, 980, 0.95], [650, 1030, 0.86]];
const HERO = 4;
// 8. The touch.
export const Scene8: React.FC = () => {
  const s = useS(); const { f } = s;
  const touch = s.beat("touch");
  if (f >= s.cuts[0] && f < s.cuts[1]) {
    const y = track(f, [[s.cuts[0], { y: 1240 }], [s.beat("litUp") - 10, { y: 700 }], [s.beat("litUp") + 14, { y: 430 }], [s.at("a3_13"), { y: 420 }], [s.end("a3_13") + 30, { y: -200 }]]).y;
    return (
      <Svg>
        <defs><linearGradient id="IBbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#272260" /><stop offset="1" stopColor="#5a51a8" /></linearGradient><linearGradient id="IBch" gradientUnits="userSpaceOnUse" x1="0" y1={y - 90} x2="0" y2={y + 170}><stop offset="0" stopColor="#6a5fc2" /><stop offset="1" stopColor="#cfe6ff" /></linearGradient></defs>
        <rect width={1920} height={1080} fill="url(#IBbg)" />
        <path d="M 1050 -60 L 830 480 L 960 500 L 420 1140 H 1010 L 1330 520 L 1200 500 L 1560 -60 Z" fill="url(#IBch)" stroke="#e6f1ff" strokeOpacity={0.75} strokeWidth={12} strokeLinejoin="round" />
        {INSIDE.map(([x, py, k], i) => { const on = py > y - 30, me = i === HERO; return <g key={i} transform={`translate(${x} ${py}) scale(${k})`}><PuffArt id={`p${i}`} state={on ? "lit" : "dim"} cheeks={0} cheeky t={i} mood={me ? live(s, "puff", 4, { look: f > s.beat("litUp") + 14 && f < s.at("a3_12") ? [0, 1.4] : [0, 0] }) : { look: [0, on ? -0.4 : 1.2] }} /></g>; })}
        <Grain />
        <Says by={{ puff: { x: 470, y: 330, tx: 1080, ty: 500, max: 18 } }} />
      </Svg>
    );
  }
  const inside = f >= s.cuts[1], up = s.beat("climb"), full = s.beat("full");
  // each run is one soft glow along the same path; never two within a second
  const run = (at: number) => (f < at ? 0 : ramp(f, at, at + 14) * (1 - ramp(f, at + 18, at + 44)));
  const runs = [s.at("a3_17"), s.at("a3_18"), s.beat("ring"), s.beat("last")], glow = inside ? Math.max(1 - 0.75 * ramp(f, full + 30, full + 70), ...runs.map(run)) : 1;
  const reach = inside ? ramp(f, up, full, 700, 3600) : ramp(f, touch, touch + 8, 60, 900);
  const cam = inside ? track(f, [[s.cuts[1], REVEAL], [up, REVEAL], [full, FULL], [s.end("a3_14"), FULL], [s.at("a3_15"), { x: 1180, y: 330, z: 0.8 }]]) : REVEAL;
  const back = s.beat("rewind"), roll = f >= back ? 1 - ramp(f, back, s.dur - 4) : 1, slow = (g: number) => (g >= back ? 1 + 1.6 * ramp(g, back, back + 6) : 1);
  const born = inside ? pop(f, full + 4, 24) : 0, touched = f >= touch, lights = touched && f < back;
  return (
    <Svg>
      <PoleTop f={f} cam={cam} sky={lit(sky, touched && !inside ? strikeGlow(f, touch) * 0.6 : 0)} slow={slow} pluses={touched ? 0 : 1} clear={[[1500, 420, 330], [1000, 420, 330]]} garden={{ kid: { duck: true, wave: 1.2 } }}
        rodney={<RodneyArt id="ro" light={L} tie={-6} mood={live(s, "rodney", 2, { look: touched ? [1.4, -1.8] : [1.2, -2], brow: 0.6, open: touched && !inside ? 0.8 : 0 })} />}>
        {touched ? null : <Gap x={712} y={362} />}
        <g opacity={inside ? 0.85 : 1}><Flash id="fl" limbs={[grow(TRUNK, 9 * roll), roll > 0.6 ? grow(LEFTY, 17.5 * (roll - 0.6)) : null, roll > 0.4 ? HIGH : null, roll > 0.5 ? RIGHT : null]} minus={!inside} face={roll > 0.84 ? { at: FACE, s: 0.9, mood: live(s, "flash", 3, { look: [-1, 0.4], brow: 0.35 }) } : undefined} /></g>
        {lights ? <g opacity={glow}><Blaze id="bz" limbs={WAY} at={[TIP[0], TIP[1]]} reach={reach} /></g> : null}
        {born > 0 && f < back ? <g transform={`translate(1240 -120) scale(${born * (0.7 + ramp(f, full, s.beat("rewind")) * 0.9)})`} opacity={0.85}><StandIn name="BOOM" color="#a99be0" f={f} mouth={0.2} /></g> : null}
        <PoleSpark reach={f < back ? 1 : roll} f={touched ? f * 2 : f} turn={-38 + (inside ? Math.max(...runs.map(run)) * 14 : 0)} />
      </PoleTop>
      <Grain />
      <Says by={{ flash: near(cam, FACE[0], FACE[1], 60, 380, 1, { max: 30 }), rodney: near(cam, FACE_AT[0], FACE_AT[1], 330, 300, 1, { max: 22 }) }} />
    </Svg>
  );
};

/** She strikes Rodney at real speed: scenes 9 and 10. */
export const ON_RODNEY = strikeOn([SPOT.tip[0], SPOT.tip[1]]);
// 9. Real speed.
export const Scene9: React.FC = () => {
  const s = useS(); const { f } = s;
  const at = s.beat("flash"), day = lit(mixSky(SKY.yellow, SKY.storm, 0.25), strikeGlow(f, at)), l = lightOf(day);
  const cam = track(f, [[0, GARDEN_WIDE], [s.beat("plink") - 26, GARDEN_WIDE], [s.beat("plink") - 6, { x: 1430, y: 800, z: 1.7 }], [s.end("a3_27") + 4, { x: 1430, y: 800, z: 1.7 }], [s.at("a3_28") + 4, { x: 1230, y: -120, z: 1.1 }], [s.at("a3_29") + 60, { x: 1230, y: -120, z: 1.1 }], [s.end("a3_29"), GARDEN_WIDE]]);
  const away = ramp(f, s.end("a3_26"), s.end("a3_26") + 60);
  const boom = f >= at ? 1 : 0, fall = ramp(f, s.beat("plink") - 12, s.beat("plink"));
  const bx = RODNEY.x + 170 + away * 260, by = RODNEY.y - 60;
  return (
    <Svg>
      <Garden f={f * 1.6} cam={cam} sky={day} wind={1} cover={1} kid={{ duck: true, wave: f / 4 }} water rodney={<Rodney s={s} L={l} tie={f * 12} look={f > at ? [0.4, -0.6] : [0, 0]} brow={f > at ? 0.7 : undefined} />}
        over={<Strike id="k" f={f} at={at} way={ON_RODNEY.way} ends={ON_RODNEY.ends} w={14} />}>
        <Rock s={s} L={l} />
        <g transform={`translate(${SPOT.bucket} ${430 + fall * (groundY(SPOT.bucket) - 480)}) scale(.5)`} opacity={f > s.beat("plink") - 14 ? 1 : 0}><DripArt id="d" light={l} mood={live(s, "drip", 3)} /></g>
        <g transform={`translate(${bx} ${by}) scale(${0.62 + away * 0.3})`} opacity={boom}><StandIn name="BOOM" color="#a99be0" f={f} mouth={s.mouth("boom")} look={[1, 0]} /></g>
      </Garden>
      <Rain f={f} cam={cam} /><Grain />
      <Says by={{ boom: near(cam, bx, by, 330, -60), drip: near(cam, SPOT.bucket, 900, -430, -260), rodney: near(cam, RODNEY.x, RODNEY.y, 430, 220) }} />
    </Svg>
  );
};

/** One part of the footage, from film frame `from`. Each part of the file is longer than it needs to be. */
const Clip: React.FC<{ from: number; to: number; start: number }> = ({ from, to, start }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><OffthreadVideo muted src={staticFile(FOOTAGE.src)} startFrom={start} style={{ position: "absolute", left: 480, top: 0, width: 960, height: 1084, maskImage: "linear-gradient(90deg, transparent, #000 13%, #000 87%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 13%, #000 87%, transparent)" }} /></Sequence>
);
// 9b. Somebody filmed one.
export const Scene9b: React.FC = () => {
  const s = useS(); const { f } = s;
  if (f < s.cuts[0]) {
    const day = mixSky(SKY.yellow, SKY.storm, 0.25), cam: Cam = { x: 1230, y: -120, z: 1.1 };
    return <Svg><Garden f={f * 1.6} cam={cam} sky={day} cover={1} rodney={<Rodney s={s} L={lightOf(day)} look={[0, 0.2]} smile={0.1} />} /><Rain f={f} cam={cam} amount={0.7} /><Grain /><Says by={{ rodney: near(cam, RODNEY.x, RODNEY.y, 450, -190) }} /></Svg>;
  }
  const eyes = s.beat("eyes"), slowed = s.beat("slowed"), win = s.beat("win"), peek = pop(f, s.at("a3_34") - 14, 20);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#131313, #161616 60%, #090909)" }}>
      <Clip from={eyes} to={slowed} start={FOOTAGE.eyes} /><Clip from={slowed} to={win} start={FOOTAGE.slowed} /><Clip from={win} to={s.dur + 40} start={FOOTAGE.flash} />
      <Svg>
        <text x={1890} y={1050} textAnchor="end" fontFamily={FONT} fontWeight={500} fontSize={27} fill="#fff" opacity={0.75 * ramp(f, eyes + 20, eyes + 40)}>{FOOTAGE.credit}</text>
        {peek > 0.01 ? <g transform={`translate(330 ${1230 - peek * 290}) scale(1.35)`}><RodneyArt id="ro" light={{ x: 0.7, y: -0.7, shade: "#1c1c30", rim: "#ffffff", k: 0.9 }} tie={-6} mood={live(s, "rodney", 2, { look: [1.2, -1.2], brow: 0.8 })} /></g> : null}
        <Says by={{ rodney: { x: 330, y: 560, tx: 330, ty: 900, max: 14 } }} />
      </Svg>
    </AbsoluteFill>
  );
};

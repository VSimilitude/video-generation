import React from "react";
import { CloudiaArt, CuteFace, DripArt, KidArt, MoonArt, RockArt, SunnyArt, type Mood } from "../../lib/cute/cast";
import { Grain, groundY, Lawn, SKY_DEPTH, Stand } from "../../lib/cute/lawn";
import { blink, lightOf, mixSky, pop, ramp, SKIES, toScreen, track, WIDE, type Cam, type Sky } from "../../lib/cute/stage";
import { Says, useS, type Anchor, type S } from "./engine";
import { Letters, Stamp, Stars, WashingLine, World } from "./props";

export const Svg: React.FC<React.PropsWithChildren> = ({ children }) => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>{children}</svg>;
export const halo = (r: number, k = 1, c = "#fff2c2") => (
  <g><defs><radialGradient id="mhalo"><stop offset="0" stopColor={c} stopOpacity={0.7 * k} /><stop offset=".4" stopColor={c} stopOpacity={0.22 * k} /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs><circle r={r} fill="url(#mhalo)" /></g>
);
/** Seen from the lawn, her unlit side is simply not there (Mike, 2026-12-22). */
export const darkOf = (sky: Sky) => ({ dark: sky.mid, darkCrater: sky.mid, darkK: 0 });
/** Bubble anchor for something at stage (x, y) under a camera; (dx, dy) places the bubble from it. */
export const near = (cam: Cam, x: number, y: number, dx: number, dy: number, depth = 1, extra: Partial<Anchor> = {}): Anchor => {
  const [tx, ty] = toScreen(cam, x, y, depth);
  return { x: tx + dx, y: ty + dy, tx, ty, ...extra };
};
export const live = (s: S, who: string, phase: number, m: Mood = {}): Mood => ({ ...m, open: s.mouth(who), shut: m.shut ?? (blink(s.f, phase) && s.mouth(who) === 0) });
/** Light spilling over the horizon from someone below it. */
export const Glow: React.FC<{ x: number; y: number; r: number; k?: number }> = ({ x, y, r, k = 1 }) => <circle cx={x} cy={y} r={r} fill="url(#Lglow)" opacity={k} />;
const hop = (f: number, at: number, h = 60, len = 16) => { const t = (f - at) / len; return t > 0 && t < 1 ? Math.sin(t * Math.PI) * h : 0; };
const breathe = (f: number, ph = 0) => Math.sin(f / 11 + ph) * 0.014;

// 1. Full moon rises. Everybody waves.
export const Scene1: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = mixSky(SKIES.sunset, SKIES.night, ramp(f, 0, 150));
  const L = lightOf({ ...sky, lx: -0.5, ly: -0.85 });
  const cam = track(f, [[0, { x: 1000, y: 610, z: 1.14 }], [s.at("co_06"), { x: 940, y: 540, z: 1 }], [s.at("co_07") - 20, { x: 940, y: 540, z: 1 }], [s.at("co_07") + 10, { x: 960, y: 540, z: 1.06 }], [s.end("co_09"), { x: 960, y: 540, z: 1.06 }], [s.end("co_09") + 24, WIDE], [s.dur, { x: 940, y: 545, z: 1.03 }]]);
  const close = ramp(f, s.at("co_07") - 24, s.at("co_07") + 6) * (1 - ramp(f, s.end("co_09") - 6, s.end("co_09") + 20));
  const mx = 1060 + ramp(f, 0, s.dur) * 60 - close * 330, my = 830 - ramp(f, 0, 110) * 520 + close * 70, ms = 1.62 + close * 1.3;
  const roll = s.at("co_07"), names = [0, 0.27, 0.52, 0.76].map((k) => roll + k * (s.end("co_07") - roll));
  const hi = [0, 1, 2, 3].map((i) => ramp(f, names[i], names[i] + 6) * (1 - ramp(f, names[i] + 22, names[i] + 34)));
  hi.push(ramp(f, s.at("co_08"), s.at("co_08") + 6) * (1 - ramp(f, s.end("co_09"), s.end("co_09") + 10)));
  const wv = s.at("co_06");
  const waving = f > wv && f < roll - 10;
  const arrive = ramp(f, s.at("co_03_") - 34, s.at("co_03_") - 4);
  const talk = s.talking("drip");
  const dripX = 1700 - arrive * 420;
  return (
    <Svg>
      <Lawn f={f} cam={cam} sky={sky} glint={{ x: 990, k: ramp(f, 40, 120) }}
        inSky={<g transform={`translate(${mx} ${my}) scale(${ms})`}>{halo(300)}<MoonArt id="m" phase={0} {...darkOf(sky)} hi={hi} doug={0.85 * ramp(f, s.at("co_08"), s.at("co_08") + 6)} mood={live(s, "moon", 1, { look: f > roll ? [0, 0] : [-0.1, 0.5], smile: 0.8 })} /></g>}>
        <WashingLine f={f} n={ramp(f, s.end("co_09") + 14, s.end("co_09") + 28)} />
        <Stand x={940} foot={172} s={0.95} sq={breathe(f)}><KidArt id="k" light={L} up={waving || f > s.at("co_03b") ? ramp(f, wv, wv + 10) * (1 - ramp(f, roll - 14, roll)) : 0} wave={f / 4} /></Stand>
        <Stand x={dripX} foot={135} sq={breathe(f, 2) + s.mouth("drip") * 0.03} lift={Math.abs(Math.sin(arrive * Math.PI * 3)) * 34 + hop(f, s.at("co_03b"), 40)}><DripArt id="d" light={L} wave={waving || (talk && f < roll) ? f / 4 : 0} mood={live(s, "drip", 3, { look: f < s.at("co_03b") ? [-0.6, 0] : [-0.5, -0.9] })} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ moon: near(cam, mx, my + 40, 420, 40, SKY_DEPTH), drip: near(cam, dripX, 790, 300, -210), co_07: near(cam, dripX, 790, 300, -250, 1, { max: 26 }) }} />
    </Svg>
  );
};

// 2. Three nights later.
export const Scene2: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKIES.late; const L = lightOf({ ...sky, lx: -0.4 });
  const see = s.at("co_12"), cry = s.at("co_14"), hat = s.end("co_15") + 16;
  const walk = ramp(f, 0, see - 22);
  const x = 1900 - walk * 640;
  const cam = track(f, [[0, WIDE], [cry - 6, { x: 1000, y: 540, z: 1.05 }], [cry + 10, { x: 1200, y: 700, z: 1.62 }], [s.at("co_15") - 4, { x: 1200, y: 700, z: 1.62 }], [s.at("co_15") + 12, { x: 1020, y: 560, z: 1.08 }], [hat - 8, { x: 1020, y: 560, z: 1.08 }], [hat + 14, { x: 1260, y: 770, z: 2.0 }], [s.dur, { x: 1260, y: 770, z: 2.1 }]]);
  const scared = f > cry && f < s.end("co_14");
  return (
    <Svg>
      <Lawn f={f + 900} cam={cam} sky={sky} glint={{ x: 900, k: 0.6 }} clear={{ x: 890, y: 290, r: 230 }}
        inSky={<g transform="translate(880 290) scale(1.55)">{halo(290, 0.8)}<MoonArt id="m" phase={0.13} tilt={8} {...darkOf(sky)} mood={live(s, "moon", 1, { look: [0.4, 0.7], smile: 0.5, brow: f > cry ? 0.6 : undefined })} /></g>}>
        <WashingLine f={f} n={1} />
        <Stand x={x} foot={135} sq={breathe(f, 2) + (scared ? Math.sin(f) * 0.03 : 0)} lift={f < see - 22 ? Math.abs(Math.sin(f / 6)) * 22 : hop(f, cry, 90, 18)} rot={f < see - 22 ? Math.sin(f / 6) * 5 : 0}>
          <DripArt id="d" light={L} hat={f >= hat ? 1 : 0} hatY={(1 - pop(f, hat, 16)) * 260} wave={scared || f > s.at("co_17") ? f / 3 : 0} mood={live(s, "drip", 3, { look: f < see - 14 ? [-0.7, 0.1] : f > hat ? [0, 0] : [-0.8, -0.9], brow: f > see - 14 && f < hat ? -0.7 : undefined, smile: f > see - 14 && f < hat ? -0.3 : 1 })} />
        </Stand>
      </Lawn>
      <Grain />
      <Says by={{ moon: near(cam, 880, 330, 430, -20, SKY_DEPTH), drip: near(cam, x, 790, f > hat ? 520 : 330, f > hat ? -230 : -250), co_14: near(cam, x, 790, -560, -120) }} />
    </Svg>
  );
};

// Title.
export const Title: React.FC = () => {
  const s = useS(); const { f } = s;
  const eat = 0.02 + ramp(f, 10, s.dur - 20) * 0.4;
  return (
    <Svg>
      <defs><radialGradient id="tbg" cy=".45"><stop offset="0" stopColor="#6457ae" /><stop offset="1" stopColor="#1f1c52" /></radialGradient></defs>
      <rect width={1920} height={1080} fill="url(#tbg)" /><Stars f={f} />
      <g transform={`translate(960 330) scale(${2.5 + f * 0.0015})`}><g transform={`translate(${-eat * 200} 0)`}>{halo(230, 1 - eat * 1.7)}</g><MoonArt id="m" phase={eat} darkK={0} mood={{ look: [0, 0.3], smile: 0.4, shut: blink(f, 2) }} /></g>
      <Letters f={f} at={4} text="The Case of the" x={960} y={740} size={104} />
      <Letters f={f} at={16} text="Missing Moon" x={960} y={920} size={186} fill="#ffd45e" />
      <g transform={`translate(${1560 + (1 - pop(f, 34, 20)) * 500} 400) rotate(-8) scale(1.5)`}><DripArt id="d" light={{ x: -0.6, y: -0.8, shade: "#2a2466", rim: "#fff3cf", k: 0.8 }} hat={1} mood={{ look: [-0.7, -0.6], smile: 0.5, shut: blink(f, 4) }} /></g>
      <Grain />
    </Svg>
  );
};

const Ladybird: React.FC<{ look?: number; shock?: number }> = ({ look = 0, shock = 0 }) => (
  <g>
    <path d="M -34 26 q -14 6 -16 16 M 0 30 v 14 M 34 26 q 14 6 16 16" stroke="#2b2440" strokeWidth={6} strokeLinecap="round" /><path d="M -40 -30 q -12 -26 -28 -26 M -20 -36 q 0 -26 -14 -34" stroke="#2b2440" strokeWidth={5} strokeLinecap="round" fill="none" />
    <circle cx={-34} cy={-4} r={34} fill="#3a3052" /><path d="M -34 30 C -40 -40 70 -56 82 30 Z" fill="#ef5a5a" /><path d="M 20 -28 Q 30 0 24 30" stroke="#3a3052" strokeWidth={5} fill="none" />
    {[[0, 8, 8], [44, -4, 9], [58, 16, 7], [10, -14, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#3a3052" />)}
    {[-48, -24].map((x) => <g key={x}><circle cx={x} cy={-6} r={10 + shock * 4} fill="#fff" /><circle cx={x + look * 4} cy={-6} r={5} fill="#2b2440" /></g>)}
    <ellipse cx={-36} cy={14} rx={4 + shock * 3} ry={2 + shock * 7} fill="#ff9fb4" />
  </g>
);

// 3. She brought her own magnifying glass.
export const Scene3: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKIES.late; const L = lightOf({ ...sky, lx: -0.4 });
  const lean = ramp(f, 30, 58);
  const x = 1330 - lean * 330, big = 2.5;
  return (
    <Svg>
      <defs><clipPath id="belly"><ellipse cx={0} cy={54} rx={84} ry={58} /></clipPath></defs>
      <rect width={1920} height={1080} fill="#24235a" /><Stars f={f} n={60} />
      <path d="M 0 700 Q 900 560 1920 720 V 1080 H 0 Z" fill="#2c5c68" /><path d="M 0 700 Q 900 560 1920 720" stroke="#a9cfae" strokeWidth={10} fill="none" opacity={0.7} />
      {Array.from({ length: 26 }, (_, i) => <path key={i} transform={`translate(${i * 78 - 20} ${1000 + (i % 4) * 26}) scale(${3 + (i % 3)}) rotate(${Math.sin(f / 24 + i) * 3})`} d="M 0 0 q -3 -24 -12 -34 M 0 0 q 1 -26 2 -44 M 0 0 q 5 -24 14 -32" stroke={i % 2 ? "#3f7f78" : "#224e58"} strokeWidth={5} strokeLinecap="round" fill="none" />)}
      <path d="M 700 880 Q 900 780 1180 860 Q 960 960 700 880 Z" fill="#6fbf86" /><path d="M 700 880 Q 940 850 1180 860" stroke="#4a9a6a" strokeWidth={7} fill="none" />
      <g transform="translate(940 838) scale(.52)"><Ladybird look={lean} /></g>
      <g transform={`translate(${x} 660) rotate(${-lean * 7}) scale(${big})`}>
        <DripArt id="d" light={L} hat={1} hatY={24} mood={live(s, "drip", 3, { look: [-0.4 * lean, lean * 0.9] })}
          belly={<g opacity={lean}><g clipPath="url(#belly)"><rect x={-100} y={-10} width={200} height={140} fill="#7fd0a0" /><path d="M -100 104 Q 0 84 100 100 V 130 H -100 Z" fill="#5cae7c" /><g transform="translate(4 74) scale(1.18)"><Ladybird look={0} shock={ramp(f, 86, 92)} /></g><ellipse cx={-46} cy={24} rx={16} ry={7} transform="rotate(-28 -46 24)" fill="#fff" opacity={0.7} /></g><ellipse cx={0} cy={54} rx={84} ry={58} fill="none" stroke="#bff1ff" strokeWidth={5} opacity={0.9} /></g>} />
      </g>
      <Grain />
      <Says by={{ drip: { x: 480, y: 260, tx: x - 60, ty: 560 } }} />
    </Svg>
  );
};

// 4. The line-up.
export const Scene4: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKIES.late; const L = lightOf({ ...sky, lx: -0.8, ly: -0.5 });
  const slide = s.at("a1_06"), over = ramp(f, slide + 8, slide + 40), off = ramp(f, slide + 62, slide + 92);
  
  const rockTalk = s.at("a1_07"), sun = s.at("a1_13"), glow = ramp(f, sun - 6, sun + 8) * (1 - ramp(f, s.end("a1_14") - 10, s.end("a1_14") + 10) * 0.5);
  const cam = track(f, [[0, { x: 1050, y: 560, z: 1.12 }], [rockTalk - 10, { x: 1050, y: 540, z: 1.12 }], [rockTalk + 14, { x: 1290, y: 700, z: 1.6 }], [s.end("a1_12_"), { x: 1290, y: 700, z: 1.68 }], [s.at("a1_12b") - 2, { x: 1180, y: 720, z: 1.85 }], [s.end("a1_12b") + 4, { x: 1180, y: 720, z: 1.87 }], [sun + 2, { x: 1000, y: 560, z: 1.1 }], [s.dur, { x: 1000, y: 560, z: 1.12 }]]);
  const [msx, msy] = toScreen(cam, 1240, 300, SKY_DEPTH), hx = (msx - 960) / cam.z + cam.x, hy = (msy - 540) / cam.z + cam.y;
  const k = over - off, cx = 800 + (hx - 800) * k, cy = 330 + (hy - 330) * k + Math.sin(f / 16) * 8;
  const dripLook: [number, number] = f < rockTalk ? [-0.5, -0.8] : f > s.at("a1_12b") - 12 && f < sun ? [0, 0] : f < sun ? [0.9, 0] : [-0.8, -0.1];
  return (
    <Svg>
      <Lawn f={f + 1200} cam={cam} sky={sky} glint={{ x: 1200, k: 0.5 }} clear={{ x: 1240, y: 300, r: 220 }}
        inSky={<><g transform="translate(1240 300) scale(1.35)">{halo(290, 0.8)}<MoonArt id="m" phase={0.15} tilt={10} {...darkOf(sky)} mood={{ look: [-0.3, 0.7], smile: 0.1, brow: 0.5, shut: blink(f, 1) }} /></g><Glow x={560} y={740} r={430 + Math.sin(f / 5) * 16} k={glow} /></>}>
        <g transform={`translate(1560 ${groundY(1560) + 60})`}><rect x={-190} y={-380} width={380} height={380} rx={14} fill="#e9dcc4" /><rect x={-190} y={-380} width={380} height={380} rx={14} fill={sky.shade} opacity={0.3} />{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M -176 ${-70 - i * 88} H 176`} stroke="#8a7a94" strokeWidth={6} /><text x={-168} y={-80 - i * 88} fontSize={34} fontWeight={700} fill="#8a7a94" fontFamily="LBW Book Fredoka">{i + 1}</text></g>)}</g>
        <Stand x={1560} foot={98} s={1.15} dy={90} w={140}><RockArt id="r" light={L} mood={live(s, "rock", 5, { look: [-0.7, 0], smile: 0 })} /></Stand>
        <Stand x={1190} foot={135} sq={breathe(f, 2)} lift={hop(f, rockTalk - 4, 30)}><DripArt id="d" light={L} hat={1} wave={s.talking("drip") ? 5 + Math.sin(f / 8) : 0} mood={live(s, "drip", 3, { look: dripLook, smile: 0.2, brow: -0.4 })} /></Stand>
        <g transform={`translate(${cx} ${cy}) scale(${1.05 + k * 0.25})`}><CloudiaArt id="c" light={L} tint="#dcd7f0" mood={live(s, "cloudia", 7, { look: f < rockTalk ? [0.6, 0.6] : [0.8, 0.6], smile: 0.6 })} /></g>
      </Lawn>
      <Grain />
      <Says by={{ cloudia: near(cam, cx - 90, cy + 40, f > slide ? -420 : -330, f > slide ? 190 : 150, 1, { max: 24 }), drip: near(cam, 1150, 800, -430, -40, 1, { max: 24 }), a1_12b: near(cam, 1190, 800, -520, -200, 1, { max: 18 }), rock: near(cam, 1560, 850, -40, -330), sunny: { x: 420, y: 470, tx: 560, ty: 700 } }} />
    </Svg>
  );
};

// 5. The stake-out. No words.
export const Scene5: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = mixSky(SKIES.late, SKIES.dawn, ramp(f, 150, 205) * 0.5); const L = lightOf({ ...sky, lx: 0.4 });
  const SNAP = 196;
  const droop = f < 60 ? 0 : f < 96 ? ramp(f, 60, 92) : f < 104 ? 0 : ramp(f, 112, 150);
  const awake = f > SNAP;
  const mt = ramp(f, 40, 190);
  return (
    <Svg>
      <Lawn f={f * 3 + 1500} cam={{ x: 1100, y: 640, z: 1.35 + f * 0.0003 }} sky={sky} house={false} glint={{ x: 900 + mt * 700, k: 0.5 }} clear={{ x: 900 + mt * 640, y: 330, r: 200 }}
        inSky={<g transform={`translate(${900 + mt * 640} ${360 - Math.sin(mt * Math.PI) * 60}) scale(1.05)`}>{halo(290, 0.8)}<MoonArt id="m" phase={0.17} tilt={10 + mt * 20} {...darkOf(sky)} mood={{ look: [0.1, 0.9], smile: 0.3, brow: 0.4, shut: blink(f, 1) }} /></g>}>
        <Stand x={990} foot={135} s={1.15} rot={-droop * 9 + (awake ? Math.sin(f * 1.4) * Math.max(0, 1 - (f - SNAP) / 26) * 8 : 0)} lift={hop(f, SNAP, 130, 22)} sq={breathe(f) + droop * 0.05}>
          <DripArt id="d" light={L} hat={awake ? 0 : 1} mood={{ look: awake ? [0.8, 0.6] : [0.1, -0.7 + droop], shut: droop > 0.75 && !awake, open: awake ? 0.8 : f > 118 && f < 150 ? 0.5 : 0, brow: awake ? -0.9 : 0.4, smile: 0.1 }} />
        </Stand>
        <g transform={`translate(1290 ${groundY(1290) + 80})`}>
          <ellipse cy={6} rx={130} ry={16} fill="#1e2456" opacity={0.35} /><path d="M -120 -6 L 110 -6 L 124 14 L -132 14 Z" fill="#c99566" /><path d="M -120 -6 L 110 -6 L 104 -14 L -112 -14 Z" fill="#e0b184" />
          {!awake ? <g transform="translate(-34 -46)"><path d="M -42 32 L 46 32 L 46 0 L -42 18 Z" fill="#ffd45e" /><path d="M -42 18 L 46 0 L 20 -14 Z" fill="#ffe08f" /><circle cx={12} cy={20} r={6} fill="#e8a93a" /><circle cx={-16} cy={25} r={4} fill="#e8a93a" /></g> : null}
          {awake ? <g transform={`translate(-20 -18) rotate(${-12 + Math.sin(f) * Math.max(0, 1 - (f - SNAP) / 16) * 8}) scale(1.05)`}><g transform="translate(0 -30)"><HatInTrap /></g></g> : null}
          <path d={awake ? "M 84 -10 L -80 -20" : "M 84 -10 Q 150 -90 96 -140"} stroke="#6f6a86" strokeWidth={12} strokeLinecap="round" fill="none" />
        </g>
      </Lawn>
      {f > SNAP && f < SNAP + 44 ? <Letters f={f} at={SNAP} text="SNAP!" x={1420} y={560} size={190} fill="#ffd45e" step={0} /> : null}
      {f > 118 && f < SNAP ? [0, 1, 2].map((i) => { const k = ((f - 118) / 50 + i / 3) % 1; return <text key={i} x={900 + k * 90 + i * 8} y={520 - k * 160} fontSize={40 + k * 40} fontWeight={700} fontFamily="LBW Book Fredoka" fill="#fff6d8" opacity={1 - k}>z</text>; }) : null}
      <Grain />
    </Svg>
  );
};
const HatInTrap: React.FC = () => <g transform="scale(.9)"><path d="M -76 18 C -80 -34 -40 -62 0 -62 C 40 -62 80 -34 76 18 Q 0 34 -76 18 Z" fill="#a9714a" /><path d="M -78 16 Q 0 36 78 16 Q 78 28 72 30 Q 0 48 -72 30 Q -78 28 -78 16 Z" fill="#7d5138" /><circle cy={-62} r={8} fill="#e8b04a" /></g>;

// 6a. Morning: still up, half, on Drip's shift.
export const Scene6: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = mixSky(SKIES.dawn, SKIES.day, ramp(f, 0, 110)); const L = lightOf(sky);
  const sy = 860 - ramp(f, 0, 90) * 520, half = s.at("a1_16"), idea = s.at("a1_20");
  const cam = track(f, [[0, WIDE], [half - 10, WIDE], [half + 14, { x: 1180, y: 610, z: 1.3 }], [idea - 6, { x: 1180, y: 610, z: 1.3 }], [idea + 12, { x: 1180, y: 720, z: 1.6 }], [s.dur, { x: 1180, y: 720, z: 1.66 }]]);
  return (
    <Svg>
      <Lawn f={f + 2100} cam={cam} sky={sky} glint={{ x: 520, k: 0.4 }}
        inSky={<><g transform={`translate(520 ${sy}) scale(.95)`}><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.6} mood={live(s, "sunny", 6, { look: [0.4, 0.3], ...(s.talking("sunny") ? {} : {}) })} /></g><g transform="translate(1180 250) scale(1.35)"><MoonArt id="m" phase={0.25} {...darkOf(sky)} pale={0.95} mood={live(s, "moon", 1, { look: [0.1, 0.7], smile: 0.35 })} /></g></>}>
        <WashingLine f={f} n={2 + ramp(f, 20, 34)} />
        <Stand x={900} foot={172} s={0.92} sq={breathe(f)}><KidArt id="k" light={L} up={0} /></Stand>
        <Stand x={1240} foot={135} sq={breathe(f, 2)} lift={hop(f, half, 90) + hop(f, idea, 70)}><DripArt id="d" light={L} hat={1} wave={f > half ? f / 4 : 0} mood={live(s, "drip", 3, { look: [-0.1, f > idea + 20 ? 0 : -0.9], brow: f < idea ? -0.6 : 0.8, smile: f < idea ? -0.2 : 1 })} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ sunny: near(cam, 560, sy + 40, 380, 130, SKY_DEPTH, { max: 24 }), moon: near(cam, 1180, 290, 500, 10, SKY_DEPTH), a1_17: near(cam, 1180, 300, 345, 10, SKY_DEPTH), drip: near(cam, 1240, 800, 400, -190), a1_20: { x: 1610, y: 420, tx: 1130, ty: 640, max: 20 } }} />
    </Svg>
  );
};

/** The view from above, shared by the myth and the lift-off. Sunny at left; phase = turn of the moon round us from full (right), anticlockwise. */
export const ORBIT = { x: 950, y: 540, r: 345 };
export const moonAt = (phase: number): [number, number] => [ORBIT.x + Math.cos(phase * Math.PI * 2) * ORBIT.r, ORBIT.y - Math.sin(phase * Math.PI * 2) * ORBIT.r];

// 6b. Is it our shadow?
export const Scene6b: React.FC = () => {
  const s = useS(); const { f } = s;
  const cone = ramp(f, s.at("a1_22_") + 40, s.at("a1_22_") + 80), stamp = s.end("a1_22b") + 12, back = s.at("a1_23");
  // "Sometimes she does walk through our shadow": right round to the far side, dim and red inside it, and out again
  const go = back + 20, e1 = s.end("a1_23");
  const ph = track(f, [[go, { p: 0.25 }], [go + 70, { p: 0.93 }], [e1 - 70, { p: 1.07 }], [e1 + 10, { p: 1.25 }]]).p;
  const [mx, my] = moonAt(ph);
  const inShade = Math.max(0, 1 - Math.abs(ph - 1) / 0.055);
  const ask = s.at("a1_24") - 10;
  if (f >= ask) return <SunnyBehind s={s} f={f} from={ask} />;
  return (
    <Svg>
      <defs><radialGradient id="sp"><stop offset="0" stopColor="#3b3580" /><stop offset="1" stopColor="#17153f" /></radialGradient><linearGradient id="cone" x1="0" x2="1"><stop offset="0" stopColor="#0c0a28" stopOpacity=".85" /><stop offset="1" stopColor="#0c0a28" stopOpacity="0" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#sp)" /><Stars f={f} />
      <circle cx={ORBIT.x} cy={ORBIT.y} r={ORBIT.r} fill="none" stroke="#cfc8ff" strokeWidth={5} strokeDasharray="4 20" strokeLinecap="round" opacity={0.5} />
      <g opacity={cone}><path d={`M ${ORBIT.x} ${ORBIT.y - 124} L 1900 ${ORBIT.y - 60} V ${ORBIT.y + 60} L ${ORBIT.x} ${ORBIT.y + 124} Z`} fill="url(#cone)" /><path d={`M ${ORBIT.x} ${ORBIT.y - 124} L 1900 ${ORBIT.y - 60} M ${ORBIT.x} ${ORBIT.y + 124} L 1900 ${ORBIT.y + 60}`} stroke="#8f86d8" strokeWidth={5} strokeDasharray="16 14" /></g>
      <g transform="translate(215 540) scale(1.2)"><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.5} mood={live(s, "sunny", 6, { look: [0.9, f > s.at("a1_22b") + 24 ? -0.7 : 0] })} /></g>
      <g transform={`translate(${ORBIT.x} ${ORBIT.y})`}><World id="w" f={f} r={124} /></g>
      <g transform={`translate(${mx} ${my}) scale(.78)`}><MoonArt id="m" phase={0.25} mood={{ look: [(ORBIT.x - mx) / ORBIT.r, (ORBIT.y - my) / ORBIT.r * 0.8], smile: 0.4, brow: 0.5, shut: blink(f, 1) }} />{inShade > 0 ? <circle r={101} fill="#7a2f3a" opacity={Math.min(0.72, inShade * 1.6)} /> : null}</g>
      {f < back + 400 ? <g opacity={1 - ramp(f, back + 4, back + 18)}><Stamp f={f} at={stamp} x={1600} y={540} top="MYTH" bottom="BUSTED" crack s={1.05} /></g> : null}
      <Grain />
      <Says by={{ sunny: { x: 540, y: 200, tx: 330, ty: 470, max: 22 } }} />
    </Svg>
  );
};
const SunnyBehind: React.FC<{ s: S; f: number; from: number }> = ({ s, f, from }) => {
  const sky = SKIES.day; const L = lightOf(sky);
  const rise = pop(f, s.end("a1_24") - 4, 24);
  return (
    <Svg>
      <Lawn f={f + 2500} cam={{ x: 1050, y: 640, z: 1.35 }} sky={sky} house={false} inSky={<g transform={`translate(1010 ${1160 - rise * 660}) scale(2.5)`}><SunnyArt id="s2" t={f} flare={s.mouth("sunny") * 0.4} mood={live(s, "sunny", 6, { look: [0, 0.7] })} /></g>}>
        <Stand x={1240} foot={135} s={1.1} sq={breathe(f, 2)} lift={hop(f, from, 20)}><DripArt id="d" light={L} hat={1} mood={live(s, "drip", 3, { look: f > s.at("a1_26") ? [-0.8, -0.5] : [0.6, 0.1], smile: 0, brow: -0.5 })} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ sunny: { x: 480, y: 210, tx: 800, ty: 450 }, drip: { x: 1500, y: 560, tx: 1290, ty: 730 } }} />
    </Svg>
  );
};
export { breathe, hop, CuteFace };

import React from "react";
import { Banana, DripArt, Hat, KidArt, MoonArt, RockArt, SunnyArt, VolcanoArt } from "../../lib/cute/cast";
import { AmazingPart } from "../../lib/cute/wow";
import { Grain, groundY, HORIZON, House, Lawn, SKY_DEPTH, Stand } from "../../lib/cute/lawn";
import { blink, lightOf, mixSky, pop, ramp, rnd, SKIES, track, WIDE } from "../../lib/cute/stage";
import { breathe, darkOf, Glow, halo, hop, live, moonAt, near, ORBIT, Svg } from "./act1";
import { Says, useS } from "./engine";
import { Letters, Stamp, Stars, WashingLine, World } from "./props";

/** Golden late afternoon: Sunny low at right, still up. */
const GOLD = SKIES.gold;

// 7. Less every morning. A banana.
export const Scene7: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKIES.dawn; const L = lightOf(sky);
  const cut = s.end("a2_01") + 26;
  if (f < cut) {
    const n = 3 + ramp(f, 24, 36) + ramp(f, 56, 68);
    return (
      <Svg>
        <Lawn f={f + 2700} cam={{ x: 700 + f * 0.3, y: 780, z: 1.8 }} sky={sky} glint={{ x: 560, k: 0.4 }}>
          <WashingLine f={f} n={n} />
          <Stand x={1000} foot={172} s={0.92} sq={breathe(f)}><KidArt id="k" light={L} up={0.45 + 0.4 * Math.sin(f / 9)} /></Stand>
        </Lawn>
        <Grain />
      </Svg>
    );
  }
  const cam = track(f, [[cut, { x: 1000, y: 560, z: 1.12 }], [s.at("a2_04") - 4, { x: 960, y: 540, z: 1.14 }], [s.at("a2_04") + 10, { x: 1120, y: 660, z: 1.45 }], [s.at("a2_05") - 2, { x: 1120, y: 660, z: 1.45 }], [s.at("a2_05") + 12, { x: 860, y: 460, z: 1.25 }]]);
  return (
    <Svg>
      <Lawn f={f + 2700} cam={cam} sky={sky} house={false} glint={{ x: 760, k: 0.35 }} clear={{ x: 860, y: 330, r: 200 }}
        inSky={<><Glow x={560} y={720} r={520} k={0.8} /><g transform="translate(860 330) scale(1.35)"><MoonArt id="m" phase={0.4} tilt={-24} {...darkOf(sky)} mood={live(s, "moon", 1, { look: [0.6, 0.6], smile: 0.4 })} /></g></>}>
        <Stand x={1330} foot={135} s={1.05} sq={breathe(f, 2)} lift={hop(f, cut + 4, 40)}><DripArt id="d" light={L} hat={1} mood={live(s, "drip", 3, { look: [-0.7, -0.8], smile: -0.1, brow: -0.6 })} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ moon: near(cam, 860, 360, -420, -60, SKY_DEPTH), drip: near(cam, 1330, 790, 230, -320) }} />
    </Svg>
  );
};

// 8. Nothing. Then the voice.
export const Scene8: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKIES.day; const L = lightOf({ ...sky, lx: 0.7 });
  const off = s.at("a2_07") - 36, voice = s.at("a2_08");
  const cam = track(f, [[0, { x: 900, y: 420, z: 1.1 }], [off, WIDE], [voice - 40, { x: 1040, y: 600, z: 1.18 }], [voice, { x: 1040, y: 600, z: 1.18 }], [s.at("a2_09") - 6, WIDE], [s.at("a2_11") - 8, WIDE], [s.at("a2_11") + 8, { x: 1080, y: 760, z: 1.9 }]]);
  const look: [number, number] = f < voice ? [-0.1, 0.8] : f < voice + 22 ? [0, -0.2] : f < s.at("a2_10") ? [Math.sin((f - voice) / 7), -0.7] : f < s.at("a2_11") ? [0.3, -0.9] : [0, 0];
  const hatOff = ramp(f, off, off + 18);
  return (
    <Svg>
      <Lawn f={f + 3200} cam={cam} sky={sky} volcano={{ smile: 0.1 }}
        inSky={<g transform="translate(1560 210) scale(.9)"><SunnyArt id="s" t={f} mood={{ open: 0, smile: f > voice ? 1 : 0.3, look: [-0.6, 0.6], shut: blink(f, 6), brow: 0.6 }} /></g>}>
        <WashingLine f={f} n={5} />
        <Stand x={900} foot={172} s={0.92} sq={breathe(f)}><KidArt id="k" light={L} up={0} /></Stand>
        <Stand x={1120} foot={135} sq={breathe(f, 2)} lift={hop(f, voice + 12, 34, 10)}><DripArt id="d" light={L} hat={hatOff < 0.98 || f > s.at("a2_11") - 6 ? 1 : 0} hatY={f > s.at("a2_11") - 6 ? 0 : hatOff * 20} mood={live(s, "drip", 3, { look, smile: f < voice ? -0.4 : 0.1, brow: f < voice ? 0.9 : -0.7 })} />{hatOff >= 0.98 && f < s.at("a2_11") - 6 ? <g transform="translate(0 100) scale(.66)"><Hat /></g> : null}</Stand>
      </Lawn>
      <Grain />
      {/* her voice has no body: the tail points at empty sky beside Sunny */}
      <Says by={{ drip: near(cam, 1120, 790, 370, -190), a2_11: { x: 1500, y: 330, tx: 1120, ty: 540, max: 24 }, moon: { x: 940, y: 230, tx: 1240, ty: 175 } }} />
    </Svg>
  );
};

// 9a. Rock, one walk round him. The world turns behind; Sunny goes from behind him to behind us.
export const Scene9: React.FC = () => {
  const s = useS();
  return s.f < s.at("a2_15") - 8 ? <DarkRock /> : <RockWalk />;
};
const DarkRock: React.FC = () => {
  const s = useS(); const { f } = s;
  const stops: [string, number][] = [["a2_16", 0], ["a2_17", 40], ["a2_18", 90], ["a2_19", 138], ["a2_20", 180]];
  const keys: [number, { v: number }][] = [[0, { v: 0 }]];
  stops.forEach(([k, v], i) => { if (i) keys.push([s.at(k) - 34, { v: stops[i - 1][1] }]); keys.push([s.at(k) - 2, { v }]); });
  const v = track(f, keys).v;
  const phase = Math.min(0.9999, 0.5 + v / 360);
  const X = (deg: number) => { let d = ((deg + v + 180) % 360 + 360) % 360 - 180; return 960 + d * 21; };
  const walking = keys.some(([a], i) => i > 0 && i % 2 === 0 && f > keys[i - 1][0] && f < a);
  const start = s.at("a2_12") - 4, sad = f < start;
  const L = { x: v < 100 ? 0.9 : 0, y: -0.6, shade: "#4a2f72", rim: "#ffd9a0", k: 0.9 - (v / 180) * 0.35 };
  const zoom = 1 + ramp(f, s.at("a2_13") - 4, s.at("a2_13") + 10) * 0.12 - ramp(f, s.at("a2_15"), s.at("a2_15") + 20) * 0.12;
  return (
    <Svg>
      <defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GOLD.top} /><stop offset=".6" stopColor={GOLD.mid} /><stop offset="1" stopColor={GOLD.low} /></linearGradient><linearGradient id="ge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GOLD.seaA} /><stop offset="1" stopColor={GOLD.seaB} /></linearGradient><linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GOLD.hillB} /><stop offset="1" stopColor={GOLD.hillA} /></linearGradient><filter id="Lb5"><feGaussianBlur stdDeviation="5" /></filter></defs>
      <g transform={`translate(960 620) scale(${zoom}) translate(-960 -620)`}>
        <rect y={-200} x={-200} width={2320} height={900} fill="url(#gs)" />
        {[-150, -95, 60, 120, 170].map((d, i) => <ellipse key={d} cx={X(d)} cy={210 + (i % 3) * 80} rx={150} ry={26} fill="#fff" opacity={0.45} filter="url(#Lb5)" />)}
        <rect y={600} x={-200} width={2320} height={300} fill="url(#ge)" />
        <g transform={`translate(${X(0)} 470) scale(1.25)`}><SunnyArt id="s" t={f} mood={{ open: 0, smile: 0.8, look: [0, 0.6], shut: blink(f, 6), brow: 0.5 }} /></g>
        <g transform={`translate(${X(-75)} 612) scale(.9)`}><VolcanoArt id="v" light={L} t={f} mood={{ smile: 0.5, shut: blink(f, 9) }} /></g>
        <path d={`M -200 720 Q 400 640 960 690 Q 1500 640 2120 720 V 1300 H -200 Z`} fill="url(#gh)" /><path d="M -200 720 Q 400 640 960 690 Q 1500 640 2120 720" stroke={GOLD.edge} strokeWidth={9} fill="none" opacity={0.7} />
        <g transform={`translate(${X(165)} 750) scale(1.1)`}><House light={L} lit={0.2} /></g>
        {[-120, -40, 30, 100, 140, -165].map((d, i) => <g key={d} transform={`translate(${X(d)} ${742 + (i % 3) * 16}) scale(${1 + (i % 2) * 0.3})`}><path d="M -9 0 V -60 H 9 V 0 Z" fill="#8a5a48" /><circle cy={-104} r={58} fill="#5f9a72" /><circle cx={-34} cy={-76} r={36} fill="#5f9a72" /><circle cx={36} cy={-78} r={38} fill="#6fae7c" /></g>)}
        {Array.from({ length: 46 }, (_, i) => { const x = X(i * 7.8 - 180); return <path key={i} transform={`translate(${960 + (x - 960) * 1.25} ${850 + (i % 5) * 50}) scale(1.4)`} d="M 0 0 q -3 -14 -9 -20 M 0 0 q 1 -16 1 -26 M 0 0 q 4 -14 10 -19" stroke={i % 2 ? GOLD.grass : GOLD.edge} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} />; })}
        <ellipse cx={960} cy={866} rx={330} ry={34} fill="#1e2456" opacity={0.35} filter="url(#Lb5)" />
        <g transform="translate(960 640) scale(2.35)"><RockArt id="r" light={L} phase={phase} mood={live(s, "rock", 5, { look: [f > start && v < 5 ? 0.6 : Math.max(-0.7, 0.7 - v / 100), 0.5], smile: 0 })} /></g>
        <g transform={`translate(1420 ${960 - (walking ? Math.abs(Math.sin(f / 4.5)) * 24 : 0) - hop(f, start, 60) - hop(f, s.at("a2_20"), 70)}) rotate(${walking ? Math.sin(f / 4.5) * 5 : 0}) scale(${1.22 * (1 + breathe(f))} ${1.22 * (1 - breathe(f))}) translate(0 -120)`}>
          <DripArt id="d" light={{ ...L, x: 0.6 }} hat={1} wave={f > s.at("a2_20") && f < s.end("a2_20") ? f / 3 : 0} mood={live(s, "drip", 3, { look: sad ? [-0.1, 0.9] : f > s.at("a2_14") && f < s.at("a2_15") ? [0, 0] : [-0.9, -0.4], smile: sad ? -0.5 : v > 60 ? 0.9 : 0, brow: sad ? 0.9 : -0.5 })} />
        </g>
      </g>
      <Grain />
      <Says by={{ drip: { x: 1560, y: 360, tx: 1440, ty: 850, max: 18 }, rock: { x: 460, y: 330, tx: 850, ty: 650 } }} />
    </Svg>
  );
};

/**
 * The walk. A fixed camera and a real ground plane with flat drawings standing on
 * it: x right, z away from us, everything sized and sorted by its distance. Rock
 * and Sunny stay put; only Drip goes round. The window is her view of him.
 */
const CAM = { d: 1500, h: 430, fl: 1370, hy: 420 };
const RockWalk: React.FC = () => {
  const s = useS(); const { f } = s;
  const D = Math.PI / 180;
  const from = s.at("a2_15") - 8;
  const swing = Math.sin((f - from) / 95) * 5 * D; // the camera breathes sideways, so near things slide past far ones
  const P = (x: number, z: number, y = 0) => {
    const X = x * Math.cos(swing) - z * Math.sin(swing), Z = x * Math.sin(swing) + z * Math.cos(swing);
    const k = CAM.fl / (Z + CAM.d);
    return { x: 960 + X * k, y: CAM.hy + (CAM.h - y) * k, k };
  };
  // Drip's place on the circle: 180 = his dark side (left), 270 = nearest us, 360 = Sunny's side, 540 = home round the back
  const stops: [string, number][] = [["a2_16", 180], ["a2_17", 228], ["a2_18", 270], ["a2_19", 314], ["a2_20", 360]];
  const keys: [number, { a: number }][] = [[from, { a: 180 }]];
  stops.forEach(([k, a], i) => { if (i) keys.push([s.at(k) - 36, { a: stops[i - 1][1] }]); keys.push([s.at(k) - 4, { a }]); });
  const say = s.at("a2_23");
  keys.push([say + 12, { a: 360 }], [Math.max(say + 60, s.end("a2_23") - 20), { a: 540 }]);
  const a = track(f, keys).a, a1 = track(f + 1, keys).a;
  const walking = a1 - a > 0.15;
  const R = 520, dx = Math.cos(a * D) * R, dz = Math.sin(a * D) * R;
  const phase = 0.5 + (a - 180) / 360;
  const d = P(dx, dz), step = Math.abs(Math.sin(f / 4));
  // she looks at Rock while she walks, and turns to us to report
  const facing = Math.atan2(-Math.cos(a * D), Math.sin(a * D)) / D;
  const report = Math.max(...["a2_16", "a2_17", "a2_18", "a2_19", "a2_20", "a2_22"].map((k) => ramp(f, s.at(k) - 8, s.at(k) + 2) * (1 - ramp(f, s.end(k) + 6, s.end(k) + 16))));
  // standing still she is three-quarters to us; a full profile has no face
  const still = 1 - Math.min(1, Math.abs(a1 - a) / 0.8);
  const rest = Math.abs(facing) > 58 ? Math.sign(facing) * 58 : facing;
  const yaw = (facing * (1 - still) + rest * still) * (1 - report) + Math.sign(facing) * 20 * report;
  const inShade = Math.max(0, -Math.cos(a * D)) ** 6;
  const L = { x: 0.95, y: -0.4, shade: "#4a2f72", rim: "#ffe3a8", k: 0.9 };
  const Spr: React.FC<React.PropsWithChildren<{ p: { x: number; y: number; k: number }; s: number; foot: number; lift?: number; rot?: number; sh?: number }>> = ({ p, s: sc, foot, lift = 0, rot = 0, sh = 130, children }) => (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.k * sc})`}><ellipse rx={sh} ry={sh * 0.17} fill="#1e2456" opacity={0.3} filter="url(#Lb5)" /><g transform={`translate(0 ${-lift}) rotate(${rot}) translate(0 ${-foot})`}>{children}</g></g>
  );
  type Item = { z: number; el: React.ReactNode };
  const items: Item[] = [];
  const put = (x: number, z: number, el: (p: ReturnType<typeof P>) => React.ReactNode) => { const p = P(x, z); if (z + CAM.d > 260) items.push({ z: -p.k, el: el(p) }); };
  ([[-1500, 1500, 1.5], [-820, 2300, 1.6], [560, 1900, 1.4], [1180, 2500, 1.5], [2600, 2600, 1.8], [-2500, 2500, 1.8]] as const).forEach(([x, z, k], i) => put(x, z, (p) => <g key={`t${i}`} transform={`translate(${p.x} ${p.y}) scale(${p.k * k * 1.7})`}><path d="M -9 0 V -60 H 9 V 0 Z" fill="#8a5a48" /><circle cy={-104} r={58} fill="#5f9a72" /><circle cx={-34} cy={-76} r={36} fill="#5f9a72" /><circle cx={36} cy={-78} r={38} fill="#8fc07c" /></g>));
  for (let i = 0; i < 90; i++) {
    const x = (rnd(i, 41) - 0.5) * 3400, z = -950 + rnd(i, 42) * 3000;
    if (Math.abs(Math.hypot(x, z) - R) < 80 || Math.hypot(x, z) < 230) continue;
    put(x, z, (p) => i % 5 === 0
      ? <g key={`f${i}`} transform={`translate(${p.x} ${p.y - 8 * p.k}) scale(${p.k * 1.5})`}>{[0, 72, 144, 216, 288].map((q) => <ellipse key={q} cy={-9} rx={6} ry={9} transform={`rotate(${q})`} fill={i % 2 ? "#ffc4d6" : "#fff0d0"} />)}<circle r={5} fill="#ffb44d" /></g>
      : <path key={`g${i}`} transform={`translate(${p.x} ${p.y}) scale(${p.k * 1.7})`} d="M 0 0 q -3 -14 -9 -20 M 0 0 q 1 -16 1 -26 M 0 0 q 4 -14 10 -19" stroke={i % 2 ? GOLD.grass : GOLD.edge} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />);
  }
  put(0, 0, (p) => <Spr key="rock" p={p} s={1.85} foot={98} sh={150}><RockArt id="rw" light={L} phase={0.75} mood={live(s, "rock", 5, { look: [Math.cos(a * D) * 0.9, -Math.sin(a * D) * 0.5], smile: 0 })} /></Spr>);
  put(dx, dz, (p) => (
    <Spr key="drip" p={p} s={0.98} foot={135} lift={walking ? step * 20 : hop(f, s.at("a2_20"), 60)} rot={walking ? Math.sin(f / 4) * 5 : 0} sh={115}>
      <DripArt id="dw" light={L} hat={1} yaw={yaw} wave={f > s.at("a2_20") && f < s.end("a2_20") ? f / 3 : 0} mood={live(s, "drip", 3, { look: [Math.sin(yaw * D) * 0.3, 0], smile: a > 240 ? 0.9 : 0.1, brow: a > 240 ? 0.3 : -0.4 })} />
      {inShade > 0.05 ? <g opacity={inShade * 0.38}><ellipse cy={10} rx={112} ry={118} fill="#2a2466" /></g> : null}
    </Spr>
  ));
  items.sort((p, q) => q.z - p.z);
  // the path she has worn: prints on the ground, drawn as she goes
  const trail: React.ReactNode[] = [];
  for (let q = 180; q <= 540; q += 9) {
    const p = P(Math.cos(q * D) * R, Math.sin(q * D) * R), done = q <= a;
    trail.push(<ellipse key={q} cx={p.x} cy={p.y} rx={(done ? 17 : 8) * p.k} ry={(done ? 8 : 4) * p.k} fill={done ? "#2f8fc4" : "#fff8d8"} opacity={done ? 0.75 : 0.6} />);
  }
  const quad = [P(20, 170), P(20, -170), P(-1500, -260), P(-1500, 260)];
  const win = pop(f, s.at("a2_16") - 30, 18);
  const side = d.x < 700;
  return (
    <Svg>
      <defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GOLD.top} /><stop offset=".7" stopColor={GOLD.mid} /><stop offset="1" stopColor={GOLD.low} /></linearGradient><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3d67c" /><stop offset=".35" stopColor={GOLD.hillB} /><stop offset="1" stopColor={GOLD.hillA} /></linearGradient><linearGradient id="rs" gradientUnits="userSpaceOnUse" x1={P(0, 0).x} x2={P(-1300, 0).x} y1="0" y2="0"><stop offset="0" stopColor="#3a2f6a" stopOpacity=".5" /><stop offset="1" stopColor="#3a2f6a" stopOpacity="0" /></linearGradient><filter id="Lb5"><feGaussianBlur stdDeviation="5" /></filter><clipPath id="rwin"><circle r={176} /></clipPath></defs>
      <rect width={1920} height={560} fill="url(#gs)" />
      {[[380, 120], [1080, 190], [1420, 90]].map(([x, y], i) => <ellipse key={i} cx={x - swing * 500 + f * 0.1} cy={y} rx={150} ry={24} fill="#fff" opacity={0.45} filter="url(#Lb5)" />)}
      <g transform={`translate(${1650 - swing * 1150} 345) scale(1.05)`}><SunnyArt id="s" t={f} mood={{ open: 0, smile: 0.9, look: [-0.8, 0.5], shut: blink(f, 6), brow: 0.6 }} /></g>
      <rect y={CAM.hy + 40} width={1920} height={60} fill={GOLD.seaA} />
      <path d={`M 0 ${CAM.hy + 78} Q 960 ${CAM.hy + 58} 1920 ${CAM.hy + 78} V 1080 H 0 Z`} fill="url(#gg)" /><path d={`M 0 ${CAM.hy + 78} Q 960 ${CAM.hy + 58} 1920 ${CAM.hy + 78}`} stroke={GOLD.edge} strokeWidth={6} fill="none" opacity={0.7} />
      <path d={`M ${quad.map((p) => `${p.x} ${p.y}`).join(" L ")} Z`} fill="url(#rs)" filter="url(#Lb5)" />
      {trail}
      {items.map((i) => i.el)}
      {/* what she sees */}
      <g transform={`translate(330 ${300}) scale(${win * 1.3})`}>
        <circle r={192} fill="#fffaf0" /><g clipPath="url(#rwin)"><rect x={-180} y={-180} width={360} height={360} fill={GOLD.mid} /><rect x={-180} y={62} width={360} height={130} fill={GOLD.hillB} /><g transform="translate(0 12) scale(1.12)"><RockArt id="rv" light={L} phase={phase} yaw={Math.max(-38, Math.min(38, (270 - a) * 0.5))} mood={live(s, "rock", 5, { look: [0, 0.1], smile: 0 })} /></g></g>
        <g transform="translate(0 208)"><rect x={-172} y={-30} width={344} height={62} rx={31} fill="#fffaf0" /><text y={14} textAnchor="middle" fontFamily="LBW Book Fredoka" fontWeight={600} fontSize={38} fill="#2b2440">what Drip sees</text></g>
      </g>
      <Grain />
      <Says by={{ drip: side ? { x: 225, y: 800, tx: d.x, ty: d.y - 130 * d.k, max: 18 } : d.x > 1230 ? { x: 1290, y: 440, tx: d.x, ty: d.y - 260 * d.k, max: 18 } : { x: d.x + 440, y: d.y - 90, tx: d.x + 60, ty: d.y - 130 * d.k, max: 18 }, rock: { x: 1180, y: 330, tx: 1000, ty: 600 } }} />
    </Svg>
  );
};

// 9b. May I? He meets the drawings.
export const Scene9b: React.FC = () => {
  const s = useS(); const { f } = s;
  const L = lightOf(GOLD);
  const meet = s.at("a2_29"), ask = s.at("a2_25"), yes = s.at("a2_27_");
  const cam = track(f, [[0, { x: 1260, y: 640, z: 1.35 }], [ask - 24, { x: 1260, y: 640, z: 1.35 }], [ask - 2, { x: 1300, y: 560, z: 1.18 }], [meet - 20, { x: 1200, y: 540, z: 1.06 }], [meet + 6, { x: 700, y: 700, z: 1.5 }], [s.at("a2_31") - 14, { x: 700, y: 700, z: 1.55 }], [s.at("a2_31"), { x: 1150, y: 540, z: 1.08 }]]);
  const turn = f > ask - 30;
  const joy = ramp(f, yes, yes + 10) * (1 - ramp(f, s.end("a2_27b") + 6, s.end("a2_27b") + 20));
  return (
    <Svg>
      <Lawn f={f + 3600} cam={cam} sky={GOLD} glint={{ x: 1600, k: 0.8 }}
        inSky={<g transform={`translate(1580 ${470 - joy * 90}) scale(${1.05 + joy * 0.25})`}><SunnyArt id="s" t={f * (1 + joy)} flare={joy * 0.8 + s.mouth("sunny") * 0.3} mood={live(s, "sunny", 6, { look: f > meet ? [-0.9, 0.5] : [-0.7, 0.5], brow: f > ask && f < yes ? 1.2 : 0.4 })} /></g>}>
        <WashingLine f={f} n={5} />
        <Stand x={1010} foot={98} s={1.15} dy={80} w={140}><RockArt id="r" light={L} phase={0.75} mood={{ look: [0.5, 0], smile: 0, shut: blink(f, 5) }} /></Stand>
        <Stand x={1280} foot={135} sq={breathe(f, 2)} lift={hop(f, yes, 40)}><DripArt id="d" light={L} hat={1} mood={live(s, "drip", 3, { look: turn ? (f > meet ? [-0.9, 0] : [0.7, -0.6]) : [-0.7, 0], smile: turn ? 0.7 : 0.2, brow: turn ? 0.8 : -0.4 })} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ drip: near(cam, 1250, 780, -400, -330, 1, { max: 24 }), sunny: near(cam, 1580, 450, -640, -160, SKY_DEPTH, { max: 24 }), a2_29: { x: 1300, y: 240, tx: 1900, ty: 330 } }} />
    </Svg>
  );
};

// 10. Up. The whole month, from outside, with the view from the lawn in a round window.
export const Scene10: React.FC = () => {
  const s = useS(); const { f } = s;
  const up = 62;
  const back = s.at("a2_37") - 6, word = s.at("a2_40") - 6;
  if (f < up) {
    const z = 1 - ramp(f, 0, up) * 0.42;
    return <Svg><g transform={`translate(0 ${ramp(f, 10, up) * 620})`}><Lawn f={f + 4000} cam={{ x: 960, y: 540, z: 1 }} sky={GOLD} glint={{ x: 1600, k: 0.8 }}><g transform={`scale(${z})`} /><Stand x={1280} foot={135}><DripArt id="d" light={lightOf(GOLD)} hat={1} mood={{ look: [0, -1], open: 0.5 }} /></Stand><Stand x={900} foot={172} s={0.92}><KidArt id="k" light={lightOf(GOLD)} up={0} /></Stand></Lawn></g><rect width={1920} height={1080} fill="#201d55" opacity={ramp(f, 22, up)} /></Svg>;
  }
  if (f >= word) return <PhaseCard f={f - word} say={s.at("a2_41") - word} />;
  if (f >= back) return <BackOfHead />;
  const t0 = s.at("a2_33"), full = s.at("a2_34"), side = s.at("a2_35"), nw = s.at("a2_36");
  // one lap while the lesson is said, then on to the three stops
  const ph = track(f, [[0, { p: -0.62 }], [t0 + 60, { p: -0.62 + 0.06 }], [full - 4, { p: 1 }], [s.end("a2_34") - 4, { p: 1.0 }], [side + 16, { p: 1.25 }], [s.end("a2_35"), { p: 1.25 }], [nw + 34, { p: 1.5 }], [s.dur, { p: 1.5 }]]).p;
  const [mx, my] = moonAt(ph);
  const lp = ((ph % 1) + 1) % 1;
  const look: [number, number] = [(ORBIT.x - mx) / ORBIT.r * 0.9, (ORBIT.y - my) / ORBIT.r * 0.9];
  const win = pop(f, t0 + 20, 20);
  const nightK = Math.abs(lp - 0.5) * 2; // how far from new: how dark the hour she is seen at
  const wsky = mixSky(SKIES.day, SKIES.night, ramp(nightK, 0.1, 0.55));
  return (
    <Svg>
      <defs><radialGradient id="sp"><stop offset="0" stopColor="#3b3580" /><stop offset="1" stopColor="#17153f" /></radialGradient><clipPath id="win"><circle r={176} /></clipPath><linearGradient id="wsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wsky.top} /><stop offset="1" stopColor={wsky.mid} /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#sp)" /><Stars f={f} />
      <circle cx={ORBIT.x} cy={ORBIT.y} r={ORBIT.r} fill="none" stroke="#cfc8ff" strokeWidth={5} strokeDasharray="4 20" strokeLinecap="round" opacity={0.6} />
      <g transform="translate(205 540) scale(1.2)"><SunnyArt id="s" t={f} mood={{ look: [0.9, look[1] * -0.6], open: 0, smile: 1, shut: blink(f, 6) }} /></g>
      {/* our line of sight */}
      <path d={`M ${ORBIT.x} ${ORBIT.y} L ${mx} ${my}`} stroke="#fff6d8" strokeWidth={5} strokeDasharray="3 15" strokeLinecap="round" opacity={0.55 * win} />
      <g transform={`translate(${ORBIT.x} ${ORBIT.y}) scale(${pop(f, up, 24)})`}><World id="w" f={f} r={118} /></g>
      <g transform={`translate(${mx} ${my}) scale(.76)`}><MoonArt id="m" phase={0.25} mood={{ look, smile: 0.6, shut: blink(f, 1) }} /></g>
      <g transform={`translate(1625 660) scale(${win * 1.32})`}>
        <circle r={192} fill="#fffaf0" /><g clipPath="url(#win)"><rect x={-180} y={-180} width={360} height={360} fill="url(#wsk)" /><g transform="translate(0 -14) scale(1.12)"><MoonArt id="mw" phase={lp} {...darkOf(wsky)} mood={{ smile: 0.6, shut: blink(f, 1) }} face={nightK > 0.12} />{nightK < 0.2 ? <circle r={101} fill="none" stroke="#fff" strokeWidth={7} strokeDasharray="14 14" opacity={ramp(0.2 - nightK, 0, 0.12)} /> : null}</g><path d="M -190 140 Q 0 92 190 146 V 200 H -190 Z" fill={wsky.hillA} /></g>
        <g transform="translate(0 208)"><rect x={-172} y={-30} width={344} height={62} rx={31} fill="#fffaf0" /><text y={14} textAnchor="middle" fontFamily="LBW Book Fredoka" fontWeight={600} fontSize={40} fill="#2b2440">from our lawn</text></g>
      </g>
      <Grain />
    </Svg>
  );
};
const BackOfHead: React.FC = () => {
  const s = useS(); const { f } = s; const at = s.at("a2_37") - 6;
  const z = 1 + (f - at) * 0.0006;
  return (
    <Svg>
      <rect width={1920} height={1080} fill="#1f1c52" /><Stars f={f} />
      <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
        <g transform="translate(1560 300)"><World id="w" f={f} r={92} lit={150} /></g>
        <g transform="translate(1130 600) scale(3.1)">{halo(150, 0.8)}<MoonArt id="m" phase={0} back /></g>
        <g transform={`translate(250 680) scale(1.7)`}><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.5} mood={live(s, "sunny", 6, { look: [0.95, -0.1], brow: 0.8 })} /></g>
      </g>
      <Grain />
      <Says by={{ a2_37: { x: 1560, y: 900, tx: 1300, ty: 640 }, sunny: { x: 560, y: 180, tx: 290, ty: 520, max: 24 }, moon: { x: 1560, y: 900, tx: 1300, ty: 640 } }} />
    </Svg>
  );
};
const PhaseCard: React.FC<{ f: number; say: number }> = ({ f, say }) => (
  <Svg>
    <defs><radialGradient id="tbg"><stop offset="0" stopColor="#6457ae" /><stop offset="1" stopColor="#1f1c52" /></radialGradient></defs>
    <rect width={1920} height={1080} fill="url(#tbg)" /><Stars f={f} />
    {Array.from({ length: 8 }, (_, i) => { const k = pop(f, 6 + i * 6, 16); return <g key={i} transform={`translate(${190 + i * 220} ${300 + Math.sin(i * 0.9 + f / 26) * 22}) scale(${0.88 * k})`}><MoonArt id={`c${i}`} phase={i / 8} darkK={0} mood={{ smile: 0.6, shut: blink(f, i), look: [0, 0.5] }} /><circle r={102} fill="none" stroke="#cfc8ff" strokeWidth={3} strokeDasharray="5 11" strokeLinecap="round" opacity={0.55} /></g>; })}
    <Letters f={f} at={say - 2} text="PHASE" x={960} y={800} size={330} fill="#ffd45e" step={0} />
    <Grain />
  </Svg>
);

/** Time passing, between days: a quiet night sky, and the moon changing above the words. */
const TimeCard: React.FC<{ text: string; from: number; to: number; tilt?: [number, number] }> = ({ text, from, to, tilt = [0, 0] }) => {
  const s = useS(); const { f } = s;
  const t = ramp(f, 10, s.dur - 8), phase = from + (to - from) * t, lit = Math.abs((phase % 1) - 0.5) * 2;
  return (
    <Svg>
      <defs><linearGradient id="tc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d1b4c" /><stop offset="1" stopColor="#4a4089" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#tc)" /><Stars f={f} n={110} />
      <g transform={`translate(${900 + t * 120} ${400 - Math.sin(t * Math.PI) * 26}) scale(1.75)`}><circle r={128} fill="#2c2966" opacity={0.9} />{halo(230, lit * 0.55)}<MoonArt id="m" phase={phase} tilt={tilt[0] + (tilt[1] - tilt[0]) * t} darkK={0} mood={{ smile: 0.6, look: [0, 0.5], shut: blink(f, 2) }} /></g>
      <text x={960} y={800} textAnchor="middle" fontFamily="LBW Book Fredoka" fontWeight={600} fontSize={104} fill="#fff6d8" opacity={ramp(f, 4, 20)}>{text}</text>
      <Grain />
    </Svg>
  );
};
export const Later1: React.FC = () => <TimeCard text="Three nights later" from={0} to={0.13} tilt={[0, 8]} />;
export const Later2: React.FC = () => <TimeCard text="A few mornings later" from={0.17} to={0.25} />;
export const Later3: React.FC = () => <TimeCard text="Two evenings later" from={0.5} to={0.6} tilt={[22, 22]} />;

// 11. A wave at nothing.
export const Scene11: React.FC = () => {
  const s = useS(); const { f } = s;
  const L = lightOf(GOLD);
  const wave = s.end("a2_43") + 36, moon = s.at("a2_44"), rock = s.at("a2_45");
  const cam = track(f, [[0, { x: 1100, y: 600, z: 1.2 }], [s.at("a2_43"), { x: 1100, y: 600, z: 1.22 }], [wave - 14, { x: 1060, y: 570, z: 1.12 }], [moon - 10, { x: 1090, y: 560, z: 1.14 }], [rock - 18, { x: 1090, y: 560, z: 1.16 }], [rock + 2, { x: 1500, y: 760, z: 1.9 }]]);
  const walk = ramp(f, s.end("a2_43"), wave - 4);
  return (
    <Svg>
      <Lawn f={f + 4500} cam={cam} sky={GOLD} glint={{ x: 1690, k: 0.8 }} volcano={{ look: [0.8, -0.3] }}
        inSky={<g transform="translate(1680 540) scale(.95)"><SunnyArt id="s" t={f} mood={{ look: f > moon ? [-0.8, -0.3] : [-0.5, 0.5], open: 0, smile: 0.9, shut: blink(f, 6) }} /></g>}>
        <Stand x={840 + walk * 170} foot={172} s={0.95} sq={breathe(f)} lift={walk > 0 && walk < 1 ? Math.abs(Math.sin(f / 5)) * 10 : 0}><KidArt id="k" light={L} up={ramp(f, wave, wave + 10)} wave={f > wave ? f / 4.5 : 0} /></Stand>
        <Stand x={1260} foot={135} sq={breathe(f, 2)}><DripArt id="d" light={L} hat={1} wave={f > wave + 40 && f < rock ? f / 4 : 0} mood={live(s, "drip", 3, { look: f < wave ? [-0.6, -0.4] : [-0.1, -0.9], smile: 1 })} /></Stand>
        <Stand x={1540} foot={98} s={1.05} dy={90} w={140}><RockArt id="r" light={L} phase={0.75} mood={live(s, "rock", 5, { look: [-0.3, f > rock - 18 ? 0 : -0.8], smile: 0.35 })} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ drip: near(cam, 1260, 780, 60, -400, 1, { max: 22 }), moon: { x: 640, y: 250, tx: 1080, ty: 210, max: 22 }, rock: near(cam, 1540, 820, 40, -330) }} />
    </Svg>
  );
};

// 12. Two evenings later. An inventory.
export const Scene12: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = mixSky(SKIES.sunset, SKIES.night, 0.62); const L = lightOf({ ...sky, lx: 0.8 });
  const look = s.at("a3_03") + 90, count = s.at("a3_04"), len = s.end("a3_04") - count;
  const starts = [0.3, 0.47, 0.64, 0.82].map((k) => count + k * len);
  const doug = s.at("a3_08");
  const hi = starts.map((a) => ramp(f, a, a + 6) * (1 - ramp(f, a + 24, a + 34))); hi.push(ramp(f, doug - 6, doug + 2) * (1 - ramp(f, doug + 60, doug + 70)));
  const shy = ramp(f, s.end("a3_07") - 6, s.end("a3_07") + 8);
  const close = ramp(f, look - 30, look + 10) * (1 - ramp(f, s.at("a3_09") + 40, s.at("a3_09") + 74));
  const mx = 1330 - close * 250, my = 400 - close * 20;
  const cam = track(f, [[0, WIDE], [look - 30, WIDE], [look + 10, { x: 960, y: 545, z: 1.06 }], [s.dur, { x: 960, y: 545, z: 1.08 }]]);
  // the faint rest of her: our light on her dark side. Drawn a little stronger than life while we look for it.
  const glow = ramp(f, look, look + 40);
  // earthshine is faint: a third of the way there, a little more while we count
  const faint = glow * 0.42 + ramp(f, count - 20, count + 10) * 0.2 - ramp(f, s.at("a3_09") + 30, s.at("a3_09") + 70) * 0.4;
  const mz = 1.35 + close * 1.75;
  return (
    <Svg>
      <Lawn f={f + 4900} cam={cam} sky={sky} glint={{ x: 1360, k: 0.35 }} clear={{ x: mx - 60, y: my, r: 200 + close * 230 }}
        inSky={<g transform={`translate(${mx} ${my}) scale(${mz})`}><g><MoonArt id="m" phase={0.6} tilt={22} dark="#a48cbc" darkCrater="#7f6ca6" darkK={Math.max(0.0001, faint)} hi={hi.map((h) => h)} mood={{ look: [0, 0], smile: 0 }} doug={shy} face={false} /></g><g opacity={ramp(f, look, look + 40) * 0.8}><CuteMoonFace s={s} f={f} look={[0, 0]} /></g></g>}>
        <WashingLine f={f} n={5} />
        <Stand x={900} foot={172} s={0.92} sq={breathe(f)}><KidArt id="k" light={L} up={f > s.at("a3_02") + 20 ? 1 : 0} wave={f / 4.5} /></Stand>
        <Stand x={1190} foot={135} sq={breathe(f, 2)} lift={hop(f, s.at("a3_02"), 90)}><DripArt id="d" light={L} hat={1} wave={f > s.at("a3_02") && f < s.at("a3_03") ? f / 4 : 0} mood={live(s, "drip", 3, { look: [0.7, -0.8] })} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ a3_02: near(cam, 1230, 790, 380, -70), a3_04: { x: 1690, y: 800, tx: 1310, ty: 850, max: 18, size: 44 }, drip: near(cam, 1230, 790, 400, -60), moon: near(cam, mx, my + 100, -560, -140, SKY_DEPTH) }} />
    </Svg>
  );
};
import { CuteFace } from "../../lib/cute/cast";
import type { S } from "./engine";
const CuteMoonFace: React.FC<{ s: S; f: number; look: [number, number] }> = ({ s, look }) => <CuteFace y={6} gap={36} r={14} blush="#ffab8f" ink="#2d2850" mood={live(s, "moon", 1, { look, smile: 0.5 })} />;

// 13. Every night after that. Then the first shot again.
export const Scene13: React.FC = () => {
  const s = useS(); const { f } = s;
  const cut = s.end("a3_10") + 18;
  if (f < cut) {
    const n = 3, seg = (s.end("a3_10") - 50) / n, i = Math.min(n - 1, Math.max(0, Math.floor((f - 50) / seg)));
    const P = [0.6, 0.75, 0.88][i], pos = [[1420, 430], [1080, 250], [860, 270]][i];
    const sky = mixSky(SKIES.sunset, SKIES.night, [0.62, 0.8, 1][i]); const L = lightOf(sky);
    const lf = f - 50 - i * seg;
    return (
      <Svg>
        <Lawn f={f + 5200 + i * 300} cam={{ x: 960, y: 560, z: 1.06 + Math.max(0, lf) * 0.0004 }} sky={sky} glint={{ x: pos[0] - 30, k: 0.5 }} clear={{ x: pos[0], y: pos[1], r: 210 }}
          inSky={<g transform={`translate(${pos[0]} ${pos[1]}) scale(1.4)`}><g transform={`translate(${[88, 45, 10][i]} ${[34, 0, 0][i]})`}>{halo([150, 220, 260][i], [0.35, 0.55, 0.6][i])}</g><g><MoonArt id="m" phase={P} tilt={[22, 0, -8][i]} {...darkOf(sky)} mood={{ look: [-0.5, 0.7], smile: 0.8, shut: blink(f, 1) }} /></g></g>}>
          <WashingLine f={f} n={5 + i} list={[0, 0.13, 0.25, 0.4, 0.6, 0.75, 0.88, 0]} />
          <Stand x={900} foot={172} s={0.95} sq={breathe(f)}><KidArt id="k" light={L} up={1.3} wave={f / 4.2} /></Stand>
          <Stand x={1200} foot={135} sq={breathe(f, 2)}><DripArt id="d" light={L} hat={1} wave={f / 4.6} mood={{ look: [0.1, -0.9], shut: blink(f, 3) }} /></Stand>
          {i === 1 ? <Stand x={1520} foot={98} dy={90} w={140}><RockArt id="r" light={L} mood={{ look: [-0.2, -0.7], smile: 0.4 }} /></Stand> : null}
        </Lawn>
        <Grain />
      </Svg>
    );
  }
  const sky = SKIES.night; const L = lightOf({ ...sky, lx: -0.5 });
  const cam = track(f, [[cut, { x: 960, y: 540, z: 1.0 }], [s.dur, { x: 980, y: 545, z: 1.08 }]]);
  return (
    <Svg>
      <Lawn f={f + 6200} cam={cam} sky={sky} glint={{ x: 1000, k: 0.9 }}
        inSky={<g transform="translate(1100 300) scale(1.62)">{halo(300)}<MoonArt id="m" phase={0} {...darkOf(sky)} mood={live(s, "moon", 1, { look: [-0.1, 0.6], smile: 1 })} /></g>}>
        <WashingLine f={f} n={7 + ramp(f, cut + 20, cut + 34)} list={[0, 0.13, 0.25, 0.4, 0.6, 0.75, 0.88, 0]} />
        <Stand x={960} foot={172} s={0.95} sq={breathe(f)}><KidArt id="k" light={L} up={1.3} wave={f / 4.5} /></Stand>
        <Stand x={1270} foot={135} sq={breathe(f, 2)}><DripArt id="d" light={L} hat={1} wave={f > s.at("a3_13") ? f / 4.5 : 0} mood={live(s, "drip", 3, { look: [-0.4, -0.9] })} /></Stand>
      </Lawn>
      <Stamp f={f} at={s.end("a3_13") + 16} x={1590} y={560} top="CASE CLOSED" color="#3f9f7a" s={0.62} />
      <Grain />
      <Says by={{ moon: near(cam, 1100, 340, 420, 0, SKY_DEPTH), drip: near(cam, 1270, 800, 330, -190) }} />
    </Svg>
  );
};

export const Wow: React.FC = () => { const { f } = useS(); return <Svg><AmazingPart f={f} /><Grain /></Svg>; };

/** Two thousand is a lot to draw: a heap that keeps growing says it. Moon gravity, so they float down. */
const HEAP = Array.from({ length: 74 }, (_, i) => {
  // rows of 17, 15, 13 ... 1 hold 81: never ask for more
  let row = 0, left = i, n = 17; while (left >= n && n > 1) { left -= n; n -= 2; row++; }
  return { x: (left - (n - 1) / 2) * 23 + (rnd(i, 71) - 0.5) * 16, y: -row * 25 + (rnd(i, 72) - 0.5) * 8, rot: (rnd(i, 73) - 0.5) * 230, wait: i * 1.15 + rnd(i, 74) * 8 };
});
const BananaRain: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <g>{f < at ? null : HEAP.map((b, i) => { const t = Math.min(1, Math.max(0, (f - at - b.wait) / 44)); return t <= 0 ? null : <g key={i} transform={`translate(${b.x * (1 + (1 - t) * 0.5)} ${b.y - (1 - t * t) * 1000 - Math.sin(Math.min(1, Math.max(0, (f - at - b.wait - 44) / 14)) * Math.PI) * 12}) rotate(${b.rot + (1 - t) * 160}) scale(.42)`}><g transform="translate(34 62)"><Banana /></g></g>; })}</g>
);

// 14. Somebody did take a piece.
export const Scene14: React.FC = () => {
  const s = useS(); const { f } = s;
  const rain = s.at("rc_02c") + 8, museum = s.at("rc_04b");
  const prints = s.at("rc_04_"), pop1 = s.end("rc_01b") - 30, open = s.at("rc_05_");
  const cam = track(f, [[0, { x: 1000, y: 500, z: 1 }], [prints - 20, { x: 940, y: 520, z: 1.05 }], [prints + 30, { x: 760, y: 860, z: 2.0 }], [museum - 26, { x: 770, y: 860, z: 2.1 }], [museum + 4, { x: 1130, y: 600, z: 1.12 }], [open - 20, { x: 1130, y: 600, z: 1.13 }], [open, { x: 1240, y: 740, z: 1.45 }]]);
  const T = (d: number) => { const z = 1 + (cam.z - 1) * d; return `translate(960 540) scale(${z}) translate(${-(960 + (cam.x - 960) * d)} ${-(540 + (cam.y - 540) * d)})`; };
  const print = (x: number, y: number, r: number, k: number) => <g key={`${x}`} transform={`translate(${x} ${y}) rotate(${r}) scale(${k} ${k * 0.62})`}><path d="M -46 -92 Q -52 -150 0 -154 Q 52 -150 46 -92 L 40 74 Q 36 120 0 122 Q -36 120 -40 74 Z" fill="#8f87a6" /><path d="M -46 -92 Q -52 -150 0 -154 Q 52 -150 46 -92 L 40 74 Q 36 120 0 122 Q -36 120 -40 74 Z" fill="none" stroke="#efe9f4" strokeWidth={7} opacity={0.6} transform="translate(5 7)" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-36} y={-128 + i * 29} width={72} height={13} rx={6} fill="#655d82" />)}</g>;
  return (
    <Svg>
      <rect width={1920} height={1080} fill="#121033" />
      <g transform={T(0.1)}><Stars f={0} n={190} /></g>
      <g transform={T(0.25)}><g transform="translate(1640 250)"><World id="w" f={f} r={120} lit={150} /></g></g>
      <g transform={T(0.7)}><path d="M -400 700 Q 100 540 560 640 Q 1000 700 1400 610 Q 1900 520 2500 700 V 1500 H -400 Z" fill="#a69ebb" /><path d="M -400 700 Q 100 540 560 640 Q 1000 700 1400 610 Q 1900 520 2500 700" stroke="#efe9f4" strokeWidth={8} fill="none" opacity={0.6} /></g>
      <g transform={T(1)}>
        {/* the bit they left behind */}
        <g transform="translate(470 660) scale(1.35)">
          <path d="M -86 -20 L -160 108 M 86 -20 L 160 108 M -60 20 L -160 108 M 60 20 L 160 108" stroke="#b98a3a" strokeWidth={9} strokeLinecap="round" /><path d="M -26 40 L -40 74 H 40 L 26 40 Z" fill="#6f6a86" />
          <path d="M -104 -48 L -70 -78 H 70 L 104 -48 V 14 L 70 44 H -70 L -104 14 Z" fill="#e8b85a" /><path d="M -104 -48 L -70 -78 V 44 L -104 14 Z" fill="#c9963f" /><path d="M 70 -78 L 104 -48 V 14 L 70 44 Z" fill="#ffd98a" />
          <path d="M -60 -60 L -30 -20 L -56 10 M -10 -70 L 14 -30 L -14 6 L 10 36 M 40 -64 L 56 -24 L 34 14" stroke="#ffe6a8" strokeWidth={4} fill="none" opacity={0.7} />
          <path d="M 116 -30 L 142 104 M 138 -34 L 162 100 M 122 0 h 22 M 127 26 h 22 M 132 52 h 22 M 137 78 h 22" stroke="#efe9f4" strokeWidth={6} strokeLinecap="round" />
          {[-160, 160].map((x) => <ellipse key={x} cx={x} cy={112} rx={34} ry={10} fill="#d9d2e6" />)}
        </g>
        <path d="M -600 900 Q 200 760 900 800 Q 1500 830 2600 760 V 1800 H -600 Z" fill="#c4bcd4" /><path d="M -600 900 Q 200 760 900 800 Q 1500 830 2600 760" stroke="#fbf6ff" strokeWidth={9} fill="none" opacity={0.8} />
        {[[1500, 965, 270], [180, 1010, 110], [1130, 1050, 70]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="#a69ebb" /><path d={`M ${x - r} ${y} A ${r} ${r * 0.32} 0 0 0 ${x + r} ${y}`} stroke="#fbf6ff" strokeWidth={6} fill="none" opacity={0.7} /></g>)}
        {print(560, 895, 12, 0.6)}{print(670, 955, 12, 0.74)}{print(775, 880, 14, 0.58)}{print(885, 935, 14, 0.68)}
        <g transform="translate(1195 868) scale(.94)"><ellipse cy={14} rx={230} ry={24} fill="#6f6788" opacity={ramp(f, rain + 40, rain + 90) * 0.5} /><BananaRain f={f} at={rain} /></g>
        <g transform={`translate(1500 ${1130 - pop(f, pop1, 18) * 240}) scale(1.05)`}><g clipPath="url(#hole)"><DripArt id="d" light={{ x: -0.8, y: -0.6, shade: "#2a2466", rim: "#ffffff", k: 0.9 }} hat={1} mood={live(s, "drip", 3, { look: f > open - 10 ? [0, 0] : f > museum ? [-0.7, -0.8] : f > rain + 110 ? [0, 0] : f > rain ? [-0.7, -0.9 + ramp(f, rain + 30, rain + 90) * 0.9] : [-0.8, -0.1], brow: f > rain && f < s.at("rc_03") ? 0.9 : -0.8, smile: 0 })} /></g></g>
        
        <path d="M 1250 1010 Q 1500 950 1750 1010 V 1500 H 1250 Z" fill="#c4bcd4" />
        <path d="M 1250 1010 Q 1500 950 1750 1010" stroke="#fbf6ff" strokeWidth={8} fill="none" opacity={0.7} />
      </g>
      <defs><clipPath id="hole"><rect x={-400} y={-400} width={800} height={800} /></clipPath></defs>
      {f > s.at("rc_02_") && f < s.at("rc_03") - 4 ? <g><Letters f={f} at={s.at("rc_02_") + 6} text="12 people" x={800} y={200} size={108} fill="#fff6d8" step={1} /><Letters f={f} at={s.at("rc_02b") + 30} text="382 kilograms" x={800} y={350} size={124} fill="#fff6d8" step={1} /><Letters f={f} at={s.at("rc_02c") + 16} text="2,000 bananas!" x={790} y={515} size={146} fill="#ffd45e" step={1} /></g> : null}
      {/* where the evidence is kept */}
      {f > museum && f < open - 2 ? <g transform={`translate(640 400) scale(${pop(f, museum + 8, 20) * 1.35 * (1 - ramp(f, open - 14, open - 2))})`}>
        <circle r={236} fill="#fffaf0" /><clipPath id="mus"><circle r={220} /></clipPath>
        <g clipPath="url(#mus)"><rect x={-230} y={-230} width={460} height={460} fill="#e9c7a0" /><path d="M -230 -90 H 230" stroke="#d9ae82" strokeWidth={10} /><rect x={-230} y={120} width={460} height={120} fill="#b98a6a" />
          <path d="M -40 -230 L 40 -230 L 150 40 H -20 Z" fill="#fff3cf" opacity={0.35} />
          <path d="M 10 150 L 24 30 H 136 L 150 150 Z" fill="#8d6aa0" /><rect x={10} y={14} width={140} height={24} rx={8} fill="#a883bb" /><path d="M 44 14 L 62 -22 L 96 -30 L 120 -4 L 118 14 Z" fill="#8f87a6" /><path d="M 62 -22 L 96 -30 L 88 -6 Z" fill="#b8b0cc" />
          <rect x={36} y={62} width={88} height={36} rx={8} fill="#fffaf0" /><text x={80} y={89} textAnchor="middle" fontFamily="LBW Book Fredoka" fontWeight={600} fontSize={27} fill="#2b2440">MOON</text>
          <g transform="translate(-72 62) scale(.92)"><KidArt id="km" light={{ x: 0.6, y: -0.8, shade: "#7a4a5a", rim: "#fff3cf", k: 0.7 }} up={0.42 + ramp(f, museum + 30, museum + 50) * 0.16} /></g></g>
      </g> : null}
      <Grain />
      <Says by={{ moon: { x: 700, y: 560, tx: 760, ty: 1300 }, drip: { x: 820, y: 330, tx: 1330, ty: 700 } }} />
    </Svg>
  );
};

// 15. Go and find her.
export const Scene15: React.FC = () => {
  const s = useS(); const { f } = s;
  const go = s.at("rc_06_"), thin = s.at("rc_06b") - 14, gone = s.at("rc_06c") - 10, card = s.at("rc_08") - 16;
  if (f >= card) return <NextTime from={card} />;
  if (f < go - 6) {
    const L = lightOf(SKIES.day), up = ramp(f, 40, 60);
    return (
      <Svg>
        <Lawn f={f + 7000} cam={{ x: 1060, y: 620, z: 1.3 + f * 0.0003 }} sky={SKIES.day} inSky={<><g transform="translate(300 330) scale(.8)"><SunnyArt id="s" t={f} mood={{ open: 0, smile: 1, look: [0.8, 0], shut: blink(f, 6) }} /></g><g transform="translate(1210 270) scale(1.05)"><MoonArt id="m" phase={0.25} {...darkOf(SKIES.day)} mood={{ look: [-0.4, 0.6], smile: 0.8, shut: blink(f, 1) }} /></g></>}>
          <Stand x={900} foot={172} s={1.0} sq={breathe(f)}><KidArt id="k" light={L} up={up * 1.6} wave={0} />
            <g opacity={up} transform="translate(120 -232)"><circle r={42} fill="#8a6a5a" /><path d="M 0 -40 A 40 40 0 0 0 0 40 Z" fill="#ffab3d" /><path d="M -3 -40 q 8 -10 18 -8" stroke="#5a9a5a" strokeWidth={7} strokeLinecap="round" fill="none" /></g></Stand>
          <Stand x={1240} foot={135} sq={breathe(f, 2)}><DripArt id="d" light={L} hat={1} mood={{ look: [-0.8, -0.7], shut: blink(f, 3) }} /></Stand>
        </Lawn><Grain />
      </Svg>
    );
  }
  const i = f < thin ? 0 : f < gone ? 1 : 2;
  const sky = [SKIES.night, mixSky(SKIES.sunset, SKIES.night, 0.62), SKIES.day][i]; const L = lightOf(sky);
  // the banana: up it goes, beside the moon; a look at it, a look at her, a look at us
  const up = s.end("rc_06b") + 6, lift = i === 1 ? ramp(f, up, up + 16) : 0;
  const eyes: [number, number] = i !== 1 || f < up ? [0, -0.9] : f < up + 26 ? [0.9, -0.5] : f < up + 44 ? [0.6, -1] : [0, 0];
  const cam = i === 1 ? track(f, [[up - 4, { x: 960, y: 550, z: 1.05 }], [up + 26, { x: 1190, y: 590, z: 1.32 }], [gone + 1, { x: 1195, y: 590, z: 1.35 }]]) : { x: 960, y: 550, z: 1.04 + (f - go) * 0.0002 };
  return (
    <Svg>
      <Lawn f={f + 7600} cam={cam} sky={sky} glint={{ x: i ? 1400 : 1060, k: i === 2 ? 0 : 0.6 }} clear={i === 1 ? { x: 1440, y: 420, r: 200 } : undefined}
        inSky={i === 2 ? null : <g transform={i ? "translate(1440 420) scale(1.35)" : "translate(1090 290) scale(1.6)"}><g transform={i ? "translate(88 34)" : undefined}>{halo(i ? 150 : 280, i ? 0.35 : 0.9)}</g><g><MoonArt id="m" phase={i ? 0.6 : 0} tilt={i ? 22 : 0} {...darkOf(sky)} mood={{ look: [-0.4, 0.6], smile: 1, shut: blink(f, 1) }} /></g></g>}>
        <Stand x={940} foot={172} s={0.95} sq={breathe(f)}><KidArt id="k" light={L} up={1.3} wave={f / 4.5} /></Stand>
        <Stand x={1240} foot={135} sq={breathe(f, 2)}><DripArt id="d" light={L} hat={1} wave={f / 4.2} hold={<Banana />} lift={lift} mood={{ look: eyes, smile: lift > 0.5 ? 1.3 : 1, shut: lift === 0 && blink(f, 3) }} /></Stand>
        <Stand x={1540} foot={98} dy={90} w={140}><RockArt id="r" light={L} mood={{ look: [-0.2, -0.7], smile: 0.5, shut: blink(f, 5) }} /></Stand>
      </Lawn>
      <Grain />
      <Says by={{ moon: { x: 1380, y: 230, tx: 1000, ty: 160 } }} />
    </Svg>
  );
};
const NextTime: React.FC<{ from: number }> = ({ from }) => {
  const s = useS(); const { f } = s; const g = f - from;
  const sky = SKIES.night; const L = lightOf({ ...sky, lx: 0.5 });
  const tide = (Math.sin(g / 30) + 1) * 95;
  return (
    <Svg>
      <Lawn f={g + 8200} cam={{ x: 1000, y: 560, z: 1.05 }} sky={sky} glint={{ x: 1400, k: 0.9 }} clear={{ x: 1610, y: 270, r: 210 }}
        inSky={<g transform="translate(1610 270) scale(1.45)">{halo(280)}<MoonArt id="m" phase={0.8} {...darkOf(sky)} mood={live(s, "moon", 1, { look: f > s.at("rc_09") && f < s.at("rc_11") - 8 ? [0.9, 0.8] : [-0.3, 0.5], smile: f > s.at("rc_11") ? 1 : 0.4 })} /></g>}
        front={<path d={`M -400 ${1130 - tide} ${Array.from({ length: 16 }, () => "q 45 -34 90 0 q 45 34 90 0").join(" ")} V 1500 H -400 Z`} fill="#5f74c4" opacity={0.92} />}>
        <Stand x={520} foot={98} dy={60} w={140}><RockArt id="r" light={L} mood={{ look: [0.4, 0.4], smile: 0, shut: blink(g, 5) }} /></Stand>
      </Lawn>
      {f > s.at("rc_09") - 6 ? <Glow x={1940} y={720} r={420} k={ramp(f, s.at("rc_09") - 6, s.at("rc_09") + 8) * (1 - ramp(f, s.at("rc_10"), s.at("rc_10") + 20) * 0.65)} /> : null}
      <Letters f={g} at={10} text="Next time:" x={720} y={170} size={70} step={1} />
      <Letters f={g} at={20} text="Why does the sea" x={720} y={310} size={112} fill="#ffd45e" step={1} />
      <Letters f={g} at={34} text="go in and out?" x={720} y={440} size={112} fill="#ffd45e" step={1} />
      <Grain />
      <Says by={{ moon: { x: 1330, y: 560, tx: 1590, ty: 380 }, sunny: { x: 1400, y: 760, tx: 1900, ty: 690 } }} />
    </Svg>
  );
};
export { groundY, HORIZON };

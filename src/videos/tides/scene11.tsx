import React from "react";
import { MoonArt, RockArt } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { blink, Bubble, lightOf, pop, ramp, rnd, SKIES, toScreen, track, type Cam } from "../../lib/cute/stage";
import { AmazingBanner } from "../../lib/cute/wow";
import { Beach, edgeY } from "./beach";
import { BirdArt, DinoArt, FarShell, HorseshoeArt, NipperArt, SandBall, SunHat, TreeArt } from "./cast";
import { useS, type Item } from "./engine";
import { MOUTHS, WORDS } from "./mouths";
import { NARRATION } from "./narrationManifest";
import { Svg } from "./sets";

// Scene 11, "I was here first". Mike approved it as a sketch (2026-12-23), so its frame numbers are kept as they were;
// `S11_ITEMS` places every line exactly there. Frame 0 is the start of the scene.
const AT = { rc_01_nipper: 12, rc_02_nipper: 128, rc_03_narrator: 196, rc_04_narrator: 254, rc_05_narrator: 382, rc_06_nipper: 486, rc_07_rock: 572, rc_08_narrator: 636, rc_09_narrator: 884, rc_10_nipper: 1082 };
type Key = keyof typeof AT;
const BANNER = 184, OUT = 262, WALK = 326, TREE = 392, DINO = 424, BIRD = 444, JOIN = 480, STOP = 552, BAY = 626, WINDOW = 1064;
export const S11_FRAMES = 1172;
const BALLS = [[430, 15, 91], [570, 36, 104], [710, 57, 117]]; // x, rolled out on its number, squashed
const mouth = (f: number, k: Key) => { const d = Number(MOUTHS[k]?.[f - AT[k]] ?? 0) / 9; return d < 0.12 ? 0 : 0.12 + d * 0.75; };
const says = (f: number, ...ks: Key[]) => Math.max(...ks.map((k) => mouth(f, k)));
const Shadow: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.09} fill="#4a2f4a" opacity={0.3} filter="url(#Lb5)" />;
const ROCK = 2540, LINE = 930;

/** Where the head of the queue is. She stops when somebody shouts, and again at Rock. */
const herX = (f: number) => (f < WALK ? -330 + Math.min(Math.max(0, f - 44), 116) * 11.4 : 992 + ramp(f, WALK, STOP) * 0 + (Math.min(f, STOP) - WALK) * 5.05);
/** One of the queue: runs in from the left, takes a place `gap` behind her, and bumps into the one in front. */
const place = (f: number, from: number, gap: number, i: number) => { const slot = herX(f) - gap, start = herX(from) - 1500; const x = start + (slot - start) * ramp(f, from - 10, from + 44); const b = STOP + 3 + i * 5; return { x: x + pop(f, b, 16) * 26, hop: f < b ? Math.abs(Math.sin((f / 30) * 11 + i)) * 14 : Math.max(0, Math.sin(((f - b) / 9) * Math.PI)) * (f < b + 9 ? 16 : 0), go: f < b }; };

const ShoreWalk: React.FC<{ f: number }> = ({ f }) => {
  const sky = SKIES.gold, L = lightOf(sky), t = f / 30, h = herX(f), moving = (f > 44 && f < 160) || (f > WALK && f < STOP);
  const cam = track<Cam>(f, [[0, { x: 640, y: 690, z: 1.5 }], [62, { x: 640, y: 690, z: 1.5 }], [150, { x: 860, y: 650, z: 1.24 }], [WALK, { x: 860, y: 650, z: 1.24 }], [BIRD + 20, { x: 1170, y: 610, z: 1.1 }], [AT.rc_06_nipper + 28, { x: 1330, y: 600, z: 1.08 }], [STOP + 6, { x: 1745, y: 570, z: 1 }], [BAY, { x: 1790, y: 590, z: 1.05 }]]);
  const tree = place(f, TREE, 560, 0), dino = place(f, DINO, 790, 1), bird = place(f, BIRD, 1000, 2);
  const nx = track(f, [[0, { x: 410 }], [15, { x: 430 }], [30, { x: 570 }], [38, { x: 570 }], [52, { x: 710 }], [84, { x: 740 }], [JOIN, { x: 740 }], [STOP + 8, { x: herX(STOP) - 1165 }]]).x;
  const cross = ramp(f, 122, 130) * (1 - ramp(f, 262, 276)), wow = ramp(f, BANNER + 8, BANNER + 20) * (1 - ramp(f, OUT, OUT + 14)), scuttle = (f < 54 && f > 15) || (f > JOIN && f < STOP + 8) ? 1 : 0;
  // first the balls, then her, then the queue in order, then nobody in particular
  const eye: [number, number] = f < 70 ? [0.2, 0.7] : f < BANNER ? [Math.max(-1, Math.min(1, (h - nx) / 260)), -0.35] : f < OUT ? [0.1, -1] : f < TREE ? [0.9, -0.3] : f < JOIN ? [Math.max(-1, Math.min(1, ((f < DINO + 14 ? tree.x : f < BIRD + 14 ? dino.x : bird.x) - nx) / 260)), -0.4] : f < AT.rc_06_nipper + 24 ? [0, 0] : [0.9, -0.1];
  const shock = ramp(f, 326, 336) * (1 - ramp(f, 376, 388)), say = says(f, "rc_01_nipper", "rc_02_nipper", "rc_06_nipper"), rk = mouth(f, "rc_07_rock");
  const bub = (x: number, y: number) => { const [a, b] = toScreen(cam, x, y); return { tx: a, ty: b }; };
  const nb = bub(nx, 880);
  return (
    <g>
      <Beach f={f} cam={cam} sky={sky} tide={0.2}>
        <Shadow x={ROCK} y={946} w={190} />
        <g transform={`translate(${ROCK} 806) scale(1.45)`}><RockArt id="r" light={L} mood={{ open: rk, look: [-0.9, 0], smile: f > STOP + 14 ? 0.9 : 0.3, shut: blink(f, 3) && rk === 0 }} /><g transform="translate(12 -84) rotate(4) scale(.95)"><SunHat /></g></g>
        {BALLS.map(([x, on, off], i) => { const up = pop(f, on, 12), sq = ramp(f, off, off + 3); return up > 0 ? <g key={x} transform={`translate(${x} ${LINE + 8 - 26 * (1 - sq * 0.85)}) scale(${up * (1 + sq * 0.7)} ${up * (1 - sq * 0.82)})`}><SandBall id={`ball${i}`} light={L} /></g> : null; })}
        {f > TREE - 12 ? <>
          <Shadow x={bird.x} y={942} w={62} /><g transform={`translate(${bird.x} ${868 - bird.hop}) scale(.8)`}><BirdArt id="bird" light={L} t={bird.go ? t : 0} mood={{ look: [0.7, 0], shut: blink(f, 4) }} /></g>
          <Shadow x={dino.x} y={942} w={100} /><g transform={`translate(${dino.x} ${840 - dino.hop}) scale(1.08)`}><DinoArt id="dino" light={L} t={dino.go ? t : 0} mood={{ open: dino.go ? 0.6 : 0.2, look: [0.8, 0], brow: 0.5 }} /></g>
          <Shadow x={tree.x} y={942} w={82} /><g transform={`translate(${tree.x} ${826 - tree.hop}) scale(1.24)`}><TreeArt id="tree" light={L} t={tree.go ? t : 0} mood={{ open: tree.go ? 0.5 : 0, look: [0.8, 0], shut: blink(f, 2) }} /></g>
        </> : null}
        <Shadow x={h - 20} y={946} w={250} />
        <g transform={`translate(${h} ${862 - (moving ? Math.abs(Math.sin(t * 8)) * 5 : 0)}) scale(1.15)`}><HorseshoeArt id="h" light={L} t={moving ? t : 0} tail={(f > 160 && f < WALK ? 5 : 0) + pop(f, STOP + 3, 18) * 7} mood={{ look: f > 172 && f < 300 ? [-1, 0.5] : [0.6, 0], smile: f > AT.rc_07_rock + 34 ? 1.3 : 0.8, shut: blink(f, 1) || (f > AT.rc_07_rock + 36 && f < AT.rc_07_rock + 46) }} /></g>
        <Shadow x={nx} y={1008} w={100} />
        <g transform={`translate(${nx} ${944 - (cross > 0.5 && f < 192 ? Math.abs(Math.sin((f - 128) / 4)) * 14 : 0)}) scale(.74)`}><NipperArt id="n" light={L} look="nipper" t={t} walk={scuttle} arms={Math.max(wow * 0.7, cross * (0.75 + 0.25 * Math.sin(f / 3)) * (f < 194 ? 1 : 0))} snap={cross > 0.5 && f < 194 ? 0.5 + 0.5 * Math.sin(f / 2.2) : undefined} cross={cross * (1 - wow)} droop={ramp(f, 380, 400) * 0.6}
          mood={{ open: say || (f > 96 && f < 124 ? 0.5 : shock * 0.55), frown: (f > 96 && f < 124) || shock > 0.2, look: eye, smile: f < 90 ? 1.1 : f < 262 ? 0.2 : -0.1, shut: blink(f, 5) && say === 0 && f > 70 }} /></g>
      </Beach>
      <Bubble text={WORDS.rc_01_nipper} x={nb.tx} y={nb.ty - 330} {...nb} from={12} to={76} />
      <Bubble text={WORDS.rc_02_nipper} x={nb.tx - 230} y={nb.ty - 370} {...nb} from={128} to={196} />
      <Bubble text={WORDS.rc_06_nipper} x={nb.tx + 40} y={nb.ty - 330} {...nb} from={AT.rc_06_nipper} to={AT.rc_06_nipper + 44} />
      <Bubble text={WORDS.rc_07_rock} {...bub(ROCK - 40, 800)} x={bub(ROCK, 0).tx - 270} y={bub(0, 520).ty} from={AT.rc_07_rock} to={AT.rc_07_rock + 50} />
    </g>
  );
};

/** They come up out of the sea in three helpings: one, then nine, then all of them. */
const CROWD = Array.from({ length: 84 }, (_, i) => {
  const deep = i < 10 ? 0.45 + rnd(i, 12) * 0.5 : Math.pow(rnd(i, 13), 1.25);
  return { x: i === 0 ? 900 : -60 + rnd(i, 11) * 2040, y: 790 + deep * 282, s: 0.18 + deep * 0.48, at: i === 0 ? BAY + 14 : i < 10 ? AT.rc_08_narrator + 92 + i * 11 : AT.rc_09_narrator - 6 + (i - 10) * 1.7, flip: i % 3 === 0 };
}).sort((a, b) => a.y - b.y);
const Bay: React.FC<{ f: number }> = ({ f }) => {
  const sky = SKIES.night, L = lightOf(sky), z = 1.16 - 0.16 * ramp(f, BAY, WINDOW - 30), cam = { x: 960, y: 540 + (z - 1) * 300, z };
  return (
    <Beach id="N" volcano={false} f={f} cam={cam} sky={sky} tide={0.28} inSky={<g transform="translate(1080 300) scale(1.3)"><circle r={190} fill="#fff3cf" opacity={0.12} /><MoonArt id="moon" phase={0} mood={{ look: [-0.4, 0.8], smile: 1, shut: blink(f, 6) }} /></g>}>
      {CROWD.map((c, i) => { const k = ramp(f, c.at, c.at + 34); if (k <= 0) return null; const y0 = edgeY(0.28) + 6, y = y0 + (c.y + 40 - y0) * k, x = c.x + (c.flip ? -1 : 1) * Math.max(0, f - c.at) * 0.28; const s = c.s * (0.55 + 0.45 * k); return <g key={i} opacity={Math.min(1, k * 4)}><Shadow x={x} y={y + 72 * s} w={220 * s} /><g transform={`translate(${x} ${y - Math.abs(Math.sin(f / 7 + i)) * 4 * s}) scale(${c.flip ? -s : s} ${s})`}>{s > 0.5 ? <HorseshoeArt id={`c${i}`} light={L} t={f / 30 + i} mood={{ look: [0.3, 0], shut: blink(f, i) }} /> : <FarShell light={L} dim={0.34 - c.s * 0.4} />}</g></g>; })}
    </Beach>
  );
};
/** Back on his own sand, looking at it in the round window. */
const Looking: React.FC<{ f: number }> = ({ f }) => {
  const sky = SKIES.gold, L = lightOf(sky), o = mouth(f, "rc_10_nipper");
  return <Beach id="K" f={f} cam={{ x: 960, y: 610, z: 1.15 }} sky={sky} tide={0.2}>
    <Shadow x={430} y={1002} w={170} />
    <g transform="translate(430 884) scale(1.24)"><NipperArt id="k" light={L} look="nipper" ball t={f / 30} mood={{ open: o, look: f < AT.rc_10_nipper + 32 ? [1, -0.5] : [0.1, 0], shut: blink(f, 5) && o === 0, brow: 0.2, smile: -0.2 }} /></g>
  </Beach>;
};

/** The hits: [frame, name, loudness]. */
export const S11_SFX: [number, string, number][] = [[91, "pop-down", 0.5], [104, "pop-down", 0.5], [117, "pop-down", 0.5], [BANNER, "amazing", 0.4], [STOP + 3, "boing", 0.35], [STOP + 13, "boing", 0.25], [WINDOW, "zip", 0.3]];
/** The silences that put every line on its frame, by the same sum as the engine's `place`. */
export const S11_ITEMS: Item[] = (() => {
  const out: Item[] = []; let t = 0;
  for (const k of Object.keys(AT) as Key[]) {
    const env = MOUTHS[k], lead = Math.max(0, env.search(/[1-9]/) - 3), end = env.match(/0*$/)![0].length;
    out.push([(AT[k] + lead - t) / 30], k); t = AT[k] + lead + Math.max(6, Math.ceil(NARRATION[k].durationSeconds * 30) - lead - Math.max(0, end - 3)) + 9;
  }
  return [...out, [(S11_FRAMES - t) / 30]];
})();
export const Scene11: React.FC = () => {
  const { f } = useS(), w = ramp(f, WINDOW, WINDOW + 18), r = 1160 - w * 800, wx = 960 + w * 330, wy = 540 - w * 110, bay = ramp(f, BAY - 10, BAY + 8);
  return (
    <Svg>
      {f < BAY + 8 ? <ShoreWalk f={f} /> : null}
      {f >= WINDOW ? <Looking f={f} /> : null}
      {f > BAY - 10 ? <g opacity={bay}><defs><clipPath id="win"><circle cx={wx} cy={wy} r={r} /></clipPath></defs><g clipPath="url(#win)"><g transform={`translate(${wx} ${wy}) scale(${1 - w * 0.34}) translate(-960 -${540 + w * 130})`}><Bay f={f} /></g></g>{w > 0 ? <circle cx={wx} cy={wy} r={r} fill="none" stroke="#fff6d8" strokeWidth={18} /> : null}</g> : null}
      <Bubble text={WORDS.rc_10_nipper} x={420} y={430} tx={430} ty={790} from={AT.rc_10_nipper} to={AT.rc_10_nipper + 82} max={14} />
      <AmazingBanner f={f} at={BANNER} out={OUT} />
      <Grain />
    </Svg>
  );
};

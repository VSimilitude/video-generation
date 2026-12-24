import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { DripArt, type Light, type Mood } from "../../lib/cute/cast";
import { Grain, groundY } from "../../lib/cute/lawn";
import { blink, FONT, lightOf, mixSky, pop, ramp, track, type Cam } from "../../lib/cute/stage";
import { Rock, Rodney } from "./act1";
import { along, axisX, backwards, Bedsheet, BORN, Daisy, bobAt, fidget, glide, HERO, HeroDrop, HungDrip, Inside, JumpWave, Leapers, LeftyHand, leftyWith, MoreSea, RisingDrops, RodneyHand, RodneyUp, Runner, shiver, Strain, TimeSign, TinyPuffs, wayWith, Wrigglers } from "./act3props";
import { bump, DRIP_HANGS, during, FallingDrip } from "./act12props";
import { RodneyArt, SparkHand, type Bend, type Pt } from "./cast";
import { BoomArt } from "./castMore";
import { Says, useS, type S } from "./engine";
import { behindTip, Blaze, FACE, Flash, FlashFace, grow, HIGH, LEFTY, RIGHT, Strike, strikeGlow, strikeOn, TIP, TRUNK, WAY, WAY_UP, type Limb } from "./flash";
import { FOOTAGE } from "./footage";
import { Bucket, Gap, Garden, GARDEN_WIDE, hop, live, lit, near, PoleTop, PoolRuler, Rain, RODNEY, SKY, SPOT, Svg, worldClock, type Clear } from "./sets";

// Scenes 7 to 9b: the ground reaches up, the touch, once more at real speed, and somebody filmed one.

const FACE_AT: Pt = [TIP[0], TIP[1] + 150];
/** Lefty is out of the top of this one; both faces are in it, hers at the right edge. */
export const TWO_SHOT: Cam = { x: 1218, y: 826, z: 1.25 };
/** Lefty has been over Rodney all this time, and nobody may see him yet: the top of the frame stays under his hand. */
const under = (x: number, z: number): Cam => ({ x, y: 386 + 540 / z, z });
/** She feels about: down, and right. */
const FEEL = under(1290, 1.1);
/** Two hands, a finger apart, and his face under them. */
const HANDS: Cam = { x: 786, y: 508, z: 1.8 };
/** From Rodney to the cloud. */
export const FULL: Cam = { x: 1330, y: 130, z: 0.55 };
/** Her, and all four of the ways that go nowhere. */
const BYE: Cam = { x: 1290, y: 120, z: 0.66 };
/** Rodney, the handshake, and Boom swelling over it. */
const SHAKE: Cam = { x: 870, y: 332, z: 1.3 };
/** Only the two of them. */
const DUO: Cam = { x: 1490, y: -120, z: 1.2 };
const sky = SKY.storm, L: Light = { ...lightOf(sky), k: 0.85 };
const KID = { kid: { duck: true, wave: 1.2 }, children: <HungDrip light={L} /> };

/** The stretch of her arm that jumps, close enough for faces, with room round it for what the jump makes. */
const CLOSE: Cam = { x: 1192, y: 22, z: 2.3 };
/** One more way that goes nowhere, high on her left: four of them, for four goodbyes. */
const OLD: Limb = { r: 12, p: [[1850, -640, 44], [1626, -500, 32], [1680, -470, 27], [1530, -290, 0]] };
/** Her trunk below the shoulder: after the touch it is only another dead end. */
const LOWER: Limb = { p: [[1712, -90, 70], [1650, 10, 100], ...TRUNK.p.slice(4)] as Bend[] };
/** A dead end saying goodbye: `k` 0..1 lifts its tip in a small salute (below 0 it nods). */
const salute = (l: Limb, k: number): Limb => ({ ...l, p: l.p.map(([x, y, w], i): Bend => [x, y - 92 * k * Math.pow(i / (l.p.length - 1), 1.4), w]) });
/** Where a dead end's own small face sits: `u` of the way along its slab from bend `i`. */
const faceOn = (l: Limb, i: number, u: number): Pt => [l.p[i][0] + (l.p[i + 1][0] - l.p[i][0]) * u, l.p[i][1] + (l.p[i + 1][1] - l.p[i][1]) * u];
/** Where her face rides once she is lit: up in the path itself. */
const UP_FACE: Pt = [1802, -214];

// 7. One swimming pool.
export const Scene7: React.FC = () => {
  const s = useS(); const { f } = s;
  if (f >= s.cuts[0] && f < s.cuts[1]) return <Reaching s={s} />;
  const first = f < s.cuts[0], down = s.beat("down"), right = s.beat("right"), left = s.beat("left"), there = left + 120;
  const hers = s.at("a3_08"), his = s.at("a3_07"), up = s.at("a3_05") + 54, g = s.beat("grow");
  const cam = first ? track(f, [[0, { ...TWO_SHOT, y: 790 }], [40, TWO_SHOT]])
    : f < left ? (f < his - 14 ? glide(f, [[s.cuts[1], under(720, 1.62)], [g + 60, under(690, 1.95)]]) : f < down ? glide(f, [[his - 14, under(690, 1.95)], [his + 16, TWO_SHOT]]) : glide(f, [[down - 4, TWO_SHOT], [down + 40, FEEL]]))
      // onto her face, up to her shoulder, and along the arm to its hand
      : glide(f, [[left + 6, FEEL], [left + 32, under(1650, 1.66)], [left + 54, { x: 1570, y: 60, z: 1.6 }], [left + 74, { x: 1260, y: 90, z: 1.7 }], [left + 95, { x: 960, y: 265, z: 1.78 }], [there, HANDS]]);
  // everything stops when the camera arrives
  const live7 = Math.min(f, there), quiet = f >= there;
  const drop = ramp(f, down, down + 7) * (1 - ramp(f, down + 28, down + 38)), shake = (at: number) => { const t = f - at; return t > 0 && t < 18 ? Math.sin(t * 0.9) * 9 * (1 - t / 18) : 0; };
  const reach = first ? 0.8 + 0.2 * ramp(f, 4, 26) : 1;
  const trunk: Limb = { ...TRUNK, p: TRUNK.p.map(([x, y, w], i): Bend => (i === TRUNK.p.length - 1 ? [x, y + 96 * drop, w] : [x, y, w])) };
  const fk = quiet ? 0 : 1, body = [grow(fidget(trunk, live7, fk), 9 * reach), fidget(LEFTY, live7, fk, 2), fidget(HIGH, live7, fk, 4), fidget(OLD, live7, fk, 6), !first && f > right ? grow(fidget(RIGHT, live7, fk, 1), 3 * (ramp(f, right, right + 9) - 0.14 * ramp(f, right + 30, right + 42))) : null];
  const words2 = s.at("a3_02") + 70;
  const look: [number, number] = first ? (f < words2 ? [-0.5, 1.3] : f < words2 + 34 ? [0.2, 1.5] : [-0.6, 0.9]) : f < down - 6 ? [-1.5, 0.35] : f < right - 6 ? [0, 1.8] : f < left ? [1.6, 0.6] : f < left + 8 ? [0, 0.2] : f < left + 20 ? [-1.7, 0] : [-1.6, -1.6];
  const hop1 = hop(f, s.at("a3_08") + 42, 16, 14);
  const flash: Mood = live(s, "flash", 3, { look, brow: !first && f > left ? 0.8 : f > hers + 40 && f < down ? 0.7 : 0.35, smile: !first && ((f > down + 14 && f < right) || (f > right + 16 && f < left)) ? -0.35 : 1 });
  // Rodney
  const cross = first ? 0 : ramp(f, up, up + 10) * (1 - ramp(f, g + 58, g + 66)), stretch = first ? 0 : 0.25 * ramp(f, g, g + 14) + 0.4 * ramp(f, g + 18, g + 32) + 0.35 * ramp(f, g + 36, g + 50), open = first ? 0 : ramp(f, g + 50, g + 92);
  const wag = Math.max(...[[g + 98, g + 118], [g + 130, g + 154], [s.at("a3_06") + 4, s.at("a3_06") + 60]].map(([a, b]) => ramp(f, a, a + 4) * (1 - ramp(f, b - 6, b)))) + (f > his && f < left ? 0.25 : 0);
  const ha = s.at("a3_06"), ty = s.at("a3_09");
  const rl: [number, number] = first ? [0.9, -0.1] : f < up ? [0.2, 0.2] : f < g + 58 ? [0, -2.2] : f < ha ? [1, -2.1] : f < ha + 34 ? [0, 0] : f < his - 6 ? [1, -1.9] : f < down + 20 ? [1.5, -0.4] : f < left + 60 ? [1.5, 0] : [1.1, -2.2];
  const proud = f > ty && f < ty + 60;
  const clock = first ? f : live7 + ramp(live7, up - 20, up + 120) * 260;
  const clear: Clear[] = [[1600, 260, 300], [960, 300, quiet ? 330 : 200]];
  return (
    <Svg>
      <PoleTop f={clock} cam={cam} sky={sky} pluses={first ? 0.5 * ramp(f, s.at("a3_02") + 40, s.at("a3_02") + 90) : ramp(f, s.at("a3_05") - 10, s.at("a3_05") + 40)} clear={clear} garden={{ ...KID, inSky: <MoreSea cam={cam} /> }}
        rodney={<g transform={`translate(0 ${proud ? -Math.abs(Math.sin((f - ty) / 5)) * 6 : 0}) rotate(${proud ? Math.sin((f - ty) / 6) * 3 : 0})`}><RodneyUp id="ro" light={L} tie={-6 + (proud ? Math.sin(f / 2) * 14 : 0)} cross={cross} mood={live(s, "rodney", 2, { look: rl, brow: first ? 0.2 : f > left + 60 ? 0.8 : f > ha - 30 ? 0.6 : 0.35, smile: 0.9, shut: proud ? true : quiet ? false : undefined })} /></g>}>
        {!first && f > left + 60 ? <Gap x={712} y={376} r={230} k={ramp(f, left + 76, there) * (quiet ? 0.9 + 0.1 * Math.sin((f - there) / 9) : 0.9)} /> : null}
        <Flash id="fl" limbs={body} face={{ at: [FACE[0] + shake(down + 38) + shake(right + 30) + (quiet ? 0 : Math.sin(f / 5) * 2), FACE[1] + drop * 26 - hop1], s: 0.9, mood: flash }} />
        {!first ? <LeftyHand f={live7} wag={quiet ? 0 : 1} /> : null}
        {first ? <g transform={`translate(${1130 + (1 - pop(f, s.at("a3_02") - 6, 26)) * 1100} 880) rotate(90) translate(0 -80)`}><PoolRuler len={360} w={130} f={f} duckLook={f > s.at("a3_02") + 60 ? 1 : -1} /></g> : null}
        <RodneyHand len={stretch * (0.86 + 0.14 * ramp(f, left + 60, there))} open={open} f={live7} wag={quiet ? 0 : wag} />
      </PoleTop>
      <Grain />
      <Says by={{ rodney: near(cam, FACE_AT[0], FACE_AT[1], 420, 250, 1, { max: 18 }), a3_06: { x: 1370, y: 640, tx: 810, ty: 660, max: 15 }, flash: near(cam, FACE[0], FACE[1], -500, 330, 1, { max: 22 }) }} />
    </Svg>
  );
};

/** Pluses in the grass; then the slow slide along everything that reaches up. And Rock. */
const Reaching: React.FC<{ s: S }> = ({ s }) => {
  const { f } = s, c = s.cuts[0], line = s.beat("line"), pan = s.beat("pan"), cock = s.beat("cock"), on = s.beat("on"), rock = s.beat("rock");
  const cam = f < on ? glide(f, [[c, { x: 1650, y: 930, z: 2.15 }], [line, { x: 1690, y: 880, z: 2 }], [pan, { x: 1700, y: 870, z: 2 }], [pan + 22, { x: 1010, y: 380, z: 1.5 }], [cock, { x: SPOT.house - 6, y: 640, z: 1.95 }], [on, { x: SPOT.house - 10, y: 632, z: 2 }]])
    : glide(f, [[on, { x: SPOT.house - 10, y: 632, z: 2 }], [rock, { x: SPOT.rock - 30, y: 850, z: 1.95 }], [s.cuts[1], { x: SPOT.rock - 20, y: 846, z: 2.05 }]]);
  const p1 = ramp(f, line, line + 34), k1 = pop(f, line + 34, 14), p2 = ramp(f, cock - 4, cock + 14), k2 = pop(f, cock + 14, 14), daisy = pop(f, rock + 6, 16), say = s.at("a3_04");
  return (
    <Svg>
      <Garden f={0} cam={cam} sky={sky} cover={1} {...KID} weather={f > cock + 14 ? ramp(f, cock + 14, cock + 40) * Math.PI * 2 : 0} effort={{ line: Math.min(p1 * 0.9, 1) * (k1 > 0 ? 1 : 0.02) }}>
        <HungDrip light={L} />
        {/* the pole goes pink from the bottom up while it tries */}
        {k1 <= 0 && p1 > 0 ? <path d={`M ${SPOT.line[0] + Math.sin(f * 1.9) * 2.5 * p1} ${groundY(SPOT.line[0]) + 34} V ${groundY(SPOT.line[0]) + 34 - (groundY(SPOT.line[0]) + 34 - 700) * p1}`} stroke="#ff9ab8" strokeWidth={15} strokeLinecap="round" /> : null}
        <Strain x={SPOT.line[0]} y={730} k={p1 * (1 - ramp(f, line + 40, line + 52))} f={f} /><Strain x={SPOT.house} y={560} k={p2 * (1 - ramp(f, cock + 24, cock + 36))} f={f} w={44} />
        {k2 > 0.01 ? <g transform={`translate(${SPOT.house} 498) rotate(-90) scale(${k2})`}><SparkHand color="#ff9ab8" core="#fff0f4" s={0.56} wag={f / 4} /></g> : null}
        <Rock s={s} L={L} look={f < rock + 14 ? [0, 0] : f < rock + 34 ? [-1.5, 0.5] : [0, 0]} />
        <Daisy x={770} y={990} k={daisy} f={f} />
        <Wrigglers f={f} at={c - 8} n={26} x0={1400} x1={2050} /><Wrigglers f={f} at={c + 20} n={12} x0={130} x1={560} seed={40} /><Wrigglers f={f} at={c + 40} n={9} x0={1080} x1={1330} seed={70} /><Wrigglers f={f} at={c + 60} n={7} x0={640} x1={795} seed={90} />
      </Garden>
      <Rain f={0} slow={1} cam={cam} clear={[[960, 560, 330]]} /><Grain />
      <Says by={{ rock: near(cam, SPOT.rock, 890, f < say ? 0 : 450, -270) }} />
    </Svg>
  );
};

// 8. The touch.
export const Scene8: React.FC = () => {
  const s = useS(); const { f } = s;
  const touch = s.beat("touch"), dive = touch + 8, inAt = touch + 25, out = s.beat("out"), full = s.beat("full"), ring = s.beat("ring"), last = s.beat("last"), back = s.beat("rewind");
  const inside = ramp(f, inAt, inAt + 18) * (1 - ramp(f, out, out + 20));
  return (
    <Svg>
      {inside < 1 ? (f < out - 2 ? <Touch s={s} dive={dive} /> : <Lit s={s} t={{ out, full, ring, last, back }} />) : null}
      {inside > 0 ? <g opacity={inside}><Fingertip s={s} from={inAt} out={out} /></g> : null}
      <Grain />
    </Svg>
  );
};

/** Two hands and a breath held; they touch on the comma; and in we go. */
const Touch: React.FC<{ s: S; dive: number }> = ({ s, dive }) => {
  const { f } = s, touch = s.beat("touch"), on = f >= touch, near1 = ramp(f, s.at("a3_10") + 6, s.at("a3_10") + 74), join = ramp(f, touch - 7, touch);
  const cam = f < dive ? glide(f, [[0, HANDS], [touch, { x: 744, y: 440, z: 2.15 }], [dive, { x: 730, y: 420, z: 2.25 }]]) : glide(f, [[dive, { x: 730, y: 420, z: 2.25 }], [dive + 34, { x: 740, y: 344, z: 12 }]]);
  const g = ramp(f, touch, touch + 3) * (1 - 0.25 * ramp(f, touch + 6, touch + 26));
  return (
    <PoleTop f={s.at("a3_10")} cam={cam} sky={lit(sky, strikeGlow(f, touch) * 0.55)} pluses={on ? 0 : 1} clear={[[960, 300, 330]]} garden={{ ...KID, inSky: <MoreSea cam={cam} /> }}
      rodney={<RodneyArt id="ro" light={on ? { ...L, rim: "#ffffff", k: 1 } : L} tie={on ? (f - touch) * 24 : -6} mood={{ look: [1.1, -2.2], brow: 0.8, open: on ? 0.9 : 0, smile: 0.6 }} />}>
      <Gap x={708} y={382} r={230 + 40 * g} k={0.9 - 0.2 * ramp(f, touch, touch + 20)} />
      <Flash id="fl" limbs={[TRUNK, LEFTY, HIGH, OLD, RIGHT]} face={{ at: FACE, s: 0.9, mood: { look: [-1.6, -1.6], brow: 0.8 } }} />
      {on ? <g opacity={0.95 * g}><Blaze id="bz" limbs={WAY} at={[TIP[0], TIP[1]]} reach={ramp(f, touch, touch + 8, 60, 330)} /></g> : null}
      <LeftyHand f={0} reach={0.25 * near1 + 0.75 * join} /><RodneyHand len={1 + 0.07 * near1 + 0.12 * join} open={1} f={0} wag={0} />
      {on ? <circle cx={706} cy={384} r={70 + 60 * g} fill="url(#Pgap)" opacity={g} /> : null}
    </PoleTop>
  );
};

/** In there: air, curled up, waiting for the light. */
const Fingertip: React.FC<{ s: S; from: number; out: number }> = ({ s, from, out }) => {
  const { f } = s, talk = s.at("a3_11"), done = s.end("a3_11"), up = s.beat("litUp"), litAt = up + 26, cry = s.at("a3_12"), after = s.end("a3_12"), go = s.beat("wave"), top = out + 26;
  const y1 = -640;
  const cam = f < go ? glide(f, [[from, { x: 1010, y: 560, z: 0.72 }], [from + 50, { x: HERO[0], y: 545, z: 1.05 }], [talk, { x: HERO[0], y: 540, z: 1.25 }], [done, { x: HERO[0], y: 540, z: 1.32 }], [cry - 8, { x: HERO[0], y: 540, z: 1.6 }], [cry + 8, { x: HERO[0], y: 530, z: 1.72 }], [after + 4, { x: HERO[0], y: 530, z: 1.66 }], [go, { x: HERO[0] + 14, y: 500, z: 1 }]])
    : glide(f, [[go, { x: HERO[0] + 14, y: 500, z: 1 }], [out - 14, { x: axisX(-180), y: -180, z: 0.92 }], [out + 22, { x: axisX(y1) - 60, y: y1, z: 0.5 }]]);
  // shut, then one eye on us; then the light: down at himself, one hand, the other hand, and up
  const look: [number, number] = f < done + 6 ? [0, 0] : f < up + 12 ? [0, 1.6] : f < litAt + 14 ? [0.2, 2] : f < litAt + 28 ? [-1.7, 1.3] : f < cry - 10 ? [1.7, 0.6] : f < cry + 30 ? [0, -0.1] : f < cry + 44 ? [-1.5, 0.2] : f < after ? [1.5, 0] : f < go ? [0, 0] : [0.4, -1.4];
  const mood: Mood = live(s, "puff", 4, { look, shut: f < talk - 20 ? true : f > litAt - 6 && f < after ? false : undefined, brow: 0.4, smile: 1 });
  if (f > litAt - 14 && f < cry - 10) mood.open = 0.35;
  const hopY = Math.max(hop(f, cry - 2, 1, 15), hop(f, cry + 28, 0.8, 14), hop(f, cry + 48, 0.8, 14));
  const wave = Math.max(ramp(f, talk + 4, talk + 14) * (1 - ramp(f, done - 6, done + 4)) * 0.8, ramp(f, litAt + 24, litAt + 32) * (1 - ramp(f, cry - 12, cry - 6)) * 0.7, ramp(f, cry - 4, cry + 6) * (0.82 + 0.18 * Math.sin(f / 3)));
  return (
    <g>
      <Inside times={{ from, under: talk + 20, up, lit: litAt, go, top }} cam={cam} hero={{ mood, wave, hop: hopY }} />
      <Says by={{ puff: { x: 262, y: 472, tx: 740, ty: 575, max: 14 } }} />
    </g>
  );
};

/** Out again: the light climbs to the cloud, the air jumps, and everything after. */
const Lit: React.FC<{ s: S; t: { out: number; full: number; ring: number; last: number; back: number } }> = ({ s, t: { out, full, ring, last, back } }) => {
  const { f } = s, jump = s.beat("jump"), hot = s.at("a3_13b"), sound = s.at("a3_13c"), faceAt = s.beat("face"), bye = s.at("a3_15"), well = s.at("a3_16"), up = s.at("a3_14"), ups = s.at("a3_19"), quest = s.at("a3_23"), ans = s.at("a3_24"), more = s.at("a3_25");
  const cam = glide2(f, [
    [[out - 2, { x: 1085, y: 132, z: 5 }], [out + 34, { x: 1130, y: 150, z: 1.5 }], [out + 70, { x: 1270, y: 160, z: 0.8 }], [full, FULL]],
    // down to one stretch of her arm, and there we stay for the whole of it
    [[full + 4, FULL], [hot - 4, CLOSE], [up - 36, { ...CLOSE, z: 2.4 }], [up + 4, FULL], [bye - 26, FULL], [bye + 4, BYE]],
    [[well - 4, BYE], [s.end("a3_16") + 16, SHAKE], [s.at("a3_17") - 2, SHAKE]],
    [[ring - 34, SHAKE], [ring - 4, { ...DUO, x: 1440, z: 1.05 }], [s.end("a3_20"), { ...DUO, x: 1450, z: 1.08 }], [quest + 10, DUO], [ans - 6, { ...DUO, z: 1.32 }], [last, { ...DUO, z: 1.36 }], [last + 24, { ...DUO, z: 1.34 }]],
    [[more - 14, { ...DUO, z: 1.34 }], [more + 34, FULL]],
  ]);
  // the rewind, 0..1 over what is left of the scene: Boom goes back into her arm, the light runs back down to Rodney, his
  // hand goes in, and her arms and then her steps are taken back one by one, up into the cloud. Scene 9 has the end of it.
  const r = Math.min(1, Math.max(0, (f - back) / (s.dur - back))), part = (a: number, b: number) => ramp(r * 100, a * 100, b * 100), rolled = (a: number, b: number) => Math.min(1, Math.max(0, (r - a) / (b - a))), undo = (a: number, b: number) => 1 - part(a, b), slow = (g: number) => (g >= back ? backwards(g, back) : 1);
  /** So many bends of a limb still out: each is taken back with a jerk, as each was put out. */
  const bends = (n: number, a: number, b: number) => { const u = rolled(a, b) * n, i = Math.floor(u); return r > 0 ? Math.max(0, n - i - ramp((u - i) * 10, 0, 6)) : n; };
  const again = [s.beat("again1"), s.beat("again2")], runs = [...again, last + 14, s.beat("more1"), s.beat("more2")];
  const pulse = (at: number) => (f < at ? 0 : ramp(f, at, at + 5) * (1 - ramp(f, at + 8, at + 32)));
  const soft = Math.max(...runs.map(pulse), 0.7 * pulse(ring), 0.8 * pulse(up + 76)), base = 1 - 0.58 * ramp(f, jump + 4, jump + 44);
  const glow = Math.max(base, soft, 0.95 * part(0, 0.12)) * undo(0.44, 0.52), dy = again.reduce((a, at) => a + bobAt(f, at), 0);
  const reach = f < full ? track(f, [[out - 2, { r: 780 }], [out + 30, { r: 1000 }], [out + 44, { r: 1080 }], [out + 66, { r: 1560 }], [out + 76, { r: 1640 }], [full, { r: 3000 }]]).r : 3000 - 2950 * part(0.14, 0.48);
  // she never keeps still, until he asks
  const hush = ramp(f, s.end("a3_23") - 6, s.end("a3_23") + 14), fk = f > last - 8 ? 0.4 : 1 - hush, calm = f > s.end("a3_23") && f < ans;
  const lift = ramp(f, out + 72, out + 100), jig = (k: number) => (1 - hush) * Math.sin(f / 4 + k) * 4, limb0 = (l: Limb, seed: number) => fidget(l, f, fk, seed);
  const fpath: Pt[] = [FACE, [1700, 390], [1716, 20], UP_FACE], fa = along(fpath, lift), at: Pt = [fa[0] + jig(0), fa[1] + jig(1.6)];
  // four goodbyes, one after the other: each salutes or nods, very sure, and goes dim
  const DIMS = [30, 47, 64, 81], dim = (i: number) => (r > 0 ? 0.3 + 0.7 * part(0.3, 0.5) : 1 - 0.7 * ramp(f, bye + DIMS[i], bye + DIMS[i] + 15));
  const bow = (i: number) => { const a = bye + DIMS[i] - 16; return i % 2 ? -0.75 * bump(f, a, 14) : during(f, a, a + 20, 6); };
  const branch = (i: number, l: Limb, seed: number, n: number, at0: [number, number], fs: number, a = 0.42, b = 0.76) => {
    const grown = salute(limb0(l, seed), bow(i)), awake = pop(f, bye - 20 + i * 3, 14) * (1 - ramp(f, well + 4, well + 30)), gone = ramp(f, bye + DIMS[i] + 4, bye + DIMS[i] + 10), p = faceOn(grown, ...at0);
    const [lx, ly] = [UP_FACE[0] - p[0], UP_FACE[1] - p[1]], d = Math.hypot(lx, ly), proud = Math.abs(bow(i)) > 0.2;
    return <g opacity={dim(i)}><Flash id={`f${i + 1}`} limbs={[grow(grown, bends(n, a, b))]} minus={f < bye + DIMS[i] + 8} face={awake > 0.02 ? { at: p, s: fs * awake, mood: { look: proud ? [0, -0.6] : [(lx / d) * 1.5, (ly / d) * 1.3], smile: 1.1, brow: proud ? 1.2 : 0.4, shut: gone > 0.5 || blink(f, 5 + i) } } : undefined} /></g>;
  };
  const said = f - bye, look: [number, number] = f < full ? [-1.3, 0.6] : f < up ? [-1.5, 0.5] : f < bye - 6 ? [-1, 1]
    : said < 14 ? [0, 0.2] : said < 32 ? [1.6, -0.5] : said < 49 ? [-1.5, -0.4] : said < 66 ? [0.7, 1.7] : f < well - 6 ? [-0.2, 1.9] : f < ring - 20 ? [-1.6, 1.3]
      : f < s.at("a3_21") - 4 ? [-1.6, 0.5] : f < s.at("a3_22") - 8 ? [0.3, -0.7] : f < s.at("a3_22") + 22 ? [0, -0.2] : f < s.end("a3_23") + 24 ? [0.2, -0.6] : f < ans - 14 ? [-1.5, 0.6] : f < ans + 50 ? [0, 0.1] : f < ans + 94 ? [-1.6, 0.5] : f < ans + 124 ? [0, 0] : f < more ? [-1.6, 0.5] : [-0.6, 0.8];
  const mood = live(s, "flash", 3, { look, brow: f > ring && f < ring + 80 ? 0.95 : f > s.at("a3_22") - 6 && f < s.end("a3_22") + 6 ? 0.9 : calm ? 0.45 : 0.35, smile: calm ? 0.25 : f > ans && f < more ? 0.7 : 1, shut: calm ? false : f > ans + 128 && f < ans + 156 ? true : undefined });
  const trunk = bends(3, 0.72, 1);
  // Boom: one instant old. He knows nothing of all this; he is only starting.
  const born = undo(0, 0.28), into: Pt = [58 * part(0, 0.26), 120 * part(0, 0.26)], size = (BORN + 0.57 * ramp(f, up, last + 90, 0, 1)) * (1 + 0.07 * shiver(f, ring) + 0.04 * (shiver(f, last + 6)));
  const uBoom = 0.31, stop = f < ring ? 1 - (1 - uBoom) * ramp(f, ring - 16, ring) : uBoom;
  const jt = { from: out - 2, hot, jump, sound, face: faceAt, off: up - 30 };
  const boomLook: Mood = { open: 0.24 * ramp(f, faceAt + 4, faceAt + 16) + 0.44 * ramp(f, faceAt + 16, more), look: [0, -0.2], brow: 0.9 + 0.3 * Math.abs(shiver(f, ring)) };
  const rodneyLook: [number, number] = f < full ? [1.2, -2] : f < bye ? [1.5, -2] : f < well ? [1.4, -0.9] : f < ups + 58 ? [1.2, -1.7 + dy * 0.025] : f < s.end("a3_19") + 14 ? [0, 0] : f < ring ? [1.2, -1.6] : [1.5, -1.8];
  const bliss = f > s.end("a3_19") + 30 && f < ring - 26;
  const anchor = near(cam, UP_FACE[0], UP_FACE[1], 0, 0);
  return (
    <>
      <PoleTop f={f} cam={cam} sky={lit(sky, 0.16 * soft)} slow={slow} pluses={0} clear={[[960, 420, 360], [1450, 300, 260]]} garden={{ ...KID, children: <HungDrip light={L} up={part(0.16, 0.9)} />, f: 900 - Math.max(0, f - back) * 1.6, inSky: <MoreSea cam={cam} /> }}
        rodney={<g transform={`rotate(${dy * 0.05})`}><RodneyArt id="ro" light={{ ...L, rim: "#ffffff" }} tie={-6 + dy * 0.5 - Math.max(0, f - back) * 14} mood={live(s, "rodney", 2, { look: r > 0.3 ? [1.2, -1.8] : rodneyLook, brow: f < bye || r > 0 ? 0.9 : 0.5, smile: 1, shut: bliss ? true : r > 0 ? false : undefined })} /></g>}>
        {branch(0, HIGH, 4, 3, [0, 0.92], 0.72)}{branch(1, OLD, 6, 3, [0, 1.02], 0.46)}{branch(2, RIGHT, 1, 2.6, [0, 0.8], 0.74, 0.4, 0.58)}{branch(3, LOWER, 0, 7, [2, 0.6], 1, 0.42, 0.78)}
        {/* Boom hangs behind her arm at the very bottom of him, so a run goes through him */}
        {born > 0.01 ? <g transform={`translate(${into[0]} ${into[1]})`}><JumpWave f={f} t={jt} size={born * size} light={L} mood={boomLook} /></g> : null}
        <Flash id="fl" limbs={[grow(WAY[0], trunk), r > 0 ? grow(limb0(LEFTY, 2), bends(7, 0.46, 0.8)) : leftyWith(LEFTY, dy)]} minus={f < full && f < out + 40} />
        {glow > 0.01 ? <g opacity={glow}><Blaze id="bz" limbs={wayWith(dy)} at={[TIP[0], TIP[1]]} reach={reach} /></g> : null}
        {/* "But the bright flash goes up." */}
        {f > up + 46 && f < up + 130 ? <g opacity={1 - ramp(f, up + 92, up + 128)}><Blaze id="bu" limbs={WAY} at={[TIP[0], TIP[1]]} reach={ramp(f, up + 47, up + 88, 40, 3000)} /></g> : null}
        <TinyPuffs f={f} reach={reach} from={out - 2} to={hot - 2} /><Leapers f={f} reach={reach} t={jt} />
        {/* down, then up */}
        <Runner id="ra" u={1 - ramp(f, up + 2, up + 38)} tail={0.1} soft k={ramp(f, up, up + 6) * (1 - ramp(f, up + 38, up + 46))} />
        <Runner id="rb" u={ramp(f, up + 50, up + 84)} tail={-0.16} k={ramp(f, up + 48, up + 54) * (1 - ramp(f, up + 82, up + 96))} />
        {runs.map((a, i) => (f > a - (i === 2 ? 26 : 13) && f < a + 6 ? <Runner key={i} id={`r${i}`} u={1 - ramp(f, a - (i === 2 ? 24 : 11), a)} tail={0.13} soft k={1 - ramp(f, a, a + 6)} /> : null))}
        {r > 0.12 && r < 0.5 ? <Runner id="rw" u={1 - part(0.14, 0.46)} tail={0.16} k={part(0.12, 0.17) * undo(0.45, 0.5)} /> : null}
        {f > ring - 18 && f < ring + 40 ? <Runner id="rr" u={stop} tail={0.13 * (1 - ramp(f, ring, ring + 8))} k={1 - ramp(f, ring + 16, ring + 40)} /> : null}
        {r < 0.66 ? <><LeftyHand dy={dy} f={f} reach={undo(0.42, 0.5)} k={undo(0.46, 0.5)} /><g transform={`rotate(${dy * 0.42} ${TIP[0]} ${TIP[1]})`}><RodneyHand len={1.18 * undo(0.48, 0.64)} open={undo(0.42, 0.54)} f={f} wag={0} /></g></> : null}
        {trunk > 0.4 ? <FlashFace at={r > 0.6 ? behindTip(WAY[0], trunk, 188) : at} s={0.9} mood={r > 0 ? { look: r > 0.6 ? [0.6, 1.6] : [-1.2, 1], brow: 1, open: 0.5, smile: 1, shut: false } : mood} /> : null}
      </PoleTop>
      <RisingDrops f={f - back} />
      <TimeSign f={f - back} k={ramp(f, back, back + 5)} way="back" />
      <Says by={{
        flash: { x: anchor.tx + 120, y: anchor.ty + 330, tx: anchor.tx, ty: anchor.ty + 70, max: 22 }, a3_15: { x: 430, y: 230, tx: 1230, ty: 320, max: 18 },
        a3_16: { x: 1440, y: 560, tx: 1520, ty: 150 }, a3_17: { x: 1500, y: 560, tx: 1680, ty: 150 }, a3_18: { x: 1500, y: 560, tx: 1680, ty: 150 },
        rodney: { x: 1170, y: 880, tx: 770, ty: 930, max: 22 },
      }} />
    </>
  );
};
/** Several unbroken moves, one after another; between them the camera rests. */
const glide2 = (f: number, moves: [number, Cam][][]): Cam => { const m = moves.filter((k) => f >= k[0][0]).pop() ?? moves[0]; return glide(f, m); };

/** She strikes Rodney at real speed: scenes 9 and 10. The same bends as in slow time, dead ends and all. */
const HIT = strikeOn([SPOT.tip[0], SPOT.tip[1]]);
export const ON_RODNEY = { way: HIT.way, ends: [...HIT.ends, OLD.p.map(([x, y]): Pt => [SPOT.tip[0] + (x - TIP[0]) * 0.5, SPOT.tip[1] + (y - TIP[1]) * 0.42])] };
/** The air of the storm at real speed. */
const FAST = mixSky(SKY.yellow, SKY.storm, 0.25);
// 9. Real speed.
export const Scene9: React.FC = () => {
  const s = useS(); const { f } = s;
  const at = s.beat("flash"), plink = s.beat("plink"), up = s.beat("up"), safe = s.beat("safe"), bucket = s.beat("bucket"), was = s.at("a3_28");
  // the world's own clock: the end of the rewind, a dead stop, and then time gets going, slowly and quicker and quicker
  const stop = s.beat("stop"), go = s.beat("go"), fast = s.beat("full"), slow = (g: number) => (g < stop ? 1 + (backwards(g, -99) - 1) * (1 - ramp(g, stop - 3, stop)) : g < go ? 1 : 1 - ramp(g, go, fast)), t = worldClock(f, slow);
  const day = lit(mixSky(SKY.storm, FAST, ramp(f, go, fast + 8)), strikeGlow(f, at)), l = lightOf(day);
  const HIM: Cam = { x: 1300, y: -120, z: 1.15 }, PAIL: Cam = { x: 1500, y: 820, z: 1.85 };
  const cam = f < up ? glide(f, [[plink - 52, GARDEN_WIDE], [plink - 28, PAIL]]) : f < safe - 30 ? glide(f, [[up, PAIL], [up + 26, HIM]]) : glide(f, [[safe - 26, HIM], [safe - 2, GARDEN_WIDE], [safe + 14, GARDEN_WIDE], [bucket + 22, PAIL]]);
  // Boom: there in the same frame, plum-sized; and off after her at once, growing as he goes
  const gone = Math.max(0, f - s.end("a3_26") + 4), dist = Math.min(1, gone / 260), bx = RODNEY.x + 262 + gone * 5.2, by = RODNEY.y - 40 - gone * 0.8;
  const v = Math.max(...[0, 2, 4, 6, 8, 10].map((b) => { const i = s.lines.find((q) => q.key === "a3_26_boom")!; return f - b >= i.from && f - b < i.from + i.dur ? (1 - b / 12) * (b ? 0.85 : s.mouth("boom")) : 0; }));
  const boom = f >= at ? pop(f, at - 5, 12) : 0;
  // the end of the fall that began in scene 4: the same way down, through the place where time stopped, arms still up
  const rim = groundY(SPOT.bucket) - 4, pops = pop(f, plink + 5, 14), dy0 = rim - Math.max(0, plink - f) * 17;
  const inIt = f >= plink, bob = Math.sin(f / 9) * 3;
  const glow = f > safe - 6 && f < safe + 44 ? ramp(f, safe, safe + 30) : -1, foot = groundY(SPOT.pole) + 60;
  const dazed = f > at + 1 && f < at + 40, spin = 1 - (1 - Math.min(1, Math.max(0, (f - at) / 70))) ** 2;
  const rl: [number, number] = f < at ? [0.9, -1.5] : f < at + 40 ? [0.2, -1.9] : f < up + 20 ? [1.4, -0.4] : f < was - 20 ? [-1.5, -0.3] : f < was - 6 ? [0.8, -2.1] : f < s.at("a3_29") + 50 ? [0, 0.2] : [0, 1.7];
  return (
    <Svg>
      <Garden f={t * 1.6} cam={cam} sky={day} wind={1} cover={1} kid={{ duck: true, wave: Math.min(t, 48) / 3 }} water={inIt}
        rodney={<><RodneyArt id="ro" light={l} tie={t * 12 + spin * 1500} mood={live(s, "rodney", 2, { look: rl, brow: f > at ? 0.75 : 0.35, open: 0, smile: f > at && f < s.at("a3_29") + 30 ? 0.05 : 0.8, shut: dazed || f < fast ? false : undefined })} />
          {f > at + 5 && f < at + 90 ? [0, 1, 2].map((i) => { const k = ((f - at) / 60 + i / 3) % 1; return <circle key={i} cx={Math.sin(k * 6 + i) * 13} cy={-160 - k * 96} r={9 + k * 17} fill="#f1ecff" opacity={0.6 * (1 - k) * (1 - ramp(f, at + 55, at + 88))} />; }) : null}</>}
        over={<Strike id="k" f={f} at={at} way={ON_RODNEY.way} ends={ON_RODNEY.ends} w={14} />}>
        <Rock s={s} L={l} />
        {/* what she left goes safely down him, into the ground */}
        {glow >= 0 ? <g opacity={1 - ramp(f, safe + 34, safe + 44)}><circle cx={SPOT.pole} cy={-190 + (foot + 190) * glow} r={120} fill="url(#Lglow)" /><path d={`M ${SPOT.pole} ${Math.max(-80, -190 + (foot + 190) * glow - 190)} V ${-190 + (foot + 190) * glow}`} stroke="#fff3c4" strokeWidth={22} strokeLinecap="round" opacity={0.8} /><ellipse cx={SPOT.pole} cy={foot} rx={330 * ramp(f, safe + 24, safe + 42)} ry={52 * ramp(f, safe + 24, safe + 42)} fill="url(#Lglow)" /></g> : null}
        {/* Drip and her bucket: she is in it, so its front is drawn over her */}
        {f > plink - 31 && !inIt ? <g transform={`translate(${SPOT.bucket} ${dy0}) scale(${ramp(f, plink - 9, plink - 2, DRIP_HANGS.s, 0.5)})`}><g stroke="#e8f8ff" strokeWidth={9} strokeLinecap="round" opacity={0.75}>{[-70, 0, 66].map((x, i) => <path key={x} d={`M ${x + 14} ${-160 - (i % 2) * 40} v -130`} />)}</g><FallingDrip id="d" light={l} up={1} run={f / 1.9} legs={1 - ramp(f, plink - 8, plink - 3)} mood={{ look: [0, f < plink - 9 ? 0 : 1.6], open: 0.8, smile: 1, brow: 0.3 }} /></g> : null}
        {inIt ? <g transform={`translate(${SPOT.bucket} ${rim - 6 - pops * 42 + bob}) scale(.5)`}><DripArt id="d" light={l} wave={s.talking("drip") ? f / 3 : 0} mood={live(s, "drip", 3, { look: f < s.at("a3_27") ? [0, 0.4] : f > bucket ? [0, 0] : f > s.end("a3_27") ? [-0.4, -1.4] : [0, 1.1], smile: 1 })} /></g> : null}
        {inIt || f > plink - 17 ? <><clipPath id="pail"><path d="M -80 -79 C -60 -62 60 -62 80 -79 V 20 H -80 Z" /></clipPath><g transform={`translate(${SPOT.bucket} ${groundY(SPOT.bucket) + 76})`}><g clipPath="url(#pail)"><Bucket light={l} water /></g></g></> : null}
        {inIt && f < plink + 22 ? Array.from({ length: 7 }, (_, i) => { const t = (f - plink) / 22, a = (-160 + i * 23) * (Math.PI / 180); return <circle key={i} cx={SPOT.bucket + Math.cos(a) * 150 * t} cy={rim + Math.sin(a) * 210 * t + 210 * t * t} r={8 * (1 - t * 0.6)} fill="#8fe0f7" opacity={1 - t * t} />; }) : null}
        {boom > 0 && bx < 4200 ? <g transform={`translate(${bx} ${by}) scale(${1.25 * boom})`}><BoomArt id="bm" light={l} t={f / 30} voice={v} distance={dist * 0.8} walking={gone > 0 ? 1 : 0} mood={{ open: v > 0.1 ? 0.15 + v * 0.75 : 0, look: [f < at + 14 ? 0 : 1.2, 0], smile: 1 }} /></g> : null}
      </Garden>
      <Rain f={f} slow={slow} cam={cam} />
      {f < stop ? <RisingDrops f={f + 60} off={stop + 60} /> : null}<HeroDrop f={f} fell={f > go ? t - worldClock(go, slow) : 0} stop={stop} go={go} />
      <TimeSign f={f < stop ? f + 60 : f} k={1 - ramp(f, fast - 4, fast + 6)} way={f < stop ? "back" : f < go ? "stop" : "on"} />
      <Grain />
      <Says by={{ boom: near(cam, bx, by, 330, -70), drip: near(cam, SPOT.bucket + 10, 830, 250, -250), rodney: near(cam, RODNEY.x, RODNEY.y, 430, 220) }} />
    </Svg>
  );
};

type Frame = { k: number; x: number; y: number };
/** One part of the footage, from film frame `from`. Each part of the file is longer than it needs to be. */
const Clip: React.FC<{ from: number; to: number; start: number }> = ({ from, to, start }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><OffthreadVideo muted src={staticFile(FOOTAGE.src)} startFrom={start} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover" }} /></Sequence>
);
// 9b. Somebody filmed one.
export const Scene9b: React.FC = () => {
  const s = useS(); const { f } = s;
  if (f < s.cuts[0]) {
    const cam = track(f, [[0, { x: 1300, y: -130, z: 1.25 }], [s.cuts[0], { x: 1290, y: -140, z: 1.4 }]]), say = s.at("a3_30");
    return <Svg><Garden f={f * 1.6} cam={cam} sky={FAST} cover={1} wind={0.7} rodney={<RodneyArt id="ro" light={lightOf(FAST)} tie={-10} mood={live(s, "rodney", 2, { look: f < say - 4 ? [-1.2, 0.9] : f < s.end("a3_30") ? [-0.4, 1.7] : [0.3, -0.9], frown: true, brow: f < s.end("a3_30") ? -0.5 : 0.7, smile: f < s.end("a3_30") + 4 ? -0.5 : 0.2 })} />} /><Rain f={f} cam={cam} amount={0.7} /><Grain /><Says by={{ rodney: near(cam, RODNEY.x, RODNEY.y, 500, -150) }} /></Svg>;
  }
  const eyes = s.beat("eyes"), slowed = s.beat("slowed"), roofs = s.beat("roofs"), win = s.beat("win"), say = s.at("a3_34"), peek = pop(f, say - 18, 22), flare = ramp(f, win, win + 20) * (1 - 0.6 * ramp(f, win + 40, win + 80));
  // in on the roofs while they reach; out again for the bolt
  const v: Frame = track(f, [[roofs, { k: 1, x: 0, y: 0 }], [roofs + 46, { k: 1.62, x: 120, y: -430 }], [win - 14, { k: 1.68, x: 120, y: -460 }], [win + 16, { k: 1, x: 0, y: 0 }]]);
  // the night a little lifted while we wait, and while the faint sparks are what matters; as filmed whenever it is bright
  const drop = s.cuts[0] + 4, bolt = eyes + FOOTAGE.bolt, night = 1 + 1.4 * (1 - ramp(f, bolt - 8, bolt - 1)) + 0.5 * ramp(f, roofs, roofs + 40) * (1 - ramp(f, win - 16, win));
  return (
    <AbsoluteFill>
      {/* shown on a bedsheet, pegged to a line across the storm */}
      <Svg><Garden f={f * 1.6} cam={{ x: 2120, y: 60, z: 1.05 }} sky={FAST} cover={1} wind={0.5} rodney={null} /><rect width={1920} height={1080} fill="#17132f" opacity={0.42 + 0.16 * ramp(f, drop, drop + 30)} /></Svg>
      <Bedsheet f={f} drop={drop} glow={flare}>
        <AbsoluteFill style={{ background: "#0d0d0f" }} />
        <AbsoluteFill style={{ transformOrigin: "50% 55%", transform: `translate(${v.x * 0.45}px, ${v.y * 0.5}px) scale(${v.k})`, filter: `brightness(${(night * 1.3).toFixed(3)})` }}>
          <Clip from={eyes} to={slowed} start={FOOTAGE.eyes} /><Clip from={slowed} to={win} start={FOOTAGE.slowed} /><Clip from={win} to={s.dur + 40} start={FOOTAGE.flash} />
        </AbsoluteFill>
      </Bedsheet>
      <Svg>
        {/* the credit is there from the first frame of the footage to the last */}
        <g fontFamily={FONT} fontWeight={500} fontSize={27}>{FOOTAGE.credit.split(", CC").map((t, i) => (i ? `CC${t}` : t)).map((t, i) => <g key={i}><text x={1476} y={992 + i * 36} fill="#000" stroke="#000" strokeWidth={7} strokeLinejoin="round" opacity={0.5}>{t}</text><text x={1476} y={992 + i * 36} fill="#fff" opacity={0.9}>{t}</text></g>)}</g>
        {peek > 0.01 ? <g transform={`translate(300 ${1240 - peek * 290 - hop(f, say + 82, 26, 14)}) scale(1.35)`}><RodneyArt id="ro" light={{ x: 0.8, y: -0.6, shade: "#15152a", rim: "#ffffff", k: 0.75 + 0.25 * flare }} tie={-6} mood={live(s, "rodney", 2, { look: f > say + 30 && f < say + 80 ? [0.2, 0.1] : f > win ? [1.4, -1.6] : [1.6, -0.7], brow: 0.85, smile: 0.9, shut: f > win - 10 ? false : undefined })} /></g> : null}
        <Says by={{ rodney: { x: 300, y: 520, tx: 300, ty: 880, max: 14 } }} />
      </Svg>
    </AbsoluteFill>
  );
};

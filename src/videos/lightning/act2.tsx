import React from "react";
import { RockArt } from "../../lib/cute/cast";
import { Grain, groundY, Stand } from "../../lib/cute/lawn";
import { blink, Layer, lightOf, mixSky, pop, ramp, rnd, track, type Cam } from "../../lib/cute/stage";
import type { Mood } from "../../lib/cute/cast";
import { Rodney } from "./act1";
import { arrive, bump, Chum, climb, dart, DRIP_HANGS, during, eyes, FallingDrip, FarGarden, Growing, IcyGuest, IndoorBolt, Leaf, lineOf, Push, StairBlocks, startOf, stretch, wobble, type Way } from "./act12props";
import { Crackle, type Bend, type Pt } from "./cast";
import { Says, useS } from "./engine";
import { outline, type Limb } from "./flash";
import { CloudInside, Duck, Garden, live, near, PoolRuler, Rain, SKY, SlowSky, SPOT, Svg, worldClock } from "./sets";

// Scenes 4 to 6, the slow sky. One Flash for the whole act, the same thick bolt as in act three: every
// step is one slab and its jog, each as long as the last (the swimming pool), and what she has felt stays.

/** Her way down in slow-sky units. One slab is out at the end of scene 4, four after scene 5, six at the end of scene 6. */
export const WAY_DOWN: Way = { from: [1300, -46], ends: [0, 1, 2, 3, 4, 5].map((i): Pt => [1000 - i * 12, 400 + i * 300]), jog: [175, 22], tail: [[106, 14], [-80, 184]], tw: 62, w: 112, face: [81, -141], r: 20 };
const E = (i: number) => WAY_DOWN.ends[i - 1], J = (i: number) => startOf(WAY_DOWN, i - 1);
/** One step, from the start of a slab to its end. */
const STEP = 335;
/** Her face, as in act three. */
const FACE_S = 0.95;
/** The line she has left behind her, corner by corner, down to where her face starts. */
const ZIGZAG: Pt[] = [J(1), E(1), J(2), E(2), J(3), E(3), J(4)];

// 4. Slower, and into the cloud.
export const Scene4: React.FC = () => {
  const s = useS();
  return s.f < s.cuts[0] ? <SlowDown /> : s.f < s.cuts[1] ? <TwoKinds /> : <OutSheComes />;
};

/** The world runs down and stops, and one drop stops right in front of us. Rock does not notice. */
const SlowDown: React.FC = () => {
  const s = useS(); const { f } = s;
  const one = s.at("a2_01"), still = s.beat("still"), slow = (g: number) => ramp(g, still - 78, still), t = worldClock(f, slow), T = worldClock(still + 1, slow);
  const sky = mixSky(SKY.yellow, SKY.storm, ramp(f, still - 90, still)), L = lightOf(sky), rock = s.beat("rock"), up = s.beat("up"), hang = DRIP_HANGS.cam;
  const cam = track(f, [[0, { x: 700, y: 700, z: 1.36 }], [one + 58, { x: 720, y: 705, z: 1.4 }], [still - 70, { x: 1500, y: 375, z: 1.3 }], [still - 60, { x: 1500, y: 380, z: 1.3 }], [still + 2, hang], [rock, { ...hang, z: hang.z + 0.06 }], [rock + 26, { x: 900, y: 806, z: 2.1 }], [up, { x: 905, y: 806, z: 2.16 }], [up + 60, { x: 1130, y: -110, z: 1.45 }], [s.cuts[0] + 10, { x: 1060, y: -800, z: 1.3 }]]);
  const rx = SPOT.rock, ry = groundY(rx);
  // everything the wind carries ends up hanging about Rock
  const leaf = (dx: number, dy: number, v: number, i: number) => <Leaf key={i} x={rx + dx + (t - T) * v} y={ry + dy + Math.sin(t / 8 + i) * 18 - (t - T) * 0.8} rot={(t - T) * 11 + i * 70} />;
  // Drip: `w` is how much of the fall is left on the world's own clock. Far off and small, then right here
  const w = Math.max(0, T - t), b = s.at("a2_01b"), c = s.at("a2_01c"), said = s.end("a2_01c");
  const dx = DRIP_HANGS.x + w * 5, dy = DRIP_HANGS.y - w * 27 + (f > still ? Math.sin((f - still) / 16) * 2.5 : 0) + wobble(f, still, 24) * 9, ds = DRIP_HANGS.s / (1 + w * 0.045);
  const legs = 1 - ramp(f, still + 34, still + 46), arms = 1 - ramp(f, still + 38, still + 50), hi = during(f, b + 2, s.end("a2_01b") + 4, 7), pat = during(f, said - 8, said + 34, 7);
  const dl = eyes(f, [[0, 0, 0.3], [still - 24, 0, 0], [still + 28, 0, 1.9], [still + 48, 0, 0], [c + 4, 0, 1.7], [c + 34, 0, 0], [said - 6, -0.5, 1.9], [said + 26, 0, 0]]);
  return (
    <Svg>
      <Garden f={t * 1.6} cam={cam} sky={sky} cover={1} wind={1} minus={0.8 * ramp(f, up, up + 30)} weather={t / 6} kid={{ duck: true, wave: t / 3.4 }} volcano={{ look: [-0.4, -0.7], shut: false, smile: 0.4 }}
        rodney={<Rodney s={s} L={L} look={[-1, -0.4]} tie={t * 14} brow={0.7} smile={0.1} />}>
        <Stand x={rx} foot={98} s={1.05} dy={80} w={140}><RockArt id="r" light={L} mood={{ look: [0, 0], smile: 0, shut: blink(f, 5) && f < one + 60 }} /></Stand>
        {leaf(-225, -60, 9, 0)}{leaf(150, -10, 12, 1)}{leaf(238, -182, 10, 2)}
        {w < 60 ? <g transform={`translate(${dx} ${dy}) scale(${ds}) rotate(${wobble(f, still, 30) * 7 + (f > still ? Math.sin((f - still) / 14) * 2 : 0)})`}>
          {/* the wind of the fall, as long as there is any */}
          <g stroke="#e8f8ff" strokeWidth={9} strokeLinecap="round" opacity={0.75 * Math.min(1, (1 - slow(f)) * 1.6)}>{[-70, 0, 66].map((x, i) => <path key={x} d={`M ${x + 14} ${-160 - i % 2 * 40} v ${-150 * (1 - slow(f))}`} />)}</g>
          <FallingDrip id="d" light={L} up={arms} run={f / 1.9} legs={legs} waves={hi} wave={f / 3} pat={pat} pats={f / 2.6} mood={{ ...live(s, "drip", 3, { look: dl, smile: f > still + 26 && f < still + 48 ? 0.2 : 1, brow: f > still + 26 && f < still + 48 ? 0.8 : 0.3, shut: f < still + 60 ? false : undefined }), ...(f < still + 14 ? { open: 0.8 * (1 - ramp(f, still, still + 14)) } : {}) }} />
          {pat > 0.6 ? [0, 1].map((i) => { const k = ((f / 2.6 / (Math.PI * 2) + i * 0.5) % 1); return <path key={i} d={`M ${-58 - 30 - k * 26} ${178 + k * 16} q ${30 + k * 26} 14 ${60 + k * 52} 0`} stroke="#e8f8ff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8 * (1 - k)} />; }) : null}
        </g> : null}
      </Garden>
      <Rain f={f} slow={slow} cam={cam} clear={[[960 + (rx - cam.x) * cam.z, 540 + (ry - 30 - cam.y) * cam.z, 118 * cam.z], [960 + (dx - cam.x) * cam.z, 540 + (dy - cam.y) * cam.z, (60 + 90 * ds) * cam.z]]} />
      <Grain />
      <Says by={{ drip: near(cam, DRIP_HANGS.x, DRIP_HANGS.y + 10, -560, -170, 1, { max: 14 }), a2_01b: near(cam, DRIP_HANGS.x, DRIP_HANGS.y + 10, -640, -190, 1, { max: 30 }) }} />
    </Svg>
  );
};

/** Guests come in from both sides and squeeze past each other; every meeting is a rub, and every rub leaves two dots. */
const V = 3.1, GAP = 262, ROWS = [452, 566];
const A0 = (i: number) => -i * GAP - (i ? rnd(i, 71) * 86 : 0), B0 = (i: number) => i * GAP + (i ? rnd(i, 72) * 86 : 0);
const RUBS = Array.from({ length: 12 }, (_, i) => Array.from({ length: 12 }, (__, j) => ({ T: (B0(j) - A0(i)) / (2 * V), x: 960 + (A0(i) + B0(j)) / 2 }))).flat().filter((r) => r.x > 40 && r.x < 1880).sort((a, b) => a.T - b.T).slice(0, 44);
const TwoKinds: React.FC = () => {
  const s = useS(); const { f } = s;
  const three = s.at("a2_03"), four = s.at("a2_04"), hero = three + 24, T = f - hero, L = lightOf(SKY.storm);
  const plusUp = three + 106, minusDown = three + 142;
  const calm = ramp(f, four - 18, four) * (1 - ramp(f, four + 128, four + 140));
  const inn = track(f, [[s.cuts[0], { x: 960, y: 510, z: 1.75 }], [hero - 20, { x: 960, y: 510, z: 2.05 }], [hero + 26, { x: 960, y: 510, z: 2.05 }], [plusUp - 6, { x: 960, y: 540, z: 1 }]]);
  const down = ramp(f, four + 126, four + 172) * 700;
  // the front row of the minuses, near enough to have eyes: they notice, crowd together, lean, and set off
  const notice = four + 178, sets = four + 212, off2 = four + 236;
  // the two that push, the two that pull
  const meet1 = four + 13, meet2 = four + 33, hug = four + 92, leave = ramp(f, four + 126, four + 144);
  const inM = arrive(f, four - 16, 20) * (1 - leave), inP = arrive(f, four + 52, 20) * (1 - leave);
  const near1 = (g: number, at: number) => { const d = (g - at) / 13; return Math.max(0, 1 - Math.abs(d)); };
  const close = Math.max(near1(f, meet1), near1(f, meet2)), apart = 300 - 205 * close * close + 24 * ramp(f, meet2, meet2 + 12);
  const off = ramp(f, four + 46, four + 66), pull = Math.pow(Math.min(1, Math.max(0, (f - four - 68) / (hug - four - 68))), 2.6);
  const hugged = f >= hug ? 1 : 0, rock = hugged * Math.sin((f - hug) / 6) * 5, sq = wobble(f, hug, 24) * 0.12;
  const mx = 960 - apart * (1 - ramp(f, four + 48, four + 64)) - 300 * ramp(f, four + 48, four + 64) * (1 - pull) - 88 * pull, px = 1260 - 212 * pull;
  return (
    <Svg>
      <g transform={`translate(0 ${-down})`}>
        {down > 0 ? <g>
          <defs><linearGradient id="TKs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f2a6e" /><stop offset="1" stopColor="#8f7cc8" /></linearGradient></defs>
          <rect y={1020} width={1920} height={760} fill="url(#TKs)" />
          {Array.from({ length: 26 }, (_, i) => <path key={i} transform={`translate(${rnd(i, 21) * 1920} ${1170 + rnd(i, 22) * 420}) scale(${0.7 + rnd(i, 23) * 0.9})`} d="M 0 -14 C 3 -7 7 -3 7 2 A 7 7 0 1 1 -7 2 C -7 -3 -3 -7 0 -14 Z" fill="#a9dcf5" opacity={0.6} />)}
          <g transform="translate(990 1570)"><FarGarden f={f} k={ramp(f, four + 132, four + 168)} /></g>
        </g> : null}
        <g transform={`translate(960 540) scale(${inn.z}) translate(${-inn.x} ${-inn.y})`}>
          <CloudInside f={f}>
            <g opacity={1 - calm * 0.62}>
              {[1, 0].map((row) => Array.from({ length: 12 }, (_, i) => {
                const x = 960 + (row ? B0(i) - V * T : A0(i) + V * T);
                if (x < -120 || x > 2040) return null;
                // how close the nearest one coming the other way is
                const other = Array.from({ length: 12 }, (__, j) => 960 + (row ? A0(j) + V * T : B0(j) - V * T) - x), n = other.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a)), k = Math.max(0, 1 - Math.abs(n) / 96);
                const step = f / 5 + i * 2 + row, d = row ? -1 : 1;
                return (
                  <g key={`${row}${i}`} transform={`translate(${x} ${ROWS[row] - Math.abs(Math.sin(step)) * 9 + (row ? 1 : -1) * k * 9 + (rnd(i, 73 + row) - 0.5) * 18}) rotate(${Math.sin(step) * 4 + d * 3 + k * Math.sin(f * 1.9) * 5}) scale(${1 + k * 0.07} ${1 - k * 0.12})`}>
                    <IcyGuest id={`ig${row}${i}`} i={i + row} light={L} bag={i % 3 === 1 ? -d : 0} mood={{ look: k > 0.1 ? [Math.sign(n) * 0.9, row ? -0.8 : 0.8] : [d, 0], shut: k > 0.55 || blink(f, i + row * 3), smile: k > 0.1 ? 0.2 : 0.8, brow: k > 0.1 ? 0.7 : undefined }} />
                  </g>
                );
              }))}
              {RUBS.map((r, i) => { const k = (T - r.T) / 16; return k > 0 && k < 1 ? <Push key={i} x={r.x} y={510} k={k} color="#fffbe0" /> : null; })}
            </g>
            {/* what the rubs leave: each waits for its word, then goes its own way */}
            {RUBS.map((r, i) => {
              const born = hero + r.T; if (f < born) return null;
              const out = pop(f, born, 16), big = i === 0 ? 1.5 : 1, bob = Math.sin(f / 13 + i * 2) * 5;
              const goUp = Math.max(born + 14, plusUp + rnd(i, 81) * 8), goDown = Math.max(born + 14, minusDown + rnd(i, 82) * 8);
              const u = ramp(f, goUp, goUp + 52), d = ramp(f, goDown, goDown + 46), slot = Math.floor(i / 3), side = slot % 2 ? 1 : -1;
              const px0 = r.x + 34 * out, py0 = 510 - 118 * out, mx0 = r.x - 34 * out, my0 = 510 + 120 * out;
              const crowd = 960 + side * Math.ceil(slot / 2) * 76 + (i % 3) * 24 + (rnd(i, 85) - 0.5) * 30, row = 930 - (i % 3) * 43 + (rnd(i, 86) - 0.5) * 20;
              return (
                <g key={i}>
                  <Crackle kind="plus" x={px0 + (120 + rnd(i, 83) * 1680 - px0) * u * 0.85} y={py0 + (112 + rnd(i, 84) * 128 - py0) * u + bob} r={(23 * (1 - u * 0.12)) * out * big} />
                  <Crackle kind="minus" x={mx0 + (crowd - mx0) * d + d * Math.sin(f / 4 + i * 2.4) * 4} y={my0 + (row - my0) * d + bob * (1 - d) - d * Math.abs(Math.sin(f / 7 + i * 1.7)) * 7 * (1 - ramp(f, four + 122, four + 134)) + ramp(f, four + 134, four + 160) * (8 + (i % 3) * 8)} r={23 * out * big} />
                </g>
              );
            })}
          </CloudInside>
        </g>
        {f > four + 122 ? Array.from({ length: 10 }, (_, j) => (j * 7) % 10).map((i) => {
          const q = pop(f, four + 124 + i * 2, 16), see = ramp(f, notice + Math.abs(i - 4.5) * 4, notice + Math.abs(i - 4.5) * 4 + 6), crowd = ramp(f, sets, sets + 30), go = ramp(f, off2 + rnd(i, 44) * 14, off2 + 52 + rnd(i, 44) * 14), side = i < 5 ? 1 : -1;
          const x0 = 960 + (i - 4.5) * 152 + (rnd(i, 41) - 0.5) * 40, x = 960 + (x0 - 960) * (1 - 0.6 * crowd - 0.12 * go), y = 1064 + (i % 2) * 44 + rnd(i, 42) * 20 + crowd * (26 + (i % 3) * 22) + go * (150 + rnd(i, 43) * 130);
          return <g key={i} transform={`translate(${x + Math.sin(f / 3 + i * 2) * 3 * crowd} ${y}) rotate(${side * crowd * 13 + Math.sin(f / 13 + i) * 3}) scale(${0.52 * q * (1 - 0.06 * go)} ${0.52 * q * (1 + 0.1 * crowd)})`}><Chum kind="minus" side={side} look={[(1 - see) * (i % 2 ? 0.8 : -0.8) + see * side * 0.3, see * 2]} brow={0} arms={crowd * 0.5} /></g>;
        }) : null}
        {/* two the same push apart; a plus and a minus pull together */}
        {inM > 0.01 && f < four + 66 ? <g transform={`translate(${960 + apart + off * 520} ${600 - off * 60}) rotate(${wobble(f, meet1, 20) * 16 + off * 30}) scale(${inM * 1.25 * (1 - 0.14 * close)} ${inM * 1.25 * (1 + 0.1 * close)})`} opacity={1 - off}><Chum kind="minus" look={off > 0.02 ? [1, -0.2] : [-0.9, 0]} brow={f < meet1 ? 0 : -1} side={-1} /></g> : null}
        {inP > 0.01 && f >= four + 52 ? <g transform={`translate(${px + rock} ${600 - (1 - ramp(f, four + 50, four + 70)) * 330}) rotate(${-rock * 0.7 - hugged * 5}) scale(${inP * 1.25 * (1 - sq)} ${inP * 1.25 * (1 + sq)})`}><Chum kind="plus" look={hugged ? [-0.3, 0] : [-1, 0]} shut={!!hugged} arms={pull} side={-1} /></g> : null}
        {inM > 0.01 ? <g transform={`translate(${mx + rock} 600) rotate(${-wobble(f, meet1, 20) * 16 - rock * 0.7 + hugged * 5}) scale(${inM * 1.25 * (1 - 0.14 * close * (1 - off) - sq)} ${inM * 1.25 * (1 + 0.1 * close * (1 - off) + sq)})`}><Chum kind="minus" look={hugged ? [0.3, 0] : [1, f > four + 48 && f < four + 66 ? -0.7 : 0]} shut={!!hugged} arms={pull} side={1} brow={f > meet1 && f < four + 50 ? 1 : 0} /></g> : null}
        {[meet1, meet2].map((m) => <Push key={m} x={960} y={600} k={(f - m) / 18} />)}
        {f > hug && f < hug + 40 ? [0, 1, 2].map((i) => { const k = (f - hug - i * 6) / 28; return k > 0 && k < 1 ? <path key={i} transform={`translate(${900 + i * 60} ${470 - k * 110}) scale(${0.9 + i * 0.12})`} opacity={1 - k} d="M 0 12 C -26 -8 -14 -28 0 -14 C 14 -28 26 -8 0 12 Z" fill="#ff8fb4" /> : null; }) : null}
      </g>
      <Grain />
    </Svg>
  );
};

/** The tip, then the face, then everything she has saved up. */
const OutSheComes: React.FC = () => {
  const s = useS(); const { f } = s;
  const out = s.beat("out"), hello = s.at("a2_05"), seven = s.at("a2_07"), eight = s.at("a2_08"), nine = s.at("a2_09"), ten = s.at("a2_10");
  // the point of her, then her face, then all of her first slab: she slides out of the cloud along it
  const k = 0.38 * arrive(f, out, 20) + 0.54 * dart(f, out + 34, 9) + 0.08 * dart(f, hello - 4, 8), v = s.mouth("flash"), out2 = ramp(f, hello, hello + 14), in4: Pt = [(1 - k) * 370, (k - 1) * 550];
  const wag: Pt = [(Math.sin(f / 17) * 9 + wobble(f, hello + 3, 26) * 22 + wobble(f, out + 42, 20) * 12) * k, (Math.sin(f / 11) * 5 + v * 7) * out2];
  const b = climb(WAY_DOWN, 1, { wag }), at: Pt = [b.face[0] + in4[0], b.face[1] + in4[1]];
  const look = eyes(f, [[0, 0, 0], [out + 48, -1.5, 0.1], [out + 74, 1.5, 0.1], [hello - 8, 0, 0.3], [hello + 24, 0, -0.6], [hello + 42, 0, 0.1], [hello + 104, 0.6, 0.6], [s.at("a2_06") + 4, 0.5, -0.9], [s.at("a2_06") + 40, 0, 0], [seven + 50, -1, -0.5], [seven + 92, 0, -1], [seven + 112, 0.9, 0.9], [seven + 140, 0, 0], [seven + 182, 0, 0.2],
    [eight - 6, 0, -1.5], [eight + 34, 0.6, -1.5], [eight + 74, -0.6, -1.5], [eight + 120, 0, 0], [nine + 6, 0.4, -0.5], [ten, -1.4, 0.3], [ten + 9, 1.4, 0.3], [ten + 20, 0, 0], [ten + 88, -1.2, 1], [ten + 102, 1.2, 1], [ten + 118, 0, 0]]);
  const brow = f < hello - 4 ? 0.9 : f > hello + 22 && f < hello + 42 ? 1.2 : f > seven + 134 && f < eight - 8 ? 0.9 : 0.4;
  const cam = track(f, [[s.cuts[1], { x: 1235, y: 142, z: 1.85 }], [out + 10, { x: 1225, y: 160, z: 1.85 }], [out + 44, { x: 1040, y: 250, z: 1.75 }], [hello - 6, { x: 1040, y: 250, z: 1.75 }], [hello + 20, { x: 1040, y: 330, z: 1.36 }], [seven + 134, { x: 1040, y: 330, z: 1.36 }], [seven + 180, { x: 1080, y: 345, z: 1.6 }], [eight - 10, { x: 1080, y: 345, z: 1.6 }], [eight + 24, { x: 1050, y: 240, z: 1.28 }], [nine - 10, { x: 1050, y: 240, z: 1.28 }], [nine + 24, { x: 1050, y: 340, z: 1.36 }]]);
  const fam = (a: number) => ramp(f, eight + a, eight + a + 26) * (0.62 + 0.22 * Math.sin(f / 9 + a)) * (1 - 0.5 * ramp(f, nine, nine + 30));
  const go = (a: number, len: number) => ramp(f, eight + a, eight + a + len);
  return (
    <Svg>
      <SlowSky f={f} cam={cam} clear={[[960 + (at[0] - cam.x) * cam.z, 540 + (at[1] - cam.y) * cam.z, 330]]}>
        <g transform={`translate(${in4[0]} ${in4[1]})`}><Growing id="fl" limbs={[b.limb]} faces={[{ at: b.face, s: FACE_S, mood: live(s, "flash", 3, { look, brow, smile: f < hello - 8 ? 0.3 : 1, shut: f < out + 70 ? false : undefined }) }]} /></g>
      </SlowSky>
      <Layer cam={cam}>
        {/* the crowd she comes out of: it leans over, down she comes through the middle, and they go down into her */}
        {f < out + 38 ? Array.from({ length: 11 }, (_, i) => {
          const side = i % 2 ? 1 : -1, far = 30 + Math.floor(i / 2) * 36, part = ramp(f, out - 2, out + 12), go = ramp(f, out + 13 + rnd(i, 47) * 6, out + 31 + rnd(i, 47) * 6);
          const x = 1262 + side * (far * (0.86 + 0.14 * part) + 26 * part), y = 34 + (i % 3) * 32 + rnd(i, 46) * 14 + ramp(f, s.cuts[1], out + 6) * 20 + part * 10;
          return <g key={i} opacity={1 - ramp(go, 0.35, 0.8)} transform={`translate(${x + (1250 - x) * go + Math.sin(f / 3 + i * 2) * 2.5} ${y + (150 - y) * go * go}) rotate(${-side * 13}) scale(${0.36 * (1 - 0.72 * go)})`}><Chum kind="minus" side={side > 0 ? -1 : 1} look={[-side * 0.7 * part, 1.8 - part * 0.6]} brow={0} arms={0.5} /></g>;
        }) : null}
        {/* the indoors ones */}
        <IndoorBolt x={330 + go(4, 90) * 300} y={-22} k={fam(4)} look={[0.4, 0.8]} /><IndoorBolt x={1960 - go(26, 90) * 330} y={-40} k={fam(26)} flip look={[0.4, 0.8]} /><IndoorBolt x={760 + go(56, 80) * 240} y={-92} k={fam(56) * 0.8} look={[0.6, 0]} />
      </Layer>
      <Grain />
      <Says by={{ flash: near(cam, at[0], at[1], -640, 30, 1, { max: 24 }), a2_07: near(cam, at[0], at[1], -670, 0, 1, { max: 25 }), a2_08: near(cam, at[0], at[1], -630, 90, 1, { max: 24 }), a2_10: near(cam, at[0], at[1], 500, 170, 1, { max: 22 }) }} />
    </Svg>
  );
};

/** Where the camera stands for scene 5. It never moves while she does; it steps back once, to make room, and comes in once, for her answer. */
const STILL: Cam = { x: 1090, y: 770, z: 0.73 }, CLOSE: Cam = { x: 1140, y: 600, z: 1.12 }, FACE: Cam = { x: 1040, y: 1200, z: 1.7 };
// 5. One step.
export const Scene5: React.FC = () => {
  const s = useS(); const { f } = s;
  const s1 = s.beat("step1"), s2 = s.beat("step2"), s3 = s.beat("step3"), twelve = s.at("a2_12"), said = s.end("a2_12"), th = s.at("a2_13"), card = s.beat("card"), because = s.beat("because"), q1 = s.at("a2_15"), q2 = s.at("a2_17"), no = s.at("a2_18"), joy = s.at("a2_19");
  const cam = track(f, [[said + 104, CLOSE], [s2 - 32, STILL], [q2 + 8, STILL], [q2 + 40, FACE]]);
  const steps = [s1, s2, s3], last = steps.reduce((a, b) => (f >= b ? b : a), -99);
  // a little back, then the dart, then a dead stop
  const k = 1 + steps.reduce((a, b) => a + dart(f, b), 0), back = 0.09 * steps.reduce((a, b) => Math.max(a, during(f, b - 9, b + 1, 5)), 0), v = s.mouth("flash");
  const glee = ramp(f, joy - 12, joy), wag: Pt = [Math.sin(f / 17) * 6 + wobble(f, last + 7, 20) * 20 + glee * Math.sin(f / 3.4) * 9, Math.sin(f / 11) * 4 + v * 6 - glee * Math.abs(Math.sin(f / 3.4)) * 8];
  const b = climb(WAY_DOWN, k, { wag, back }), at = b.face;
  // she feels the wrong way first, and takes it back
  const wrong = (a: number): number => ramp(f, a, a + 6) * (1 - ramp(f, a + 12, a + 18));
  /** A short arm that goes nowhere, out of the side of slab `i`: one bend and a point. */
  const poke = (i: number, side: 1 | -1, u: number): Limb | null => { const [x, y] = E(i), at0: Pt = [x + (side > 0 ? 130 : 0), y - 140]; return u < 0.05 ? null : { r: 12, p: ([[0, 0, 56], [196, 116, 46], [140, 130, 38], [290, 290, 0]] as Bend[]).map(([a, c, w]): Bend => [at0[0] + side * a * u, at0[1] + c * u, w * (0.4 + 0.6 * u)]) }; };
  const pokes = [poke(2, 1, wrong(s2 - 30)), poke(3, -1, wrong(s3 - 30))];
  /** Two flights of stairs, one word each: where block i of a flight is, and when it lands. */
  const FLIGHTS = [{ text: "STEPPED", at: card + 3, x: 1190, y: 116, dy: 62 }, { text: "LEADER", at: card + 24, x: 1290, y: 560, dy: 78 }], DX = 107;
  const look = eyes(f, [[0, 0, 0.1], [s.at("a2_11") + 20, 0.6, 0.6], [s.at("a2_11") + 34, 0, 0.1], [s1 - 10, -0.8, 1], [s1 + 10, -1.5, 0.1], [s1 + 28, 1.5, 0.1],
    // everywhere but there
    [twelve + 8, 0, -0.2], [twelve + 34, -1.5, 0], [twelve + 58, 0, -1.6], [said + 8, -1.4, -0.8], [said + 30, 1, -1.5], [said + 52, -1.5, 0.3], [said + 76, 0, -0.4], [said + 98, 1.6, 0.6], [s2 - 30, 1.5, 0.6], [s2 - 12, -0.9, 1.1], [s2 + 10, 1.5, 0.1], [s2 + 22, -1.5, 0.1], [s3 - 30, -1.5, 0.6], [s3 - 12, -0.5, 1.2], [s3 + 10, -1.5, 0.1], [s3 + 24, 1.5, 0.1], [s3 + 40, 0, 0],
    [th + 6, 0, 0], [th + 54, -0.4, 0.8], [th + 80, 0.4, 0.8], [th + 104, 0.4, -1.5], [th + 200, 0.5, -1.6], [th + 246, 0, 0], [card, 1, -1.7], [card + 14, 1.6, -1.2], [card + 24, 1.1, -0.6], [card + 34, 1.6, -0.2],
    // each of her steps, from the top down; then she reads it again, the last word twice
    [because + 8, 0.3, -1.8], [because + 19, -0.3, -1.4], [because + 28, 0.4, -0.9], [because + 38, 0, 0.6], [because + 54, 1.1, -1.4], [because + 66, 1.6, -0.9], [because + 76, 1, -0.5], [because + 88, 1.6, -0.1], [q1 - 8, 0, -0.2], [q1 + 12, 0, 0.2], [s.end("a2_16"), 0, 0], [q2 + 14, -0.8, 0.9], [q2 + 28, 0, 0], [s.end("a2_18") + 6, -1, 0.5], [s.end("a2_18") + 16, 1, 0.5], [joy - 12, 0, 0]]);
  const poolIn = arrive(f, twelve + 8, 30), poolOut = ramp(f, said + 88, said + 118), slide = (1 - poolIn) * 1700 + poolOut * 1900;
  // the pool lies along the slab she has just run, clear of the point that hangs under it
  const [x2, y2] = J(2), [x3, y3] = E(2), ang = (Math.atan2(y2 - y3, x2 - x3) * 180) / Math.PI, nx = 0.83, ny = 0.558, off = 212;
  const zig = ramp(f, th + 208, th + 238), glow = (i: number) => bump(f, th + 140 + i * 16, 24), lamp = (i: number) => during(f, because + i * 9 - 1, because + i * 9 + 21, 5), shown = Math.floor(k + 0.02);
  return (
    <Svg>
      <SlowSky f={f} cam={cam} clear={[[960 + (at[0] - cam.x) * cam.z, 540 + (at[1] - cam.y) * cam.z, 260]]}>
        <g transform={`translate(${x3 + nx * off + slide} ${y3 + ny * off - slide * 0.35}) rotate(${ang})`}>{poolIn > 0.01 && poolOut < 1 ? <g transform="scale(1.4)">{/* its own duck lies down with it, so that one is sent far away and ours sits up */}<PoolRuler len={STEP / 1.4} w={172 / 1.4} f={0} duck={-9} /></g> : null}{poolIn > 0.01 && poolOut < 1 ? <g transform={`translate(${STEP * 0.52} 96) rotate(${-ang + Math.sin(f / 15) * 6}) scale(-1.75 1.75)`}><ellipse cy={22} rx={42} ry={9} fill="#bdeefa" opacity={0.7} /><Duck look={f > said + 40 && f < said + 58 ? -0.4 : 0.8} /></g> : null}</g>
        {/* from here to here */}
        {poolIn > 0.9 && poolOut < 0.02 ? <g stroke="#fff3dc" strokeWidth={6} strokeDasharray="4 15" strokeLinecap="round" opacity={ramp(f, twelve + 30, twelve + 40) * (1 - ramp(f, said + 82, said + 88))}>{[J(2), E(2)].map(([x, y], i) => <path key={i} d={`M ${x + nx * 104} ${y + ny * 104} L ${x + nx * (off - 30)} ${y + ny * (off - 30)}`} />)}</g> : null}
        <Growing id="fl" limbs={[b.limb, ...pokes]} faces={[{ at, s: FACE_S, mood: live(s, "flash", 3, { look, brow: f > s3 + 38 && f < th + 110 ? 0.6 : f > q1 - 10 && f < s.end("a2_18") + 24 && glee < 0.1 ? 1 : 0.35, smile: glee > 0.5 ? 1.5 : f > q1 - 60 && f < joy - 12 ? 0.15 : 0.9, shut: glee > 0.6 && f < joy + 40 && v === 0 ? true : undefined }) }]}>
          {/* the piece she has just run, and later all of them, one short step at a time */}
          {steps.map((a, i) => { const o = 1 - ramp(f, a + 6, a + 26); return f >= a + 6 && o > 0 ? <path key={a} d={lineOf([J(i + 1), E(i + 1), J(i + 2)])} fill="none" stroke="#fffbe8" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" opacity={o * 0.8} /> : null; })}
          {[1, 2, 3, 4].map((i) => { const g = glow(i); return g > 0 ? <path key={i} d={lineOf(i < 4 ? [J(i), E(i), J(i + 1)] : [E(3), J(4)])} fill="none" stroke="#fffbe8" strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" opacity={g * 0.85} /> : null; })}
          {/* "Because of all the steps.": each one lights, whole, from the top down */}
          {[1, 2, 3, 4].map((i) => { const g = lamp(i - 1); return g > 0 ? <path key={i} d={outline({ p: [[...J(i), 104], [...(i < 4 ? E(i) : b.end), 104]], r: 20 })} fill="#fff6cf" stroke="#ffe08a" strokeWidth={14} strokeLinejoin="round" opacity={g * 0.92} /> : null; })}
        </Growing>
        {zig > 0 && f < card + 8 ? <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={1 - ramp(f, card - 18, card + 6)}>
          <path d={lineOf(stretch(ZIGZAG, 0, zig))} stroke="#ffd45e" strokeWidth={17} />
          {[1, 2, 3].map((i) => { const at0 = th + 208 + i * 8, p = pop(f, at0, 16); return p > 0 ? <circle key={i} cx={E(i)[0]} cy={E(i)[1]} r={25 * p} fill="#fff6d8" stroke="#ffb93e" strokeWidth={9} /> : null; })}
        </g> : null}
        {/* the places where she stopped to look */}
        {[1, 2, 3].map((i) => { const u = (f - steps[i - 1] + 4) / 26; return shown >= i && u > 0 && u < 1 ? <circle key={i} cx={E(i)[0]} cy={E(i)[1]} r={30 + u * 120} fill="none" stroke="#e9e0ff" strokeWidth={9 * (1 - u)} opacity={0.6 * (1 - u)} /> : null; })}
      </SlowSky>
      {FLIGHTS.map((w, i) => <StairBlocks key={w.text} f={f} at={w.at} text={w.text} x={w.x} y={w.y} dx={DX} dy={w.dy} size={104} every={3} off={q2 + 6 + i * 6} />)}
      <Grain />
      <Says by={{ flash: near(cam, at[0], at[1], 560, -40, 1, { max: 22 }), a2_15: near(cam, at[0], at[1], -520, -90), a2_17: near(cam, at[0], at[1], -540, -90, 1, { max: 16 }), a2_19: near(cam, at[0], at[1], -480, -100) }} />
    </Svg>
  );
};

/** The four that go her way: small classic bolts on a short neck, each with a face in its own big slab. The high ones reach out like LEFTY, the low ones hang like RIGHT (flash.tsx), so they fan and never lie side by side. One slab is out as a stub, two when they speak, three after the chorus. */
const reach = (side: 1 | -1, from: Pt, ends: Pt[]): Way => ({ axis: "y", from, ends, jog: [-side * 20, -54], tail: [[-side * 14, -38], [side * 146, 96]], tw: 38, w: 46, head: 82, face: [-side * 124, -78], r: 13 });
const hang = (from: Pt, ends: Pt[], face: Pt): Way => ({ from, ends, jog: [-74, 15], tail: [[-66, 11], [66, 140]], tw: 42, w: 52, head: 92, face, r: 13 });
/** In the order they grow: right and high, right and low, straight down, left. */
export const BRANCHES: Way[] = [
  reach(1, [1080, 1090], [[1350, 1200], [1580, 1304], [1810, 1408]]),
  hang([1110, 1365], [[1370, 1480], [1555, 1690], [1740, 1900]], [-128, -100]),
  hang([1020, 1520], [[1300, 1695], [1400, 1910], [1500, 2125]], [-88, -102]),
  reach(-1, [1010, 1160], [[720, 1262], [484, 1372], [248, 1482]]),
];
/** Lefty, her long left arm (LEFTY in flash.tsx, let down). He only goes left, and out of the bottom left corner. */
export const LEFTY_OUT: Way = { axis: "y", r: 13, from: [980, 1450], ends: [0, 1, 2, 3, 4].map((i): Pt => [690 - i * 222, 1650 + i * 158]), jog: [22, -56], tail: [[14, -40], [-150, 104]], tw: 34, w: 46, head: 72, face: [112, -112] };

const BRANCH_S = 0.8;
/** Scene 6 stands one screen lower, and a little lower still after the last step. */
const LOW: Cam = { x: 1000, y: 1560, z: 1 }, LOWER: Cam = { x: 1000, y: 1640, z: 1 };
// 6. Both ways.
export const Scene6: React.FC = () => {
  const s = useS(); const { f } = s;
  const twenty = s.at("a2_20"), fork = s.beat("fork"), hiL = s.at("a2_22"), nar = s.at("a2_23"), bel = s.at("a2_24"), leave = s.beat("leave"), ask = s.at("a2_25"), all = s.beat("chorus") + 7;
  // the argument: who says what. 0 to 3 are BRANCHES, 4 is the one we know
  const SAY: [number, string][] = [[4, "a2_21"], [0, "a2_21b"], [3, "a2_21c"], [1, "a2_21d"]], [me, no, we, who] = SAY.map(([, k]) => s.at(k)), hush = s.end("a2_21d"), left = s.at("a2_21e"), lefty = left - 10;
  const v = s.mouth("flash"), chorus = f >= s.beat("chorus"), arguing = f >= me - 4 && f < hiL - 6;
  const saying = (i: number) => (arguing ? SAY.reduce((a, [j, k]) => (i === j && f >= s.at(k) && f < s.end(k) ? v : a), 0) : i === 4 || chorus ? v : 0);
  /** Chest out while it is your turn. */
  const chest = (i: number) => SAY.reduce((a, [j, k]) => (i === j ? Math.max(a, during(f, s.at(k) - 5, s.end(k) + 8, 5)) : a), 0);
  // "We are all the leader!": everybody nods. "Then who is following?": nobody moves at all
  const nod = bump(f, we + 8, 13) + bump(f, we + 22, 13) + bump(f, we + 36, 13), still = ramp(f, hush - 2, hush + 6) * (1 - ramp(f, left - 4, left + 6)), free = 1 - still, puzzled = f > who + 8 && f < hiL - 4;
  // this way? that way?
  const l = during(f, twenty + 1, twenty + 18, 6), r = during(f, twenty + 17, twenty + 38, 6), step = dart(f, all, 8);
  const k = 4 + dart(f, fork, 9) + step, back = 0.08 * Math.max(during(f, fork - 9, fork + 1, 5), during(f, all - 8, all + 1, 5));
  const main = climb(WAY_DOWN, k, { back, loose: 0.55, wag: [Math.sin(f / 17) * 5 * free + wobble(f, fork + 9) * 16 + wobble(f, all + 8) * 16 + (r - l) * 62, Math.sin(f / 11) * 4 * free + nod * 26 - chest(4) * 30] }), at = main.face;
  const sprout = [fork + 18, fork + 23, fork + 28, fork + 33];
  const zs = BRANCHES.map((way, i) => climb(way, dart(f, sprout[i], 9) + dart(f, sprout[i] + 18, 8) + step, { loose: 0.8, back, wag: [Math.sin(f / 13 + i * 2) * 5 * free + (i === 0 ? 26 * chest(0) : 0) + (i === 1 ? wobble(f, who - 4, 22) * 22 : 0), Math.cos(f / 10 + i) * 4 * free + nod * (i === 3 ? 20 : 34) - chest(i) * (i === 1 ? -10 : 46) - v * 5 * (chorus ? 1 : 0)] }));
  // Lefty has his own ideas: out from behind her, small, and off to the left in little hurries
  const lk = 0.7 * dart(f, lefty, 12) + 0.15 * dart(f, lefty + 34, 9) + 0.15 * dart(f, lefty + 50, 9) + dart(f, hiL + 36, 10) + dart(f, nar + 150, 10) + dart(f, leave, 10) + dart(f, leave + 26, 12), gone = ramp(f, leave + 40, leave + 54), L = climb(LEFTY_OUT, lk, { loose: 0.8, wag: [-150 * gone, Math.sin(f / 7) * 6 * (1 - gone) + 108 * gone] });
  const unison = (a: number): [number, number, number][] => [[all + 14, -1.5, 0.1], [all + 28, 1.5, 0.1], [all + 42, a, 0.2], [all + 56, 0, 0]];
  const away = s.at("a2_23") + 88, heads: Pt[] = [...zs.map((z) => z.face), at], LEFTY = 5;
  /** Where `i` has to look to see `j`; at himself he looks at us. */
  const to = (i: number, j: number): Pt => { if (i === j) return [0, 0]; const [ax, ay] = heads[i], [bx, by] = j === LEFTY ? L.face : heads[j], d = Math.hypot(bx - ax, by - ay) || 1; return [((bx - ax) / d) * 1.5, ((by - ay) / d) * 1.5]; };
  // eyes go to whoever is talking; then round the circle, everybody at somebody else; then at Lefty, who goes
  const argue = (i: number): [number, number, number][] => ([[me - 3, 4], [no - 2, 0], [we - 2, 3], [who - 2, 1], [hush + 8 + i, (i + 1) % 5], [hush + 24 + i * 2, (i + 3) % 5], [hush + 42 - i, (i + 2) % 5], [left + 3 + i, LEFTY]] as [number, number][]).map(([a, j]) => [a, ...to(i, j)]);
  const zLook = (i: number): Pt => { const [dx, dy] = to(i, 4); return eyes(f, [[0, -dx, 0.8], ...argue(i), [hiL + 2, dx, dy], [hiL + 26, ...to(i, LEFTY)], [nar + 8, dx, 0.6], [nar + 34 + i * 7, -dx, 0.9], [away + i * 3, 0, 0], [away + 44, -1.5, -0.1], [bel + 4, dx, dy], [leave + 6, -1.5, 0.4], [ask - 6, 0, -0.6], ...unison(0)]); };
  const look = eyes(f, [[0, 0, 0.3], [twenty + 1, -1.5, 0.4], [twenty + 17, 1.5, 0.4], [twenty + 38, 0, 0], [fork + 4, 1.3, 0], [fork + 22, 0.5, 1.2], ...argue(4), [hiL - 3, 0, 0], [hiL + 14, ...to(4, LEFTY)], [hiL + 40, -1.6, 0.9], [nar + 6, 0, 0], [nar + 24, 1.4, 0.5], [nar + 46, -0.8, 1.4], [away, 0, 0.1], [nar + 152, -1.5, 1.1], [bel - 4, 0, 0], [leave - 4, -1.5, 1.3], [ask - 30, -1.5, 1.5], [ask + 8, 0, -0.6], [ask + 40, 0, 0], ...unison(0)]);
  const glum = during(f, away, away + 44, 6), joy = f > fork && f < fork + 60 ? 1.2 : 0.4;
  const cam = track(f, [[0, { x: 1090, y: 1200, z: 1.5 }], [fork - 6, { x: 1090, y: 1210, z: 1.5 }], [fork + 30, { x: 1130, y: 1570, z: 1.1 }], [nar + 128, { x: 1110, y: 1570, z: 1.1 }], [nar + 156, LOW], [all, LOW], [all + 12, LOWER]]);
  const spots: [number, number][] = [[1550, 400], [1790, 556], [1106, 1026], [270, 560], [610, 890]];
  /** One raised eyebrow for the one who objects, a doubtful mouth for the one who asks, shut and pleased for a nod. */
  const temper = (i: number): Mood => ({
    look: i === 4 ? look : zLook(i), open: saying(i),
    smile: glum > 0.3 ? (i === 4 ? -0.1 : -0.8) : puzzled ? (i === 1 && f < hush + 30 ? -0.5 : 0.1) : 1,
    brow: glum > 0.3 ? 1.1 : i === 0 && f >= no - 3 && f < we - 3 ? 1.6 : i === 1 && f >= who - 4 && f < left ? 1.4 : puzzled && f > hush + 8 + i ? 0.9 : i === 4 ? joy : undefined,
    shut: saying(i) === 0 && ((nod > 0.35 && i !== 3) || (blink(f, i === 4 ? 3 : 6 + i) && !chorus) || (still > 0.5 && f > hush + 52 && f < hush + 56 && i % 2 === 0)),
  });
  // where he says it from, before he hurries on
  const SMALL = climb(LEFTY_OUT, 0.7).face;
  return (
    <Svg>
      <SlowSky f={f} cam={cam} minus={0} clear={[[1050, 460, 420]]}>
        <Growing id="fl" limbs={[main.limb, ...zs.map((z) => z.limb), L.limb]} faces={([
          { at, s: FACE_S * (1 + 0.08 * chest(4)), mood: temper(4) },
          ...zs.map((z, i) => ({ at: z.face, s: z.s * BRANCH_S * (1 + (i === 1 ? 0.06 : 0.14) * chest(i)), mood: temper(i) })),
          { at: L.face, s: L.s * BRANCH_S * Math.min(1, Math.max(0, (lk - 0.5) * 6)), mood: { look: [-1.5, 0.3], open: s.mouth("lefty"), smile: 0.8, shut: blink(f, 9) && s.mouth("lefty") === 0, brow: -0.4 } },
        ] as { at: Pt; s: number; mood: Mood }[]).filter((q) => q.s > 0.05)} />
      </SlowSky>
      <Grain />
      <Says by={{
        flash: near(cam, at[0], at[1], 560, -290, 1, { max: 22 }), a2_20: { ...near(cam, at[0], at[1], 0, 0, 1, { max: 20 }), x: 1500, y: 640 },
        a2_21: { ...near(cam, ...at, 0, 0), x: 370, y: 610 }, a2_21b: { ...near(cam, ...heads[0], 0, 0, 1, { max: 12 }), x: 1690, y: 420 }, a2_21c: { ...near(cam, ...heads[3], 0, 0, 1, { max: 12 }), x: 330, y: 520 }, a2_21d: { ...near(cam, ...heads[1], 0, 0, 1, { max: 12 }), x: 1700, y: 480 },
        lefty: near(cam, SMALL[0], SMALL[1], -230, -70, 1, { size: 34 }), a2_22: near(cam, at[0], at[1], -300, 480), a2_24: near(cam, at[0], at[1], -300, 480),
        a2_26: heads.map(([x, y], i) => ({ ...near(cam, x, y, 0, 0, 1, { max: 14, size: 38 }), x: spots[i][0], y: spots[i][1] })),
      }} />
    </Svg>
  );
};

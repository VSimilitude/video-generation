import React from "react";
import { RockArt } from "../../lib/cute/cast";
import { Grain, groundY, Stand } from "../../lib/cute/lawn";
import { blink, Layer, lightOf, mixSky, pop, ramp, rnd, track, type Cam } from "../../lib/cute/stage";
import { Rodney } from "./act1";
import { arrive, bump, Chum, dart, during, eyes, FarGarden, feel, IcyGuest, IndoorBolt, Leaf, lineOf, Push, StairBlocks, stretch, wobble } from "./act12props";
import { Crackle, type Pt } from "./cast";
import { Says, useS } from "./engine";
import { Flash, FlashFace, type Limb } from "./flash";
import { CloudInside, Duck, Garden, live, near, PoolRuler, Rain, SKY, SlowSky, SPOT, Svg, worldClock } from "./sets";

// Scenes 4 to 6, the slow sky. One Flash for the whole act: every step is one straight piece of
// her trunk, each as long as the last (the swimming pool), and what she has felt never moves again.

/** Her way down in slow-sky units. Bend 2 is the end of scene 4, 5 of scene 5, 6 and 7 of scene 6. */
export const WAY_DOWN: Limb = { p: [[1205, -100, 124], [965, 205, 114], [1235, 480, 110], [985, 770, 106], [1262, 1040, 100], [1000, 1320, 94], [1130, 1880, 74], [1035, 2084, 0]] };
const BENDS = WAY_DOWN.p.map(([x, y]): Pt => [x, y]);
/** One step, bend to bend. */
const STEP = 385;
/** Her face rides this far behind her tip. */
const BACK = 178;

// 4. Slower, and into the cloud.
export const Scene4: React.FC = () => {
  const s = useS();
  return s.f < s.cuts[0] ? <SlowDown /> : s.f < s.cuts[1] ? <TwoKinds /> : <OutSheComes />;
};

/** The world runs down and stops. Rock does not notice. */
const SlowDown: React.FC = () => {
  const s = useS(); const { f } = s;
  const one = s.at("a2_01"), still = one + 176, slow = (g: number) => ramp(g, one + 64, still), t = worldClock(f, slow), T = worldClock(still + 1, slow);
  const sky = mixSky(SKY.yellow, SKY.storm, ramp(f, one + 50, still)), L = lightOf(sky), up = s.beat("up");
  const cam = track(f, [[0, { x: 700, y: 700, z: 1.36 }], [one + 58, { x: 690, y: 705, z: 1.4 }], [one + 150, { x: 790, y: 770, z: 1.75 }], [still + 4, { x: 900, y: 806, z: 2.1 }], [up, { x: 905, y: 806, z: 2.16 }], [up + 62, { x: 1130, y: -110, z: 1.45 }], [s.cuts[0] + 10, { x: 1060, y: -800, z: 1.3 }]]);
  const rx = SPOT.rock, ry = groundY(rx);
  // everything the wind carries ends up hanging about Rock
  const leaf = (dx: number, dy: number, v: number, i: number) => <Leaf key={i} x={rx + dx + (t - T) * v} y={ry + dy + Math.sin(t / 8 + i) * 18 - (t - T) * 0.8} rot={(t - T) * 11 + i * 70} />;
  return (
    <Svg>
      <Garden f={t * 1.6} cam={cam} sky={sky} cover={1} wind={1} minus={0.8 * ramp(f, up, up + 30)} weather={t / 6} kid={{ duck: true, wave: t / 3.4 }} volcano={{ look: [-0.4, -0.7], shut: false, smile: 0.4 }}
        rodney={<Rodney s={s} L={L} look={[-1, -0.4]} tie={t * 14} brow={0.7} smile={0.1} />}>
        <Stand x={rx} foot={98} s={1.05} dy={80} w={140}><RockArt id="r" light={L} mood={{ look: [0, 0], smile: 0, shut: blink(f, 5) && f < one + 60 }} /></Stand>
        {leaf(-225, -60, 9, 0)}{leaf(150, -10, 12, 1)}{leaf(238, -182, 10, 2)}
      </Garden>
      <Rain f={f} slow={slow} cam={cam} clear={[[960 + (rx - cam.x) * cam.z, 540 + (ry - 30 - cam.y) * cam.z, 118 * cam.z]]} />
      <Grain />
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
  const down = ramp(f, four + 126, four + 180) * 640;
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
          <g transform="translate(990 1570)"><FarGarden f={f} k={ramp(f, four + 156, four + 206)} /></g>
          {/* the pull */}
          {[-250, -120, 0, 130, 260].map((x, i) => <path key={x} d={`M ${960 + x * 1.3} 1180 Q ${960 + x} 1370 ${990 + x * 1.5} ${1540}`} stroke="#ffd0e0" strokeWidth={7} strokeDasharray="2 26" strokeDashoffset={f * 2.4 + i * 7} strokeLinecap="round" fill="none" opacity={0.75 * ramp(f, four + 146, four + 172)} />)}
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
                  <Crackle kind="minus" x={mx0 + (crowd - mx0) * d + d * Math.sin(f / 4 + i * 2.4) * 4} y={my0 + (row - my0) * d + bob * (1 - d) - d * Math.abs(Math.sin(f / 7 + i * 1.7)) * 7 + ramp(f, four + 134, four + 160) * (8 + (i % 3) * 8)} r={23 * out * big} />
                </g>
              );
            })}
          </CloudInside>
        </g>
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
  const k = 0.86 * arrive(f, out, 20) + 0.62 * dart(f, out + 34, 9) + 0.52 * dart(f, hello - 4, 8), v = s.mouth("flash"), out2 = ramp(f, hello, hello + 14);
  const wag: Pt = [(Math.sin(f / 17) * 9 + wobble(f, hello + 3, 26) * 22 + wobble(f, out + 42, 20) * 12) * Math.min(1, k), (Math.sin(f / 11) * 5 + v * 7) * out2];
  const b = feel(WAY_DOWN, k, wag), at = b.at(BACK);
  const look = eyes(f, [[0, 0, 0], [out + 48, -1.5, 0.1], [out + 74, 1.5, 0.1], [hello - 8, 0, 0.3], [hello + 24, 0, -0.6], [hello + 42, 0, 0.1], [hello + 104, 0.6, 0.6], [s.at("a2_06") + 4, 0.5, -0.9], [s.at("a2_06") + 40, 0, 0], [seven + 50, -1, -0.5], [seven + 92, 0, -1], [seven + 112, 0.9, 0.9], [seven + 140, 0, 0], [seven + 182, 0, 0.2],
    [eight - 6, 0, -1.5], [eight + 34, 0.6, -1.5], [eight + 74, -0.6, -1.5], [eight + 120, 0, 0], [nine + 6, 0.4, -0.5], [ten, -1.4, 0.3], [ten + 9, 1.4, 0.3], [ten + 20, 0, 0], [ten + 88, -1.2, 1], [ten + 102, 1.2, 1], [ten + 118, 0, 0]]);
  const brow = f < hello - 4 ? 0.9 : f > hello + 22 && f < hello + 42 ? 1.2 : f > seven + 134 && f < eight - 8 ? 0.9 : 0.4;
  const cam = track(f, [[s.cuts[1], { x: 1010, y: 250, z: 1.75 }], [out + 30, { x: 1010, y: 260, z: 1.75 }], [out + 50, { x: 1040, y: 250, z: 1.75 }], [hello - 6, { x: 1040, y: 250, z: 1.75 }], [hello + 20, { x: 1040, y: 330, z: 1.36 }], [seven + 134, { x: 1040, y: 330, z: 1.36 }], [seven + 180, { x: 1080, y: 345, z: 1.6 }], [eight - 10, { x: 1080, y: 345, z: 1.6 }], [eight + 24, { x: 1050, y: 240, z: 1.28 }], [nine - 10, { x: 1050, y: 240, z: 1.28 }], [nine + 24, { x: 1050, y: 340, z: 1.36 }]]);
  const fam = (a: number) => ramp(f, eight + a, eight + a + 26) * (0.62 + 0.22 * Math.sin(f / 9 + a)) * (1 - 0.5 * ramp(f, nine, nine + 30));
  const go = (a: number, len: number) => ramp(f, eight + a, eight + a + len);
  return (
    <Svg>
      <SlowSky f={f} cam={cam} clear={[[960 + (at[0] - cam.x) * cam.z, 540 + (at[1] - cam.y) * cam.z, 330]]}>
        <Flash id="fl" limbs={[b.limb]} face={k > 1.02 ? { at, s: 1.02, mood: live(s, "flash", 3, { look, brow, smile: f < hello - 8 ? 0.3 : 1 }) } : undefined} />
      </SlowSky>
      {/* the indoors ones */}
      <Layer cam={cam}>
        <IndoorBolt x={330 + go(4, 90) * 300} y={-22} k={fam(4)} look={[0.4, 0.8]} /><IndoorBolt x={1960 - go(26, 90) * 330} y={-40} k={fam(26)} flip look={[0.4, 0.8]} /><IndoorBolt x={760 + go(56, 80) * 240} y={-92} k={fam(56) * 0.8} look={[0.6, 0]} />
      </Layer>
      <Grain />
      <Says by={{ flash: near(cam, at[0], at[1], -590, 40, 1, { max: 24 }), a2_07: near(cam, at[0], at[1], -640, 0, 1, { max: 25 }), a2_08: near(cam, at[0], at[1], -590, 110, 1, { max: 24 }), a2_10: near(cam, at[0], at[1], 600, 20, 1, { max: 22 }) }} />
    </Svg>
  );
};

/** Where the camera stands for scene 5. It never moves while she does; it steps back once, to make room, and comes in once, for her answer. */
const STILL: Cam = { x: 1090, y: 700, z: 0.8 }, CLOSE: Cam = { x: 1130, y: 570, z: 1.12 }, FACE: Cam = { x: 1010, y: 1175, z: 1.75 };
// 5. One step.
export const Scene5: React.FC = () => {
  const s = useS(); const { f } = s;
  const s1 = s.beat("step1"), s2 = s.beat("step2"), s3 = s.beat("step3"), twelve = s.at("a2_12"), said = s.end("a2_12"), th = s.at("a2_13"), card = s.beat("card"), q1 = s.at("a2_15"), q2 = s.at("a2_17"), no = s.at("a2_18"), joy = s.at("a2_19");
  const cam = track(f, [[said + 104, CLOSE], [s2 - 32, STILL], [q2 + 8, STILL], [q2 + 40, FACE]]), at2 = (i: number): Pt => [BENDS[i][0] + (BENDS[i + 1][0] - BENDS[i][0]) * 0.42, BENDS[i][1] + (BENDS[i + 1][1] - BENDS[i][1]) * 0.42];
  const steps = [s1, s2, s3], last = steps.reduce((a, b) => (f >= b ? b : a), -99);
  // a little back, then the dart, then a dead stop
  const k = 2 + steps.reduce((a, b) => a + dart(f, b) - 0.07 * during(f, b - 9, b + 1, 5), 0), v = s.mouth("flash");
  const glee = ramp(f, joy - 12, joy), wag: Pt = [Math.sin(f / 17) * 6 + wobble(f, last + 7, 20) * 20 + glee * Math.sin(f / 3.4) * 9, Math.sin(f / 11) * 4 + v * 6 - glee * Math.abs(Math.sin(f / 3.4)) * 8];
  const b = feel(WAY_DOWN, k, wag), at = b.at(BACK);
  // she feels the wrong way first, and takes it back
  const wrong = (a: number): number => ramp(f, a, a + 6) * (1 - ramp(f, a + 12, a + 18));
  const poke = (at0: Pt, dx: number, dy: number, u: number): Limb | null => (u < 0.05 ? null : { r: 8, p: [[at0[0] - dx * 0.35, at0[1] - dy * 0.35 - 46, 42], [at0[0] + dx * u * 0.55, at0[1] + dy * u * 0.4, 32], [at0[0] + dx * u, at0[1] + dy * u, 0]] });
  const pokes = [poke(BENDS[3], -190, 90, wrong(s2 - 30)), poke(BENDS[4], 190, 90, wrong(s3 - 30))];
  const blocks = (i: number) => card + i * 7;
  const look = eyes(f, [[0, 0, 0.1], [s.at("a2_11") + 20, 0.6, 0.6], [s.at("a2_11") + 34, 0, 0.1], [s1 - 10, -0.8, 1], [s1 + 10, -1.5, 0.1], [s1 + 28, 1.5, 0.1],
    // everywhere but there
    [twelve + 8, 0, -0.2], [twelve + 34, -1.5, 0], [twelve + 58, 0, -1.6], [said + 8, -1.4, -0.8], [said + 30, 1, -1.5], [said + 52, -1.5, 0.3], [said + 76, 0, -0.4], [said + 98, 1.6, 0.6], [s2 - 30, -1.4, 0.8], [s2 - 12, 1.2, 0.9], [s2 + 10, 1.5, 0.1], [s2 + 22, -1.5, 0.1], [s3 - 30, 1.4, 0.8], [s3 - 12, -1.2, 0.9], [s3 + 10, -1.5, 0.1], [s3 + 24, 1.5, 0.1], [s3 + 40, 0, 0],
    [th + 6, 0, 0], [th + 54, -0.4, 0.8], [th + 80, 0.4, 0.8], [th + 104, 0.4, -1.5], [th + 200, 0.5, -1.6], [th + 246, 0, 0], ...[0, 1, 2, 3, 4, 5].map((i): [number, number, number] => [blocks(i) - 3, 1.5, -1.5 + i * 0.32]), [q1 - 8, 0, -0.2], [q1 + 12, 0, 0.2], [s.end("a2_16"), 0, 0], [q2 + 14, -0.8, 0.9], [q2 + 28, 0, 0], [s.end("a2_18") + 6, -1, 0.5], [s.end("a2_18") + 16, 1, 0.5], [joy - 12, 0, 0]]);
  const poolIn = arrive(f, twelve + 8, 30), poolOut = ramp(f, said + 88, said + 118), slide = (1 - poolIn) * 1700 + poolOut * 1900;
  const [x2, y2] = BENDS[2], [x3, y3] = BENDS[3], ang = (Math.atan2(y2 - y3, x2 - x3) * 180) / Math.PI, nx = 0.76, ny = 0.66;
  const zig = ramp(f, th + 208, th + 238), glow = (i: number) => bump(f, th + 150 + i * 13, 20), shown = Math.min(5, Math.floor(k + 0.02));
  return (
    <Svg>
      <SlowSky f={f} cam={cam} clear={[[960 + (at[0] - cam.x) * cam.z, 540 + (at[1] - cam.y) * cam.z, 260]]}>
        <g transform={`translate(${x3 + nx * 146 + slide} ${y3 + ny * 146 - slide * 0.35}) rotate(${ang})`}>{poolIn > 0.01 && poolOut < 1 ? <g transform="scale(1.4)">{/* its own duck lies down with it, so that one is sent far away and ours sits up */}<PoolRuler len={STEP / 1.4} w={172 / 1.4} f={0} duck={-9} /></g> : null}{poolIn > 0.01 && poolOut < 1 ? <g transform={`translate(${STEP * 0.52} 96) rotate(${-ang + Math.sin(f / 15) * 6}) scale(-1.75 1.75)`}><ellipse cy={22} rx={42} ry={9} fill="#bdeefa" opacity={0.7} /><Duck look={f > said + 40 && f < said + 58 ? -0.4 : 0.8} /></g> : null}</g>
        {/* from here to here */}
        {poolIn > 0.9 && poolOut < 0.02 ? <g stroke="#fff3dc" strokeWidth={6} strokeDasharray="4 15" strokeLinecap="round" opacity={ramp(f, twelve + 30, twelve + 40) * (1 - ramp(f, said + 82, said + 88))}>{[BENDS[2], BENDS[3]].map(([x, y], i) => <path key={i} d={`M ${x + nx * 40} ${y + ny * 40} L ${x + nx * 142} ${y + ny * 142}`} />)}</g> : null}
        <Flash id="fl" limbs={[b.limb, ...pokes]} face={{ at, s: 1.08, mood: live(s, "flash", 3, { look, brow: f > s3 + 38 && f < th + 110 ? 0.6 : f > q1 - 10 && f < s.end("a2_18") + 24 && glee < 0.1 ? 1 : 0.35, smile: glee > 0.5 ? 1.5 : f > q1 - 60 && f < joy - 12 ? 0.15 : 0.9, shut: glee > 0.6 && f < joy + 40 && v === 0 ? true : undefined }) }}>
          {/* the piece she has just run, and later all of them, one short step at a time */}
          {steps.map((a, i) => { const o = 1 - ramp(f, a + 6, a + 26); return f >= a + 6 && o > 0 ? <path key={a} d={lineOf([BENDS[i + 1], BENDS[i + 2], at2(i + 2)])} fill="none" stroke="#fffbe8" strokeWidth={30} strokeLinecap="round" opacity={o * 0.8} /> : null; })}
          {[0, 1, 2, 3, 4].map((i) => { const g = glow(i); return g > 0 ? <path key={i} d={lineOf([BENDS[i], i === 4 ? at2(4) : BENDS[i + 1]])} fill="none" stroke="#fffbe8" strokeWidth={34} strokeLinecap="round" opacity={g * 0.85} /> : null; })}
        </Flash>
        {zig > 0 && f < card + 60 ? <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={1 - ramp(f, card + 34, card + 58)}>
          <path d={lineOf(stretch(BENDS.slice(0, 6), 0, zig * 0.9))} stroke="#ffd45e" strokeWidth={14} />
          {[1, 2, 3, 4].map((i) => { const at0 = th + 208 + i * 6, p = pop(f, at0, 16); return p > 0 ? <circle key={i} cx={BENDS[i][0]} cy={BENDS[i][1]} r={24 * p} fill="#fff6d8" stroke="#ffb93e" strokeWidth={9} /> : null; })}
        </g> : null}
        {/* the places where she stopped to look */}
        {[2, 3, 4].map((i) => { const u = (f - steps[i - 2] + 10) / 26; return shown >= i && u > 0 && u < 1 && i < 5 ? <circle key={i} cx={BENDS[i][0]} cy={BENDS[i][1]} r={30 + u * 120} fill="none" stroke="#e9e0ff" strokeWidth={9 * (1 - u)} opacity={0.6 * (1 - u)} /> : null; })}
      </SlowSky>
      <StairBlocks f={f} at={card} text="LEADER" x={1300} y={190} dx={104} dy={134} off={q2 + 6} />
      <Grain />
      <Says by={{ flash: near(cam, at[0], at[1], 560, -40, 1, { max: 22 }), a2_15: near(cam, at[0], at[1], -520, -90), a2_17: near(cam, at[0], at[1], -540, -90, 1, { max: 16 }), a2_19: near(cam, at[0], at[1], -480, -100) }} />
    </Svg>
  );
};

/** The five other tips of scene 6. Each is out at bend 3; one more step is two more bends. */
export const ZIGS: { name: string; limb: Limb }[] = [
  { name: "Zig", limb: { r: 10, p: [[1130, 1195, 50], [1430, 1268, 40], [1382, 1288, 35], [1650, 1392, 32], [1612, 1406, 28], [1800, 1520, 0]] } },
  { name: "Ziggy", limb: { r: 10, p: [[1050, 1420, 48], [1345, 1520, 38], [1300, 1538, 33], [1525, 1690, 30], [1490, 1702, 27], [1660, 1850, 0]] } },
  { name: "other Zig", limb: { r: 10, p: [[1085, 1640, 44], [1240, 1772, 35], [1200, 1784, 31], [1335, 1920, 28], [1302, 1930, 25], [1400, 2060, 0]] } },
  { name: "Zig the third", limb: { r: 10, p: [[1090, 1690, 42], [915, 1800, 34], [955, 1811, 30], [800, 1935, 27], [832, 1944, 24], [715, 2064, 0]] } },
];
/** Lefty, her long left arm. He starts at her right side, crosses her, and only goes left. */
export const LEFTY_OUT: Limb = { axis: "y", r: 12, p: [[1150, 1600, 50], [800, 1618, 42], [824, 1574, 37], [540, 1732, 34], [562, 1690, 30], [330, 1886, 25], [350, 1848, 22], [140, 2030, 18], [160, 1996, 16], [-90, 2230, 0]] };

/** Scene 6 stands one screen lower. */
const LOW: Cam = { x: 1000, y: 1560, z: 1 };
// 6. Both ways.
export const Scene6: React.FC = () => {
  const s = useS(); const { f } = s;
  const twenty = s.at("a2_20"), fork = s.beat("fork"), hi = s.at("a2_21"), lefty = s.end("a2_21") + 8, hiL = s.at("a2_22"), nar = s.at("a2_23"), bel = s.at("a2_24"), leave = s.beat("leave"), ask = s.at("a2_25"), all = s.beat("chorus") + 7;
  const v = s.mouth("flash"), chorus = f >= s.beat("chorus");
  // this way? that way?
  const l = during(f, twenty + 1, twenty + 18, 6), r = during(f, twenty + 17, twenty + 38, 6), step = dart(f, all);
  const k = 5 - 0.06 * during(f, fork - 9, fork + 1, 5) + dart(f, fork, 9) + step;
  const main = feel(WAY_DOWN, k, [Math.sin(f / 17) * 5 + wobble(f, fork + 9) * 14 + wobble(f, all + 7) * 14 + (r - l) * 46, Math.sin(f / 11) * 4]);
  // while she is still deciding her face is at the tip; once there are many of her it stays in the middle
  const ride = ramp(f, fork, fork + 9), tipFace = main.at(BACK), at: Pt = [tipFace[0] + (1052 - tipFace[0]) * ride, tipFace[1] + (1470 - tipFace[1]) * ride + step * 34];
  const named = [hi + 3, hi + 34, hi + 62, hi + 94], sprout = [fork + 18, fork + 23, fork + 28, fork + 33];
  const zk = ZIGS.map((_, i) => 1.5 * dart(f, sprout[i], 9) + 1.5 * dart(f, sprout[i] + 18, 8) + 2 * step), zs = ZIGS.map((z, i) => feel(z.limb, zk[i], [Math.sin(f / 13 + i * 2) * 6, Math.cos(f / 10 + i) * 5 - bump(f, named[i], 16) * 34 - v * 5 * (chorus ? 1 : 0)], 118, 1.85));
  const unison = (a: number): [number, number, number][] => [[all + 14, -1.5, 0.1], [all + 28, 1.5, 0.1], [all + 42, a, 0.2], [all + 56, 0, 0]];
  const away = s.at("a2_23") + 88;
  const zLook = (i: number): Pt => { const [tx, ty] = zs[i].tip, d = Math.hypot(at[0] - tx, at[1] - ty), dx = ((at[0] - tx) / d) * 1.5, dy = ((at[1] - ty) / d) * 1.5; return eyes(f, [[0, -dx, 0.8], [named[i] - 2, dx, dy], [named[i] + 24, -dx, 0.6], [lefty + 14, -1.4, 0.1], [nar + 8, dx, 0.6], [nar + 34 + i * 7, -dx, 0.9], [away + i * 3, 0, 0], [away + 44, -1.5, -0.1], [bel + 4, dx, dy], [leave + 6, -1.5, 0.4], [ask - 6, 0, -0.6], ...unison(0)]); };
  // Lefty has his own ideas
  const lk = 0.5 * dart(f, lefty, 14) + 0.24 * dart(f, lefty + 24, 10) + 0.22 * dart(f, lefty + 44, 10) + 2.04 * dart(f, hiL + 36, 11) + 2 * dart(f, nar + 150, 10) + 2 * dart(f, leave, 10) + 2 * dart(f, leave + 26, 12), L = feel(LEFTY_OUT, lk, [0, Math.sin(f / 8) * 5], 112, 1.6), lAt = L.at(76);
  const look = eyes(f, [[0, 0, 0.3], [twenty + 1, -1.5, 0.4], [twenty + 17, 1.5, 0.4], [twenty + 38, 0, 0], [fork + 4, 1.3, 0], [fork + 22, 0.5, 1.2], [named[0] - 4, 1.5, -1], [named[1] - 4, 1.6, 0.4], [named[2] - 4, 0.9, 1.5], [named[3] - 4, -0.9, 1.5], [lefty - 4, 0, 0.2], [lefty + 8, 1, 1.5], [lefty + 22, 0, 1.7], [lefty + 42, -1.4, 1.3], [hiL + 40, -1.6, 0.9], [nar + 6, 0, 0], [nar + 24, 1.4, 0.5], [nar + 46, -0.8, 1.4], [away, 0, 0.1], [nar + 152, -1.5, 1.1], [bel - 4, 0, 0], [leave - 4, -1.5, 1.3], [ask - 30, -1.5, 1.5], [ask + 8, 0, -0.6], [ask + 40, 0, 0], ...unison(0)]);
  const glum = during(f, away, away + 44, 6), joy = f > fork && f < fork + 60 ? 1.2 : 0.4;
  const cam = track(f, [[0, { x: 1090, y: 1290, z: 1.5 }], [fork - 6, { x: 1090, y: 1300, z: 1.5 }], [fork + 30, { x: 1190, y: 1560, z: 1.2 }], [hiL + 30, { x: 1180, y: 1560, z: 1.2 }], [hiL + 62, { x: 1080, y: 1560, z: 1.12 }], [nar + 128, { x: 1080, y: 1560, z: 1.12 }], [nar + 156, LOW]]);
  const five: Pt[] = [...zs.map((z) => z.at(84)), at], spots: [number, number][] = [[1690, 205], [1750, 640], [1640, 990], [300, 985], [600, 260]];
  return (
    <Svg>
      <SlowSky f={f} cam={cam} minus={0} clear={[[1050, 460, 420]]}>
        <Flash id="fl" limbs={[main.limb, ...zs.map((z) => z.limb), L.limb]} face={{ at, s: 1.05, mood: live(s, "flash", 3, { look, brow: glum > 0.4 ? 1 : joy, smile: glum > 0.4 ? -0.1 : 1 }) }}>
          {zs.map((z, i) => (zk[i] > 1.2 ? <FlashFace key={i} at={z.at(84)} s={0.66} mood={{ look: zLook(i), open: chorus ? v : 0, smile: glum > 0.3 ? -0.8 : 1, brow: glum > 0.3 ? 1.1 : undefined, shut: blink(f, 6 + i) && !chorus }} /> : null))}
          {lk > 0.1 ? <g transform={`rotate(${-Math.sin(f / 5) * 3 * (1 - ramp(f, leave + 20, leave + 30))} ${lAt[0]} ${lAt[1]})`}><FlashFace at={lAt} s={0.66} mood={{ look: [-1.5, 0.3], smile: 0.8, shut: blink(f, 9), brow: -0.4 }} /></g> : null}
        </Flash>
      </SlowSky>
      <Grain />
      <Says by={{ flash: near(cam, 1052, 1470, 560, -290, 1, { max: 22 }), a2_20: { ...near(cam, at[0], at[1], 0, 0, 1, { max: 20 }), x: 1500, y: 700 }, a2_21: near(cam, 1052, 1470, -520, -250, 1, { max: 19 }), a2_22: near(cam, 1052, 1470, -480, -190), a2_24: near(cam, 1052, 1470, -500, -200), a2_26: five.map(([x, y], i) => ({ ...near(cam, x, y, 0, 0, 1, { max: 14, size: 38 }), x: spots[i][0], y: spots[i][1] })) }} />
    </Svg>
  );
};

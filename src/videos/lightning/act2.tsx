import React from "react";
import { Grain } from "../../lib/cute/lawn";
import { lightOf, mixSky, pop, ramp, rnd, track, type Cam } from "../../lib/cute/stage";
import { Letters } from "../moon/props";
import { Rock, Rodney } from "./act1";
import { Crackle, type Pt } from "./cast";
import { Says, useS } from "./engine";
import { behindTip, Flash, FlashFace, grow, tipOf, type Limb } from "./flash";
import { CloudInside, Garden, GARDEN, GARDEN_WIDE, live, near, PoolRuler, Rain, SKY, SlowSky, Svg } from "./sets";

// Scenes 4 to 6, the slow sky. STUBS: staging in script.md.
// One Flash for the whole act: her trunk grows bend by bend and never moves once felt.

/** Her way down in slow-sky units: bends 1 (scene 4), 2 to 4 (scene 5), 5 and 6 (scene 6). */
export const WAY_DOWN: Limb = { p: [[1180, -80, 128], [960, 250, 116], [1310, 620, 104], [900, 960, 96], [1250, 1290, 84], [1010, 1640, 66], [1130, 1930, 0]] };
/** The five other tips of scene 6, joined to the trunk between y 1290 and 1640; Lefty is the last. */
export const ZIGS: { name: string; limb: Limb }[] = [
  { name: "Zig", limb: { r: 10, p: [[1200, 1330, 44], [1440, 1470, 34], [1390, 1480, 28], [1560, 1640, 0]] } },
  { name: "Ziggy", limb: { r: 10, p: [[1230, 1260, 40], [1530, 1330, 30], [1480, 1345, 25], [1740, 1500, 0]] } },
  { name: "other Zig", limb: { r: 10, p: [[1070, 1560, 38], [1250, 1720, 28], [1210, 1728, 24], [1340, 1880, 0]] } },
  { name: "Zig the third", limb: { r: 10, p: [[1020, 1620, 34], [860, 1760, 26], [900, 1768, 22], [770, 1910, 0]] } },
];
export const LEFTY_OUT: Limb = { axis: "y", r: 12, p: [[1120, 1450, 46], [800, 1500, 38], [820, 1455, 32], [500, 1590, 28], [520, 1546, 24], [150, 1740, 20], [170, 1700, 18], [-160, 1900, 0]] };

const faceAt = (k: number): Pt => behindTip(WAY_DOWN, k);

// 4. Slower, and into the cloud.
export const Scene4: React.FC = () => {
  const s = useS(); const { f } = s;
  const slow = (g: number) => ramp(g, s.at("a2_01") + 60, s.end("a2_01") - 6);
  if (f < s.cuts[0]) {
    const sky = mixSky(SKY.yellow, SKY.storm, ramp(f, s.at("a2_01") + 40, s.end("a2_01"))), L = lightOf(sky), up = s.beat("up");
    const cam = track(f, [[0, GARDEN_WIDE], [s.at("a2_01") + 60, GARDEN_WIDE], [s.end("a2_01") - 10, { ...GARDEN, x: 960, y: 700, z: 1.25 }], [up, { ...GARDEN, x: 960, y: 700, z: 1.25 }], [s.cuts[0] + 10, { x: 1040, y: -760, z: 1.25 }]]);
    return (
      <Svg>
        <Garden f={f} cam={cam} sky={sky} cover={1} minus={0} kid={{ duck: true, wave: 1.2 }} rodney={<Rodney s={s} L={L} look={[-0.6, 0.2]} />}><Rock s={s} L={L} /></Garden>
        <Rain f={f} slow={slow} cam={cam} /><Grain />
      </Svg>
    );
  }
  if (f < s.cuts[1]) {
    const g = f - s.cuts[0], n = Math.floor(ramp(f, s.at("a2_03"), s.end("a2_03"), 4, 30));
    return (
      <Svg>
        <CloudInside f={f}>
          {/* the icy guests, rubbing past each other */}
          {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${250 + i * 236 + Math.sin(g / 24 + i * 2) * 62} ${520 + (i % 2) * 90}) rotate(${Math.sin(g / 20 + i) * 8})`}><path d="M -58 -34 L -14 -66 L 44 -52 L 66 -4 L 40 48 L -20 60 L -64 26 Z" fill="#cdeafc" stroke="#f4fbff" strokeWidth={7} strokeLinejoin="round" /><FlashFace at={[0, 0]} s={0.5} mood={{ look: [Math.sin(g / 24 + i * 2), 0], smile: 0.6 }} /></g>)}
          {Array.from({ length: n }, (_, i) => { const up = i % 2, k = ramp(g, 60 + i * 5, 130 + i * 5); return <Crackle key={i} kind={up ? "plus" : "minus"} x={150 + rnd(i, 5) * 1620} y={560 + (up ? -1 : 1) * k * (330 + rnd(i, 6) * 70)} r={19} />; })}
        </CloudInside>
        <Grain />
      </Svg>
    );
  }
  const k = 1.75 * pop(f, s.beat("out"), 34), look: [number, number] = f < s.at("a2_05") - 34 ? [-1.4, 0.2] : f < s.at("a2_05") ? [1.4, 0.2] : [0, 0.4];
  const cam: Cam = { x: 1020, y: 470, z: 1 };
  const at = faceAt(k);
  return (
    <Svg>
      <SlowSky f={f} cam={cam} cloudFlicker={ramp(f, s.end("a2_08") - 30, s.end("a2_08")) * (0.6 + 0.4 * Math.sin(f / 7))} clear={[[1070, 420, 330]]}>
        <Flash id="fl" limbs={[grow(WAY_DOWN, k)]} face={k > 0.6 ? { at, mood: live(s, "flash", 3, { look, brow: 0.3 }) } : undefined} />
      </SlowSky>
      <Grain />
      <Says by={{ flash: near(cam, at[0], at[1], -590, 60, 1, { max: 24 }), a2_10: near(cam, at[0], at[1], 560, 60, 1, { max: 22 }) }} />
    </Svg>
  );
};

/** Where the camera stands for scene 5; it does not move. */
const STILL: Cam = { x: 1080, y: 760, z: 0.8 };
// 5. One step.
export const Scene5: React.FC = () => {
  const s = useS(); const { f } = s;
  const go = (at: number) => ramp(f, at, at + 7), k = 1.75 + go(s.beat("step1")) * 0.85 + go(s.beat("step2")) * 0.8 + go(s.beat("step3")) * 0.5;
  const at = faceAt(k), look: [number, number] = [Math.sin(f / 15) > 0 ? 1.2 : -1.2, 0.3];
  const [px, py] = [960, 250], pool = pop(f, s.at("a2_12") + 6, 26) * (1 - ramp(f, s.beat("step2") - 30, s.beat("step2") - 8));
  const card = f >= s.beat("card") && f < s.beat("card") + 66;
  return (
    <Svg>
      <SlowSky f={f} cam={STILL} clear={[[960, 520, 420]]}>
        <Flash id="fl" limbs={[grow(WAY_DOWN, k)]} face={{ at, mood: live(s, "flash", 3, { look, brow: 0.3 }) }} />
        {pool > 0.01 ? <g transform={`translate(${px + 330 + (1 - pool) * 1500} ${py - 60}) rotate(46.6)`}><PoolRuler len={510} f={0} duckLook={-1} /></g> : null}
      </SlowSky>
      {card ? <>{"LEADER".split("").map((c, i) => <Letters key={i} f={f} at={s.beat("card") + i * 5} text={c} x={1310 + i * 106} y={210 + i * 140} size={180} fill="#ffd45e" />)}</> : null}
      <Grain />
      <Says by={{ flash: near(STILL, at[0], at[1], 480, 60, 1, { max: 22 }) }} />
    </Svg>
  );
};

/** Scene 6 stands one screen lower. */
const LOW: Cam = { x: 1010, y: 1560, z: 1 };
// 6. Both ways.
export const Scene6: React.FC = () => {
  const s = useS(); const { f } = s;
  const fork = s.beat("fork"), k = 3.9 + ramp(f, 4, 14) * 1.1 + ramp(f, fork, fork + 10), out = ramp(f, fork, fork + 34) * 3, lefty = 1.2 + ramp(f, fork + 8, fork + 44) * 1.4 + ramp(f, s.beat("leave"), s.beat("leave") + 60) * 5;
  const tips = ZIGS.map((z) => tipOf(z.limb, 2.2)), at: Pt = [1120, 1470], ltip = tipOf(LEFTY_OUT, Math.max(0.4, lefty - 0.5));
  const all = [...tips, at].map(([x, y], i) => near(LOW, x, y, [330, 90, 330, -330, -360][i], [150, -180, 90, 60, -190][i], 1, { max: 12, size: 36 }));
  return (
    <Svg>
      <SlowSky f={f} cam={LOW} minus={0} clear={[[1000, 520, 520]]}>
        <Flash id="fl" limbs={[grow(WAY_DOWN, k), ...ZIGS.map((z) => grow(z.limb, out)), f > fork + 8 ? grow(LEFTY_OUT, lefty) : null]} face={{ at: [1180, 1350], s: 0.9, mood: live(s, "flash", 3, { look: [-0.4, 0.7], brow: 0.3 }) }}>
          {out > 2.5 ? tips.map((t, i) => <FlashFace key={i} at={t} s={0.36} mood={{ look: [Math.sin(f / 13 + i), 0.4], open: s.beat("chorus") <= f ? s.mouth("flash") : 0 }} />) : null}
          {f > fork + 40 ? <FlashFace at={ltip} s={0.36} mood={{ look: [-1.2, 0.5], smile: 1 }} /> : null}
        </Flash>
      </SlowSky>
      <Grain />
      <Says by={{ flash: near(LOW, 1180, 1350, 520, -240, 1, { max: 20 }), a2_22: near(LOW, 1180, 1350, -560, -160), a2_26: all }} />
    </Svg>
  );
};

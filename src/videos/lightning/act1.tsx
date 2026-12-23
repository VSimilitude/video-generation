import React from "react";
import { KidArt, RockArt, SunnyArt } from "../../lib/cute/cast";
import { Grain, SKY_DEPTH, Stand } from "../../lib/cute/lawn";
import { lightOf, mixSky, ramp, track, type Cam } from "../../lib/cute/stage";
import { Letters } from "../moon/props";
import { RodneyArt } from "./cast";
import { Says, useS, type S } from "./engine";
import { Strike, strikeGlow, zigzag } from "./flash";
import { breathe, Garden, GARDEN, GARDEN_WIDE, live, lit, near, Rain, RODNEY, SKY, SPOT, StandIn, Svg, TimeCard } from "./sets";

// Scenes 1 to 3. STUBS: the right set, the right people, the bubbles; staging in script.md.

/** Who is in the garden most of the time. */
export const Rock: React.FC<{ s: S; L: ReturnType<typeof lightOf>; look?: [number, number] }> = ({ s, L, look = [0.3, -0.2] }) => (
  <Stand x={SPOT.rock} foot={98} s={1.05} dy={80} w={140}><RockArt id="r" light={L} mood={live(s, "rock", 5, { look, smile: 0 })} /></Stand>
);
export const Rodney: React.FC<{ s: S; L: ReturnType<typeof lightOf>; look?: [number, number]; tie?: number; brow?: number; smile?: number }> = ({ s, L, look = [0, 0.3], tie = -4, brow, smile = 0.8 }) => <RodneyArt id="ro" light={L} tie={tie} mood={live(s, "rodney", 2, { look, brow, smile })} />;

/** The bay at night: the garden from further back, with nobody in it. */
const BAY: Cam = { x: 620, y: 470, z: 0.92 };
const FAR: [number, number] = [560, 330];

// 1. The dark bay.
export const Scene1: React.FC = () => {
  const s = useS(); const { f } = s;
  const a = s.beat("flash"), b = s.beat("flash2"), sky = lit(SKY.bay, strikeGlow(f, a) + 0.7 * strikeGlow(f, b));
  const boom = ramp(f, s.at("co_03") - 14, s.at("co_03") + 10), size = 2.1 - 0.5 * ramp(f, s.at("co_08"), s.at("co_08") + 20);
  return (
    <Svg>
      <Garden f={f} cam={BAY} sky={sky} cover={0.96} pole={false}
        inSky={<><Strike id="k1" f={f} at={a} way={zigzag(FAR[0], FAR[1], 370)} w={7} /><Strike id="k2" f={f} at={b} way={zigzag(1060, 470, 224)} w={4} /></>} />
      <g opacity={boom * 0.92} transform={`translate(${820 - (1 - boom) * 60} 300) scale(${size})`}><StandIn name="BOOM" color="#a99be0" f={f} mouth={s.mouth("boom")} look={[0.5, 0]} /></g>
      <Grain />
      <Says by={{ boom: { x: 1450, y: 250, tx: 980, ty: 310 } }} />
    </Svg>
  );
};
export const Title: React.FC = () => {
  const { f } = useS();
  return (
    <Svg>
      <Garden f={f} cam={{ ...BAY, y: 380 }} sky={SKY.bay} cover={0.96} pole={false} />
      <Rain f={f} amount={0.4} />
      <Letters f={f} at={6} text="One Question" x={960} y={450} size={170} fill="#ffd45e" />
      <Letters f={f} at={26} text="for Flash" x={960} y={640} size={130} />
      <Grain />
    </Svg>
  );
};
export const Morning: React.FC = () => { const { f } = useS(); return <Svg><TimeCard f={f} text="The next morning" /><Grain /></Svg>; };

// 2. The shed, and what is new.
export const Scene2: React.FC = () => {
  const s = useS(); const { f } = s;
  const sky = SKY.morning, L = lightOf(sky);
  const climb = s.beat("climb"), top: Cam = { x: 1240, y: -190, z: 1.35 }, foot: Cam = { x: 1060, y: 770, z: 1.35 };
  // up past the roof, past him, into empty sky, and back; the bucket; down to Rock; up again; then both in one tall picture
  const cam = f >= s.cuts[0] && f < s.cuts[1] ? { x: SPOT.shed - 10 + (f - s.cuts[0]) * 0.1, y: 860, z: 3 }
    : track(f, [[climb, GARDEN], [climb + 120, { ...top, y: -760 }], [climb + 142, { ...top, y: -760 }], [climb + 162, top], [s.end("a1_06") + 6, top], [s.at("a1_07") - 8, foot], [s.end("a1_07") + 8, foot], [s.end("a1_07") + 46, top], [s.end("a1_08") + 4, top], [s.at("a1_09") + 30, GARDEN_WIDE], [s.end("a1_11"), GARDEN_WIDE], [s.end("a1_11") + 26, foot]]);
  const wide = f > s.at("a1_09") + 24;
  return (
    <Svg>
      <Garden f={f} cam={cam} sky={sky} bucket="in" shedOpen={ramp(f, s.at("a1_04"), s.at("a1_04") + 30)} glint={{ x: 300, k: 0.4 }}
        inSky={<g transform={`translate(330 ${640 - ramp(f, 0, 70) * 190})`}><SunnyArt id="s" t={f} flare={s.mouth("sunny") * 0.6} mood={live(s, "sunny", 6, { look: [0.4, 0.2] })} /></g>}
        rodney={<Rodney s={s} L={L} look={[0, f > s.end("a1_06") ? 1 : 0.3]} />}>
        <Rock s={s} L={L} look={[0.6, -1]} />
        {f >= s.cuts[0] && f < s.cuts[1] ? <path d={`M ${SPOT.shed - 60} 792 L ${SPOT.shed + 56} 792 L ${SPOT.shed + 40} 950 H ${SPOT.shed - 30} Z`} fill="#fff3c4" opacity={0.28} /> : null}
      </Garden>
      <Grain />
      <Says by={{ sunny: near(cam, 330, 460, 420, -60, SKY_DEPTH), rodney: wide ? near(cam, RODNEY.x, RODNEY.y, 520, -20, 1, { max: 23 }) : near(cam, RODNEY.x, RODNEY.y, 440, -200, 1, { max: 24 }), a1_04: { x: 1430, y: 250, tx: 960, ty: 500, max: 24 }, rock: near(cam, SPOT.rock, 880, wide ? -300 : 60, wide ? -60 : -290) }} />
    </Svg>
  );
};

// 3. The storm comes in.
export const Scene3: React.FC = () => {
  const s = useS(); const { f } = s;
  const strike = s.beat("flash"), sky = lit(mixSky(SKY.morning, SKY.yellow, ramp(f, 0, 40, 0.5, 1)), strikeGlow(f, strike)), L = lightOf(sky);
  const home = s.end("a1_13"), win: Cam = { x: 420, y: 740, z: 1.9 }, top: Cam = { x: 1000, y: -120, z: 1.1 };
  const cam = track(f, [[0, GARDEN_WIDE], [s.at("a1_13") + 20, GARDEN_WIDE], [s.at("a1_13") + 50, win], [home + 62, win], [s.at("a1_14") - 2, top], [s.end("a1_16"), top]]);
  const boom = ramp(f, s.at("a1_12") - 16, s.at("a1_12") + 6) * (1 - ramp(f, s.at("a1_13"), s.at("a1_13") + 26));
  const inside = f > home + 24;
  return (
    <Svg>
      <Garden f={f * 1.6} cam={cam} sky={sky} wind={1} cover={ramp(f, 0, 90, 0.62, 1)} weather={f / 9} kid={inside ? { duck: true, wave: f / 4 } : undefined}
        inSky={<Strike id="k" f={f} at={strike} way={zigzag(560, 270, 420)} w={8} />}
        rodney={<Rodney s={s} L={L} tie={f * (f > strike ? 14 : 31)} look={f > strike ? [-0.9, 0.2] : [0, 0.4]} brow={f > s.end("a1_15") ? 0.7 : undefined} />}>
        <Rock s={s} L={L} />
        {!inside ? <Stand x={SPOT.kid - ramp(f, 20, home + 20) * 300} foot={172} s={0.8 - ramp(f, 20, home + 20) * 0.3} sq={breathe(f)}><KidArt id="k" light={L} up={0} /></Stand> : null}
      </Garden>
      <g opacity={boom * 0.9} transform={`translate(${300 + boom * 40} 330) scale(2.1)`}><StandIn name="BOOM" color="#a99be0" f={f} mouth={s.mouth("boom")} look={[0.5, 0.2]} /></g>
      <Rain f={f} amount={ramp(f, 30, 130)} cam={cam} />
      <Grain />
      <Says by={{ boom: { x: 930, y: 250, tx: 520, ty: 340 }, rodney: near(cam, RODNEY.x, RODNEY.y, 450, -190, 1, { max: 24 }) }} />
    </Svg>
  );
};

import React from "react";
import { Grain } from "../../lib/cute/lawn";
import { SKIES } from "../../lib/cute/stage";
import { hold, useS, type SceneDef } from "./engine";
import { DayCard, EDGE, Shore, Svg } from "./sets";

// Recap: scene 11 (from BannerTest.tsx, approved), scene 12 and the end card.
const Stub: React.FC = () => { const { f } = useS(); return <Svg><Shore f={f} cam={{ x: 900, y: 620, z: 1 }} sky={SKIES.gold} edge={EDGE.day1} /><Grain /></Svg>; };
const Card: React.FC = () => { const { f } = useS(); return <Svg><DayCard f={f} text="The next evening" from={0.5} to={0.53} /><Grain /></Svg>; };
export const ACT4: SceneDef[] = [
  { id: "card4", Comp: Card, items: [[2]] },
  { id: "s11", Comp: Stub, items: [[0.4], "rc_01_nipper", [1.5], "rc_02_nipper", "rc_03_narrator", "rc_04_narrator", "rc_05_narrator", "rc_06_nipper", [1.8], "rc_07_rock", [0.8], "rc_08_narrator", "rc_09_narrator", [0.3], "rc_10_nipper", [0.9]] },
  { id: "s12", Comp: Stub, items: [[0.8], "rc_11_narrator", [0.5], "rc_12_rock", [2.6], "rc_13_drip", [2.8]] },
  { id: "end", Comp: Stub, items: [[0.6], "rc_14_narrator", [0.3], "rc_15_sunny", [0.8], hold(2), "rc_16_narrator", [2.8]] },
];

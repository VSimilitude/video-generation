import React from "react";
import { Grain } from "../../lib/cute/lawn";
import { SKIES, type Cam } from "../../lib/cute/stage";
import { hold, Says, useS, type SceneDef } from "./engine";
import { DayCard, EDGE, Shore, Svg } from "./sets";

// Act three: scenes 7 to 10, and the day cards. Staging in script.md, rules in BUILD.md.
const CAM: Cam = { x: 4000, y: 620, z: 1 };
const Stub: React.FC<{ sky?: keyof typeof SKIES; edge?: number; balls?: number }> = ({ sky = "day", edge = EDGE.half, balls = 80 }) => { const { f } = useS(); return <Svg><Shore f={f} cam={CAM} sky={SKIES[sky]} edge={edge} balls={balls} /><Grain /><Says by={{ nipper: { x: 960, y: 300, tx: 960, ty: 800 }, drip: { x: 1300, y: 300, tx: 1300, ty: 800 }, moon: { x: 1300, y: 200, tx: 1500, ty: 100 }, sunny: { x: 700, y: 200, tx: 500, ty: 200 }, ember: { x: 700, y: 400, tx: 500, ty: 600 } }} /></Svg>; };
const Day2: React.FC = () => { const { f } = useS(); return <Svg><DayCard f={f} text="The next day" from={0.08} to={0.115} /><Grain /></Svg>; };
const Scene7a: React.FC = () => <Stub edge={EDGE.day2} balls={96} />;
const Scene7: React.FC = () => <Stub />;
const Scene8: React.FC = () => <Stub />;
const Scene9: React.FC = () => <Stub sky="sunset" edge={EDGE.furthest} balls={99} />;
const Scene10: React.FC = () => <Stub sky="sunset" edge={EDGE.furthest} balls={100} />;

export const ACT3: SceneDef[] = [
  { id: "day2", Comp: Day2, items: [[2]] },
  { id: "s07a", Comp: Scene7a, items: [[0.5], "a3_01_narrator", [0.9], "a3_02_nipper", [1.2]] },
  { id: "s07", Comp: Scene7, items: [[0.4], "a3_03_narrator", [1.8], "a3_04_nipper", [0.5], "a3_05_sunny", [0.4], "a3_06_narrator", [0.8], "a3_07_moon", [0.4], "a3_08_nipper", [0.3], "a3_09_moon", [0.4], "a3_10_narrator", [0.6], "a3_11_nipper", [0.3], "a3_12_narrator", [2.2]] },
  { id: "s08", Comp: Scene8, items: [[0.5], "a3_13_narrator", [8], "a3_14_narrator", hold(2.2), "a3_15_moon", [1.2]] },
  { id: "s09", Comp: Scene9, items: [[0.6], "a3_16_narrator", [1.6], "a3_17_narrator", [0.6], "a3_18_drip", [0.9], "a3_19_drip", [0.3], "a3_20_narrator", [0.8], "a3_21_nipper", [4.5], hold(2.5), "a3_22_nipper", hold(3), "a3_23_nipper", hold(1.5), "a3_24_moon", [0.3], "a3_25_sunny", [1.1]] },
  { id: "s10", Comp: Scene10, items: [[1.2], "a3_26_drip", [2.8], "a3_27_drip", [1.6], "a3_28_nipper", [0.5], "a3_29_ember", [3.8], "a3_30_nipper", [1.2], "a3_31_narrator", [5], hold(2), "a3_32_nipper", [1.4]] },
];

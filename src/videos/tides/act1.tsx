import React from "react";
import { Grain } from "../../lib/cute/lawn";
import { SKIES, type Cam } from "../../lib/cute/stage";
import { hold, Says, useS, type SceneDef } from "./engine";
import { EDGE, Letters, Shore, Svg } from "./sets";

// Cold open and act one: scenes 1 to 4 and the title. Staging in script.md, rules in BUILD.md.
const CAM: Cam = { x: 900, y: 620, z: 1 };
const Stub: React.FC<{ sky?: keyof typeof SKIES; edge?: number }> = ({ sky = "day", edge = EDGE.day1 }) => { const { f } = useS(); return <Svg><Shore f={f} cam={CAM} sky={SKIES[sky]} edge={edge} balls={8} /><Grain /><Says by={{ nipper: { x: 960, y: 300, tx: 960, ty: 800 }, drip: { x: 1300, y: 300, tx: 1300, ty: 800 }, rock: { x: 500, y: 300, tx: 500, ty: 800 }, moon: { x: 1300, y: 200, tx: 1500, ty: 100 }, sunny: { x: 700, y: 700, tx: 700, ty: 1000 } }} /></Svg>; };
const Scene1: React.FC = () => <Stub />;
const Scene2: React.FC = () => <Stub sky="sunset" />;
const Title: React.FC = () => { const { f } = useS(); return <Svg><Shore f={f} cam={CAM} sky={SKIES.night} edge={EDGE.high} /><Letters f={f} at={8} text="Nipper" x={960} y={380} size={176} fill="#ffd45e" /><Letters f={f} at={26} text="and the Hundredth Ball" x={960} y={570} size={112} /><Grain /></Svg>; };
const Scene3: React.FC = () => <Stub sky="late" edge={EDGE.high} />;
const Scene4: React.FC = () => <Stub sky="late" edge={EDGE.high} />;

export const ACT1: SceneDef[] = [
  { id: "s01", Comp: Scene1, items: [[1.4], "co_01_nipper", [0.4], "co_02_narrator", [0.2], "co_03_narrator", [0.4], "co_04_nipper", [4], "co_05_narrator", hold(1.6), "co_06_rock", [1]] },
  { id: "s02", Comp: Scene2, items: [[2.6], "co_07_nipper", [2], "co_08_drip", [4], "co_09_nipper", [0.8]] },
  { id: "title", Comp: Title, items: [[0.5], "co_10_narrator", [1.5]] },
  { id: "s03", Comp: Scene3, items: [[1.2], "a1_01_drip", [1.1], "a1_02_drip", [0.4], "a1_03_narrator", [0.2], "a1_04_drip", [0.6], "a1_05_nipper", [0.2], "a1_06_drip", [0.3], "a1_07_nipper", [5.5], "a1_08_rock", [0.6], "a1_09_narrator", [2.4]] },
  { id: "s04", Comp: Scene4, items: [[0.6], "a1_10_nipper", [1], "a1_11_sunny", [0.2], "a1_12_narrator", [0.3], "a1_13_moon", [0.8], "a1_14_nipper", [0.3], "a1_15_moon", [0.3], "a1_16_nipper", [0.2], "a1_17_moon", [0.4], "a1_18_nipper", hold(2), "a1_19_nipper", hold(2.3), "a1_20_rock", hold(2.6), "a1_21_rock", [0.6], "a1_22_narrator", [0.3], "a1_23_narrator", [0.3], "a1_24_drip", [1.6], "a1_25_nipper", [0.9]] },
];

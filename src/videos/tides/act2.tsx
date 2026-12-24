import React from "react";
import { Grain } from "../../lib/cute/lawn";
import { SKIES, type Cam } from "../../lib/cute/stage";
import { hold, Says, useS, type SceneDef } from "./engine";
import { EDGE, SeaWorld, Shore, Space, STRETCH, Svg } from "./sets";

// Act two: scenes 5 and 6. Staging in script.md, rules in BUILD.md.
const CAM: Cam = { x: 900, y: 620, z: 1 };
const Scene5: React.FC = () => { const { f } = useS(); return <Svg><Shore f={f} cam={CAM} sky={SKIES.day} edge={EDGE.day2} balls={8} /><Grain /><Says by={{ nipper: { x: 960, y: 300, tx: 960, ty: 800 }, drip: { x: 1300, y: 300, tx: 1300, ty: 800 }, moon: { x: 1300, y: 200, tx: 1500, ty: 100 }, sunny: { x: 700, y: 200, tx: 500, ty: 200 } }} /></Svg>; };
const Scene6: React.FC = () => { const { f } = useS(); return <Svg><Space f={f}><g transform="translate(860 540) scale(1.3)"><SeaWorld f={f} a={STRETCH.moon} turn={-f} /></g></Space><Grain /><Says by={{ nipper: { x: 300, y: 300, tx: 300, ty: 800 }, drip: { x: 400, y: 300, tx: 600, ty: 500 }, rock: { x: 500, y: 900, tx: 500, ty: 700 } }} /></Svg>; };

export const ACT2: SceneDef[] = [
  { id: "s05", Comp: Scene5, items: [[0.8], "a2_01_sunny", "a2_02_sunny", [0.3], "a2_03_narrator", [0.5], "a2_04_moon", [2.2], "a2_05_nipper", [9], "a2_06_drip", hold(2.4), "a2_07_nipper", hold(1.5), "a2_08_moon", [3.6], "a2_09_nipper", [0.8]] },
  { id: "s06", Comp: Scene6, items: [[0.6], "a2_10_narrator", [0.4], "a2_11_narrator", [2.4], "a2_12_rock", [2.4], "a2_13_narrator", [0.6], "a2_14_narrator", [0.5], "a2_15_narrator", [0.6], "a2_16_drip", hold(1.8), "a2_17_narrator", [0.8], "a2_18_narrator", [0.6], "a2_19_nipper", [5], "a2_20_narrator", [2.6], "a2_21_nipper", hold(2), "a2_22_nipper", [1.2]] },
];

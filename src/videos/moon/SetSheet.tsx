import React from "react";
import { useCurrentFrame } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { DripArt, KidArt, MoonArt, RockArt, SunnyArt } from "../../lib/cute/cast";
import { Grain, groundY, Lawn, Under } from "../../lib/cute/lawn";
import { Bubble, lightOf, SKIES, WIDE } from "../../lib/cute/stage";

// Workbench: frames 0-4 = the lawn at night, late, dawn, day, sunset.
const NAMES = ["night", "late", "dawn", "day", "sunset"] as const;
export const MoonSetSheet: React.FC = () => {
  const f = useCurrentFrame() % 5;
  const sky = SKIES[NAMES[f]];
  const L = lightOf(sky);
  const cam = f === 1 ? { x: 1250, y: 700, z: 1.7 } : WIDE;
  return (
    <BookFontGate>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Lawn f={20} cam={cam} sky={sky} glint={{ x: f === 4 ? 1700 : 1330, k: f === 3 ? 0.3 : 0.9 }}
          inSky={f === 3 ? <g transform="translate(330 260)"><SunnyArt id="s" t={20} /></g> : f === 4 ? <g transform="translate(1700 640) scale(.9)"><SunnyArt id="s" t={20} /></g> : <g transform="translate(1330 300) scale(1.55)"><circle r={260} fill="#ffe9b8" opacity={0.08} /><MoonArt id="m" phase={f === 0 ? 0 : f === 1 ? 0.13 : 0.4} mood={{ look: [-0.4, 0.5] }} /></g>}>
          <g transform={`translate(900 ${groundY(900) + 70})`}><Under /><g transform="translate(0 -150)"><KidArt id="k" light={L} wave={0.5} /></g></g>
          <g transform={`translate(1230 ${groundY(1230) + 70})`}><Under w={120} /><g transform="translate(0 -122)"><DripArt id="d" light={L} wave={0.5} mood={{ look: [0.2, -0.6], open: 0.5 }} /></g></g>
          <g transform={`translate(1600 ${groundY(1600) + 60})`}><Under w={150} /><g transform="translate(0 -92)"><RockArt id="r" light={L} mood={{ smile: 0 }} /></g></g>
        </Lawn>
        <Grain />
        <Bubble text="Somebody is eating the moon!" x={760} y={230} tx={1230} ty={700} from={-30} to={99} />
      </svg>
    </BookFontGate>
  );
};

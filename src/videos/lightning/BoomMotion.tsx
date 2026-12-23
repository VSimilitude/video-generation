import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Grain, Lawn } from "../../lib/cute/lawn";
import { blink, lightOf, ramp, SKIES, WIDE } from "../../lib/cute/stage";
import { BoomArt } from "./castMore";
import { MOUTHS } from "./mouths";

// Motion test for Mike: Boom loud and wavy, then hushed and smooth, with his real voice.
const HI = "co_03_boom", HEARS = "a3_43_narrator", HEARD = "a3_44_boom", GO = "a3_45_boom";
const AT = { hi: 62, hears: 150, heard: 262, go: 350 };
const loud = (f: number, key: string, at: number) => Number(MOUTHS[key]?.[f - at] ?? 0) / 9;
export const BOOM_MOTION_FRAMES = 480;
export const BoomMotion: React.FC = () => {
  const f = useCurrentFrame();
  const v = Math.max(loud(f, HI, AT.hi), loud(f, HEARD, AT.heard) * 0.45, loud(f, GO, AT.go));
  // a voice falls away more slowly than a mouth shuts
  const ring = Math.max(...[0, 2, 4, 6, 8, 10].map((b) => Math.max(loud(f - b, HI, AT.hi), loud(f - b, GO, AT.go)) * (1 - b / 12)), v);
  const still = AT.hears + 6, off = ramp(f, AT.go + 34, AT.go + 46);
  const walk = f < still ? 1 : off, hush = ramp(f, still, still + 26) * (1 - ramp(f, AT.go - 6, AT.go + 12));
  const x = 420 + Math.min(f, still) * 3.3 + Math.max(0, f - (AT.go + 40)) * 5.4;
  const sky = SKIES.gold, L = lightOf(sky);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Lawn f={f} cam={WIDE} sky={sky} house={false}>
          <ellipse cx={x} cy={952} rx={150} ry={20} fill="#1e2456" opacity={0.25} />
          <g transform={`translate(${x} 770) scale(1.55)`}>
            <BoomArt id="bm" light={L} t={f / 30} walking={walk} hush={hush} voice={ring}
              mood={{ open: v < 0.12 ? 0 : 0.15 + v * 0.75, shut: blink(f, 2) && v === 0, look: f > still && f < AT.go ? [-0.2, -0.7] : [0.7, 0], brow: hush > 0.4 ? 0.9 : 0.15, smile: f > still && f < AT.heard ? 0.25 : 1 }} />
          </g>
        </Lawn>
        <Grain />
      </svg>
      {([[HI, AT.hi, 1], [HEARS, AT.hears, 0.87], [HEARD, AT.heard, 1], [GO, AT.go, 1]] as [string, number, number][]).map(([k, at, vol]) => <Sequence key={k} from={at}><Audio src={staticFile(`narration/lightning/${k}.mp3`)} volume={vol} /></Sequence>)}
    </AbsoluteFill>
  );
};

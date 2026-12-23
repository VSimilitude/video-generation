import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HORIZON, Lawn } from "../../lib/cute/lawn";
import { blink, ramp, SKIES, WIDE } from "../../lib/cute/stage";
import { PuffArt } from "./cast";

// Motion test for Mike: still air is curled up, air in a hurry is a gust.
export const PUFF_MOTION_FRAMES = 240;
export const PuffMotion: React.FC = () => {
  const f = useCurrentFrame();
  // sit and wave; gather; rush across; settle; look pleased
  const back = ramp(f, 78, 94) - ramp(f, 94, 104);
  const rush = ramp(f, 90, 106) - ramp(f, 140, 166);
  const go = Math.pow(ramp(f, 94, 156), 1);
  const x = 480 - back * 60 + go * 960, y = 470 + Math.sin(f / 14) * 12 * (1 - rush) - Math.sin(go * Math.PI) * 90;
  const wave = ramp(f, 18, 30) * (1 - ramp(f, 62, 74)) * (0.8 + 0.2 * Math.sin(f / 2.6));
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Lawn f={f} cam={WIDE} sky={SKIES.day}>
          <ellipse cx={x} cy={HORIZON + 230} rx={110 + rush * 50} ry={14} fill="#1e2456" opacity={0.12} />
          <g transform={`translate(${x} ${y}) scale(${1.15 * (1 + rush * 0.12 - back * 0.1)} ${1.15 * (1 - rush * 0.08 + back * 0.08)}) rotate(${-rush * Math.cos(go * Math.PI) * 9})`}>
            <PuffArt id="pm" state="air" t={f / 9} rush={rush} wave={wave} mood={{ look: [rush * 1.6, 0], open: f > 18 && f < 66 ? 0.35 + 0.3 * Math.abs(Math.sin(f / 4)) : rush > 0.3 ? 0.7 : 0, smile: 1, shut: blink(f, 3) }} />
          </g>
        </Lawn>
      </svg>
    </AbsoluteFill>
  );
};

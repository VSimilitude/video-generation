import React from "react";
import { useCurrentFrame } from "remotion";
import { CloudiaArt, DripArt, KidArt, MoonArt, RockArt, SunnyArt, VolcanoArt, type Light } from "../../lib/cute/cast";

// Workbench: the new cast together, then the Moon and Rock through a whole month.
const day: Light = { x: -0.7, y: -0.8, shade: "#7a68b8", rim: "#fffbe6", k: 0.6 };
export const MoonCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <rect width={1920} height={1080} fill="#bfe3f2" /><rect y={480} width={1920} height={90} fill="#8fce9b" /><rect y={570} width={1920} height={510} fill="#2f2b6b" />
      <g transform="translate(180 210)"><SunnyArt id="s" t={f} /></g>
      <g transform="translate(560 200)"><CloudiaArt id="c" light={day} mood={{ look: [0.4, 0.2], smile: 0.6 }} /></g>
      <g transform="translate(850 380)"><DripArt id="d" light={day} wave={0.5} mood={{ open: 0.5 }} /></g>
      <g transform="translate(1120 330) scale(.98)"><KidArt id="k" light={day} wave={0.5} /></g>
      <g transform="translate(1420 400)"><RockArt id="r" light={day} mood={{ smile: 0.05 }} /></g>
      <g transform="translate(1740 480) scale(.95)"><VolcanoArt id="v" light={day} t={f} mood={{ smile: 0.7 }} /></g>
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <g transform={`translate(${110 + i * 212} 700) scale(.9)`}><MoonArt id={`m${i}`} phase={i / 8} mood={{ smile: 0.4 }} /></g>
          <g transform={`translate(${110 + i * 212} 930) scale(.68)`}><RockArt id={`q${i}`} light={day} phase={i / 8} mood={{ smile: 0 }} /></g>
        </g>
      ))}
    </svg>
  );
};

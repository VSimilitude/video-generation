import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { RockArt } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { blink, Bubble, lightOf, ramp, SKIES, WIDE } from "../../lib/cute/stage";
import { AmazingBanner } from "../../lib/cute/wow";
import { Beach } from "./beach";
import { DinoArt, HorseshoeArt, NipperArt, SunHat } from "./cast";
import { MOUTHS, WORDS } from "./mouths";

// Motion test for Mike: the new way into the fun fact, "Now here's something amazing." on a small
// banner over the running scene (first half of scene 11). Voices are first takes.
const AT = { rc_01_nipper: 100, rc_02_narrator: 166, rc_03_narrator: 396, rc_04_narrator: 500, rc_05_rock: 922 };
const BANNER = 384, OUT = 484;
export const TIDES_BANNER_FRAMES = 1110;
const mouth = (f: number, k: keyof typeof AT) => { const d = Number(MOUTHS[k]?.[f - AT[k]] ?? 0) / 9; return d < 0.12 ? 0 : 0.12 + d * 0.7; };
const Shadow: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.1} fill="#5a3a4a" opacity={0.3} filter="url(#Lb5)" />;

export const TidesBanner: React.FC = () => {
  const f = useCurrentFrame(), sky = SKIES.gold, L = lightOf(sky), t = f / 30;
  // she crosses twice; the dinosaur is late
  const pass = f < 600 ? 100 + f * 6 : -320 + (f - 650) * 12, dino = -240 + (f - 770) * 14, dinoOn = f > 770 && dino < 2300;
  const walker = dinoOn ? dino : pass, look = (x: number): [number, number] => (f > BANNER - 4 && f < OUT + 8 ? [0.1, -1] : walker > -200 && walker < 2150 ? [Math.max(-1, Math.min(1, (walker - x) / 420)), -0.1] : [0, 0]);
  const nip = mouth(f, "rc_01_nipper"), rk = mouth(f, "rc_05_rock"), wow = ramp(f, BANNER + 6, BANNER + 18) * (1 - ramp(f, OUT, OUT + 14));
  return (
    <BookFontGate><AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Beach f={f} cam={WIDE} sky={sky} tide={0.2}>
          <Shadow x={1480} y={946} w={210} />
          <g transform="translate(1480 790) scale(1.6)"><RockArt id="r" light={L} mood={{ open: rk, look: look(1480), smile: 0.4, shut: blink(f, 3) && rk === 0 }} /><g transform="translate(12 -84) rotate(4) scale(.95)"><SunHat /></g></g>
          <Shadow x={pass} y={984} w={250} />
          <g transform={`translate(${pass} ${892 + Math.abs(Math.sin(t * 5)) * -5}) scale(1.3)`}><HorseshoeArt id="h" light={L} t={t} mood={{ look: [0.6, 0], shut: blink(f, 1) }} /></g>
          {dinoOn ? <><Shadow x={dino} y={984} w={110} /><g transform={`translate(${dino} ${900 - Math.abs(Math.sin(t * 11)) * 16}) scale(.92)`}><DinoArt id="d" light={L} t={t} mood={{ open: 0.6, look: [0.8, 0], brow: 0.8 }} /></g></> : null}
          <Shadow x={470} y={1036} w={84} />
          <g transform={`translate(470 ${978 - wow * 6}) scale(.62)`}><NipperArt id="n" light={L} look="pea" t={t} arms={wow * 0.8} mood={{ open: nip || wow * 0.35, look: look(470), shut: blink(f, 4) && nip === 0 }} /></g>
        </Beach>
        <Bubble text={WORDS.rc_01_nipper} x={470} y={720} tx={470} ty={890} from={AT.rc_01_nipper} to={AT.rc_01_nipper + 63} />
        <Bubble text={WORDS.rc_05_rock} x={1120} y={420} tx={1400} ty={740} from={AT.rc_05_rock} to={AT.rc_05_rock + 160} />
        <AmazingBanner f={f} at={BANNER} out={OUT} />
        <Grain />
      </svg>
      <Sequence from={BANNER}><Audio src={staticFile("sfx/amazing.mp3")} volume={0.4} /></Sequence>
      {(Object.keys(AT) as (keyof typeof AT)[]).map((k) => <Sequence key={k} from={AT[k]}><Audio src={staticFile(`narration/tides/${k}.mp3`)} volume={k.endsWith("narrator") ? 0.87 : k.endsWith("rock") ? 0.82 : 0.6} /></Sequence>)}
    </AbsoluteFill></BookFontGate>
  );
};

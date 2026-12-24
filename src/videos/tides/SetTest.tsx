import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { KidArt, RockArt } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { lightOf, SKIES } from "../../lib/cute/stage";
import { NipperArt } from "./cast";
import { ballX, DayCard, DOOR, EDGE, Hat, LINE, MoonArt, near, ringR, ROCK, RoundWindow, SeaWorld, Shadow, Shore, Space, SPADE_X, STRETCH, SunnyArt, Svg, TideDrip } from "./sets";
import { Bubble } from "../../lib/cute/stage";

// Stills of the sets, one per frame: house, line, ninety-nine, high tide at night, space, card.
export const TidesSets: React.FC = () => {
  const n = useCurrentFrame(), f = 40 + n;
  const crab = (x: number, sky: typeof SKIES.day, ball = false) => <><Shadow x={x} y={LINE + 66} w={74} /><g transform={`translate(${x} ${LINE + 12}) scale(.56)`}><NipperArt id="n" light={lightOf(sky)} look="nipper" ball={ball} /></g></>;
  const rock = (sky: typeof SKIES.day) => <><Shadow x={ROCK.x} y={ROCK.y} w={150} /><g transform={`translate(${ROCK.x} ${ROCK.y - 98 * ROCK.s}) scale(${ROCK.s})`}><RockArt id="r" light={lightOf(sky)} mood={{ smile: 0.4 }} /><g transform="translate(12 -84) rotate(4) scale(.95)"><Hat /></g></g></>;
  const pic = [
    () => <Shore f={f} cam={{ x: -330, y: 600, z: 0.86 }} sky={SKIES.day} edge={3000} balls={9} behind={rock(SKIES.day)}>{crab(ballX(9) + 90, SKIES.day)}</Shore>,
    () => <Shore f={f} cam={{ x: ballX(92), y: 620, z: 1.05 }} sky={SKIES.gold} edge={EDGE.day1} balls={99} spade>{crab(ballX(95), SKIES.gold, true)}</Shore>,
    () => { const c = { x: ballX(94), y: 640, z: 1.1 }; return <><Shore f={f} cam={c} sky={SKIES.night} edge={ballX(94)} balls={99} spade inSky={<g transform="translate(420 300) scale(1.2)"><MoonArt id="m" phase={0.07} mood={{}} /></g>}><TideDrip f={f} edge={ballX(94)} sky={SKIES.night} mood={{ open: 0.6 }} wave={f / 4} />{crab(ballX(92), SKIES.night, true)}</Shore><Bubble text="Hi! It's me! I'm the tide!" {...near(c, ballX(94) + 190, 870, 260, -300)} from={0} to={99} /></>; },
    () => <Shore f={f} cam={{ x: 330, y: 620, z: 1.1 }} sky={SKIES.late} edge={EDGE.high} behind={rock(SKIES.late)}><TideDrip f={f} edge={EDGE.high} sky={SKIES.late} over={0.5} mood={{ open: 0.4 }} />{crab(DOOR - 40, SKIES.late, true)}</Shore>,
    () => <Space f={f}><g transform="translate(760 540) scale(1.25)"><SeaWorld f={f} a={STRETCH.moon} turn={-60} umbrella={1} /></g><g transform="translate(1640 540) scale(1.1)"><MoonArt id="m" phase={0} mood={{ look: [-1, 0] }} /></g><RoundWindow id="w1" x={260} y={820} r={210} zoom={0.42} cx={960} cy={760}><Shore id="W" f={f} cam={{ x: 900, y: 640, z: 1 }} sky={SKIES.day} edge={1100} balls={0} /></RoundWindow></Space>,
    () => <DayCard f={60} text="The next day" from={0.09} to={0.13} />,
  ][n]();
  return <BookFontGate><AbsoluteFill><Svg>{pic}<Grain /></Svg></AbsoluteFill></BookFontGate>;
};
export const TIDES_SETS = 6; void ringR; void SPADE_X; void KidArt; void SunnyArt;

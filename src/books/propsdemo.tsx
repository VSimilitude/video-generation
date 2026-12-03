import React from "react";
import {
  BLUE,
  BOOM,
  BookPage,
  CLOUDIA,
  DRIP,
  FLASH,
  FinishLine,
  Flower,
  GREEN,
  GROUND_Y,
  GrassBlade,
  Hills,
  NIGHT_INK,
  PIP,
  PUFF,
  ROCK,
  RisingWisps,
  SleepZs,
  SmallText,
  ShockMarks,
  Stars,
  Tree,
  hillTop,
  on,
  type CastEntry,
  type HillsSpec,
} from "./lib";

// The props demo: one day page and one night page staged with the kit, so
// the props, the night frame, mixed words and several adapters are checked
// on a real BookPage. Last frame of BookCastSheet (`npm run book:cast`).

const G = GROUND_Y;
const HILLS: HillsSpec = { x0: 820, x1: 1600, y: 990, height: 150, bumps: 3 };

const nightCast: CastEntry[] = [
  on(ROCK, { x: 640, y: G, scale: 0.8, emotion: "neutral", wake: "asleep" }),
  on(DRIP, { x: 260, y: G, scale: 0.6, emotion: "neutral", wake: "asleep" }),
  on(CLOUDIA, { x: 430, y: 330, scale: 0.6, emotion: "happy", wake: "asleep" }),
  on(BOOM, { ...hillTop(HILLS, 2), scale: 0.45, emotion: "happy", soft: 1 }),
  on(FLASH, { x: 1360, y: 90, scale: 0.4, to: { x: 1420, y: 250 } }),
];

const dayCast: CastEntry[] = [
  on(PIP, { x: 1080, y: G, scale: 0.55, lean: -8, shut: true }),
  on(PUFF, { x: 1290, y: 640, scale: 0.7, emotion: "happy", hidden: "dotted" }),
  on(BLUE, { x: 300, y: G, scale: 0.8, emotion: "excited", speed: 1, streak: true }),
  on(GREEN, { x: 610, y: G, scale: 0.7, sit: 1 }),
  on(DRIP, { x: 820, y: G, scale: 0.5, emotion: "amazed", wake: "startled" }),
  on(CLOUDIA, { x: 700, y: 230, scale: 0.4, emotion: "scared" }),
];

const z = (e: CastEntry) => e.adapter.top(e.pose);

export const PropsDemo: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#e9e4d8" }}>
    {[0, 1].map((k) => (
      <div
        key={k}
        style={{
          position: "absolute",
          left: k * 1200,
          top: 0,
          width: 1600,
          height: 1200,
          transform: "scale(0.75)",
          transformOrigin: "0 0",
          overflow: "hidden",
        }}
      >
        {k === 0 ? (
          <BookPage
            id="props-demo night"
            night
            dawn={0.6}
            cast={nightCast}
            bubbles={[{ who: "Boom", text: "good night,\ndrip.", x: 1120, y: 560, size: 64 }]}
            sounds={[{ sound: "RUMBLE", x: 1180, y: 330, size: 70, tilt: -6, color: "#cfc6dd" }]}
            under={() => (
              <>
                <Stars area={{ x0: 80, y0: 60, x1: 1520, y1: 560 }} count={26} seed={4} />
                <Hills {...HILLS} night />
                <Tree x={110} y={G} s={0.6} night />
              </>
            )}
            over={() => (
              <>
                <SleepZs {...z(nightCast[0])} color={NIGHT_INK} />
                <SleepZs {...z(nightCast[1])} color={NIGHT_INK} size={36} />
                <SleepZs {...z(nightCast[2])} color={NIGHT_INK} size={36} />
              </>
            )}
            html={<SmallText text="night frame, dawn 0.6" x={800} y={1112} size={48} color={NIGHT_INK} />}
          />
        ) : (
          <BookPage
            id="props-demo day"
            paper="#fdf1dc"
            cast={dayCast}
            bubbles={[
              { who: "Blue", text: "First!", x: 300, y: 560, size: 72 },
              { who: "Puff", text: "Hee hee.", x: 1320, y: 330, size: 72, dashed: true },
            ]}
            sounds={[{ sound: "ZOOM!", x: 160, y: 330, size: 90, tilt: -10, color: "#3aa0ec" }]}
            under={() => (
              <>
                <Tree x={1480} y={G} s={0.75} leaves={5} />
                <FinishLine x={1380} y={G} h={240} />
                <Flower x={460} y={G} s={0.6} state="up" bud />
                <Flower x={930} y={G} s={0.6} state="droop" />
                <Flower x={1150} y={G + 60} s={0.5} state="flat" face />
                <GrassBlade x={1010} y={G} h={260} lean={4} />
              </>
            )}
            over={() => (
              <>
                <ShockMarks {...z(dayCast[4])} size={50} />
                <RisingWisps cx={700} y={180} w={140} height={70} />
              </>
            )}
            html={<SmallText text="paper #fdf1dc, mixed words" x={800} y={1112} size={48} />}
          />
        )}
      </div>
    ))}
  </div>
);

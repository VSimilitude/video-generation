import React from "react";
import {
  AshDust,
  BOOM,
  BookPage,
  CLOUDIA,
  DRIP,
  DropRing,
  ExclaimMark,
  GROUND_Y,
  ItchMarks,
  Ladybug,
  LightPool,
  NIGHT_INK,
  PUFF,
  QuestionMark,
  RAY,
  RED,
  ROCK,
  SUNNY,
  Shadow,
  SmallText,
  SmokePuff,
  SmokeRing,
  SmokeRings,
  Smudges,
  Stars,
  VOLCANO,
  on,
  onHull,
  shadowAway,
  shadowOf,
  volcanoCrater,
  type CastEntry,
  type VolcanoPose,
} from "./lib";
import { kidTheme } from "../lib/kid/theme";
import { BOOK_FONT, BOOK_WEIGHT } from "./lib/frame";

// Props demo 2 (kit 2, 2026-12-03): the Ray and Volcano adapters on real
// pages, the smoke / shadow / light / ladybug / itch / head-mark props, and
// every bubble tint side by side — nine pages at half size, staged the way
// books 6–8 (rock-has-an-itch, the-volcano-has-the-hiccups,
// where-is-my-shadow) will need them. Last frame of BookCastSheet
// (`npm run book:cast -- _props2`).

const G = GROUND_Y;
const h = (e: CastEntry) => e.pose.y - e.adapter.top(e.pose).y;
const shadowsFrom = (light: { x: number; y: number }, ...es: CastEntry[]) =>
  es.map((e) => shadowOf(e, shadowAway(light, e.pose, h(e))));

// 0: hiccup wide — the Volcano filling the right two-thirds.
const volc0 = on(VOLCANO, { x: 1060, y: G, scale: 5.8, emotion: "amazed", hic: 1 });
const drip0 = on(DRIP, { x: 230, y: G, scale: 0.42, emotion: "amazed", look: { x: 0.6, y: -0.7 } });
const crater0 = volcanoCrater(volc0.pose as VolcanoPose);

// 1: holding his breath, straining.
const volc1 = on(VOLCANO, { x: 1060, y: G, scale: 5.8, emotion: "neutral", cheeks: 1, strain: 1 });
const drip1 = on(DRIP, { x: 230, y: G, scale: 0.42, emotion: "neutral", look: { x: 0.6, y: -0.7 } });

// 2: the big one — hic 2, ash, Drip blown onto her back and sooty.
const volc2 = on(VOLCANO, { x: 1060, y: G, scale: 5.8, emotion: "amazed", hic: 2 });
const drip2 = on(DRIP, { x: 260, y: G - 10, scale: 0.42, emotion: "grumpy", lean: -78, quiet: true });
const crater2 = volcanoCrater(volc2.pose as VolcanoPose);

// 3: hoops — a ring round Cloudia, round Boom; Drip's ring of drops.
const cloud3 = on(CLOUDIA, { x: 420, y: 330, scale: 0.5, emotion: "skeptical" });
const boom3 = on(BOOM, { x: 1150, y: G, scale: 0.9, emotion: "happy" });
const drip3 = on(DRIP, { x: 700, y: G - 40, scale: 0.42, emotion: "amazed", wake: "startled" });

// 4–7: where is my shadow. Drip and Rock fixed; Ray's place is the plot.
const drip = on(DRIP, { x: 560, y: G, scale: 0.55, emotion: "happy" });
const rock = on(ROCK, { x: 1060, y: G, scale: 0.55, emotion: "neutral" });
const RAY_LEFT = { x: 220, y: 330 };
const RAY_ABOVE = { x: 800, y: 170 };
const RAY_LOW = { x: 120, y: 820 };
const ray4 = on(RAY, { ...RAY_LEFT, scale: 0.7, emotion: "happy" });
const ray5 = on(RAY, { ...RAY_ABOVE, scale: 0.6, emotion: "skeptical", look: { x: 0, y: 1 } });
const ray6 = on(RAY, { ...RAY_LOW, scale: 0.6, emotion: "neutral" });
const dripCheer = on(DRIP, { x: 560, y: G, scale: 0.55, emotion: "excited", arms: "cheer" });
const RAY_CLOSE = { x: 400, y: 880 };
const ray7 = on(RAY, { ...RAY_CLOSE, scale: 0.5, emotion: "happy", glow: 0.6 });

// 8: Rock's itch — every ladybug pose.
const rock8 = on(ROCK, { x: 800, y: G, scale: 1.15, emotion: "neutral" });
const puff8 = on(PUFF, { x: 1380, y: 520, scale: 0.6, emotion: "excited" });

const TINTS: [string, string][] = [
  ["Drip", DRIP.tint],
  ["Rock", ROCK.tint],
  ["Sunny", SUNNY.tint],
  ["Ray", RAY.tint],
  ["Cloudia", CLOUDIA.tint],
  ["Boom", BOOM.tint],
  ["Volcano", VOLCANO.tint],
  ["Red", RED.tint],
];

const Cell: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div
    style={{
      position: "absolute",
      left: (k % 3) * 800,
      top: Math.floor(k / 3) * 600,
      width: 1600,
      height: 1200,
      transform: "scale(0.5)",
      transformOrigin: "0 0",
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

const label = (t: string, night = false) => (
  <SmallText text={t} x={800} y={1120} size={52} color={night ? NIGHT_INK : kidTheme.ink} />
);

export const PropsDemo2: React.FC = () => {
  const rTop = rock8.adapter.top(rock8.pose);
  const cHull = cloud3.adapter.hull(cloud3.pose);
  const bHull = boom3.adapter.hull(boom3.pose);
  const dTop = drip3.adapter.top(drip3.pose);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#e9e4d8" }}>
      <Cell k={0}>
        <BookPage
          id="props2 hic"
          cast={[volc0, drip0]}
          bubbles={[{ who: "Volcano", text: "Do pardon me.", x: 420, y: 720, size: 72 }]}
          sounds={[{ sound: "HIC!", x: 1460, y: 200, size: 120, tilt: 10, color: "#e8644a" }]}
          over={() => (
            <>
              <SmokeRings x={crater0.x} y={crater0.y} count={1} size={80} />
              <SmokeRing cx={300} cy={180} r={90} tilt={-6} seed={11} />
              <SmokeRing cx={560} cy={110} r={100} tilt={5} seed={12} />
              <QuestionMark {...drip0.adapter.top(drip0.pose)} size={70} />
            </>
          )}
          html={label("Volcano 5.8 hic 1 · rings · ?")}
        />
      </Cell>
      <Cell k={1}>
        <BookPage id="props2 hold" cast={[volc1, drip1]} bubbles={[]} html={label("cheeks 1 + strain 1, no smoke")} />
      </Cell>
      <Cell k={2}>
        <BookPage
          id="props2 big hic"
          cast={[volc2, drip2]}
          bubbles={[{ who: "Drip", text: "That made\nit bigger.", x: 360, y: 560, size: 64 }]}
          sounds={[{ sound: "HIC!", x: 1200, y: 120, size: 170, tilt: -8, color: "#e8644a" }]}
          under={() => <AshDust cx={420} y={G + 10} w={600} />}
          over={() => (
            <>
              <SmokePuff cx={crater2.x - 40} cy={crater2.y - 20} r={70} seed={3} />
              <SmokeRing cx={crater2.x + 30} cy={crater2.y - 150} r={170} seed={5} />
              <Smudges {...drip2.adapter.hull(drip2.pose)} />
            </>
          )}
          html={label("hic 2 · AshDust · SmokePuff · Smudges")}
        />
      </Cell>
      <Cell k={3}>
        <BookPage
          id="props2 hoops"
          cast={[cloud3, boom3, drip3]}
          bubbles={[{ who: "Cloudia", text: "Well.\nI tried, darling.", x: 900, y: 260, size: 64 }]}
          sounds={[{ sound: "hic.", x: 560, y: 610, size: 64, color: "#3aa0ec" }]}
          under={() => (
            <>
              <SmokeRing cx={cHull.cx} cy={cHull.cy + 20} r={cHull.rx * 1.12} part="back" seed={3} />
              <SmokeRing cx={bHull.cx} cy={bHull.cy + 30} r={bHull.rx * 1.2} part="back" seed={4} />
            </>
          )}
          over={() => (
            <>
              <SmokeRing cx={cHull.cx} cy={cHull.cy + 20} r={cHull.rx * 1.12} part="front" seed={3} />
              <SmokeRing cx={bHull.cx} cy={bHull.cy + 30} r={bHull.rx * 1.2} part="front" seed={4} />
              <DropRing cx={dTop.x} cy={dTop.y - 40} r={50} />
            </>
          )}
          html={label("hoops: part back/front · DropRing")}
        />
      </Cell>
      <Cell k={4}>
        <BookPage
          id="props2 shadow left"
          cast={[...shadowsFrom(RAY_LEFT, drip, rock), drip, rock, ray4]}
          bubbles={[{ who: "Ray", text: "Hello!\nI am Ray.", x: 560, y: 260, size: 72 }]}
          under={() => <LightPool cx={RAY_LEFT.x} cy={G + 30} rx={220} ry={45} />}
          html={label("Ray LEFT: shadows right, medium")}
        />
      </Cell>
      <Cell k={5}>
        <BookPage
          id="props2 shadow above"
          cast={[...shadowsFrom(RAY_ABOVE, drip, rock), drip, rock, ray5]}
          bubbles={[{ who: "Drip", text: "Now it is\ntiny!", x: 300, y: 500, size: 64 }]}
          under={() => <LightPool cx={RAY_ABOVE.x} cy={G + 30} rx={260} ry={50} />}
          html={label("Ray ABOVE: tiny, straight under")}
        />
      </Cell>
      <Cell k={6}>
        <BookPage
          id="props2 shadow low"
          cast={[...shadowsFrom(RAY_LOW, drip, rock), drip, rock, ray6]}
          bubbles={[{ who: "Drip", text: "Now it is\nLONG!", x: 560, y: 470, size: 64 }]}
          under={() => <LightPool cx={RAY_LOW.x + 60} cy={G + 30} rx={200} ry={45} />}
          html={label("Ray LOW LEFT: very long")}
        />
      </Cell>
      <Cell k={7}>
        <BookPage
          id="props2 giant night"
          night
          cast={[shadowOf(dripCheer, { length: 700, giant: 3, opacity: 0.4, color: "#0d1630" }), dripCheer, ray7]}
          bubbles={[{ who: "Drip", text: "Look!\nI am BIG!", x: 1250, y: 300, size: 72 }]}
          under={() => (
            <>
              <Stars area={{ x0: 80, y0: 60, x1: 1520, y1: 400 }} count={14} seed={6} />
              <LightPool cx={RAY_CLOSE.x} cy={G + 30} rx={200} ry={45} />
              <Shadow x={1400} y={G} w={90} length={140} angle={180} />
            </>
          )}
          html={label("night · giant: 3 · Ray glow 0.6 · blob", true)}
        />
      </Cell>
      <Cell k={8}>
        <BookPage
          id="props2 itch"
          cast={[rock8, puff8]}
          bubbles={[{ who: "Rock", text: "I have\nan itch.", x: 330, y: 420, size: 72 }]}
          over={() => (
            <>
              <Ladybug x={rTop.x + 20} y={rTop.y + 6} s={1.2} />
              <ItchMarks x={rTop.x + 20} y={rTop.y} size={80} />
              <Ladybug {...onHull(rock8.adapter.hull(rock8.pose), -158, 0.1)} s={1.1} pose="hold" />
              <Ladybug x={rTop.x + 200} y={rTop.y + 150} s={1.1} pose="open" dir={-1} />
              <Ladybug x={1250} y={250} s={1.3} pose="fly" dir={-1} />
              <ExclaimMark x={1380} y={puff8.adapter.top(puff8.pose).y - 10} size={90} />
            </>
          )}
          html={label("ladybug walk / hold / open / fly · ItchMarks")}
        />
      </Cell>
      <div style={{ position: "absolute", left: 30, top: 1830, fontFamily: BOOK_FONT, fontWeight: BOOK_WEIGHT, fontSize: 34, color: kidTheme.ink }}>
        Bubble tints
        <div style={{ display: "flex", gap: 22, marginTop: 14, flexWrap: "wrap", width: 2340 }}>
          {TINTS.map(([n, c]) => (
            <div key={n} style={{ width: 260, height: 120, borderRadius: 40, border: `9px solid ${kidTheme.ink}`, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>
              {n}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

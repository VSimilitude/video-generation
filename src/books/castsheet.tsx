import React from "react";
import { useCurrentFrame } from "remotion";
import { kidTheme } from "../lib/kid/theme";
import { CAST_ADAPTERS } from "./lib/cast/index";
import { PropsDemo } from "./propsdemo";
import { PropsDemo2 } from "./propsdemo2";
import { BOOK_FONT, BOOK_WEIGHT, BookFontGate, DEFAULT_PAPER } from "./lib/frame";

// The cast sheet: one image per cast adapter (frame N = CAST_ADAPTERS[N]),
// every emotion and option it has, labelled, with the geometry the page uses
// drawn on top: hull (red dashed ellipse: where bubble tails stop), body box
// (blue dashed: overlap warnings), mouth (red dot: where tails aim) and top
// (green dot: where z marks / shock marks go). Rendered by `npm run
// book:cast` to out/books/_cast/<name>.png.

const COLS = 5;
const CELL_W = 480;
const CELL_H = 440;
const HEAD = 90;
const ROWS = 5;

export const CAST_SHEET = {
  width: COLS * CELL_W,
  height: HEAD + ROWS * CELL_H,
  // Frozen poses use frames up to 19, and Remotion clamps to the composition.
  // ... plus two last frames: the props demos (out/books/_cast/_props.png, _props2.png).
  frames: Math.max(20, CAST_ADAPTERS.length + 2),
};

export const CastSheet: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame === CAST_ADAPTERS.length) return <PropsDemo />;
  if (frame === CAST_ADAPTERS.length + 1) return <PropsDemo2 />;
  const entry = CAST_ADAPTERS[frame];
  if (!entry) return null;
  const [key, adapter] = entry;
  const variants = adapter.sheet({ x: CELL_W / 2, ground: CELL_H - 70, mid: (CELL_H - 50) / 2 });
  return (
    <BookFontGate>
      <div style={{ position: "absolute", inset: 0, background: "#e9e4d8", fontFamily: BOOK_FONT }}>
        <div
          style={{
            position: "absolute",
            left: 30,
            top: 18,
            fontSize: 48,
            fontWeight: BOOK_WEIGHT,
            color: kidTheme.ink,
          }}
        >
          {adapter.name} <span style={{ fontSize: 28, opacity: 0.6 }}>({key}) bubble tint</span>
          <span
            style={{
              display: "inline-block",
              width: 60,
              height: 34,
              marginLeft: 12,
              verticalAlign: "middle",
              borderRadius: 12,
              border: `5px solid ${kidTheme.ink}`,
              background: adapter.tint,
            }}
          />
        </div>
        {variants.slice(0, COLS * ROWS).map((v, i) => {
          const hull = adapter.hull(v.pose);
          const body = adapter.body(v.pose);
          const mouth = adapter.mouth(v.pose);
          const top = adapter.top(v.pose);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (i % COLS) * CELL_W + 6,
                top: HEAD + Math.floor(i / COLS) * CELL_H + 6,
                width: CELL_W - 12,
                height: CELL_H - 12,
                overflow: "hidden",
                background: DEFAULT_PAPER,
                borderRadius: 14,
              }}
            >
              <div style={{ position: "absolute", left: -6, top: -6, width: CELL_W, height: CELL_H }}>
                <adapter.Draw pose={v.pose} speaking={!!v.speaking} />
                <svg width={CELL_W} height={CELL_H} style={{ position: "absolute", left: 0, top: 0 }}>
                  <line x1={0} x2={CELL_W} y1={CELL_H - 70} y2={CELL_H - 70} stroke="#d9c7a1" strokeWidth={2} />
                  <ellipse cx={hull.cx} cy={hull.cy} rx={hull.rx} ry={hull.ry} fill="none" stroke="#e0301e" strokeWidth={2.5} strokeDasharray="8 6" />
                  <rect x={body.x0} y={body.y0} width={body.x1 - body.x0} height={body.y1 - body.y0} fill="none" stroke="#1f6fd1" strokeWidth={2} strokeDasharray="4 6" />
                  <circle cx={mouth.x} cy={mouth.y} r={7} fill="#e0301e" stroke="#ffffff" strokeWidth={2} />
                  <circle cx={top.x} cy={top.y} r={7} fill="#1fa34a" stroke="#ffffff" strokeWidth={2} />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 14,
                    textAlign: "center",
                    fontSize: 28,
                    fontWeight: BOOK_WEIGHT,
                    color: kidTheme.ink,
                  }}
                >
                  {v.label}
                  {v.speaking ? " *" : ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </BookFontGate>
  );
};

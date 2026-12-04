import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { PIP, type CastAdapter, type PipPose } from "../lib";

// "Hide and Seek" props.

/**
 * Bold curved air lines blowing to the right: hidden Puff's breeze on Pip
 * (page 26). Each line is [x0, y, waves]; the long ones run through her
 * fluff, the short ones stop at the side of her head (never over her face).
 */
export const WindLines: React.FC<{ lines: Array<[number, number, number]> }> = ({ lines }) => (
  <g stroke={kidTheme.airEdge} strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.9}>
    {lines.map(([x, y, n]) => {
      let d = `M ${x} ${y} q 32 -18 64 0`;
      for (let i = 1; i < n; i++) d += " t 64 0";
      return <path key={`${x},${y}`} d={d} />;
    })}
  </g>
);

/** A few fluff tufts lifting off to the right of (x, y): the breeze takes some of her fluff. */
export const FluffTufts: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke="#c9bb9a" strokeWidth={4} strokeLinecap="round" fill="#fffaf0">
    {[
      [0, 0, -20],
      [70, 40, 10],
      [130, -30, -35],
    ].map(([dx, dy, r]) => (
      <g key={dx} transform={`translate(${x + dx} ${y + dy}) rotate(${r})`}>
        <line x1={0} y1={0} x2={-26} y2={0} />
        {[-50, -25, 0, 25, 50].map((a) => (
          <line key={a} x1={0} y1={0} x2={14 * Math.cos((a * Math.PI) / 180)} y2={14 * Math.sin((a * Math.PI) / 180)} />
        ))}
        <circle cx={-28} cy={0} r={4} />
      </g>
    ))}
  </g>
);

/**
 * Pip with one eye open (the end page). The rig has no wink, so this draws
 * Pip twice: eyes shut, then eyes open clipped to the half of her face on
 * the page-right side, above her mouth. Same pose otherwise, so it reads as
 * one Pip peeking with one eye.
 */
export const PIP_PEEK: CastAdapter<PipPose> = {
  ...PIP,
  Draw: ({ pose, speaking }) => {
    const m = PIP.mouth(pose);
    const r = 120 * pose.scale;
    // The cut runs through the middle of her face, not her mouth: under a
    // lean the face centre (30 face units x 1.32 above the mouth) swings
    // sideways, and a cut at the mouth slices the open eye and lets the
    // shut eye's bold arc show at its edge.
    const x = m.x + Math.sin(((pose.lean ?? 0) * Math.PI) / 180) * 30 * 1.32 * pose.scale;
    const clip = `polygon(${x}px ${m.y - r * 2.2}px, ${x + r * 1.4}px ${m.y - r * 2.2}px, ${x + r * 1.4}px ${m.y - r * 0.1}px, ${x}px ${m.y - r * 0.1}px)`;
    return (
      <>
        <PIP.Draw pose={{ ...pose, shut: true }} speaking={speaking} />
        <div style={{ position: "absolute", inset: 0, clipPath: clip }}>
          <PIP.Draw pose={{ ...pose, shut: false }} speaking={speaking} />
        </div>
      </>
    );
  },
};

// (Hidden Puff's eye arcs used to be a book-local adapter here; they are now
// the PUFF adapter's default `hiddenFace`, so every hidden Puff has eyes.)

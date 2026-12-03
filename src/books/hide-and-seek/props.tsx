import React from "react";
import { kidTheme } from "../../lib/kid/theme";
import { PIP, PUFF, PageSvg, type CastAdapter, type PipPose, type PuffPose } from "../lib";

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
    const clip = `polygon(${m.x}px ${m.y - r * 2.2}px, ${m.x + r * 1.4}px ${m.y - r * 2.2}px, ${m.x + r * 1.4}px ${m.y - r * 0.1}px, ${m.x}px ${m.y - r * 0.1}px)`;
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

/**
 * Hidden Puff with faint shut, happy eye arcs above his grin (like the
 * cover), so a hidden Puff still reads as a character. The adapter's own
 * `hiddenFace: "face"` draws brows and filled lids, too solid for "hidden",
 * so this draws the dotted grin Puff and adds two thin arcs on top.
 */
export const PUFF_HIDDEN_EYES: CastAdapter<PuffPose> = {
  ...PUFF,
  Draw: ({ pose, speaking }) => {
    const m = PUFF.mouth(pose);
    const k = pose.scale;
    const ey = m.y - 32 * k;
    const w = 15 * k;
    return (
      <>
        <PUFF.Draw pose={{ ...pose, hidden: "dotted", hiddenFace: "grin" }} speaking={speaking} />
        <PageSvg>
          <g stroke={kidTheme.ink} strokeWidth={6 * k} strokeLinecap="round" fill="none" opacity={0.5}>
            {[-30, 30].map((dx) => (
              <path key={dx} d={`M ${m.x + dx * k - w} ${ey + 5 * k} Q ${m.x + dx * k} ${ey - 11 * k} ${m.x + dx * k + w} ${ey + 5 * k}`} />
            ))}
          </g>
        </PageSvg>
      </>
    );
  },
};

import React from "react";
import { CuteFace, Soft, type Light, type Mood } from "../../lib/cute/cast";
import { groundY, HORIZON, SKY_DEPTH } from "../../lib/cute/lawn";
import { blink, Layer, layerTransform, pop, ramp, rnd, type Cam } from "../../lib/cute/stage";
import { boltPath, Crackle, PLUS, PuffArt, SparkHand, type Bend, type Pt } from "./cast";
import { BoomArt } from "./castMore";
import { useS } from "./engine";
import { TIP, WAY, WAY_UP, type Limb } from "./flash";
import { DRIP_HANGS, FallingDrip } from "./act12props";
import { SPOT } from "./sets";
import { redraw } from "./sleep";

// What only act three needs: a camera that glides, crackle that climbs, two
// spark hands, the runs up and down the path, and the inside of a fingertip.

// --- camera ----------------------------------------------------------------

/**
 * A camera through several points in ONE move: it never stops at a key in the
 * middle (track() eases into every key). Zoom runs in proportion, so 1 to 6 feels even.
 */
export function glide(f: number, keys: [number, Cam][]): Cam {
  const n = keys.length;
  if (f <= keys[0][0]) return keys[0][1];
  if (f >= keys[n - 1][0]) return keys[n - 1][1];
  const v = keys.map(([, c]) => [c.x, c.y, Math.log(c.z)]);
  // at rest at both ends, on the move through the middle
  const slope = (i: number, k: number) => {
    if (i === 0 || i === n - 1) return 0;
    const a = (v[i][k] - v[i - 1][k]) / (keys[i][0] - keys[i - 1][0]), b = (v[i + 1][k] - v[i][k]) / (keys[i + 1][0] - keys[i][0]);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const i = keys.findIndex(([t], j) => j > 0 && f <= t), a = keys[i - 1][0], h = keys[i][0] - a, u = (f - a) / h;
  const [x, y, z] = [0, 1, 2].map((k) => (2 * u ** 3 - 3 * u * u + 1) * v[i - 1][k] + (u ** 3 - 2 * u * u + u) * h * slope(i - 1, k) + (3 * u * u - 2 * u ** 3) * v[i][k] + (u ** 3 - u * u) * h * slope(i, k));
  return { x, y, z: Math.exp(z) };
}

/** The point `u` (0..1, by length) along a line of points. */
export const along = (p: Pt[], u: number): Pt => {
  const d = p.slice(1).map(([x, y], i) => Math.hypot(x - p[i][0], y - p[i][1])), all = d.reduce((a, b) => a + b, 0);
  let left = Math.min(1, Math.max(0, u)) * all;
  for (let i = 0; i < d.length; i++) { if (left <= d[i]) { const t = left / (d[i] || 1); return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]; } left -= d[i]; }
  return p[p.length - 1];
};

/** She fidgets: every bend but the ends trembles. `k` 0 is the one time she is still. */
export const fidget = (l: Limb, f: number, k: number, seed = 0): Limb => (k <= 0 ? l : { ...l, p: l.p.map(([x, y, w], i): Bend => (i === 0 || i === l.p.length - 1 ? [x, y, w] : [x + Math.sin(f / 5 + i * 2.1 + seed) * 3.5 * k, y + Math.cos(f / 6 + i * 1.7 + seed) * 3 * k, w])) });

// --- plus, in the ground ---------------------------------------------------

/** What a plus can climb in the garden, from the grass to the top. */
const CLIMBS: Pt[][] = [
  [[SPOT.line[0], groundY(SPOT.line[0]) + 30], [SPOT.line[0], 706]],
  [[SPOT.line[1], groundY(SPOT.line[1]) + 30], [SPOT.line[1], 706]],
  [[SPOT.shed + 158, groundY(SPOT.shed) + 34], [SPOT.shed + 152, groundY(SPOT.shed) - 160]],
  [[SPOT.pole, groundY(SPOT.pole) + 60], [SPOT.pole, 300]],
  [[448, 876], [438, 716], [470, 716], [310, 604], [300, 548]],
  [[152, 876], [162, 716], [130, 716], [290, 604], [300, 548]],
  [[770, 990], [770, 912]],
];
/** A daisy that is trying: `k` 0..1 is its own crumb of a spark. */
export const Daisy: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M 0 0 q -7 -34 0 -72 M -2 -26 q -20 -4 -26 -20 q 20 -2 26 20" stroke="#6fbf86" strokeWidth={6} fill="#6fbf86" strokeLinecap="round" />
    <g transform="translate(0 -80)">
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cy={-15} rx={9} ry={14} transform={`rotate(${a})`} fill="#fff4dc" />)}<circle r={10} fill="#ffb44d" />
      {k > 0.01 ? <g transform={`translate(0 -20) rotate(-90) scale(${k})`}><circle r={26} fill={PLUS} opacity={0.28} /><SparkHand color={PLUS} core="#fff0f4" s={0.3} wag={f / 4} /></g> : null}
    </g>
  </g>
);
/** One plus wriggles up through the grass, hops to the nearest tall thing and climbs it. */
const Wriggler: React.FC<{ i: number; f: number; at: number; x0: number; x1: number }> = ({ i, f, at, x0, x1 }) => {
  const born = at + rnd(i, 61) * 70, t = f - born;
  if (t <= 0) return null;
  const x = x0 + rnd(i, 62) * (x1 - x0), y = groundY(x) + 34 + rnd(i, 63) * 170, up = pop(t, 0, 26);
  const near = CLIMBS.reduce((a, b) => (Math.abs(b[0][0] - x) < Math.abs(a[0][0] - x) ? b : a)), far = Math.abs(near[0][0] - x);
  const climbs = far < 300 && i % 5 !== 0;
  const walk = climbs ? ramp(t, 30, 30 + 20 + far * 0.25) : 0, foot = near[0];
  const climb = climbs ? Math.max(0, t - 50 - far * 0.25) / 85 : 0, c = climb % 1;
  const hop = walk > 0 && walk < 1 ? Math.abs(Math.sin(t / 3.4)) * 16 : 0;
  let p: Pt = [x + (foot[0] - x) * walk + Math.sin(t / 2.2) * 9 * (1 - ramp(t, 14, 30)), y + (foot[1] - y) * walk + 26 - up * 40 - hop];
  if (climb > 0) { const q = along(near, c); p = [q[0] + Math.sin(t / 3 + i) * 7, q[1]]; }
  else if (!climbs) p = [p[0], p[1] - ramp(t, 24, 50) * 20 - Math.abs(Math.sin(t / 9 + i)) * 12];
  const o = climb > 0 ? Math.min(1, c * 8, (1 - c) * 8) : 1;
  return (
    <g>
      <Crackle kind="plus" x={p[0]} y={p[1]} r={12 * (0.35 + 0.65 * up)} o={o} />
      {t < 40 ? <path transform={`translate(${x} ${y + 16})`} d="M -14 0 q -2 -20 -12 -30 M -5 2 q 0 -18 -2 -26 M 5 2 q 2 -18 6 -26 M 14 0 q 2 -18 13 -28" stroke="#3a7f78" strokeWidth={6} strokeLinecap="round" fill="none" opacity={1 - ramp(t, 28, 40)} /> : null}
    </g>
  );
};
export const Wrigglers: React.FC<{ f: number; at: number; n: number; x0: number; x1: number; seed?: number }> = ({ f, at, n, x0, x1, seed = 0 }) => <>{Array.from({ length: n }, (_, i) => <Wriggler key={i} i={i + seed} f={f} at={at} x0={x0} x1={x1} />)}</>;
/** Straining: three little lines each side of something that is trying hard. */
export const Strain: React.FC<{ x: number; y: number; k: number; f: number; w?: number }> = ({ x, y, k, f, w = 34 }) => (k <= 0.02 ? null : (
  <g transform={`translate(${x} ${y})`} stroke="#ffd3e0" strokeWidth={5} strokeLinecap="round" opacity={k}>
    {[-1, 1].flatMap((s) => [-1, 0, 1].map((j) => { const r = w + Math.abs(Math.sin(f / 2 + j)) * 6; return <path key={`${s}${j}`} d={`M ${s * r} ${j * 17} l ${s * 13} ${j * 7}`} />; }))}
  </g>
));

// --- hands -----------------------------------------------------------------

/** Rodney with eyes that can cross: `cross` 0..1 looks at the tip of his own head. Otherwise RodneyArt, line for line. */
export const RodneyUp: React.FC<{ id: string; light: Light; mood?: Mood; tie?: number; cross?: number }> = ({ id, light, mood = {}, tie = 0, cross = 0 }) => {
  const r = 19, gap = 42 - 15 * cross;
  return (
    <g>
      <path d="M 0 -92 V -150" stroke="#8b93b8" strokeWidth={20} strokeLinecap="round" /><path d="M -4 -94 V -148" stroke="#dfe6ff" strokeWidth={6} strokeLinecap="round" />
      <Soft id={id} size={100} light={light} fill="#c3cce6" d="M 0 -104 C 62 -104 106 -60 106 0 C 106 60 62 102 0 102 C -62 102 -106 60 -106 0 C -106 -60 -62 -104 0 -104 Z">
        <path d="M -108 -58 Q 0 -96 108 -58" stroke="#8f98bf" strokeWidth={8} fill="none" opacity={0.7} />
        {[-62, 0, 62].map((x) => <circle key={x} cx={x} cy={-82 + Math.abs(x) * 0.17} r={5} fill="#8089b2" />)}
        <ellipse cx={-52} cy={-34} rx={12} ry={25} transform="rotate(36 -52 -34)" fill="#fff" opacity={0.8} />
      </Soft>
      {cross < 0.03 ? <CuteFace y={14} gap={42} r={r} blush="#ff9fae" ink="#2b2a4e" mood={mood} /> : (
        <g transform={`translate(0 ${14 - cross * 17})`}>
          {[-1, 1].map((k) => (
            <g key={k}>
              <ellipse cx={k * 63} cy={r * 1.35 + cross * 17} rx={r * 0.85} ry={r * 0.52} fill="#ff9fae" opacity={0.6} />
              <g transform={`translate(${k * gap} 0)`}>
                <ellipse rx={r * 0.82} ry={r} fill="#2b2a4e" />
                <ellipse cx={-k * r * 0.34 * cross - (1 - cross) * r * 0.22} cy={-r * (0.38 + 0.12 * cross)} rx={r * 0.32} ry={r * 0.34} fill="#fff" /><circle cx={-k * r * 0.1} cy={r * 0.4} r={r * 0.13} fill="#fff" opacity={0.8} />
                <path d={`M ${-r * 0.5} ${-r * 1.7 - cross * 4} q ${r * 0.5} ${-r * 0.4} ${r} 0`} fill="none" stroke="#2b2a4e" strokeWidth={r * 0.2} strokeLinecap="round" />
              </g>
            </g>
          ))}
          <ellipse cy={r * 1.15 + cross * 17} rx={r * 0.34} ry={r * 0.36} fill="#7a2f45" stroke="#2b2a4e" strokeWidth={3} />
        </g>
      )}
      <g transform={`translate(0 116) rotate(${tie})`}>
        <path d="M 0 0 C -22 -30 -64 -34 -60 0 C -64 34 -22 30 0 0 C 22 -30 64 -34 60 0 C 64 34 22 30 0 0 Z" fill="#e8475f" stroke="#a82a48" strokeWidth={5} strokeLinejoin="round" />
        <circle r={13} fill="#c23552" />
      </g>
    </g>
  );
};

/** Rodney's spark on the tip of the pole: `len` stretches the arm, `open` lets the five little forks out one by one. */
export const RodneyHand: React.FC<{ len: number; open: number; f: number; wag?: number; turn?: number }> = ({ len, open, f, wag = 1, turn = -38 }) => {
  if (len <= 0.01) return null;
  const L = 62 * len, arm = `M 0 0 L ${L * 0.45} -6 L ${L * 0.64} 7 L ${L} 0`;
  return (
    <g transform={`translate(${TIP[0] + 2} ${TIP[1] - 4}) rotate(${turn})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={arm} stroke={PLUS} strokeWidth={17} /><path d={arm} stroke="#fff0f4" strokeWidth={7} />
      <g transform={`translate(${L} 0) scale(.66)`}>
        {[[-62, 50], [-29, 72], [0, 82], [29, 72], [64, 48]].map(([a, l], i) => {
          const k = pop(open, 0.1 + i * 0.15, 0.4); if (k <= 0.02) return null;
          const t = ((a + Math.sin(f / 2.2 + i * 0.5) * 15 * wag) * Math.PI) / 180, c = Math.cos(t) * k, q = Math.sin(t) * k, n = i % 2 ? 7 : -7, d = `M 0 0 L ${c * l * 0.55 - q * n} ${q * l * 0.55 + c * n} L ${c * l} ${q * l}`;
          return <g key={i}><path d={d} stroke={PLUS} strokeWidth={26} opacity={0.3} /><path d={d} stroke={PLUS} strokeWidth={14} /><path d={d} stroke="#fff0f4" strokeWidth={6} /></g>;
        })}
        <circle r={14} fill="#fff0f4" stroke={PLUS} strokeWidth={6} />
      </g>
    </g>
  );
};
/** Lefty's own hand, at the end of her long left arm: her violet, her warm edge. */
export const LeftyHand: React.FC<{ dy?: number; f: number; wag?: number; k?: number; reach?: number }> = ({ dy = 0, f, wag = 0, k = 1, reach = 0 }) => (k <= 0.02 ? null : (
  <g transform={`translate(${746 - reach * 14} ${337 + dy + reach * 14}) rotate(${134 + dy * 0.3}) scale(${k})`}><SparkHand color="#ffe39c" core="#f4efff" s={0.5} wag={wag ? f / 5 : 1} /></g>
));

// --- the path --------------------------------------------------------------

/** How far down the hands are, for each handshake that lands at `at`: once down, once up, a little settle. */
export const bobAt = (f: number, at: number) => { const t = f - at; return t <= 0 || t > 40 ? 0 : t < 9 ? Math.sin((t / 9) * (Math.PI / 2)) * 60 : t < 24 ? 60 * Math.cos(((t - 9) / 15) * Math.PI) * (1 - ((t - 9) / 15) * 0.55) : -27 * (1 - (t - 24) / 16); };
/** What lights up, with the clasped hands moved down by `dy`. */
export const wayWith = (dy: number): Limb[] => (dy === 0 ? WAY : WAY.map((l) => ({ ...l, p: l.p.map(([x, y, w]): Bend => [x, y + dy * (x > 1000 || x < 640 ? 0 : x > 840 ? 0.3 : x > 780 ? 0.6 : 1), w]) })));
export const leftyWith = (l: Limb, dy: number): Limb => (dy === 0 ? l : { ...l, p: l.p.map(([x, y, w]): Bend => [x, y + dy * (x > 1000 ? 0 : x > 800 ? 0.3 : 1), w]) });

/** A bead of light on the path: `u` 0 is Rodney, 1 the cloud. The tail trails where it came from. */
export const Runner: React.FC<{ id: string; u: number; tail: number; k?: number; soft?: boolean }> = ({ id, u, tail, k = 1, soft = false }) => {
  if (k <= 0.01) return null;
  const n = 18, pts = Array.from({ length: n + 1 }, (_, i) => along(WAY_UP, u + (tail * i) / n)), [x, y] = pts[0], c = soft ? "#cbb8ff" : "#8cc4ff";
  return (
    <g opacity={k} strokeLinecap="round" fill="none">
      <defs><radialGradient id={id}><stop offset="0" stopColor="#fff" /><stop offset=".3" stopColor={c} stopOpacity=".8" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
      {pts.slice(1).map((p, i) => <path key={i} d={`M ${pts[i][0]} ${pts[i][1]} L ${p[0]} ${p[1]}`} stroke={i % 2 ? c : "#fff"} strokeWidth={(soft ? 20 : 30) * (1 - i / n)} opacity={0.6 * (1 - i / n)} />)}
      <circle cx={x} cy={y} r={soft ? 80 : 125} fill={`url(#${id})`} />
    </g>
  );
};

// --- time, backwards and stopped -------------------------------------------

/** `slow` for the rewind that starts at `back`: it gathers speed, and runs back slowly enough to see which way. */
export const backwards = (f: number, back: number) => 1 + 0.72 * ramp(f, back, back + 8);
/**
 * Drip where time stopped her in scene 4, right over her bucket: she hangs there through all of slow time,
 * in every picture that shows the spot. `up` 0..1 is the rewind taking her back up.
 */
export const HungDrip: React.FC<{ light: Light; up?: number }> = ({ light, up = 0 }) => (
  <g transform={`translate(${DRIP_HANGS.x} ${DRIP_HANGS.y + DRIP_HANGS.lower - up * up * 1700}) scale(${DRIP_HANGS.s})`}><FallingDrip id="hd" light={light} up={Math.min(1, up * 6)} mood={{ look: up > 0 ? [0, -1.4] : [0, 1.4], open: up > 0 ? 0.7 : 0, smile: 1, brow: up > 0 ? 0.8 : 0.3 }} /></g>
);
/** A drop of water, point up; `r` its round part. `run` stretches it on the way down, below 0 on the way up. */
const Bead: React.FC<{ x: number; y: number; r: number; run?: number; o?: number }> = ({ x, y, r, run = 0, o = 1 }) => {
  const v = Math.min(1, Math.abs(run)), way = run < 0 ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      {v > 0.04 ? <path d={`M ${-r * 0.55} 0 L 0 ${-way * r * (1 + 7 * v)} L ${r * 0.55} 0 Z`} fill="#dff3ff" opacity={0.45 * v} /> : null}
      <path d={`M 0 ${-r * 2} C ${r * 0.4} ${-r} ${r} ${-r * 0.4} ${r} ${r * 0.2} A ${r} ${r} 0 1 1 ${-r} ${r * 0.2} C ${-r} ${-r * 0.4} ${-r * 0.4} ${-r} 0 ${-r * 2} Z`} fill="#9fd8f6" stroke="#e6f7ff" strokeWidth={r * 0.1} /><ellipse cx={-r * 0.36} cy={-r * 0.1} rx={r * 0.17} ry={r * 0.32} transform={`rotate(18 ${-r * 0.36} ${-r * 0.1})`} fill="#fff" />
    </g>
  );
};
/** Close to us, drops on their way up again: which way time is running. `f` from the start of the rewind; none is left at `off`. */
export const RisingDrops: React.FC<{ f: number; off?: number }> = ({ f, off = 1e9 }) => (f <= 0 ? null : (
  <g>{Array.from({ length: 13 }, (_, i) => {
    const r = 15 + rnd(i, 101) * 17, v = 17 + r * 0.7, start = i * 6.5 - 4, y = 1130 - Math.max(0, f - start) * v * Math.min(1, 0.35 + f / 20);
    return f < start || y < -160 || start > off - 34 ? null : <Bead key={i} x={90 + ((i * 0.618) % 1) * 1740} y={y} r={r} run={-0.5} o={0.92} />;
  })}</g>
));
/** The one drop that stops right in front of us. It comes up with the others, hangs, and is the first to feel time start again. */
export const HeroDrop: React.FC<{ f: number; /** how much the world's clock has run since `go` */ fell: number; stop: number; go: number }> = ({ f, fell, stop, go }) => {
  const since = stop - f, y = f < stop ? 560 + 640 * Math.pow(Math.max(0, since) / stop, 1.35) : 560 + (f > go ? fell * 40 : 0), x = 610, r = 74, run = f < stop ? -0.45 * Math.min(1, since / 5) : f > go ? Math.min(1, (f - go) / 24) : 0;
  if (y > 1300) return null;
  return (
    <g>
      <Bead x={x} y={y} r={r} run={run} />
      {/* the garden in it, upside down */}
      <clipPath id="hdr"><circle r={r * 0.8} /></clipPath><g transform={`translate(${x} ${y + r * 0.16})`} opacity={0.75} clipPath="url(#hdr)"><path d={`M ${-r} ${-r} H ${r} V ${-r * 0.3} Q 0 ${r * 0.02} ${-r} ${-r * 0.3} Z`} fill="#4f9384" /><path d={`M ${-r} ${-r * 0.3} Q 0 ${r * 0.02} ${r} ${-r * 0.3} V ${r} H ${-r} Z`} fill="#cfd0f6" /><path d={`M ${r * 0.18} ${-r * 0.2} V ${r * 0.42}`} stroke="#7f88b0" strokeWidth={4} /><circle cx={r * 0.18} cy={r * 0.46} r={7} fill="#c3cce6" /></g>
      <ellipse cx={x - r * 0.42} cy={y - r * 0.3} rx={r * 0.15} ry={r * 0.32} transform={`rotate(24 ${x - r * 0.42} ${y - r * 0.3})`} fill="#fff" opacity={0.95} /><circle cx={x + r * 0.38} cy={y + r * 0.62} r={r * 0.09} fill="#fff" opacity={0.8} />
    </g>
  );
};
/** What time is doing, as on any player: two triangles back, two bars, one triangle on. Drawn by hand, in the corner. */
export const TimeSign: React.FC<{ f: number; k: number; way: "back" | "stop" | "on" }> = ({ f, k, way }) => {
  if (k <= 0.01) return null;
  const d = way === "back" ? "M 4 -46 Q -60 -10 -78 2 Q -54 16 4 50 Q 9 2 4 -46 Z M 88 -44 Q 22 -8 6 1 Q 30 16 88 48 Q 93 2 88 -44 Z" : way === "stop" ? "M -46 -46 Q -28 -50 -14 -45 Q -11 2 -15 48 Q -32 51 -47 47 Q -50 2 -46 -46 Z M 18 -47 Q 34 -50 50 -45 Q 53 2 49 47 Q 32 51 17 47 Q 14 0 18 -47 Z" : "M -40 -52 Q 30 -14 54 1 Q 24 20 -39 54 Q -45 2 -40 -52 Z";
  return <g transform={`translate(${182 + (way === "back" ? -7 * Math.abs(Math.sin(f / 5)) : 0)} 176) rotate(-3) scale(${0.95 * k})`} opacity={Math.min(1, k * 1.5)} strokeLinejoin="round"><path d={d} fill="#2b2558" stroke="#2b2558" strokeWidth={26} transform="translate(0 6)" /><path d={d} fill="#fff6d8" stroke="#fff6d8" strokeWidth={6} /></g>;
};

// --- the air in the path, seen from outside --------------------------------

/** Where Boom's middle is: his ring hangs over her long arm. */
export const BOOM_AT: Pt = [1180, -45];
/** PuffArt's lit halo is wide enough to wash out whoever sits next to him: in a crowd the path glows instead. */
const NoHalo: React.FC = () => <style>{`.nohalo circle[r="210"] { display: none; }`}</style>;
/** The long straight piece of her arm whose air we watch jump, from its right end to its left. */
const STRETCH: [Pt, Pt] = [[1404, 14], [1086, 158]];
const TINY = Array.from({ length: 46 }, (_, i) => { const [x, y] = along(WAY_UP, 0.05 + (i / 45) * 0.9); return { x, y, far: Math.hypot(x - TIP[0], y - TIP[1]) }; }).filter(({ x, y }) => x < 1040 || x > 1440 || y > 230);
/** The Puffs she is made of, small. Dim until the light (`reach`, from Rodney's tip) gets to them; gone by `to`, when we have come close to the ones that matter. */
export const TinyPuffs: React.FC<{ f: number; reach: number; from: number; to: number }> = ({ f, reach, from, to }) => (f < from || f >= to ? null : (
  <g opacity={1 - ramp(f, to - 26, to)} className="nohalo"><NoHalo />
    {TINY.map((t, i) => { const on = reach * 0.8 > t.far; return <g key={i} transform={`translate(${t.x} ${t.y}) scale(${on ? 0.23 : 0.19})`} opacity={on ? 1 : 0.85}><PuffArt id={`ty${i}`} state={on ? "lit" : "dim"} cheeks={0} t={i} rush={0} mood={{ look: on ? [0, -0.4] : [-0.6, 1.4], open: on ? 0.4 : 0, brow: on ? 0.5 : undefined }} /></g>; })}
  </g>
));
/** Where each of the five comes to rest after the jump: two and two and one below, never a ring. */
const LANDS: Pt[] = [[1492, -112], [1464, 132], [1254, 190], [922, -112], [890, 88]];
export type JumpTimes = { from: number; hot: number; jump: number; sound: number; face: number; off: number };
/** The five of the stretch: glowing, then too hot, then one big shove outwards, and then they are ordinary air again and look at what they made. */
export const Leapers: React.FC<{ f: number; reach: number; t: JumpTimes }> = ({ f, reach, t: { from, hot, jump, sound, face, off } }) => {
  if (f < from || f >= off + 26) return null;
  const heat = ramp(f, hot, jump - 8) * (1 - ramp(f, jump, jump + 4)), fly = Math.min(1, Math.max(0, (f - jump) / 28)), out = 1 - Math.pow(1 - fly, 2.3), cool = ramp(f, jump + 20, jump + 44), squash = during2(f, jump - 7, jump), rush = Math.max(0, 1 - Math.abs(f - jump - 7) / 9);
  const big = 0.23 + 0.09 * ramp(f, hot - 30, hot);
  return (
    <g className={f < off ? "nohalo" : undefined} opacity={1 - ramp(f, off, off + 26)}><NoHalo />
      <defs><radialGradient id="LPh"><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".5" stopColor="#d9ecff" stopOpacity=".55" /><stop offset="1" stopColor="#a9d6ff" stopOpacity="0" /></radialGradient></defs>
      {heat > 0.02 ? <ellipse transform={`translate(1245 86) rotate(${(Math.atan2(144, -318) * 180) / Math.PI})`} rx={270} ry={95 + 30 * heat + Math.sin(f / 1.6) * 5 * heat} fill="url(#LPh)" opacity={0.7 * heat} /> : null}
      {LANDS.map((to, i) => {
        const u = (i + 0.5) / LANDS.length, x0 = STRETCH[0][0] + (STRETCH[1][0] - STRETCH[0][0]) * u, y0 = STRETCH[0][1] + (STRETCH[1][1] - STRETCH[0][1]) * u, on = reach * 0.8 > Math.hypot(x0 - TIP[0], y0 - TIP[1]);
        const wob = heat * heat, joy = f > face ? Math.abs(Math.sin((f - face) / 5 + i)) * (1 - ramp(f, face + 40, face + 60)) : 0;
        const x = x0 + (to[0] - x0) * out + Math.sin(f * 1.5 + i * 2) * 2.4 * wob, y = y0 + (to[1] - y0) * out + Math.cos(f * 1.7 + i) * 1.8 * wob + cool * Math.sin(f / 16 + i * 2) * 3 - joy * 9;
        // his neighbour: one looks left, the other right, and back again
        const pair = (i % 2 ? -1 : 1) * (f > hot + 34 && f < hot + 50 ? -1 : 1), d = Math.hypot(BOOM_AT[0] - to[0], BOOM_AT[1] - to[1]), at: Pt = [((BOOM_AT[0] - to[0]) / d) * 1.5, ((BOOM_AT[1] - to[1]) / d) * 1.3];
        const flying = f >= jump && f < jump + 22;
        const mood: Mood = f < hot ? { look: on ? [0, -0.4] : [-0.6, 1.4], open: 0, smile: 0.8, brow: on ? 0.4 : undefined, shut: blink(f, i) }
          : f < jump ? { look: [pair * 1.6, f > jump - 14 ? 0 : 0.2], smile: 0.02, brow: 0.6 + 0.7 * heat, shut: f >= jump - 7 }
            : flying ? { look: [0, -0.3], open: 1, smile: 1.3, brow: 0.6 }
              : { look: at, open: f > face ? 0.75 : f > sound && f < sound + 34 ? 0.3 : f < jump + 44 ? 0.3 : 0, smile: f > face ? 1.4 : 0.9, brow: f > face ? 0.7 : 0.9, shut: blink(f, i * 3) && f < face };
        const s = (big + 0.05 * heat) * (1 + (0.43 / big - 1) * out);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(f * 1.3 + i * 1.9) * 7 * wob}) scale(${s * (1 + 0.1 * squash + Math.sin(f * 1.9 + i) * 0.03 * wob)} ${s * (1 - 0.14 * squash + rush * 0.12)})`}>
            {/* white air on a white arm: a little blue behind each */}
            {out < 0.5 ? <circle r={128} fill="#79b4ff" opacity={0.5 * ramp(f, hot - 30, hot) * (1 - out * 2)} /> : null}
            {cool < 1 ? <g opacity={1 - cool}><PuffArt id={`lp${i}`} state={on ? "lit" : "dim"} cheeks={0} t={i + f / 20} wave={flying ? 1 : 0} mood={mood} /></g> : null}
            {cool > 0 ? <g opacity={cool}><PuffArt id={`la${i}`} state="air" cheeks={1} t={i + f / 26} wave={f > face ? 0.9 : 0} mood={mood} /></g> : null}
            {/* cheeks full of it */}
            {heat > 0.05 ? [-1, 1].map((k) => <circle key={k} cx={k * (36 + 14 * heat)} cy={25} r={22 * heat} fill="#ff9dba" stroke="#f0749c" strokeWidth={3.5} opacity={0.92} />) : null}
          </g>
        );
      })}
    </g>
  );
};
/** Quickly up to 1 between two frames, and gone after. */
const during2 = (f: number, a: number, b: number) => (f >= b + 3 ? 0 : ramp(f, a, b));
/** Boom's edge as BoomArt draws a newborn (castMore.tsx), with its own wave: 0 is a smooth ring. */
const edgeOf = (r: number, t: number, amp: number) => { const p = Array.from({ length: 84 }, (_, i): Pt => { const a = (i / 84) * Math.PI * 2, low = Math.max(0, Math.sin(a)), k = r * (1 + amp * Math.sin(a * 13 - t * 7) * (0.62 + 0.38 * Math.sin(a * 2 + t))); return [Math.cos(a) * k * (1.02 + 0.1 * low), Math.sin(a) * k * (0.95 - 0.05 * low)]; }), m = (a: Pt, b: Pt) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; return `M ${m(p[83], p[0])} ${p.map((q, i) => `Q ${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m(q, p[(i + 1) % 84])}`).join(" ")} Z`; };
/** How big he is when the wave first stops: BoomArt's scale. */
export const BORN = 1.5;
/**
 * The wave the jump pushed ahead of it, held still by slow time; then it starts to ripple, and is a
 * sound; then a face opens in it. From then on it is Boom.
 */
export const JumpWave: React.FC<{ f: number; t: JumpTimes; size: number; light: Light; mood: Mood }> = ({ f, t: { jump, sound, face }, size, light, mood }) => {
  if (f < jump) return null;
  const u = ramp(f, jump, jump + 9), grown = 1 - Math.pow(1 - Math.min(1, (f - jump + 1) / 10), 2.4), x = 1235 + (BOOM_AT[0] - 1235) * u, y = 84 + (BOOM_AT[1] - 84) * u;
  const amp = 0.055 * ramp(f, sound + 4, sound + 20), him = ramp(f, face - 34, face - 14), k = pop(f, face - 16, 15), t = f / 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${size * grown * (1 + 0.05 * Math.sin((f - jump) / 2.6) * Math.exp(-Math.max(0, f - jump - 8) / 9) * u)})`} opacity={0.96}>
      {him < 1 ? <g transform="scale(.62)"><path d={edgeOf(105.6, t, amp)} fill="#dcd6ff" fillOpacity={0.3 + 0.15 * ramp(f, sound, sound + 20)} stroke="#ffffff" strokeWidth={13} /><path d={edgeOf(84, t, amp)} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.45} /><path d="M -66 -30 Q -52 -66 -16 -76" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.8} /></g> : null}
      {him > 0 ? <g opacity={him}>{redraw(<BoomArt id="bm" light={light} t={t} newborn={1} mood={{ ...mood, shut: f < face - 2 ? true : undefined }} />, (el) => (el.type === CuteFace && k < 1 ? <g transform={`scale(${k})`}>{el}</g> : undefined))}</g> : null}
    </g>
  );
};

// --- inside the fingertip --------------------------------------------------

/** The bolt from inside, one long bend and a step back, like the arm it is part of. */
const CHANNEL: Bend[] = [[2370, -2300, 390], [1520, -760, 390], [1740, -700, 390], [730, 1060, 390], [950, 1120, 390], [170, 2400, 390]];
export const axisX = (y: number) => { for (let i = 1; i < CHANNEL.length; i++) { const [ax, ay] = CHANNEL[i - 1], [bx, by] = CHANNEL[i]; if (y <= by) return ax + ((bx - ax) * (y - ay)) / (by - ay); } return CHANNEL[5][0]; };
export const HERO: Pt = [1028, 540];
type Sitter = { x: number; y: number; s: number; r: number };
const CROWD: Sitter[] = Array.from({ length: 28 }, (_, row) => row).flatMap((row) => {
  const y = 1600 - row * 118, n = row % 2 ? 4 : 5;
  return Array.from({ length: n }, (_, c): Sitter => { const i = row * 5 + c; return { x: axisX(y) + (c - (n - 1) / 2) * 156 + (rnd(i, 7) - 0.5) * 22, y: y + (rnd(i, 8) - 0.5) * 22, s: 0.57 + rnd(i, 9) * 0.09, r: rnd(i, 10) }; });
  // room for him, and an empty seat on his left for his words to come from
}).filter((p) => Math.hypot(p.x - HERO[0], (p.y - HERO[1]) * 1.1) > 218 && !(p.x < HERO[0] && Math.abs(p.y - HERO[1]) < 50));

/** A curled Puff whose light comes up from below; `k` 0 dim, 1 blazing. */
const Sit: React.FC<{ id: string; k: number; t: number; cheeky?: boolean; mood: Mood; wave?: number }> = ({ id, k, ...p }) => (
  <g>
    {k < 1 ? <PuffArt id={`${id}d`} state="dim" cheeks={0} {...p} /> : null}
    {k > 0.01 && k < 1 ? <defs><linearGradient id={`${id}q`} gradientUnits="userSpaceOnUse" x1="0" y1={150 - k * 340} x2="0" y2={230 - k * 340}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id={`${id}w`} maskUnits="userSpaceOnUse" x={-230} y={-230} width={460} height={460}><rect x={-230} y={-230} width={460} height={460} fill={`url(#${id}q)`} /></mask></defs> : null}
    {k > 0.01 ? <g mask={k < 1 ? `url(#${id}w)` : undefined}><PuffArt id={`${id}l`} state="lit" cheeks={0} {...p} /></g> : null}
  </g>
);

export type InsideTimes = { from: number; under: number; up: number; lit: number; go: number; top: number };
/** The height the light has reached at frame f: small is high. It waits under him, takes him, then runs. */
const frontAt = (f: number, t: InsideTimes) => 1330 - ramp(f, t.from, t.under, 0, 480) - ramp(f, t.up, t.lit, 0, 560) - ramp(f, t.go, t.top, 0, 2100);
export const Inside: React.FC<{ times: InsideTimes; cam: Cam; hero: { mood: Mood; wave: number; hop: number } }> = ({ times, cam, hero }) => {
  const s = useS(), { f } = s, front = frontAt(f, times), cry = s.at("a3_12");
  const top = cam.y - 640 / cam.z - 100, foot = cam.y + 640 / cam.z + 100;
  const since = (y: number) => { if (frontAt(f, times) > y) return -1; let a = times.from, b = f; while (b - a > 1) { const m = (a + b) >> 1; if (frontAt(m, times) <= y) b = m; else a = m; } return f - b; };
  const heroK = 1 - ramp(front, HERO[1] - 190, HERO[1] + 190);
  return (
    <g>
      <defs>
        <linearGradient id="INbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#211d56" /><stop offset="1" stopColor="#453c8e" /></linearGradient>
        <linearGradient id="INch" gradientUnits="userSpaceOnUse" x1="0" y1={front - 130} x2="0" y2={front + 260}><stop offset="0" stopColor="#5a4fb0" /><stop offset=".5" stopColor="#7f9df0" /><stop offset="1" stopColor="#8fc4ff" /></linearGradient>
        <linearGradient id="INgl" gradientUnits="userSpaceOnUse" x1="0" y1={front - 80} x2="0" y2={front + 260}><stop offset="0" stopColor="#7db8ff" stopOpacity="0" /><stop offset="1" stopColor="#7db8ff" stopOpacity=".8" /></linearGradient>
        <filter id="INb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="40" /></filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#INbg)" />
      <Layer cam={cam} depth={0.6}>{Array.from({ length: 40 }, (_, i) => { const r = 9 + rnd(i, 13) * 15; return <path key={i} transform={`translate(${-200 + rnd(i, 11) * 2500} ${-1400 + rnd(i, 12) * 2700})`} d={`M 0 ${-r * 2} C ${r * 0.4} ${-r} ${r} ${-r * 0.4} ${r} ${r * 0.2} A ${r} ${r} 0 1 1 ${-r} ${r * 0.2} C ${-r} ${-r * 0.4} ${-r * 0.4} ${-r} 0 ${-r * 2} Z`} fill="#9fb4ec" opacity={0.28} />; })}</Layer>
      <Layer cam={cam}>
        <path d={boltPath(CHANNEL, "x", 60)} fill="url(#INgl)" stroke="url(#INgl)" strokeWidth={110} filter="url(#INb)" />
        <path d={boltPath(CHANNEL, "x", 60)} fill="url(#INch)" stroke="#ffe7a6" strokeOpacity={0.85} strokeWidth={13} strokeLinejoin="round" />
        <radialGradient id="INhh"><stop offset=".3" stopColor="#ffffff" stopOpacity=".85" /><stop offset=".6" stopColor="#d6ecff" stopOpacity=".5" /><stop offset="1" stopColor="#a9d6ff" stopOpacity="0" /></radialGradient>
        <circle cx={HERO[0]} cy={HERO[1]} r={420 + Math.sin(f / 9) * 14} fill="url(#INhh)" opacity={heroK} />
        <g className="nohalo"><NoHalo />{CROWD.map((p, i) => {
          if (p.y < top || p.y > foot) return null;
          const n = since(p.y + p.r * 40 - 20), k = n < 0 ? 0 : Math.min(1, (n + 1) / 9), soon = front < p.y + 330;
          // his turn in the wave: up on his toes, hands high, then a happy sway. He never leaves his place.
          const jump = n < 0 ? 0 : Math.sin(Math.min(1, n / 20) * Math.PI), dx = Math.max(-1.5, Math.min(1.5, (HERO[0] - p.x) / 160)), dy = Math.max(-1.4, Math.min(1.4, (HERO[1] - p.y) / 160));
          const toHim = f > times.lit - 10 && f < times.go && Math.hypot(p.x - HERO[0], p.y - HERO[1]) < 520;
          const mood: Mood = k > 0 ? { look: toHim ? [dx, dy] : [0.2, -0.7], open: jump > 0.1 ? 0.35 + jump * 0.6 : toHim && f > cry ? 0.45 : 0, smile: 1.1, brow: 0.5, shut: jump < 0.1 && blink(f, i) } : { look: toHim ? [dx, dy] : [-0.3, 1.7], shut: !soon && p.r > 0.35 && !toHim, smile: 0.35, brow: soon ? 0.6 : undefined };
          return <g key={i} transform={`translate(${p.x} ${p.y - jump * 20}) scale(${p.s * (1 + jump * 0.16)})`}><Sit id={`in${i}`} k={k} t={i + f / 40 + Math.max(0, n) / 14} wave={k > 0 ? jump : 0} mood={mood} /></g>;
        })}</g>
        <g className="nohalo" transform={`translate(${HERO[0]} ${HERO[1] - hero.hop * 34}) scale(${1.5 * (1 + hero.hop * 0.1)})`}><Sit id="hero" k={heroK} cheeky t={f / 30 + Math.max(0, f - times.lit) / 14} wave={hero.wave} mood={hero.mood} /></g>
      </Layer>
    </g>
  );
};

/** One word, Boom's echo of it on the ring when she runs through him: 0..1 settling. */
export const shiver = (f: number, at: number) => (f < at || f > at + 50 ? 0 : Math.sin((f - at) / 2.4) * Math.exp(-(f - at) / 13));

/**
 * More sea at frame right. The lawn's sea stops at x 2720, which shows from the top
 * of the pole when the camera is far right. Give it to Garden as `inSky`, with PoleTop's camera.
 */
export const MoreSea: React.FC<{ cam: Cam }> = ({ cam }) => {
  // the camera PoleTop looks down on the garden with (`below` in sets.tsx)
  const z = 0.6 * (1 + (cam.z - 1) * 0.35), bg: Cam = { x: SPOT.pole - ((TIP[0] - cam.x) * cam.z) / z, y: 205 + (cam.y - 540) * 0.3, z };
  const d = SKY_DEPTH, k = 1 + (bg.z - 1) * d;
  return <g transform={`translate(${960 + (bg.x - 960) * d} ${540 + (bg.y - 540) * d}) scale(${1 / k}) translate(-960 -540)`}><g transform={layerTransform(bg, 0.5)}><rect x={2700} y={HORIZON} width={3500} height={900} fill="url(#Lsea)" /></g></g>;
};

// --- the footage, on a bedsheet ---------------------------------------------

const SHEET = { x: 560, y: 74, w: 860, h: 950 };
/** A white sheet pegged to a line; it drops open at `drop`, sways a little, and shows whatever is inside. */
export const Bedsheet: React.FC<React.PropsWithChildren<{ f: number; drop: number; glow?: number }>> = ({ f, drop, glow = 0, children }) => {
  const open = pop(f, drop, 30), sway = Math.sin(f / 31) * 0.35, b = 26;
  const hem = (i: number) => Math.sin(f / 17 + i * 1.3) * 5;
  const n = 6, w = SHEET.w + b * 2, h = SHEET.h + b * 2;
  const edge = Array.from({ length: n }, (_, i) => `q ${-w / n / 2} ${14 + hem(i)} ${-w / n} 0`).join(" ");
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: "990px 40px", transform: `rotate(${sway}deg)` }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        <path d="M -60 30 Q 990 74 1980 22" stroke="#e9e2f4" strokeWidth={7} fill="none" />
        <g transform={`translate(${SHEET.x - b} ${SHEET.y - b}) scale(1 ${Math.max(0.02, open)})`}>
          <path d={`M 0 0 H ${w} V ${h - 10} ${edge} Z`} fill="#0d0b20" opacity={0.35} transform="translate(12 16)" />
          <path d={`M 0 0 H ${w} V ${h - 10} ${edge} Z`} fill={glow > 0.02 ? "#ffffff" : "#f4effb"} />
          <path d={`M 6 6 V ${h - 14} M ${w - 6} 6 V ${h - 14}`} stroke="#cfc4e6" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        </g>
        {[0.04, 0.5, 0.96].map((k) => <g key={k} transform={`translate(${SHEET.x - b + w * k} ${SHEET.y - b - 4})`}><rect x={-9} y={-24} width={18} height={52} rx={6} fill="#e9b35d" /><rect x={-9} y={-4} width={18} height={6} fill="#b9803a" /></g>)}
      </svg>
      <div style={{ position: "absolute", left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, borderRadius: 10, overflow: "hidden", transformOrigin: "50% 0", transform: `scaleY(${Math.max(0.02, open)})` }}>{children}</div>
    </div>
  );
};

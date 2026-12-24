import React from "react";
import { CuteFace, type Mood } from "../../lib/cute/cast";
import { pop, ramp } from "../../lib/cute/stage";

// Falling asleep, for anybody in the cast. A blink is a curve and reads as a smile, so sleep is drawn
// as weight: a flat thick lid that hangs down at its outer end, two lashes, the mouth fallen open.

/**
 * A cast member's drawing with parts of it redrawn: `fn` gets every element and returns its
 * replacement, or undefined to leave it alone. Only for art that is a plain drawing (no hooks).
 */
export const redraw = (art: React.ReactElement, fn: (el: React.ReactElement) => React.ReactElement | undefined): React.ReactElement => {
  const walk = (n: React.ReactNode): React.ReactNode => React.Children.map(n, (c) => {
    if (!React.isValidElement(c)) return c;
    const el = c as React.ReactElement<{ children?: React.ReactNode }>, now = fn(el);
    return now ?? (el.props.children === undefined ? el : React.cloneElement(el, {}, walk(el.props.children)));
  });
  const root = typeof art.type === "function" ? (art.type as (p: unknown) => React.ReactElement)(art.props) : art;
  return <>{walk(root)}</>;
};

/** In 0..1 and out again, once every `period` frames: quicker in than out. */
export const breath = (f: number, period: number): number => { const t = (((f / period) % 1) + 1) % 1; return t < 0.42 ? ramp(t * 100, 0, 42) : 1 - ramp(t * 100, 48, 96); };

type Face = React.ComponentProps<typeof CuteFace>;
/** CuteFace on its way to sleep: `k` 0 wide awake, 0.5 half shut, 1 gone. `air` 0..1 is the breath. */
export const Asleep: React.FC<Face & { k: number; air?: number }> = ({ k, air = 0, ...p }) => {
  if (k < 0.03) return <CuteFace {...p} />;
  const { y = 0, gap, r, ink = "#2b2440", blush, mood = {}, mouth = 1 } = p, [lx, ly] = mood.look ?? [0, 0], up = 1 - k;
  const rx = r * 0.86, ry = r * 1.02, lid = r * (-0.92 + 1.24 * k), half = rx * Math.sqrt(Math.max(0, 1 - (lid / ry) ** 2)), w = r * 0.8 * mouth;
  return (
    <g transform={`translate(${lx * r * 0.45 * up} ${y + ly * r * 0.4 * up + k * r * 0.35})`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * gap} 0)`}>
          <ellipse cx={s * r * 1.05} cy={r * 1.45} rx={r * 0.85} ry={r * 0.52} fill={blush} opacity={0.6} />
          <g transform={`rotate(${s * 13 * k})`}>
            {k < 0.97 ? <path d={`M ${-half} ${lid} A ${rx} ${ry} 0 ${lid < 0 ? 1 : 0} 0 ${half} ${lid} Z`} fill={ink} /> : null}
            {k < 0.72 ? <circle cx={lx * r * 0.18 + r * 0.25} cy={r * 0.45} r={r * 0.17} fill="#fff" opacity={0.9} /> : null}
            {k < 0.34 ? <ellipse cx={lx * r * 0.18 - r * 0.22} cy={r * -0.15} rx={r * 0.27} ry={r * 0.22} fill="#fff" /> : null}
            <path d={`M ${-s * r * 0.92} ${lid} H ${s * r * 1.16}`} stroke={ink} strokeWidth={r * (0.24 + 0.24 * k)} strokeLinecap="round" />
            {k > 0.6 ? [[0.98, 0.42], [0.42, 0.2]].map(([x, d]) => <path key={x} d={`M ${s * r * x} ${lid} l ${s * r * d} ${r * 0.7}`} stroke={ink} strokeWidth={r * 0.24} strokeLinecap="round" />) : null}
          </g>
          {mood.brow !== undefined ? <path d={`M ${-r * 0.5} ${-r * (1.55 - 0.5 * k) - s * mood.brow * r * 0.3} q ${r * 0.5} ${-r * 0.28} ${r} 0`} fill="none" stroke={ink} strokeWidth={r * 0.2} strokeLinecap="round" /> : null}
        </g>
      ))}
      {mouth < 0.1 ? null : k > 0.75
        ? <ellipse cy={r * 1.5} rx={Math.max(r * 0.34, w * 0.36) * (1 - air * 0.12)} ry={r * (0.3 + air * 0.34)} fill="#7a2f45" stroke={ink} strokeWidth={r * 0.16} />
        : <path d={`M ${-w * 0.55} ${r * 1.05} Q 0 ${r * 1.12} ${w * 0.55} ${r * 1.05}`} fill="none" stroke={ink} strokeWidth={r * 0.2} strokeLinecap="round" />}
    </g>
  );
};
/** Anybody from the cast, falling asleep: <Sleeper k={..} air={..}><RockArt .../></Sleeper>. `big` draws a small face larger. */
export const Sleeper: React.FC<{ k: number; air?: number; big?: number; children: React.ReactElement }> = ({ k, air, big = 1, children }) =>
  redraw(children, (el) => { if (el.type !== CuteFace) return undefined; const p = el.props as Face; return <Asleep {...p} gap={p.gap * big} r={p.r * big} k={k} air={air} />; });
/** What an awake face does while it fights: brows right up. */
export const fighting = (m: Mood, k: number): Mood => (k > 0.05 && k < 0.95 ? { ...m, brow: 0.2 } : m);

/** One drawn Z, `s` tall, its middle at 0,0. */
export const Z: React.FC<{ s: number; color: string; edge: string }> = ({ s, color, edge }) => (
  <g transform={`scale(${s / 100})`} fill="none" strokeLinecap="round" strokeLinejoin="round">{[[edge, 46], [color, 26]].map(([c, w]) => <path key={c} d="M -34 -38 H 34 L -34 38 H 34" stroke={c as string} strokeWidth={w as number} />)}</g>
);
/** Zs floating up from x, y, from frame `from`; at `wake` they all pop. `s` is the size of a grown one. */
export const Zzz: React.FC<{ f: number; from: number; wake?: number; x: number; y: number; s: number; color: string; edge: string; every?: number; life?: number; rise?: number; drift?: number; n?: number }> = ({ f, from, wake = 1e9, x, y, s, color, edge, every = 26, life = 78, rise = 190, drift = 60, n = 99 }) => (
  <g>
    {Array.from({ length: Math.min(n, Math.max(0, Math.floor((Math.min(f, wake) - from) / every) + 1)) }, (_, i) => {
      const born = from + i * every, t = (Math.min(f, wake) - born) / life, gone = (f - wake) / 9;
      if (t <= 0 || t >= 1 || gone >= 1) return null;
      const grow = pop(f, born, 18) * (0.45 + 0.55 * Math.min(1, t * 1.8)), burst = Math.max(0, gone);
      return <g key={i} transform={`translate(${x + drift * t + Math.sin(t * 7 + i) * s * 0.22} ${y - rise * t}) rotate(${Math.sin(t * 6 + i * 2) * 11 - 6}) scale(${grow * (1 + burst * 0.7)})`} opacity={Math.min(1, (1 - t) * 4) * (1 - burst)}><Z s={s} color={color} edge={edge} /></g>;
    })}
  </g>
);
/** A snore bubble at 0,0, as big as the breath. */
export const Snore: React.FC<{ r: number; air: number }> = ({ r, air }) => { const q = r * (0.25 + 0.75 * air); return <g transform={`translate(${q * 0.8} ${q * 0.35})`}><circle r={q} fill="#d9f4ff" opacity={0.62} /><circle r={q} fill="none" stroke="#fff" strokeWidth={r * 0.1} opacity={0.9} /><ellipse cx={-q * 0.36} cy={-q * 0.4} rx={q * 0.2} ry={q * 0.13} transform="rotate(-40)" fill="#fff" /></g>; };

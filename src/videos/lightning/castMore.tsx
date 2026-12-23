import React from "react";
import { CuteFace, Soft, type Light, type Mood } from "../../lib/cute/cast";

// Boom and Ember in the ep 7 look. Boom's body is the physics, as in ep 6: distance sets both his
// size and his softness, and he walks at one pace. What is new is that he looks like a SOUND: a
// rumble runs round his edge, and what follows him is his own shape again, twice, fainter (echoes).

type P = [number, number];
/** A smooth closed curve through points. */
const closed = (p: P[]) => { const n = p.length, m = (a: P, b: P) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; return `M ${m(p[n - 1], p[0])} ` + p.map((q, i) => `Q ${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m(q, p[(i + 1) % n])}`).join(" ") + " Z"; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (k: number) => Math.min(1, Math.max(0, k));

/** Steps a second. One pace, always. */
export const BOOM_HZ = 1.5;
export const boomSize = (distance: number) => { const d = clamp(distance); return mix(0.62, 1.9, d * d * (3 - 2 * d)); };
const BOOM = { body: "#a08fc6", far: "#b7a9d6", foot: "#6c5b93", echo: "#cbbdec", line: "#5b4a86" };

/** Angle from straight up, -PI..PI, for things that sit evenly on top of a body. */
const fromTop = (a: number) => { let u = a + Math.PI / 2; if (u > Math.PI) u -= Math.PI * 2; return u; };
/** Three soft lobes on top, the middle one a little higher. */
const lobes = (a: number) => { const u = fromTop(a), w = 0.95; return Math.abs(u) > w * 1.5 ? 0 : Math.pow(Math.abs(Math.cos((u / w) * Math.PI)), 0.7) * Math.cos((u / (w * 1.5)) * (Math.PI / 2)); };
/** A: round and a little wide at the hips, with a small wave running round his edge. */
const rumble = (r: number, t: number, amp: number) => closed(Array.from({ length: 84 }, (_, i): P => {
  const a = (i / 84) * Math.PI * 2, low = Math.max(0, Math.sin(a));
  const k = r * (1 + amp * Math.sin(a * 13 - t * 7) * (0.62 + 0.38 * Math.sin(a * 2 + t)));
  return [Math.cos(a) * k * (1.02 + 0.1 * low), Math.sin(a) * k * (0.95 - 0.05 * low)];
}));
/** B: smooth, a little wide at the hips. His rings do the talking. */
const round = (r: number) => closed(Array.from({ length: 60 }, (_, i): P => { const a = (i / 60) * Math.PI * 2, low = Math.max(0, Math.sin(a)); return [Math.cos(a) * r * (1.02 + 0.1 * low), Math.sin(a) * r * (0.95 - 0.05 * low)]; }));

export type BoomLook = { id: string; light: Light; mood?: Mood; t?: number; /** 0 at the flash: plum-sized, crisp. 1 nine counts off: huge, soft. */ distance?: number; /** Which way he travels: 1 right, -1 left. */ heading?: 1 | -1; walking?: number; /** 0..1, how hushed: the rumble and the echoes stop when he is listening. */ hush?: number; /** 1 = the first instant, a ring with a face. */ newborn?: number; shape?: "rumble" | "rings" | "both"; /** 0..1, how loud he is right now (his mouth): the louder, the wavier. */ voice?: number };
export const BoomArt: React.FC<BoomLook> = ({ id, light, mood = {}, t = 0, distance = 0, heading = 1, walking = 0, hush = 0, newborn = 0, shape = "both", voice = 0 }) => {
  const d = clamp(distance), g = boomSize(d), n = clamp(newborn), loud = 1 - hush;
  const R = 120, step = t * BOOM_HZ * Math.PI * 2, bob = walking * Math.abs(Math.sin(step)) * 8;
  const both = shape === "both", ringy = shape !== "rumble";
  // both (Mike, 2026-12-23): rings of sound, and every edge is a sound wave. Loud is wavy, quiet is smooth.
  const wave = both ? (0.012 + 0.05 * clamp(voice)) * loud : 0;
  const body = shape === "rings" ? (r: number, _t: number, _a: number) => round(r) : rumble, amp = both ? wave : (0.034 + 0.01 * d) * loud;
  const col = d > 0.5 ? BOOM.far : BOOM.body, soft = d * 13;
  const lift = (k: number) => walking * Math.max(0, Math.sin(step + k)) * 14;
  // echoes: his own outline again behind him, wider apart the further he has come
  const echo = (k: number) => { const gap = (0.26 + 0.2 * d) * k * loud, br = 1 + 0.02 * Math.sin(t * 3 - k); return { x: -heading * R * gap, s: (1 + (0.1 + 0.08 * d) * k * (0.35 + 0.65 * loud)) * br, o: (0.62 - 0.2 * k) * (0.35 + 0.65 * loud) }; };
  return (
    <g transform={`scale(${g})`}>
      <defs>
        <filter id={`${id}f`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={soft} /></filter>
        <filter id={`${id}e`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={1.5 + soft * 0.7} /></filter>
        <radialGradient id={`${id}g`}><stop offset=".45" stopColor={col} stopOpacity={0.55} /><stop offset="1" stopColor={col} stopOpacity="0" /></radialGradient>
      </defs>
      <g opacity={1 - n}>
        {d > 0.2 ? <circle r={R * 1.75} fill={`url(#${id}g)`} opacity={d} /> : null}
        {ringy ? [3, 2, 1].map((k) => { const u = (t * 0.5 + 1) % 1, gap = (0.17 + 0.13 * d) * (0.55 + 0.45 * loud), rr = R * (1 + gap * (both ? 1 + 0.35 * clamp(voice) : 1) * (k - 0.35 + 0.35 * u * loud)), back = -heading * R * gap * 0.62 * k * loud; return <path key={k} d={both ? rumble(rr, t - k * 0.3, wave * (1 + 0.45 * k)) : round(rr)} transform={`translate(${back} ${-bob * (1 - k * 0.2)})`} fill={BOOM.body} fillOpacity={0.3 - k * 0.03} stroke={BOOM.echo} strokeWidth={6.5 - k} strokeOpacity={0.95 - k * 0.2} filter={`url(#${id}e)`} />; }) : [2, 1].map((k) => { const e = echo(k); return <path key={k} d={body(R, t - k * 0.35, amp * 1.5)} transform={`translate(${e.x} ${-bob * 0.6}) scale(${e.s})`} fill={BOOM.echo} fillOpacity={0.2} stroke={BOOM.echo} strokeWidth={7} opacity={e.o} filter={`url(#${id}e)`} />; })}
        {[-1, 1].map((k) => <ellipse key={k} cx={k * R * 0.42} cy={R * 0.95 - lift(k > 0 ? 0 : Math.PI)} rx={R * 0.25} ry={R * 0.15} fill={BOOM.foot} opacity={1 - 0.45 * d} />)}
        <g transform={`translate(0 ${-bob})`}>
          {d > 0.15 ? <path d={body(R * 1.05, t, amp)} fill={col} filter={`url(#${id}f)`} opacity={0.9} /> : null}
          <g opacity={1 - 0.18 * d}>
            <Soft id={id} size={R} light={{ ...light, k: (light.k ?? 1) * (1 - 0.55 * d) }} fill={col} d={body(R * (1 - 0.05 * d), t, amp)}>
              <ellipse cy={R * 0.56} rx={R * 0.66} ry={R * 0.36} fill="#d3c8ec" opacity={0.55} />
              <ellipse cx={-R * 0.52} cy={-R * 0.55} rx={R * 0.2} ry={R * 0.1} transform={`rotate(-34 ${-R * 0.52} ${-R * 0.55})`} fill="#fff" opacity={0.6} />
            </Soft>
            {d < 0.45 ? <path d={body(R, t, amp)} fill="none" stroke={BOOM.line} strokeWidth={5} opacity={0.75 * (1 - d / 0.45)} /> : null}
          </g>
          <CuteFace y={-6} gap={44} r={18} blush="#f08fb4" ink="#33264f" mood={{ brow: 0.15, ...mood }} mouth={1.75} />
        </g>
      </g>
      {/* the first instant: the air has just jumped outwards, and the jump has a face */}
      {n > 0 ? (
        <g opacity={n}>
          {Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2 + 0.2, w = 0.19; const q = (r: number, x: number) => `${(Math.cos(a + x) * r).toFixed(1)} ${(Math.sin(a + x) * r).toFixed(1)}`; const r1 = R * (1.2 + (i % 2) * 0.1); return <g key={i} fill="none" stroke="#fff" strokeLinecap="round"><path d={`M ${q(r1, -w)} Q ${q(r1 * 1.16, 0)} ${q(r1, w)}`} strokeWidth={11} opacity={0.95} /><path d={`M ${q(r1 * 1.26, -w * 0.6)} Q ${q(r1 * 1.4, 0)} ${q(r1 * 1.26, w * 0.6)}`} strokeWidth={7} opacity={0.6} /></g>; })}
          <circle r={R * 0.93} fill="none" stroke="#efe8ff" strokeWidth={34} opacity={0.35} filter={`url(#${id}e)`} />
          <path d={rumble(R * 0.88, t, 0.05)} fill="#cdbff0" fillOpacity={0.75} stroke="#fff" strokeWidth={13} />
          <CuteFace y={-4} gap={36} r={17} blush="#f08fb4" ink="#33264f" mood={{ open: 0.35, brow: 0.9, look: [0, -0.2], ...mood }} mouth={0.75} />
        </g>
      ) : null}
    </g>
  );
};

/** Ember's outline: a squarish blob, three soft molten lobes for a crown, never a point. */
const emberD = (r: number, t: number) => closed(Array.from({ length: 72 }, (_, i): P => {
  const a = (i / 72) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  const sq = 1 / Math.pow(Math.pow(Math.abs(c), 2.7) + Math.pow(Math.abs(s), 2.7), 1 / 2.7), up = Math.pow(Math.max(0, -s), 3);
  const crown = 0.2 * lobes(a + Math.sin(t * 2) * 0.03) - 0.1 * up;
  return [c * r * sq * (1 - 0.07 * up + 0.03 * Math.max(0, s)), s * r * sq * (1 + crown)];
}));
/** Ember, lava, radius 100. `crust` 0..1 is the dark skin on her outside; `glow` her heat. */
export const EmberArt: React.FC<{ id: string; light: Light; mood?: Mood; t?: number; crust?: number; glow?: number }> = ({ id, light, mood = {}, t = 0, crust = 0.35, glow = 1 }) => {
  const d = emberD(100, t);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`}><stop offset=".3" stopColor="#ffb14a" stopOpacity=".75" /><stop offset="1" stopColor="#ff7a3a" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}i`} cx=".5" cy=".62" r=".62"><stop offset="0" stopColor="#ffd45c" /><stop offset=".55" stopColor="#ff9a3c" /><stop offset="1" stopColor="#f26a35" /></radialGradient>
      </defs>
      <circle r={190} fill={`url(#${id}g)`} opacity={glow * (0.85 + 0.15 * Math.sin(t * 3))} />
      <Soft id={id} size={100} light={{ ...light, k: 0.35 }} fill={`url(#${id}i)`} d={d}>
        <ellipse cx={-34} cy={-66} rx={34} ry={13} transform="rotate(-10 -34 -66)" fill="#ffeaa6" opacity={0.8} /><ellipse cx={18} cy={-74} rx={10} ry={6} fill="#ffeaa6" opacity={0.7} />
      </Soft>
      <path d={d} fill="none" stroke="#7c3040" strokeWidth={5 + crust * 14} strokeLinejoin="round" opacity={0.9} />
      {[0, 1, 2].map((i) => { const k = (t * 0.45 + i / 3) % 1; return <circle key={i} cx={(i - 1) * 46 + Math.sin(k * 6 + i) * 8} cy={-128 - k * 66} r={9 * (1 - k * 0.6)} fill="#ffc45e" opacity={0.8 * (1 - k) * glow} />; })}
      <CuteFace y={10} gap={41} r={20} blush="#ff5f5f" ink="#4a1c2a" mood={{ brow: -0.55, ...mood }} mouth={1.5} />
    </g>
  );
};

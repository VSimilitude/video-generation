import React, { createContext, useContext, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Bubble } from "../../lib/cute/stage";
import { NARRATION } from "./narrationManifest";
import { MOUTHS, WORDS } from "./mouths";

// Scene timing from the voice: a scene is a list of lines and silences; every
// frame number a scene uses comes from here (`s.at("a1_03_drip")`), so a
// re-recorded line moves everything that hangs off it.
export const FPS = 30;
/** A line key, or [seconds of silence]. Lines are followed by 0.3 s. */
export type Item = string | [number];
export type SceneDef = { id: string; items: Item[]; Comp: React.FC; /** Frames inside the scene where the picture cuts: they dissolve too. */ cuts?: (at: (k: string) => number, end: (k: string) => number) => number[]; /** Sound effects: [frame, public/sfx name, volume]. */ sfx?: (at: (k: string) => number, end: (k: string) => number) => [number, string, number][] };
export type Placed = { id: string; from: number; dur: number; lines: { key: string; speaker: string; from: number; dur: number; lead: number }[]; cuts: number[]; sfx: [number, string, number][]; Comp: React.FC };

export const textOf = (key: string): string => WORDS[key];

export function place(defs: SceneDef[]): { scenes: Placed[]; total: number } {
  let from = 0;
  const scenes = defs.map((d) => {
    let t = 0;
    const lines: Placed["lines"] = [];
    for (const it of d.items) {
      if (typeof it !== "string") { t += Math.round(it[0] * FPS); continue; }
      const clip = NARRATION[it];
      if (!clip) throw new Error(`moon: no clip for ${it}`);
      // time the voice, not the file: engines pad clips with silence at both ends
      const env = MOUTHS[it], lead = Math.max(0, env.search(/[1-9]/) - 3), tail = env.match(/0*$/)![0].length;
      const dur = Math.max(6, Math.ceil(clip.durationSeconds * FPS) - lead - Math.max(0, tail - 3));
      lines.push({ key: it, speaker: it.split("_")[2], from: t, dur, lead });
      t += dur + 9;
    }
    const line = (k: string) => { const l = lines.find((x) => x.key.startsWith(k)); if (!l) throw new Error(`${d.id}: no line ${k}`); return l; };
    const at = (k: string) => line(k).from, end = (k: string) => line(k).from + line(k).dur;
    const cuts = (d.cuts?.(at, end) ?? []).map(Math.ceil), sfx = d.sfx?.(at, end) ?? [];
    const s = { id: d.id, from, dur: t, lines, cuts, sfx, Comp: d.Comp };
    from += t;
    return s;
  });
  return { scenes, total: from };
}

/** Evens out the engines (measured, LUFS): everyone near -24, Sunny a little over. The publish step sets the final level. */
const LEVEL: Record<string, number> = { narrator: 0.87, sunny: 0.62, moon: 1, drip: 0.8, cloudia: 0.95, rock: 0.78 };

const Ctx = createContext<Placed | null>(null);
export type S = {
  f: number; dur: number;
  at: (key: string) => number; end: (key: string) => number;
  /** Mouth openness of a speaker right now, from the recording itself. */
  mouth: (speaker: string) => number;
  talking: (speaker: string) => boolean;
  lines: Placed["lines"];
};
export function useS(): S {
  const f = useCurrentFrame();
  const p = useContext(Ctx)!;
  const find = (k: string) => { const l = p.lines.find((x) => x.key.startsWith(k)); if (!l) throw new Error(`${p.id}: no line ${k}`); return l; };
  const now = (sp: string) => p.lines.find((l) => l.speaker === sp && f >= l.from && f < l.from + l.dur);
  return {
    f, dur: p.dur, lines: p.lines,
    at: (k) => find(k).from, end: (k) => find(k).from + find(k).dur,
    talking: (sp) => !!now(sp),
    mouth: (sp) => { const l = now(sp); if (!l) return 0; const d = Number(MOUTHS[l.key]?.[f - l.from + l.lead] ?? 0) / 9; return d < 0.12 ? 0 : 0.12 + d * 0.78; },
  };
}

export type Anchor = { x: number; y: number; tx: number; ty: number; max?: number; size?: number };
/** Bubbles for every character line of the scene, placed by speaker (or by line). */
export const Says: React.FC<{ by: Record<string, Anchor> }> = ({ by }) => {
  const s = useS();
  return <>{s.lines.map((l) => {
    const a = by[l.key.split("_").slice(0, 2).join("_")] ?? by[l.speaker];
    return l.speaker === "narrator" || !a ? null : <Bubble key={l.key} text={textOf(l.key)} {...a} from={l.from} to={l.from + l.dur + 12} />;
  })}</>;
};

/** How long one picture takes to melt into the next. */
const DISSOLVE = 20;
/**
 * Two drawings on screen at once share element ids, and the browser would give
 * both the first one's gradients. This renames the ids inside one of them.
 */
const Scoped: React.FC<React.PropsWithChildren<{ opacity: number }>> = ({ opacity, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const P = "out-";
    ref.current?.querySelectorAll("*").forEach((el) => {
      if (el.id && !el.id.startsWith(P)) el.id = P + el.id;
      for (const a of ["fill", "stroke", "filter", "mask", "clip-path"]) {
        const v = el.getAttribute(a);
        if (v?.startsWith("url(#") && !v.startsWith(`url(#${P}`)) el.setAttribute(a, v.replace("url(#", `url(#${P}`));
      }
    });
  });
  return <AbsoluteFill ref={ref} style={{ opacity }}>{children}</AbsoluteFill>;
};
/**
 * The outgoing picture, held still on top and fading away. The inner Sequence
 * keeps the frozen frame inside the film: Remotion silently clamps a Freeze that
 * lands past the last frame, which showed the wrong moment in the final scene.
 */
const Melt: React.FC<{ p: Placed; at: number }> = ({ p, at }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, (f + 1) / (DISSOLVE + 1));
  return <Scoped opacity={1 - t * t * (3 - 2 * t)}><Sequence from={-at} layout="none"><Freeze frame={at}><Ctx.Provider value={p}><p.Comp /></Ctx.Provider></Freeze></Sequence></Scoped>;
};

export const Film: React.FC<{ scenes: Placed[] }> = ({ scenes }) => (
  <AbsoluteFill style={{ background: "#1b1a45" }}>
    {scenes.map((p) => (
      <Sequence key={p.id} from={p.from} durationInFrames={p.dur} name={p.id}>
        <Ctx.Provider value={p}><p.Comp /></Ctx.Provider>
        {p.lines.map((l) => <Sequence key={l.key} from={l.from} durationInFrames={l.dur + 6}><Audio volume={LEVEL[l.speaker] ?? 1} startFrom={l.lead} src={staticFile(NARRATION[l.key].file)} /></Sequence>)}
        {p.sfx.map(([at, name, v]) => <Sequence key={name + at} from={at}><Audio volume={v} src={staticFile(`sfx/${name}.mp3`)} /></Sequence>)}
      </Sequence>
    ))}
    {scenes.flatMap((p, i) => [...p.cuts, ...(i < scenes.length - 1 ? [p.dur] : [])].map((c) => (
      <Sequence key={`${p.id}-${c}`} from={p.from + c} durationInFrames={DISSOLVE} name={`melt ${p.id}`}><Melt p={p} at={c - 1} /></Sequence>
    )))}
    <Ends total={scenes[scenes.length - 1].from + scenes[scenes.length - 1].dur} />
  </AbsoluteFill>
);
/** Up from night at the start, back into it at the end. */
const Ends: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  const o = Math.max(1 - f / 24, (f - (total - 26)) / 24, 0);
  return o > 0 ? <AbsoluteFill style={{ background: "#1b1a45", opacity: Math.min(1, o) }} /> : null;
};

import React, { createContext, useContext, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame } from "remotion";
import type { NarrationClip } from "../narration";
import { Bubble } from "./stage";

// Scene timing from the voice: a scene is a list of lines and silences; every
// frame number a scene uses comes from here (`s.at("a1_03_drip")`), so a
// re-recorded line moves everything that hangs off it.
//
// An episode binds its own recording once, in its engine.tsx:
//   export const { place, textOf } = voiceOf({ name, narration, mouths, words, levels });
// and re-exports the rest from here.
export const FPS = 30;
/** An episode's recording: the generated manifest and mouths, and how loud each speaker plays (1 if not listed). */
export type Voice = { name: string; narration: Record<string, NarrationClip>; mouths: Record<string, string>; words: Record<string, string>; /** By speaker, or by line key for one that must be quieter. */ levels: Record<string, number> };
/** A line key, or [seconds of silence]. Lines are followed by 0.3 s; [-0.3] takes that away. */
export type Item = string | [number];
type Look = (k: string) => number;
export type SceneDef = {
  id: string; items: Item[]; Comp: React.FC;
  /** Named frames of the scene, so picture, cuts and sound share one number: `s.beat("touch")`. */
  beats?: (at: Look, end: Look) => Record<string, number>;
  /** Frames inside the scene where the picture cuts: they dissolve too. */
  cuts?: (at: Look, end: Look, beat: Look) => number[];
  /** Sound effects: [frame, public/sfx name, volume]. */
  sfx?: (at: Look, end: Look, beat: Look) => [number, string, number][];
};
export type Placed = { id: string; from: number; dur: number; lines: { key: string; speaker: string; from: number; dur: number; lead: number }[]; beats: Record<string, number>; cuts: number[]; sfx: [number, string, number][]; Comp: React.FC; voice: Voice };

const placeWith = (voice: Voice, defs: SceneDef[]): { scenes: Placed[]; total: number } => {
  let from = 0;
  const scenes = defs.map((d) => {
    let t = 0;
    const lines: Placed["lines"] = [];
    for (const it of d.items) {
      if (typeof it !== "string") { t += Math.round(it[0] * FPS); continue; }
      const clip = voice.narration[it];
      if (!clip) throw new Error(`${voice.name}: no clip for ${it}`);
      // time the voice, not the file: engines pad clips with silence at both ends
      const env = voice.mouths[it], lead = Math.max(0, env.search(/[1-9]/) - 3), tail = env.match(/0*$/)![0].length;
      const dur = Math.max(6, Math.ceil(clip.durationSeconds * FPS) - lead - Math.max(0, tail - 3));
      lines.push({ key: it, speaker: it.split("_")[2], from: t, dur, lead });
      t += dur + 9;
    }
    const line = (k: string) => { const l = lines.find((x) => x.key.startsWith(k)); if (!l) throw new Error(`${d.id}: no line ${k}`); return l; };
    const at = (k: string) => line(k).from, end = (k: string) => line(k).from + line(k).dur;
    const beats = d.beats?.(at, end) ?? {}, beat = (k: string) => beatOf(d.id, beats, k);
    const cuts = (d.cuts?.(at, end, beat) ?? []).map(Math.ceil), sfx = d.sfx?.(at, end, beat) ?? [];
    const s = { id: d.id, from, dur: t, lines, beats, cuts, sfx, Comp: d.Comp, voice };
    from += t;
    return s;
  });
  return { scenes, total: from };
};
const beatOf = (id: string, beats: Record<string, number>, k: string): number => { if (beats[k] === undefined) throw new Error(`${id}: no beat ${k}`); return beats[k]; };
/** Binds one episode's recording to the timing. */
export const voiceOf = (voice: Voice) => ({
  place: (defs: SceneDef[]) => placeWith(voice, defs),
  textOf: (key: string): string => voice.words[key],
});

/**
 * A sound of the whole film, in film frames, so it may cross from one scene into the next. It gets out of the
 * way by itself whenever somebody speaks. With `loop` it goes round for as long as it lasts, without a seam.
 */
export type Bed = {
  /** public/sfx name. */
  src: string;
  from: number; to: number;
  /** Loudness, or [film frame, loudness] points with straight lines between them. Never above 1: the renderer takes 98 steps at most. */
  level: number | [number, number][];
  /** Frames of fade at either end. */
  in?: number; out?: number;
  /** Frames of one time round. The file is LAP frames longer: its last second is its first one again. */
  loop?: number;
  /** Frames of the file to leave out at its start: for a sound that has to end on a certain frame. */
  skip?: number;
  /** How far down it goes under speech, in dB. */
  duck?: number;
  /** Frames it takes to get there. Loudness moves in steps of a frame, so a pure tone wants a slow one or it ticks. */
  ramp?: number;
};
const DUCK = 8, DUCK_RAMP = 6, LAP = FPS;
/** Everything that is spoken, as stretches of film. A breath between two lines is not worth coming up for. */
export const speechOf = (scenes: Placed[]): [number, number][] => {
  const out: [number, number][] = [];
  for (const [a, b] of scenes.flatMap((s) => s.lines.map((l): [number, number] => [s.from + l.from, s.from + l.from + l.dur])).sort((x, y) => x[0] - y[0])) {
    const last = out[out.length - 1];
    if (last && a - last[1] < 24) last[1] = Math.max(last[1], b); else out.push([a, b]);
  }
  return out;
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** How loud a bed is at film frame `f`: its own level, its fades, and room for the voices. */
export const bedGain = (b: Bed, f: number, speech: [number, number][]): number => {
  let level = typeof b.level === "number" ? b.level : b.level[b.level.length - 1][1];
  if (typeof b.level !== "number") {
    const i = b.level.findIndex(([at]) => f < at);
    if (i === 0) level = b.level[0][1];
    else if (i > 0) { const [[a, u], [c, v]] = [b.level[i - 1], b.level[i]]; level = u + ((v - u) * (f - a)) / (c - a); }
  }
  const r = b.ramp ?? DUCK_RAMP;
  const under = speech.reduce((k, [a, c]) => Math.max(k, Math.min(clamp01((f - a + r) / r), clamp01((c + r - f) / r))), 0);
  const fade = Math.min(b.in ? clamp01((f - b.from + 0.5) / b.in) : 1, b.out ? clamp01((b.to - f - 0.5) / b.out) : 1);
  return level * fade * Math.pow(10, (-(b.duck ?? DUCK) * under) / 20);
};
/** One bed: laid end to end, each time round melting into the next over the second they share. */
const BedAudio: React.FC<{ bed: Bed; speech: [number, number][] }> = ({ bed, speech }) => {
  if (typeof bed.level === "number" ? bed.level > 1 : bed.level.some(([, v]) => v > 1)) throw new Error(`${bed.src}: a level above 1 breaks the render; make the file louder`);
  const { loop, from, to } = bed, src = staticFile(`sfx/${bed.src}.mp3`);
  return <>{Array.from({ length: loop ? Math.ceil((to - from) / loop) : 1 }, (_, i) => {
    const at = from + i * (loop ?? 0), dur = loop ? Math.min(loop + LAP, to - at) : to - at;
    const lap = (f: number) => (loop ? (i ? clamp01((f + 0.5) / LAP) : 1) * clamp01(1 - (f - loop + 0.5) / LAP) : 1);
    return <Sequence key={i} from={at} durationInFrames={dur} name={bed.src} layout="none"><Audio volume={(f) => bedGain(bed, at + f, speech) * lap(f)} startFrom={bed.skip} src={src} /></Sequence>;
  })}</>;
};

const Ctx = createContext<Placed | null>(null);
export type S = {
  f: number; dur: number;
  at: (key: string) => number; end: (key: string) => number;
  /** A named frame of this scene, from its definition. */
  beat: (name: string) => number;
  /** Where the picture cuts inside this scene. */
  cuts: number[];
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
    beat: (k) => beatOf(p.id, p.beats, k), cuts: p.cuts,
    talking: (sp) => !!now(sp),
    mouth: (sp) => { const l = now(sp); if (!l) return 0; const d = Number(p.voice.mouths[l.key]?.[f - l.from + l.lead] ?? 0) / 9; return d < 0.12 ? 0 : 0.12 + d * 0.78; },
  };
}

export type Anchor = { x: number; y: number; tx: number; ty: number; max?: number; size?: number };
/** Bubbles for every character line of the scene, placed by speaker (or by line). Several anchors: the same words from several mouths at once. */
export const Says: React.FC<{ by: Record<string, Anchor | Anchor[]> }> = ({ by }) => {
  const s = useS(), { words } = useContext(Ctx)!.voice;
  return <>{s.lines.map((l) => {
    const a = by[l.key.split("_").slice(0, 2).join("_")] ?? by[l.speaker];
    return l.speaker === "narrator" || !a ? null : (Array.isArray(a) ? a : [a]).map((one, i) => <Bubble key={l.key + i} text={words[l.key]} {...one} from={l.from} to={l.from + l.dur + 12} />);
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

export const Film: React.FC<{ scenes: Placed[]; /** Sounds of the whole film, under and between the scenes' own. */ beds?: Bed[] }> = ({ scenes, beds }) => (
  <AbsoluteFill style={{ background: "#1b1a45" }}>
    {scenes.map((p) => (
      <Sequence key={p.id} from={p.from} durationInFrames={p.dur} name={p.id}>
        <Ctx.Provider value={p}><p.Comp /></Ctx.Provider>
        {p.lines.map((l) => <Sequence key={l.key} from={l.from} durationInFrames={l.dur + 6}><Audio volume={p.voice.levels[l.key] ?? p.voice.levels[l.speaker] ?? 1} startFrom={l.lead} src={staticFile(p.voice.narration[l.key].file)} /></Sequence>)}
        {p.sfx.map(([at, name, v]) => <Sequence key={name + at} from={at}><Audio volume={v} src={staticFile(`sfx/${name}.mp3`)} /></Sequence>)}
      </Sequence>
    ))}
    {scenes.flatMap((p, i) => [...p.cuts, ...(i < scenes.length - 1 ? [p.dur] : [])].map((c) => (
      <Sequence key={`${p.id}-${c}`} from={p.from + c} durationInFrames={DISSOLVE} name={`melt ${p.id}`}><Melt p={p} at={c - 1} /></Sequence>
    )))}
    {beds ? <Beds beds={beds} scenes={scenes} /> : null}
    <Ends total={scenes[scenes.length - 1].from + scenes[scenes.length - 1].dur} />
  </AbsoluteFill>
);
const Beds: React.FC<{ beds: Bed[]; scenes: Placed[] }> = ({ beds, scenes }) => {
  const speech = React.useMemo(() => speechOf(scenes), [scenes]);
  return <>{beds.map((b, i) => <BedAudio key={`${b.src}-${b.from}-${i}`} bed={b} speech={speech} />)}</>;
};
/** Up from night at the start, back into it at the end. */
const Ends: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  const o = Math.max(1 - f / 24, (f - (total - 26)) / 24, 0);
  return o > 0 ? <AbsoluteFill style={{ background: "#1b1a45", opacity: Math.min(1, o) }} /> : null;
};

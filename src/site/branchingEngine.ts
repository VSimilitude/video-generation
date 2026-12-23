// The branching player's decision logic, kept pure and DOM-free.
//
// BranchingPlayer.tsx owns the Player, the React state and the overlay; this
// file owns the one question that actually defines the format: "playback is at
// frame N of segment S — what now?". Pure in, pure out, so it can be reasoned
// about (and tested) without a browser, a Player instance or a composition.

import type { BranchNext, BranchSegment, BranchingSpec } from "./registry";

/**
 * How close to a segment's last frame counts as "reached the end".
 *
 * `frameupdate` fires per rendered frame and a busy phone can skip one, so
 * waiting for the exact last frame would miss the seam and run the viewer past
 * it into the next segment's frames. Segments are authored to tolerate ±2
 * frames at the seam (they end on a held beat), so firing 2 frames early is
 * free — and firing early is the only failure direction that stays invisible.
 */
export const SEAM_TOLERANCE = 2;

export type SeamAction =
  /** Nothing to do: still inside the segment. */
  | { kind: "wait" }
  /** Pause and put the choice card up over this segment's held frames. */
  | { kind: "choice"; segmentId: string }
  /** Merge/branch: keep playing, from `frame`, now inside `segmentId`. */
  | { kind: "seek"; segmentId: string; frame: number }
  /** The next segment is adjacent — just take ownership of it. */
  | { kind: "advance"; segmentId: string }
  /** Pause and show the end card. */
  | { kind: "end" };

/** The segment a frame falls inside; the nearest earlier one if it falls in a gap. */
export function segmentAtFrame(
  segments: BranchSegment[],
  frame: number,
): BranchSegment | null {
  let fallback: BranchSegment | null = segments[0] ?? null;
  for (const segment of segments) {
    if (frame >= segment.from && frame < segment.from + segment.durationInFrames) {
      return segment;
    }
    if (segment.from <= frame) fallback = segment;
  }
  return fallback;
}

/** The frame a choice segment is parked on while its card is up. */
export function choiceHoldFrame(segment: BranchSegment): number {
  return segment.from + segment.durationInFrames - SEAM_TOLERANCE;
}

/**
 * What the player should do, given where playback is and which segment it
 * believes it is playing. Everything that is not "the current segment just
 * ended" answers `wait`.
 */
export function seamAction(
  segments: BranchSegment[],
  currentSegmentId: string,
  frame: number,
): SeamAction {
  const index = segments.findIndex((s) => s.id === currentSegmentId);
  const segment = index < 0 ? undefined : segments[index];
  if (!segment) return { kind: "wait" };
  if (frame < choiceHoldFrame(segment)) return { kind: "wait" };

  const next = segment.next;
  if (next.kind === "choice") {
    return { kind: "choice", segmentId: segment.id };
  }
  if (next.kind === "jump") {
    const target = segments.find((s) => s.id === next.to);
    // A dangling merge target is an authoring bug. Stopping is better than
    // looping this branch's last two frames forever.
    if (!target) return { kind: "end" };
    return { kind: "seek", segmentId: target.id, frame: target.from };
  }
  if (next.kind === "continue") {
    const following = segments[index + 1];
    if (!following) return { kind: "end" };
    return { kind: "advance", segmentId: following.id };
  }
  return { kind: "end" };
}

/**
 * Where "back/forward N seconds" lands, measured along the story being watched
 * rather than the composition's timeline (where the branches sit end to end).
 *
 * Forward follows jumps and continues, and stops on the hold frame of the next
 * choice or of the ending, so the card there comes up. Back retraces the route
 * `path` took; choices skipped back over are dropped from the returned path,
 * because they are about to be asked again. If the viewer scrubbed somewhere
 * `path` does not lead, back stops at the start of the current segment.
 */
export function skipTarget(
  spec: BranchingSpec,
  path: Record<string, string>,
  currentSegmentId: string,
  frame: number,
  delta: number,
): { segmentId: string; frame: number; path: Record<string, string> } | null {
  const segments = spec.segments;
  const byId = new Map(segments.map((segment) => [segment.id, segment]));
  const current = byId.get(currentSegmentId);
  if (!current) return null;
  const following = (segment: BranchSegment): BranchSegment | undefined => {
    const next = segment.next;
    if (next.kind === "jump") return byId.get(next.to);
    if (next.kind === "continue") return segments[segments.indexOf(segment) + 1];
    return undefined;
  };

  if (delta >= 0) {
    let segment = current;
    let offset = frame - segment.from + delta;
    const seen = new Set<string>();
    while (offset >= segment.durationInFrames && !seen.has(segment.id)) {
      seen.add(segment.id);
      const next = following(segment);
      if (!next) break;
      offset -= segment.durationInFrames;
      segment = next;
    }
    // Only a choice or an ending has a card to stop for; the last frames of
    // any other segment are ordinary picture.
    const stop = following(segment) ? segment.durationInFrames - 1 : choiceHoldFrame(segment) - segment.from;
    return { segmentId: segment.id, frame: segment.from + Math.min(offset, stop), path };
  }

  // The route so far, with the answers that were standing on entering each.
  const route: { segment: BranchSegment; path: Record<string, string> }[] = [];
  const seen = new Set<string>();
  let answers: Record<string, string> = {};
  let step = byId.get(spec.start);
  while (step && !seen.has(step.id)) {
    seen.add(step.id);
    route.push({ segment: step, path: answers });
    if (step.id === currentSegmentId) break;
    const next: BranchNext = step.next;
    if (next.kind === "choice") {
      const option = next.options.find((o) => o.id === path[next.id]);
      if (!option) break;
      answers = { ...answers, [next.id]: option.id };
      step = byId.get(option.to);
    } else {
      step = following(step);
    }
  }
  let index = route.length - 1;
  let offset = frame - current.from + delta;
  if (route[index]?.segment.id !== currentSegmentId) {
    return { segmentId: current.id, frame: current.from + Math.max(0, offset), path };
  }
  while (offset < 0 && index > 0) {
    index -= 1;
    offset += route[index].segment.durationInFrames;
  }
  const landed = route[index];
  return {
    segmentId: landed.segment.id,
    frame: landed.segment.from + Math.max(0, offset),
    path: landed.path,
  };
}

/** The first choice point in the story — what "try a different way" rewinds to. */
export function firstChoiceSegment(spec: BranchingSpec): BranchSegment | null {
  return spec.segments.find((segment) => segment.next.kind === "choice") ?? null;
}

/**
 * The LAST choice point on the viewer's path — what "change my last choice"
 * rewinds to — plus the path truncated to everything chosen BEFORE it.
 *
 * Walks the graph from `spec.start` following `path`, exactly as playback
 * would: choices take the recorded option, jumps and continues follow the
 * layout. The last choice segment reached whose choice has an answer in
 * `path` wins. `null` when the path holds no answered choice (nothing to
 * change) or the walk leaves the graph. Pure; a cycle stops the walk.
 */
export function lastChoiceSegment(
  spec: BranchingSpec,
  path: Record<string, string>,
): { segment: BranchSegment; path: Record<string, string> } | null {
  const segments = spec.segments;
  const byId = new Map(segments.map((segment) => [segment.id, segment]));
  const seen = new Set<string>();
  const before: Record<string, string> = {};
  let last: { segment: BranchSegment; path: Record<string, string> } | null = null;
  let current = byId.get(spec.start);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    const next: BranchNext = current.next;
    if (next.kind === "end") break;
    if (next.kind === "choice") {
      const chosen = path[next.id];
      const option = chosen ? next.options.find((o) => o.id === chosen) : undefined;
      if (!option) break;
      last = { segment: current, path: { ...before } };
      before[next.id] = option.id;
      current = byId.get(option.to);
      continue;
    }
    if (next.kind === "jump") {
      current = byId.get(next.to);
      continue;
    }
    const index = segments.indexOf(current);
    current = segments[index + 1];
  }
  return last;
}

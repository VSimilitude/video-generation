# Build plan: Nipper and the Hundredth Ball

Words and staging: `script.md`. Recorded (`narration.mjs`, `mouths.ts`, `narrationManifest.ts`; do not touch).
Composition `HundredthBall`, 1920x1080, 30 fps. Look: "The look from ep 7 on" in `docs/STYLE.md`. Models to copy
from: `src/videos/lightning/act1.tsx`, `act4.tsx`, `src/videos/moon/act2.tsx`; tides' own `BannerTest.tsx` (approved
by Mike: that is how lively a scene must be).

## The sets (`sets.tsx`): use them, do not redraw them
- **`Shore`** is the beach. x on the stage IS how far out the sea has gone: `edge` is the x where the water crosses the
  line of balls. `EDGE.high` is at Nipper's door; `day1` is ball 99, `day2` 96, `half` 80, `furthest` far beyond 100.
  Animate the tide by animating `edge` (smooth, slow, polite; never a jump). `balls` = how many lie in the line,
  `reached` = the lowest edge so far (balls beyond it are gone for good). `wet` = the sand still shines up to here.
- Feet of everybody on the line stand near y `LINE` (930). Nipper stands just in front of it: his centre at
  y LINE + 12 at scale .56 (up to .8 in close-ups, then move him down so his feet stay on the sand).
- `TideDrip` is Drip as the front of the sea; she always rides `edge`. `dripAt(edge)` for her bubble.
- `ROCK` is above the highest water, by the lawn, in his sun hat (`Hat`). See `SetTest.tsx` for how to draw him.
- `SeaWorld` is the world and its ring of sea in space; `a` from `STRETCH`, `dir` where the pull comes from, `turn` turns
  the world and the flag under the ring. `ringR(at, a)` gives the height of the sea at an angle: drive the round
  window's `edge` from it so window and ring always agree. `RoundWindow` holds a second `Shore` with another `id`.
- `DayCard`: moon phase 0 full, .25 half (lit LEFT), .5 new. After full she shrinks from the right.
- `NipperArt look="nipper"` (coral). `ball` = he holds the hundredth: he has it in every scene from ninety-nine until
  he sets it down at "A hundred.", asleep or awake. `cross`, `droop`, `arms`, `snap`, `walk` (needs `t`).
- Compass: the camera looks south. East and moonrise are frame LEFT, west and moonset frame RIGHT. The sky in each
  scene is the table in script.md. The Moon from the ground: `MoonArt` with `{...darkOf(sky)}`; phase .07 on day one.

## Rules
- Timing comes only from the voice: `s.at("co_03")`, `s.end(..)`, beats and `cuts` in your `ACT` list. You own your
  scenes' silences; keep every line, in order. **No dead air** (Mike's note on this episode): no gap over 2 s unless
  something funny or lovely happens in it, on screen, all the way through. Held beats are for a joke landing.
- Every "a question right before its answer". Whoever listens reacts: eyes go to the speaker, blink, shift.
- Bubble text is the spoken words (`Says` does it); the Narrator has none. No bubble over a face, none off frame;
  `near(cam, x, y, dx, dy, depth)`. The tail must point at the speaker's mouth.
- Shots: vary them. Close on Nipper for jokes, wide for the line and the sea. Faces readable at phone size. No hard
  cuts: picture cuts inside a scene go in `cuts` and dissolve. Nothing important in the bottom 60 px.
- Never a full empty frame: something is always moving (sea, smoke, eyes). No kid's face: only from behind; the
  grown-up is legs, never higher than the knee-length shorts.
- SVG ids must be unique within a frame. No hooks inside conditions. `track`, `ramp(f, a, b)` need a < b.
- Sounds: put hits in `sfx` with names that exist in `public/sfx`; leave longer beds to `sound.ts` (main session):
  note what you would like in your report.
- Checks before you hand back: `npx tsc --noEmit`, `npm run lint:hooks`; bundle once
  (`npx remotion bundle src/index.ts --out-dir out/bundle`), then render YOUR frames at `--scale 0.33` with
  `--frames=a-b`, make contact sheets with ffmpeg (one frame every 1 to 1.5 s), LOOK at them, fix, repeat. Then the same
  sheets at full size for the three most important pictures. `--concurrency=4` at most: others are rendering too.
- Shell: never wait with `pgrep -f` on a name; run things in the foreground or wait on the PID you started.
- Do not delete files you did not make. Commit on your branch with explicit paths; do not push, do not merge.

## Files and owners
`act1.tsx` scenes 1 to 4 and title · `act2.tsx` scenes 5, 6 · `act3.tsx` scenes 7 to 10 · `act4.tsx` scenes 11, 12, end,
`sound.ts`, `sets.tsx`, `Video.tsx`: main session. Need something from a set changed? Make a wrapper in your own act
file (or `act1props.tsx` and so on) and say so in the report.

## Calls made while Mike sleeps (he can overturn any)
1. Nipper stays coral.
2. The sea comes in along the line from the side, so the line is the ruler (the script had it "down the beach").
3. "The next evening" card before scene 11: scene 10 ends with the sea in, and he needs dry sand to start again.

## State
- Foundation committed (3ada0a1). Three Opus builders started 2026-12-23 about midnight in `../wt-tides-1`, `-2`, `-3`
  (branches `ep-tides-1..3`, acts 1 to 3). Main session does act 4 and the sound in `wt-tides`.
- Act 4 done (main session, in `ep-tides`). Sea sounds made from a real recording: `scripts/make-tides-sound.py`, names in `sounds.ts`;
  `sound.ts` still only has the sea bed: place slide, slide-out, over, lap, scuttle, roll, lamp, deep after the merge.
- `out/look.sh <name> <from> <to> <every>` makes a contact sheet; `node out/cuts.mjs` lists the scene starts.
- Then: merge the three, render, contact sheets, a fresh review, fixes, full render, `draft-page.py HundredthBall`.

# Style guide

The house style for videos in this suite.

**Every rule here is provisional.** These are the conclusions we currently
believe, seeded from the hero_swap video and the scaffold's conventions —
not settled doctrine. After each video, the retro in `docs/LEARNINGS.md`
decides what changes; edit this file to match rather than accumulating
exceptions. If a rule keeps getting broken, it's the wrong rule.

## Format

- 1920×1080 @ 30 fps. Deviate only with a reason worth writing down.
- Compositions export `FPS`, `WIDTH`, `HEIGHT` and a `timeline()` helper;
  `src/Root.tsx` takes duration from `timeline()`, never a hardcoded number.

## Pacing

- **Pacing is audio-driven.** Scenes are declared in `buildTimeline()`
  (`src/lib/narration.ts`) and stretch to fit their narration clip plus a
  silent tail (`DEFAULT_TAIL_FRAMES` = 15). Never hand-time a scene to match
  the audio you just listened to — that breaks the moment the line is
  reworded.
- `minFrames` is a floor for scenes that would otherwise flash by (and the
  only length control for silent scenes). It is not a target.
- Raise `tailFrames` on cuts that feel rushed, especially the final scene
  (pipeline-demo uses 30 on `outro`).
- **Slow beats fast.** hero_swap's scenes ended up roughly 1.6× their
  original budgets before they were comfortably legible. When in doubt,
  give a beat more room; viewers forgive slow far more than they forgive
  missing what happened.
- Note the difference between *slow* and *thin*. "Slow beats fast" is about
  giving a beat enough time to be read; it is not a licence to stretch three
  ideas over four minutes. Length should come from **more mechanism**, not
  from longer holds on the same card — see the next section.

## Animation must mean something

The direction that produced bond-basics v2, from the reviewer, verbatim:
*"animation should be meaningful and engaging — graphs drawn dynamically (eg
to show the price vs yield relationship, making it more intuitive)"*, and
*"more depth, it can be longer"*.

- **The motion is the explanation, not the transition into it.** Ask of every
  animated element: what does a viewer understand *after* it moves that they
  didn't before? If the answer is "the same thing, but it arrived with a
  bounce", it's decoration.
- **Quantitative ideas get a drawn graph, not a card that pops in.** A curve
  that draws left-to-right while the narration says "as the yield rises, the
  price slides down" *is* the sentence. A card reading "price ↓ yield ↑" is a
  summary of a sentence the viewer already heard. Use
  `src/lib/components/graph/` (see **Graphs** below).
- **Show the mechanism, not just the result.** Bond-basics v1 asserted that
  price and yield move oppositely; v2 discounts each cash flow back to today
  and stacks the pieces into the price. Same claim, but one of them is an
  argument the viewer can follow.
- **Entrance springs are seasoning, not the meal.** Springs remain the right
  tool for an element arriving (docs below), but a scene whose entire
  animation budget is spent on entrances has no explanation in it. Continuous,
  value-carrying motion — a marker sliding along a curve, a number counting to
  its new value, a bar shrinking by its discount factor — uses `interpolate`.
- **Animate the value, never the label.** A readout changes because the number
  behind it changed and was re-formatted, not because two strings were
  cross-faded. That is what keeps a chart honest: `$973` appears on screen
  because `price(6%)` returned it.
- **Plot real functions.** Curve points come from a function in the video's own
  module (e.g. `src/videos/bond-basics/pricing.ts`), with checkpoints recorded
  next to it. Never hand-place points to make a shape look right.
- **Target 3–5 minutes for an educational explainer, at mechanism-level
  depth.** The old 2-minute instinct forces every idea down to an assertion.
  If a topic only fills two minutes, it is probably missing its "why".

## Graphs

Charts in this suite use `src/lib/components/graph/` (`AnimatedGraph` +
`GraphCurve` / `GraphMarker` / `GraphChip` / `GraphLegend`). House rules,
adapted from the dataviz skill's form/axis/mark guidance to a 1920×1080 frame —
our theme palette overrides its colors:

- **Axes draw in first, then the curve, then the marker.** One idea per graph.
- **Label the axes with units** and keep ticks few and round (4–7 per axis).
  No gridlines: at video size they are clutter, and the marker's dashed
  projections already carry "read this value off the axis".
- **Legibility floors:** nothing under 34px; tick labels 34, axis titles 40,
  readouts 42. Numbers use tabular lining figures so a readout doesn't jitter
  as it counts.
- **A single series gets no legend** — the caption names it. Two series get a
  legend *and* direct labels (our accent/good pair separates well for normal
  vision and for protan/deutan, but the tritan margin is thin, so identity is
  never carried by hue alone).
- **A graph that persists across a cut must not re-draw.** Mount it with
  `ALREADY_DRAWN` in the following scene so the picture is continuous and only
  the marker moves — re-drawing reads as a *different* chart.
- Check axis-title and readout geometry against `CAPTION_SAFE_BOTTOM` like any
  other captioned content; the graph's bottom margin is the part that gets
  close.
- **A readout chip replaces the scale it covers.** Chips declare their box and
  `AxisTicks` fades the tick labels that intersect it (plus a clearance band),
  so a chip never sits half on top of a number. Nothing per-video to do —
  but it means a chip parked on an axis will take a tick or two with it.

## Voice

*(This section is the narration pipeline and applies to both series.)*

- **Two engines, and a default.** `kokoro` (local, free, instant) is the
  default and is what a **narrator** uses — it re-synthesizes the moment a
  line is reworded, which is the whole reason narration text can stay the
  source of truth. `minimax` (MiniMax speech-2.8-hd via Replicate, ~$0.11 per
  1000 characters) is for **characters who act**: it takes an `emotion` and
  honours inline pause markers, neither of which kokoro has. Declare it
  per line — `{ text, engine: "minimax", voiceId, emotion, speed }`.
- A minimax clip costs money and takes ~12 s of paced API time; a kokoro clip
  costs neither. Cast on what a line needs, not on which model is newer.
- **Emotion is seasoning, not a setting.** A line carries an `emotion` only
  when a stage direction in the script asks for one, and the comment on the
  line names the direction it came from. When in doubt, `auto` — that is the
  model reading the words as written, and the words were written to carry it.
  A file where every line has an emotion has none.
- **Pause markers (`<#0.4#>`) are for intra-line timing the script already
  asked for**, and nothing else. Every other silence in a video is a held beat
  *between* lines and belongs to `gaps`/`gapFrames` in the composition, where
  it is visible to the timeline and to whoever is staging the scene. Markers
  are a MiniMax feature: the generator rejects one on a kokoro line, where the
  model would read the punctuation out loud.
- **If a joke needs a pause and the engine cannot make one, split the clip.**
  Two sentences in one kokoro line arrive as one breath, and a beat the comedy
  depends on — a promise allowed to hang before it is taken back — is not
  something a full stop can buy. Two clips with a `gaps` entry between them is
  the answer, and it is the better one anyway: the silence is then visible in
  the timeline and can be tuned without re-synthesizing anything.
- When a scene wants a different tone, audition rather than guess:
  `npm run narration -- --audition <slug>:<lineKey> <dir>`, then pick by ear —
  and for MiniMax candidates, `… <dir> --engine minimax --voices <id1,id2,…>
  [--emotion happy]`. Model-card grades are not a ranking of what sounds right.
- Audition on the *hardest* lines a character has, not the first one — a small
  apology, a delighted shout and a big push ask three different things of one
  voice.
- **Measure before you listen, and measure against the neighbours.** A new
  voice is cast into an ensemble, so the first question is collision, not
  beauty: median f0, IQR (expressive range in semitones), chars/s and
  spectral centroid for every candidate on the same lines, against the
  committed clips of the characters it will share scenes with. The ep-5
  audition found three cast girls stacked in one 320–380 Hz band and a
  0.17 st "incumbent" that read a shout and a deadpan identically — neither
  is audible one clip at a time. Numbers shortlist; Mike's ear picks. Treat
  MiniMax `pitch` as a re-render (it changes rate and lands a different
  interval on every voice), never as a transform you can add up.
- Per-line overrides (`{ text, voice, speed }`) are the mechanism for a
  one-off tonal shift; don't fork a whole video's voice for one aside.
- **A body with a face and a line gets its own voice.** The narrator may quote
  a character ("and the moose said…") but must not *be* one: a bit-part
  delivered in the narrator's voice reads as the storyteller doing a voice, and
  any joke that depends on somebody-other-than-the-narrator saying it collapses.
  The wind episode had its narrator cameo a beetle, a leaf and a rock to keep
  the cast at five; the six-year-old's first note was "the beetle and the leaf
  sound like the narrator", and recasting all three cost three cents. Voice
  count is not a budget worth defending.
- **Share the recording for a repetition gag; don't order it twice.** Kokoro is
  deterministic, so identical text in an identical voice gives an identical
  clip for free. A paid remote model does not: MiniMax returned the same
  sentence at 2.20s and then 2.84s, in the line whose entire job was to sound
  the same as it had five minutes earlier. Use
  `{ sameAs: "<earlier key>" }` — the generator copies the clip under the new
  key, so nothing downstream can tell, and it costs nothing. Two rules that
  came from getting it wrong: **aliases resolve backwards only**, so the
  chain's source is the *earliest firing* — decide that when the chain is
  written, because flipping a drafted chain later replaces an approved take
  with a fresh paid draw. And **re-key by cache migration, never
  re-synthesis**: the cache is keyed by line key, so renaming a key re-buys
  the clip unless you `git mv` the mp3 and rename its `.cache.json` entry —
  which is free and, for an ear-checked chain source, the only way that
  doesn't roll the dice on a take heard in several scenes.
- **Spell out initialisms** so the voice reads letters, not a word: "U R",
  not "UR". Same for anything the model mangles — respell phonetically
  ("kay-o-koh"). Listen to every clip before building visuals; fixes are
  cheap before scenes exist and expensive after.
- **Spelling is per engine, so recasting a character is a text edit too.** A
  stretched vowel ("Poooof", "PUUUSH", "Ohhh") is a kokoro instruction — it
  reads the run as one long sound. MiniMax reads it as separated syllables and
  the word arrives broken. On a minimax line the length comes from the
  `emotion` instead (the wind episode's big shout is a plain "PUSH!" at
  `angry`, which that engine plays as effort and volume, not temper). Single
  letter runs — WHOOSH, FWOOSH — are fine on both. When a line moves engines,
  sweep its sound words before assuming the clip is the same clip.
- **All-caps emphasis is print-only on MiniMax.** An emphasis word in caps is
  read letter-wise — "the AIR" arrives as "the A" (two shipped ep-3 defects,
  identical signature). A whole-shout line ("PUSH!") survives; a capitalized
  word inside a sentence does not. Caps live in the drawn bubble, where they
  are a picture of loudness; the clip text goes lowercase and the emphasis
  is carried by `emotion` and `speed`. Sweep for mid-sentence caps whenever
  a line lands on or moves to MiniMax.
- **A clip that sounds wrong has two distinct fixes — diagnose before paying.**
  A *bad draw* is a seconds-per-word outlier against the same voice's other
  clips; a cache-bust re-roll with identical text and fields fixes it for a
  cent. A *phrase/voice mismatch* breaks the same way on every draw (ep 3's
  "Nice drama." did) — re-rolling reproduces the artifact, and the fix is to
  reword the line. Measure s/word first; it tells you which one you have.
- **A recast is a sweep of every per-line field, not just the voice id.** The
  two engines do not have the same fields, and the failure modes are asymmetric:
  an `emotion` on a kokoro line is silently ignored (so the seasoning a line was
  leaning on quietly disappears), while a pause marker on one is a hard error
  (the generator refuses the file). Before moving a character, list what its
  lines carry — emotion, pause markers, sound-word spellings, speed — and decide
  each one. Then ask what the seasoning was *doing*: a line whose beat was being
  carried by `surprised` needs the beat carried by the staging instead.
- **Moving a character toward kokoro is free and instant; moving toward minimax
  costs money and a re-listen.** Keep the engine behind one constant per
  character so a reversal is a one-line change — the wind episode recast Sunny
  to MiniMax and moved him back to his episode-one kokoro voice two days later,
  because the new read made him an authority and the joke is a show-off who
  happens to be right. A recast can simply be wrong; make it cheap to undo.
- **Distance is `volume` on the turn, not a new clip.** A repeated line
  heard from far away is the identical recording with `volume` on its
  `DialogueTurn` (ep 6: 0.85 / 0.6 / 0.45 by count) — `sameAs` discipline
  survives, no filtered copies, no re-record.
- **The drawn word and the spoken word are allowed to disagree.** A speech
  bubble may keep "PUUUSH!" while the clip says "PUSH!": on screen the extra
  letters are a picture of a long loud noise, which is exactly what a
  pre-reader needs and exactly what the TTS model cannot parse. Say so in the
  script where it happens, or the next reader will "fix" one of them.
- Prefer generic, name-free narration lines where the content allows. Lines
  that don't name a specific subject can be reused across videos and
  re-cut without re-synthesis.

## Captions

- One caption per scene, in the bottom panel (`src/lib/components/Caption.tsx`).
  If a scene needs two, it's two scenes.
- Caption text mirrors or tightly summarizes that scene's narration line.
  It is not a second, competing script.
- Readability wins over snap: the caption fades and rises over ~20 frames.
  Don't shorten that to make a cut feel tighter.
- Keep captions to one or two lines at 42px within the 1440px panel; if it
  doesn't fit, the narration line is too long.
- **A captioned scene keeps all its content inside the caption-safe area.**
  The bottom `CAPTION_SAFE_BOTTOM` px of the frame (280px, derived in
  `src/lib/theme.ts` from `captionMetrics` — 64px offset + 166px two-line
  panel + 50px margin) belong to the caption and nothing else. Scenes that
  render a `Caption` wrap their content in `ContentArea`
  (`src/lib/components/ContentArea.tsx`), which fills the frame minus that
  strip — 800px of usable height on a 1080 frame — and centers what's inside.
  Never hand-pick a `paddingBottom` to approximate it: the number drifts from
  the panel's real height the moment either changes, which is exactly how
  pipeline-demo's first cut overlapped its diagram.
- Caption-less scenes (title cards, outros) use the full frame. Don't leave a
  bottom padding behind "just in case" — it reads as a mis-centered scene.

## Visuals

- Dark backdrop (`Backdrop`): slate gradient plus a soft center glow, from
  `src/lib/theme.ts`. Light text on top.
- Every text element over the backdrop gets `darkOutline()` — layered dark
  offsets plus a drop shadow — so it survives whatever is behind it.
- One accent per idea. `theme.accent` (blue) is the default;
  `theme.warm` / `theme.good` mark contrast or success states.
- **Two legible text blocks never share a spot — including mid-move.** When
  elements converge, merge or swap places, sequence it: fade the departing one
  out *before* anything arrives, then collapse the space. Geometry checks
  compare end states and will pass while the transition is an illegible smear
  (swap-basics' `hedge`, caught only by rendering stills across the beat).
  Derive text-block heights from font size × leading × line count rather than
  assuming one line, and re-render a few frames *inside* every animated beat.
- **A background gag has to be findable in a paused frame, or it is not in the
  video.** A joke hidden in a crowd of its own kind is the wrong place for it:
  the wind episode's one cool puff that arrived backwards was, at crowd size
  and crowd colour, invisible in every still — fifty-two identical blue blobs
  is exactly where a fifty-third disappears. What made it read: half again the
  size of the biggest one, fully opaque where they are translucent, a hard ink
  outline instead of their soft one, and a clear lane to travel in. The show's
  own outline weight is the signal for "this one is a character, not scenery".
- **An `easeOut` handing over to a constant velocity stalls.** An easing ends
  with zero slope, so anything that eases into position and then drifts will
  visibly stop and restart. If a move has to hand over to a steady rate, solve
  a quadratic for that rate as its end slope instead of reaching for an easing.
- **Springs for entrances**, `interpolate` for continuous motion (growth,
  progress, sweeps). Stagger multi-element entrances so each lands on its
  own beat, as `PipelineDiagram` does. Entrances are the cheap half of the
  budget — see **Animation must mean something**.
- **Element entrances are fractions of the scene's clip, not frame numbers.**
  `beats(clip, fractions, fps)` in `src/lib/narration.ts` resolves them against
  the generated manifest, so a reworded line moves the stagger with the voice.
  Comment each fraction with the clause it targets.
- Leave room for the caption panel with `ContentArea` / `CAPTION_SAFE_BOTTOM`,
  never a per-scene `paddingBottom` — see **Captions** above.
- **The composition must be self-contained in its typography.** `@remotion/player`
  does not reset inherited CSS, so anything the embedding page sets (line-height,
  font-size, letter-spacing) cascades into the video on the site while Studio
  and `remotion render` show the browser default. `Backdrop` pins
  `fontFamily`, `color` and `lineHeight`; add to that list rather than relying
  on a UA default that only holds in one of the three environments.

## Type

- System font stack (`theme.fontFamily`) for now. It is not embedded, so a
  render on another machine can drift; if that ever shows up, switch to
  `@remotion/google-fonts` for a font that ships with the render.
- Heavy weights for headline text (900 at 108px for titles, 64px for diagram
  labels); `theme.textMuted` for secondary detail.

---

# Kids' series

**Everything above this line is the financial series and does not apply here;
everything below applies only to the kids' series.** The two share the format
rules (1920×1080 @ 30fps, `timeline()`-derived durations) and the audio-driven
pacing library (`src/lib/narration.ts`), and nothing else. The kids' toolkit
lives in `src/lib/kid/` and imports neither `src/lib/theme.ts` nor
`src/lib/components/`; keep it that way, so a kid scene can never half-inherit
slate-and-cyan. First audience: a six-year-old.

## The look from ep 7 on (`src/lib/cute/`)

Approved by Mike on 2026-12-22 from the ep-7 stills. Episodes 1–6 keep the old kit.

- **Cast:** `cast.tsx`. Eyes are solid and dark with two highlights: no whites, no
  sliding lids. Moods are `look`, `open`, `smile`, `brow`, `shut`.
- **One light per scene:** a `Sky` from `stage.tsx` colours the set and lights every
  body (`lightOf(sky)`). Never light a character by hand.
- **From the ground, the moon's unlit side is not there at all** (`darkOf`, Mike
  2026-12-22: "very very hard to tell the dark side is there"). The face is cut by
  the same edge. It shows faintly only when the scene is about finding it.
- **Nothing on a character's face or body moves to suit a shot.** Craters and Doug
  sit in the same place in every scene; `tilt` turns only the light on the moon.
- **No hard cuts** (Mike, 2026-12-22: jumps between days were "very jolty"). Every cut
  melts over 20 frames (`engine.tsx`); picture cuts inside a scene are listed in the
  scene's `cuts`. A jump in time gets a card in words with the moon changing above it.
- **Big hits get a sound** (Mike, 2026-12-22): stamps, cracks, a trap. Effects are made
  in code (`scripts/make-sfx.py`) and placed in a scene's `sfx`. Nothing under talk.
- **The fun fact comes out of the episode's own story** (Mike, 2026-12-23), and there is no fixed
  way in. In lightning a character asks for it: she always leaves, so "Does she ever leave
  anything behind?" In tides: "Now here's something amazing." (Mike's line; "The banner works") on a small banner
  over the running scene (`AmazingBanner` in `src/lib/cute/wow.tsx`). It works best as the answer to a character who is wrong. Not "Now here is the amazing part." (`AmazingPart`,
  ep 7): it implies that the rest was not amazing. "Take a guess" was tried and dropped ("the
  guessing lead-in, it's not very clear"). Then the fact one step at a time with the picture moving along,
  a reaction for the audience, and one thing a kid can go and do. Wind's Sahara scene is
  the model (Mike: it "really nailed that"). Put big numbers in a unit the episode has
  already made funny (382 kg = two thousand bananas).
- **Bring a good joke back once, silently.** Drip holds up a banana beside the thin moon
  and nobody mentions it (Mike's idea; "funniest without even saying anything").
- **A cut that changes somebody's size or place must show how it happened** (Mike, 2026-12-23: Rodney's
  pole was short after a cut; now we slide down it with him while he talks).
- **Time tricks need a sign and a wait** (Mike): rewind, freeze for two seconds, start slowly.
- **Real sound where the thing is real** (Mike): rain and thunder are recordings; made-up rain and a
  hummed thunder were both sent back. Whispers: turn the line down, never `loudnorm`.
- **An answer needs a question right before it.** Sunny's "I CAN ANSWER THAT ONE!"
  confused Mike until Drip asked first.
- **To show somebody walking round something, move them, not the world.** Fixed camera,
  a real ground plane with flat drawings on it sized by distance, footprints, and a
  round window for what the walker sees (`RockWalk` in `src/videos/moon/act2.tsx`).
- **Compass:** the lawn camera looks south. West and sunset are frame right, east and
  sunrise frame left. A growing moon is lit on the right.
- **Bubbles** are placed per speaker with `near(cam, x, y, dx, dy)`; none may cover a
  face. Text is the spoken words, in Fredoka, the books' font.
- **Close-ups of sky things** enlarge the thing itself, not the camera: sky layers
  barely respond to zoom.

## Where the kit lives

An episode is `src/videos/<slug>/scenes/`: `common.tsx` binds the shared kit to
*this* episode's cast and re-exports it, and the act files import everything
from `./common`. Anything an episode invents lives there until a second episode
needs it; then it moves down to `src/lib/kid/`, which is the show, not a video:

| what | home |
| --- | --- |
| theme, type scale, radii, shadows | `theme.ts` |
| the rig: emotions, easing, idle, blink, look, travel | `rig.ts` |
| characters + cameo bodies (`Drip`, `Puff`, `Sunny`, `Cloudia`, `Blobby`, `Rock`, `AirBlob`) | `characters/` |
| backdrops, painted plates, contact shadow | `KidBackdrop.tsx`, `PaintedBackdrop.tsx` |
| speech bubbles, `WordCard` | `SpeechBubble.tsx`, `WordCard.tsx` |
| the Big Word beat (`BigWordBeat`, `CutFlash`) | `BigWord.tsx` |
| line-key lookups (`lineKeyOf`, `turnFor`, `lineWindow`, `heldBeat`, `lineProgress`) | `lines.ts` |
| staging arithmetic + camera (`makeBodyGeometry`, `Mark`, `Camera`, `project`, `makeWideLayer`) | `staging.tsx` |
| recurring drawn props (`Thermometer`, `CaptionCard`, `CloudiaHat`) | `props.tsx` |

- **What stays in the episode is its cast, not its craft.** `Speaker`/`Stage`,
  `PHASE`, `CHAR_BOX`, `ACT_COLOR`, `turnsOf` (bound to that video's narration
  manifest), the per-episode marks and worlds. Everything the two episodes had
  written *identically* is now below the line.
- **Promote by parameterising the data, not by generalising the art.** The two
  copies of the staging maths differed only in a cast table, a default body and
  ten pixels of bubble lift, so `makeBodyGeometry({ box, body, bubbleLift })`
  hands an episode back the same seven helpers it already had. Same for
  `makeWideLayer(WIDE)`: the box is per episode, the component is not.
- **Keep the episode's re-export.** A promotion that rewrites six act files'
  imports is a promotion that will not be verified; re-export the moved names
  from `scenes/common.tsx` and the scene files do not change at all.

## Palette philosophy

- **Daylight, not darkness.** `kidTheme` (`src/lib/kid/theme.ts`) is built
  around bright saturated skies: `skyGradient("day" | "sunset" | "night" |
  "underwater")`. Sunset is the *calm beat* variant — use it where the
  financial series would slow down, not for variety.
- **Ink, never black.** Outlines, eyes and brows are `kidTheme.ink` (#243447).
  Pure black outlines are the single biggest tell of clip-art.
- **Bodies are flat-filled.** Not a stylistic preference: the eyelids are
  painted *over* the eyes in body colour (no clip paths, so any number of
  characters can share the document), and a gradient body cannot be matched by
  a lid — `objectBoundingBox` gives the lid its own copy of the ramp and
  `userSpaceOnUse` is resolved in the Face's transformed space. Both leave two
  flat rectangles on the character's face. Depth comes from separate flat
  highlight shapes kept clear of the face, plus the outline. Cloudia keeps a
  strictly vertical gradient and passes its colour *sampled at eye height* as
  `skin`; that is the only exception, and it exists because a white cloud with
  no ramp looks like paper.
- **Blush over a cold body needs opacity, not hue.** Pink at 40% over cyan is
  lavender. Drip carries `blushStrength={3}`; that number is a fix, not a taste.
- Round everything: radii come from `kidRadius`, never inline.

## Painted backgrounds (Tier 2)

Episode two's worlds are generated gouache plates (`backgrounds.mjs` →
`npm run backgrounds` → `public/backgrounds/<slug>/`) with the SVG cast and
props composited on top. Piloted on the wind episode; these are the rules that
came out of it.

- **One style anchor per episode, appended to every prompt.** It is the only
  reason separately-generated plates look like one show. Tune it once for the
  whole episode and regenerate; never per key. Name colours explicitly — the
  first wind anchor said "warm morning light" and hazed five of nine plates out
  to cream with no blue in the sky at all.
- **Every plate owes the frame two clean zones**: a low-detail lower third
  where characters stand and cast shadows, and open sky in the upper half where
  the bubbles go. Write both into the prompt ("simple uncluttered foreground",
  "plenty of open sky") and check each image by looking at it.
- **Anything that moves stays SVG.** Grass blades that bend, waves that roll,
  turbine rotors, dandelions, anything a character touches. A plate is scenery,
  and scenery is the part of the world that does nothing.
- **Never name a thing you don't want.** "no wind turbines" put two wind
  turbines on the ridge. Describe the empty version instead ("the hilltop
  completely bare, nothing standing on it").
- **Where a painted shape and a character's ground line disagree, the ground
  line wins.** `hillY()` is load-bearing (feet, a landing kite, a frame story
  five minutes wide) and a painted hill cannot be nudged into agreeing with a
  parabola. Give up that band of the frame in the prompt — paint the *far*
  hills and keep drawing the near one.
- **Delete the SVG the plate now draws.** Two ridges, one painted and one
  drawn, is the failure mode; scene 28's headland, scene 27's bay and scene
  29's hillside all lost their drawn ground entirely and kept only the parts
  that move.
- **SVG scenery that shares an edge with a plate matches the plate, not the
  theme.** `kidTheme.grass` is a blue-green; the plates average a yellow-green
  (#a6c013). Sample the image and keep the sampled set next to the scenery
  (`PAINTED_GREEN` in the wind kit). Characters keep the theme palette —
  scenery is what moves.
- **A plate is never dead still.** `KidPaintedBackdrop` drifts it a few px on a
  ~26s cycle with a hair of scale, and each scene passes its own `phase` so
  consecutive shots don't breathe in lockstep. `drift={0}` is allowed, but only
  as a staging decision: the wind cold open uses it because moving cloud would
  say there was wind.
- **Flat characters need a contact shadow over paint.** They did not over a
  gradient. `KidContactShadow` at the ground point, ~0.2 strength, green-shifted
  ink — and it fades out as a character lifts off, because a shadow that stays
  put under a rising character is worse than none.
- **The plate is 1344×768 and the frame is 1920×1080.** Everything is upscaled
  ~1.4×, which soft painting survives and hard edges would not. Don't put text,
  a logo or a fine grid in a prompt.
- **Paint the value, not the hue.** A payoff that adds colour over a plate of
  the same hue is invisible — ep 3's roller painting a blue sky blue read as
  nothing happening. Stage the change as a *value* change: a pale,
  desaturated primer state that the payoff saturates. If before and after
  differ only in hue name, they differ in nothing a viewer can see.
- **A dry-run touches nothing.** `--dry-run` prints prompts and returns
  BEFORE any cache write, deleted-key sweep or manifest write; ep 6's
  generator returned after the sweep with an empty cache and erased every
  committed plate, twice. Any generator's early return precedes every
  mutation, and "`ls` the output dir after a dry-run" is a gate.

- **Prompt positively; the model ignores "no …" lists** (remaster,
  2026-11-15). Name the medium and the look you want ("a loose hand-painted
  gouache illustration from a children's picture book, flat chalky colour,
  two or three flat tones, visible dry-brush strokes"), and name the sky you
  want ("a soft overcast sky"), never the thing to avoid. Inspect every new
  plate alone at 100% for the digital tells: gloss, chrome, speculars,
  perspective tiles, photoreal texture.
- **No painted sun in any plate, ever** (Mike's ruling, 2026-11-14; bible
  world rule 19). Sunny is the only sun. Prompt overcast or sun-out-of-frame
  skies; a re-rolled plate gets a sun check (raw, keyed, in-scene) before it
  is committed.
- **Objects that must match across scenes are drawn, not prompted.** A gag
  prop (the bath duck), a recurring desk or a sign is a shared SVG component
  through PaintFill + ribbon; two plates never agree on it, and neither do
  two builders (one shared kit file per recurring set piece).
- **Multi-plane plates are keyed offline** (`key-plates.mjs`, remaster D17):
  flat key colour in the prompt, alpha + baked depth atmosphere in the webp,
  zero live filters. Every re-roll is followed by a re-key and a manifest
  regen.
- **Overscan for the camera's extreme, not its rest pose.** Anything that
  spans the frame on a moving plane (plates, haze veils, sky gradients,
  foreground swells and mounds) must still cover the frame at the scene's
  minimum zoom, maximum pan and maximum roll, scaled by the plane's depth.
  Verify with stills AT those extremes; a midpoint still proves nothing
  (four separate edge-exposure bugs in the remaster, one found only in the
  final review).

## Character-first staging

- **The characters are the content.** In the financial series a diagram
  explains and a caption narrates; here the *character* explains, and the
  backdrop is scenery. `KidBackdrop`'s clouds are at 0.58 alpha for that
  reason — a background cloud must never compete with Cloudia.
- **Faces must be huge.** A face is roughly 60–75% of the body's width. Both
  first passes at these characters failed for the same reason: the face was
  sized like an icon's, and everything below (limbs, props, colour) was
  wasted on a shape nobody could read.
- **Limbs read only outside the silhouette.** Arms are drawn *behind* the body
  so shoulders and hands never need a join, which means only the part outside
  the outline exists on screen. Short thin arms become antennae; short thick
  arms become fins. Reach far, or don't draw the limb.
- **Give every character on screen a different `phase`.** Breathing, blinking
  and mouth cycles are all driven from it; two characters sharing a phase bob
  in lockstep and instantly read as one puppet.
- **Look at the speaker.** `lookAt(from, to)` turns two staged positions into a
  pupil offset. A character listening while facing the camera looks absent.
- **Silhouette before detail, and check it mirrored.** Flatten the character to
  a solid shape (kill colour, push alpha) and look at it next to its own mirror
  image. Two rounds of Ray designs died on this test: every one of them was
  *polar* — a compact rounded mass at one end and a motif tapering away at the
  other — which is the sperm silhouette however nicely the tail is textured. If
  the shape has a front, either the character genuinely faces that way or the
  design is wrong. Direction of travel belongs in `bank` and in **detached**
  motion dashes (a comics device), never in the anatomy.
- **Finger width < finger pitch, or a hand cannot count.** The kid's hand
  rig drew 24·s fingers on a ~23.5·s pitch and three raised fingers fused
  into a slab at phone size on every count of ep 6 (fixed to 18·s). Check a
  counting or pointing rig at 0.25 scale before the first beat is staged.

## Ray, and the two rules that came out of him (ep 3, 2026-08-01)

Ray is **candidate F2**: a set of features floating in a feathered wash of
light over a wave ribbon that is a separate object, with no head and no
outline. The face bobs on the wave's centre crest a fifth of a second *late*,
and that lag is the only thing joining them — on the same frame the pair welds
into a head on a wavy body, a fifth of a second behind it they are a face that
happens to be over a wave. Two rules generalise out of building it:

- **A Cheshire face needs a genuinely opaque field wherever the features are
  drawn, and the field's shape is dictated by the blink.** `Face` paints a lid
  as a `skin`-coloured *rectangle* over the eye (a clip path would need a
  per-instance id, and seven shards share one document), so anywhere the wash
  is translucent a blink flashes a pale rectangle on the character's eye. The
  rectangle's corners are the binding constraint and they are far out
  diagonally: a *circle* big enough to reach them is a drawn head, which is the
  design you were trying not to make. **Use a wide flat oval** — it covers the
  same corner in much less area and it is a better face shape anyway (see
  "faces must be huge") — and feather everything outside it over a hundred-plus
  units so there is no edge. Verify by rendering a real blink frame
  (`blinkAmount` is deterministic; solve for the frame), not by eye on a still.
- **When a face field grows, re-check every limb.** The arms in this kit are
  drawn behind the body and only exist outside the silhouette; grow the
  silhouette and raised poses put their *hands* inside it, so `arms` silently
  renders nothing. Ray's wave, cheer and hug were all armless for a pass. The
  shoulder end of the path must sit under the field and every hand must clear
  it — and a mirrored pair of *horizontal* arms (point, brace) must come out
  **below** the field, or it reads as a rod through the character's chin.

**The frequency ladder.** The seven shards differ only in hue and in how many
times their wave goes up and down, at **one shared wave speed** — so `f = v/λ`
is drawn rather than asserted, and temperament is the physics. Red is one
trough and one peak (1.0 cycles, 0.24 Hz, visibly unbothered); Orange 1.5,
Yellow 2.1, Green 2.9, Blue 4.0, Indigo 5.4, Violet 7.2 cycles at 1.76 Hz,
ghosted either side of itself for motion blur. **Amplitude is deliberately not
a ladder** — flat across the first five, tightening only for the last two where
the swing would otherwise fold the ribbon through itself. That is what makes a
row of them read as *frequency* ascending rather than "energy" ascending: stand
the seven in spectrum order and the shot is a frequency diagram wearing faces.
The ladder survives the silhouette test, which is the point of it.

Two things about F2 to accept rather than fix: flattened, his face field is a
disc, so at squint distance he is a ball over a wave (the wave is what keeps it
honest — never let the field grow to where it out-measures the ribbon, which is
why `F_L` is 196 against a solid face of 92). And **he has no arms at rest**:
the wave is the gesture, and two amber bars slung under a chin turn the pair
back into a head on a body.

## Motion craft

The rig (`src/lib/kid/rig.ts`) encodes the classic principles so a scene gets
them by default and cannot forget them. Everything here is a pure function of
`frame` + `phase`: no refs, no `Date`, no randomness. That is not fussiness —
Remotion hands frames to a *pool* of browser tabs, so anything that remembers
the previous frame renders differently every time.

- **Nothing starts at full speed.** Entrances anticipate: `bounce` hangs and
  stretches for ~5 frames before it drops, `pop` crouches small and wide before
  it springs. On by default for both (`Entrance.anticipate`, off for the slides
  — the character is still off frame during the anticipation, so there is
  nothing to see).
- **Nothing stops dead.** A `bounce` *accelerates* down (`kidEase.gravity`),
  compresses on the frame it lands, and rings out (`settleWave`). Anything
  hanging off a body — arms, a bow tie, rays — rides `rig.trail` (the same
  breath, four frames late) instead of `rig.squash`, so it arrives after the
  body does.
- **Emotion changes ease; they never snap.** Pass an `EmotionCue`
  (`{ emotion, from, at }`) rather than a bare name and the face *morphs* over
  ~8 frames (`EMOTION_EASE`) and settles with a degree or two of head
  follow-through. A bare `Emotion` string still works and still cuts — use it
  only where the cut is the point (a punchline landing under a `CutFlash`).
  The two mouths that cannot be lerped (amazed's O, scared's squiggle) flatten
  through a straight line at the midpoint rather than swapping.
  `useEmotion()` in a scene file returns cues already; when a scene places an
  emotion by hand, it knows the frame — pass it. For a face that turns in the
  *silence* (no line to hang it on), `emotionAt(frame, changes, resting)` builds
  the cue from a list of `{ at, emotion }`: each change's `from` is whatever the
  last one left on the face, which is the part a nested ternary gets wrong.
- **The rig cannot detect the change itself.** It only ever sees the current
  frame's props, so whoever *decides* the emotion has to hand over the frame it
  changed on. That is the whole reason `EmotionCue` exists.
- **Travel on arcs.** `moveAlong(from, to, u, { arc, bias, ease })` for anything
  crossing the frame; it returns the point *and* the heading, so a flyer can
  bank into its own path. A straight lerp between two marks is the clearest
  tell that a scene was positioned rather than animated.
- **A cut inside a continuous space gets the boundary checklist.** "Everything
  jumps at the cut" is a bug *class* — ep 3's tweak round found three in one
  cut, each a different species. When two adjacent scenes show the same place
  and cast, verify all four: (1) position/heading handoff — a character in a
  per-scene motion box starts the new scene where and how the old one left
  him, then settles; (2) camera zoom/framing continuity; (3) emotion handoff —
  the face carries across, no snap; (4) no pop-in — anyone new to the shot
  gets an entrance. Verify with a paired-still check: render the last frame
  of one scene and the first of the next and look at them side by side.
- **`skeptical` is the series' deadpan face — unimpressed, never grumpy.**
  One raised brow (`browAsym` — which is single-sided, camera-right only, so
  the pose uses the achievable side), half-lids, the first flat mouth in the
  rig. Its register is "I am not convinced", for reaction beats under another
  character's claim; if a scene needs anger or smugness, that is a different
  face and mostly a different show.
- **Eyes are never still.** Micro-saccades run on every character
  (`eyeLife`); a character with no staged `look` also glances away
  occasionally. A staged `look`/`lookAt` is always authoritative — eye life is
  a couple of pixels added on top, never an override. `eyeLife={0}` for a
  deliberate stare.
- **No hand-rolled curves.** `kidEase` is the show's set (`easeInOutSine` is
  the default for anything that starts and stops, `gravity` for falls,
  `easeOutBack` to arrive, `easeInBack` to leave, `anticipate01` for a
  counter-move). There are no linear ramps left in the rig and there should be
  none in a scene.
- **Subtle is the target.** If a still looks the same at a glance but the video
  feels more alive, that is the win. Judge these in motion — render a short
  every-frame clip or a few stills two frames apart. A secondary action you can
  *notice* in a still is too big.
- **A motion trail on a round body is two lines, never one.** One tapering line
  off a blob is a tadpole silhouette, and the eye reads the whole thing as a
  single organism instead of as an object with speed on it. Episode two drew
  its moving air puffs that way in four places and the eight-year-old viewer
  told us exactly what they looked like; the fix is two shorter, parallel,
  offset lines (`MotionTrail`, ep 2's `scenes/common.tsx`), because nothing
  alive has two tails. Keep one trail style per episode and put it in a helper,
  so the fix is one edit rather than four. More generally: **a suggestive
  silhouette is invisible to whoever drew it.** Nobody spots their own; this is
  what a second pair of eyes, and ideally a second age, is for.

## Comedy pacing

- **Give gags room to land.** The first real audience test (age six, ep 1)
  confirmed the two best-loved jokes were both deadpan-repetition gags — and
  both "moved past rather quickly". Repetition and deadpan need *time*, not
  emphasis. This is a general rule for the series, not a one-episode fix:
  - A list/roll-call line gets a per-line `speed` override in `narration.mjs`
    (slower than the character's default) so the items separate.
  - A visual punchline (card, reaction, reveal) gets a **held beat of
    silence** — on screen alone for ~1s *before* the next line starts, via
    `gapFrames` on the preceding turn. Never let the next line begin under
    the punchline.
  - Don't telegraph: an emotion change that anticipates the punchline (the
    default 8-frame `useEmotion` lead) can leak the joke into the silent
    hold. Cut the lead down for held-beat scenes.
  - **Deadpan is stillness.** Nothing new enters the beat *or the button* — no
    bubble, no gesture, no entrance, no emotion change. A hand still waving
    under a flat line is the character selling the joke, and the button itself
    stays unseasoned (`emotion: "auto"`); the laugh is in the silence in front
    of it, not in the read.
- **"Not enough funny moments" is a measurement, not a taste note.** Before
  proposing a single joke, tabulate the episode scene by scene: start time,
  length, every laugh beat, and a grade for each *at the target age* (mark the
  parent-only ones and exclude them). What comes out is actionable — ep 1 of the
  kids' series lands a laugh every 22–25s and never goes more than ~45s without
  one; ep 2 landed one every 50s and had three stretches over 70s. Name the
  sags by timecode and put every change inside one.
- **Track the max gap, not the average.** The average is the wrong number for a
  long episode: chasing it means inventing ten more beats, and an episode can
  sit at a healthy cadence overall while failing badly in two places. Ep 3
  averaged one beat per 40s — between ep 1 and pre-punch-up ep 2 — and still had
  a 79-second stretch in it. Name the stretches over ~45s and fix those; leave
  the average alone.
- **The sag follows the diagrams, not a fixed act.** "The mechanism act should
  be the funniest act" is the *writing*-stage rule and it works — ep 3 followed
  it and its mechanism act came out with the dry roller, the pinball and a
  41-second scene with four beats in it. What the density map then found is that
  the sag had simply **migrated to whichever act was carried by drawn
  geometry**, which in that episode was Act Three: two cross-section diagrams
  back to back, forty-five seconds of narrator over drawn geometry, and neither
  of the two comedians on the payroll on screen. So the general rule is about
  *stretches*, not acts: **any stretch carried by drawn geometry needs a
  character beat inside it.** A diagram cannot be funny; a character standing in
  one can. Audit by what is on screen, not by act number — and expect the answer
  to move episode to episode.
- **Cadence is measured on spoken lines, against the shipped cut.** Two method
  rules from the ep-3 rewrite: a planning document's density self-score is a
  claim, not evidence — recompute the laugh-gap map from the generated
  manifest with the real timeline arithmetic before believing any number. And
  visual-only business does not feed the laugh clock: a six-year-old is
  listening as much as watching, and a written-and-funny stage direction with
  no sound is invisible to the ear (ep 3's max gap barely moved even when
  every sight gag was credited as a laugh). Sight gags are free garnish on
  top of a healthy spoken cadence, never a substitute for one.
- **An ensemble is only an ensemble if its members answer each other.** Count
  replies, not lines. Ep 3's first cut cast seven colours and shipped zero
  colour-to-colour replies — 4.5% of spoken time, four one-way addresses,
  nobody wanting anything anybody else had — and the screening verdict was
  "they barely interacted". The fix that worked was structural: every
  ensemble member gets a WANT, expressible inside its single cast emotion,
  and the comedy is the wants colliding in recurring two-hander engines.
  When a screening verdict says "dry", rewrite wants and replies; adding
  beats to the existing skeleton is the pass that changes nothing.
- **A set piece belongs to its characters.** The race that "zoomed by" was,
  measured, 50% narrator with no incident, no reaction to any exit, and
  never two seconds of silence. In an ensemble set piece the narrator's
  lines convert to character beats, every exit or incident gets an on-stage
  reaction, and something has to happen TO somebody. Corollary: deadpan
  needs liveliness to push against — a wall-to-wall stillness discipline
  (ep 3 shipped 42 "nothing enters this beat" holds) starves the comedy it
  was protecting. Held beats stay empty only where they are the episode's
  spine; everywhere else, ensemble business is allowed in.
- **The fix is structural, not additive.** The temptation on any sag is to add
  jokes on top. Don't. Two moves, both of which make the gag *be* the lesson:
  - **Put the funny characters inside the mechanism scenes and let them deliver
    the facts.** Ep 1's cloud-hotel manager being FULL is literally
    condensation; ep 2's sun objecting to "the sun does not warm the air" is
    the ground-heating fact, said by the character it is about.
  - **Give the reactor an attitude or three.** A hero whose every line is the
    audience's line said for them ("Whoa!", "Wait, I am going UP!") is good
    pedagogy and zero comedy. Two or three lines of *opinion* across an act
    cost nothing and no new sets.
- **The roll-call gag is a kids'-series signature — give every episode one.**
  Ep 1's most-quoted joke was Drip greeting a queue of identical raindrops by
  name; the six-year-old's request for ep 2 was literally "more Hi Drop, Hi
  Droppy". The shape: a character cheerfully naming near-identical strangers →
  one flat explanatory line from the narrator → an unbothered button from the
  character. Two things make it worth its runtime:
  - Build it out of a picture the scene **already** has (ep 2's was staged on
    the dozens of identical warm puffs that were rising alongside Puff anyway),
    so it costs four eye-lines and a wave rather than a new set.
  - Pick the one whose joke is also the lesson — four other Puffs is "this
    happens to *all* the warm air", made as a picture two scenes before the
    narration makes it as a sentence.
  - **Fire it twice.** Ep 2's punch-up found re-firing it was the cheapest big
    laugh available in the episode, and ep 3's found the same thing
    independently: a greeting in Act One and a *goodbye* in Act Three, same
    three-part shape both times, the second one built on a departure the scene
    was already staging. Plan the second firing at script stage rather than
    retrofitting it — it is the highest-value item in every audit so far.
- **A crowd that has faces is a comedy cast that costs nothing, as long as
  nobody gives it a line.** Ep 3's seven colour blobs were written silent (seven
  speaking colours is seven auditions) and then used as diagram elements. They
  are not: they have faces, they bob, wave, march and ricochet, and a sight gag
  costs zero runtime, zero synthesis and zero voices. One of them — Violet, the
  one nobody ever notices — carries a three-firing running gag with a name, an
  arc and a punchline for one two-word clip. Two conditions, and both are hard:
  - **The same body every time.** Same member of the crowd, same phase, same
    silhouette, or it is three different accidents instead of one character.
  - **Never give it a line.** The moment it speaks it is another voice, another
    audition and another cast-table row — and for this gag the line would also
    kill it, because the joke is that nobody notices him.

## Speech bubbles

- **Six words, maximum** (`MAX_BUBBLE_WORDS`; the component warns above it).
  A six-year-old reads a bubble by shape. Longer than that and it is a caption
  floating in the sky — and the kids' series has no captions.
- ≥44px is the floor for *any* kid text (`kidType.min`); bubbles default to
  60px. This is deliberately above the financial series' 34px.
- **The tail points at the speaker.** It leaves the bubble's bottom edge, so
  the bubble goes *above* whoever is talking, on their side. A bubble below the
  speaker has its tail aimed at the ground. When a crowded frame forces the
  bubble away from its speaker (`at: { x }` in `Bubbles`), move the tail with
  it — `tailAt` takes the speaker's composition x and the tail lands under
  them, clamped to stay on the bubble. A tail pointing at nobody reads as
  narration. The tail cannot stretch, so a speaker far from its bubble
  (a crater crop, a portrait of a mountain) still gets a tail aimed at the
  air: offset the mark toward the bubble or aim the tail by hand (ep 5's
  `aimTails` pattern, in three files pending kit promotion). A face whose
  mouth is the only part on screen tails from the MOUTH, never the eye —
  the volcano's first line in series history shipped off his eye in the
  skeleton and was caught in review.
- **`mix-blend-mode` does nothing inside these worlds.** The overlay and
  cast layers are stacking contexts, so a blend composites as `normal` and
  merely lightens; draw the effect (a tint rect, an opacity ramp) instead.
- Bubbles pop with a spring and grow *out of the tail* (`transformOrigin`), so
  the line looks like it came from the mouth. They never fade in like captions.
- **A bubble outranks every graphic in the scene.** Word cards, rule stamps and
  full-width banners all own a z-index; a bubble behind one is unreadable, and a
  banner parked where a speaker's headroom should be is not a stacking
  preference, it is the scene not working. If a persistent graphic owns the top
  of frame for the whole scene, that fixes where every speaker under it can
  stand and how fast they can move through — solve for it before staging.
- **Per-line `fontSize` exists for one gag: the same words, twice.** A
  try-fail-succeed where the character says the identical line small and then
  huge is the punchline drawn in the medium a pre-reader reads fastest. Use it
  for that and not for emphasis, and never go below `kidType.min`.

## Big Word cards

- One `WordCard` per vocabulary word the episode is actually teaching, and at
  most one a minute. Two in quick succession stop meaning "learn this".
- **Build one only with `BigWordBeat`** (`src/lib/kid/BigWord.tsx`): freeze the
  action, slam the word under a `CutFlash`, split it into syllable blocks that
  hop as the character chants them. Identical every time is the point — a
  six-year-old learns the format and shouts along. A *rule* is not a word: give
  it its own treatment (episode two stamps `WARM AIR RISES`), or the signature
  stops meaning "learn this word".
- Letters bounce in one at a time so the word is *spelled*, not revealed.
- **The blocks hop when the syllable is *said*.** The default splits the chant
  clip evenly, which is right only if the chant is nothing but the syllables at
  an even pace. If it carries a shout after the spelling, or the voice leaves
  gaps between the letters, pass `beats` — the fraction of the clip each block
  lands on — and *measure* it (`ffmpeg -i <clip> -af
  silencedetect=noise=-30dB:d=0.06 -f null -`, then take the midpoint of each
  spoken run). Re-measure whenever the line is reworded; a spell moment where
  the card is a beat behind the voice is worse than no card.
- The starburst stays behind the banner. It is decoration, and because the card
  owns a z-index, anything that overflows the banner draws on top of the
  characters' faces.
- **Never `-webkit-text-stroke`; outline display text with `kidInkOutline()`**
  (`src/lib/kid/theme.ts`, 2026-08-01). Text-stroke outlines each glyph
  *contour* separately, and an iPhone resolves `system-ui` to a variable font
  that keeps its overlapping components — so on the phone a stroked "A" shows
  every bar it is assembled from. `paint-order: stroke` hides the seams in
  Chrome but WebKit only honours it for SVG, which is exactly how the bug
  survived every laptop preview. The helper draws the outline as a ring of
  text-shadows cast by the glyph's finished silhouette (seamless everywhere);
  pass it half the stroke width it replaces.

## Mouth sync

- **A character's mouth moves if and only if its own clip is playing.**
  Dialogue scenes declare `turns: [{clip, speaker}]` in `buildTimeline`;
  `useSpeaking(scene, speaker)` (or `isSpeaking`) is what the `speaking` prop
  is wired to. Never hand-time a mouth against a take.
- The mouth amplitude is three detuned sines with forced closures
  (`mouthAmplitude`), not a metronome, and the resting shape is the emotion's
  own mouth — so a character who stops talking stops on a smile, not on a gap.
- `DialogueAudio` mounts each turn at its offset; a scene is either one clip or
  one exchange, never both.
- **A spoken count is a metronome: build it as an onset grid.** Kokoro pads
  each number clip with ~0.9s of silence, so clips laid end to end count at
  ~1.3s and a lesson like "three counts a kilometre" turns false on screen
  (ep 6). Measure each number's word onset, put the onsets on a fixed grid
  (30f) with negative gaps, assert clip + gap = grid at load, and key the
  staging (fingers, rings) to the onset, not the clip edge. With overlapping
  tails `useStage` must be latest-turn-wins or the next speaker's mouth
  stays shut. Anything a kid counts along with must be on the grid.

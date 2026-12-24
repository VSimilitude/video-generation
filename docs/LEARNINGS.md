# Learnings

One dated entry per finished video — written at step 6 of `docs/PROCESS.md`,
before starting the next one. Format: what worked, what didn't, what to do
differently next time. Keep it specific; "pacing felt off" is useless six
months later, "scene 3 needed 40 more frames because the diagram and the
caption arrived together" is not.

Conclusions that should bind future videos get promoted into
`docs/STYLE.md`; this file stays the raw log, including the things we tried
and abandoned. Newest entries at the top.

---

## 2026-12-23 — lightning (One Question for Flash): two writers, a drafts page, five cuts in a day

Story, casting, build, five cuts and release in one day and one session. Mike on the last cut: "Boom that's
it. Ship it". The kids have not seen it yet.

- **Two writers and a merge is now standard** (Mike: "keep this going forward"). Same brief, two drafts that never saw
  each other. Fable brought the premise and the shape (Boom's question, one blink in slow time, the replay); Opus
  brought Rodney and most of the jokes. The review of the merged script found eleven real problems.
- **All of them missed the "but why?"** The brief had ruled out plus and minus, so nothing said why the ground reaches up. Mike
  asked. Check the brief itself for gaps before it goes to two writers.
- **Mike picks the premise on a short pitch, without names or verdicts**, then the voices on a casting page.
- **The drafts page beats everything before it** (Mike: "works much better for this"): notes with a time in the film,
  open ones on top, answered ones dimmed with what was done. Notes land 2 to 11 s after the moment they mean.
- **I posted the wrong cut once**: the page was made while the render was still running. Now one command renders,
  checks the length, and only then posts.
- **A re-staged scene can lose what was liked.** The sleep gag became a picture of its own and the slide down the pole was gone.
  Compare the new scene with the last cut, not only with the note that asked for it.
- **When he hears "a bit of the old sound", he is right.** The hummed note was replaced in the thunder and left in the crack.
  Search for every use of a sound before calling it replaced.
- **Respelled words: read the phonemes first.** `phonemizer` in node_modules shows what the voice will say in a second. "full gyuh rite"
  is "full JYE-uh rite"; "fullgurrite" is right.
- **The guessing game for the fun fact did not work** (not clear). The fact that worked comes out of the story and pays off two
  earlier jokes.
- **Too much for one session.** This one also held the thunder ending, the tides story and the drafts page, and ran out of
  context. Mike: one episode per session, infrastructure elsewhere.

## 2026-12-22 — ep 7 build notes (The Case of the Missing Moon): a new look and a smaller process

First episode built on the Mac, by Opus 5.6 in one session, with one Fable
sub-agent. Mike on the look, from one still: "This is cute yes"; on the first
contact sheets: "a huge step up". The kids have not seen it yet.

- **What was wrong was the pictures, not the paint.** The remaster added paper,
  boil, ink and planes to the same staging: small characters spread over empty
  rooms, one shared face with white eyeballs, a black cut-out for the kid. Texture
  cannot fix that. The new cast (`src/lib/cute/`) changes proportion and light:
  solid dark eyes set low and wide, tiny mouth, big blush, every body lit from the
  scene's one direction. No AI plates: the lawn is drawn in code and takes a `Sky`.
- **3D was tried first and rejected in one look** ("a tad creepy and less cutesy").
  It cost under an hour because it was three stills, shown at once. Show a style
  still before building on it. The clay kit is banked for a 3D episode (BIBLE §5).
- **Two independent scripts, then a merge, then a hostile review by the other
  writer.** A had the engine (a detective case), B had the better jokes and
  geometry. The review of the MERGED script found what neither draft had: after a
  full moon there is no early-evening moon for two weeks, so an empty dusk sky
  proves nothing. The missing moon moved to broad daylight.
- **Compute the lesson.** `litPath(phase, R)` draws the lit part of a ball exactly;
  the moon, Rock, the kid's drawings and the "from our lawn" window all use it, so
  no shape can be on the wrong side by accident.
- **Mouths follow the recording** (`scripts/build-mouths.mjs`): one loudness digit
  per frame. The same data trims the silence engines pad clips with.
- **Contact sheets of the whole film** (`scripts/film-sheets.sh`), one frame about
  every two seconds, found some 25 faults in one pass: bubbles over faces, a gap at
  the horizon under a vertical camera move, a hat over eyes.
- **Transcribe every clip** (`scripts/voice-check.py`) when nobody can listen. It
  caught "Here." heard as "Yeah." and "Doug!" as "Duck!", both punchlines. One- and
  two-word lines are the risk: give them a word or two more.
- **Mike's notes on the first film** (2026-12-22): the dark side of the moon was too
  visible; walking round Rock read as the world turning. Both fixed as above.
- **Speed.** The eight-and-a-half-minute film renders at half size in about four
  and a half minutes on the Mac.

## 2026-11-15 — remaster retro (Drip's Big Adventure re-animated — look-package campaign)

`DripWaterCycleRemaster` (src/videos/water-cycle-remaster, 18341 f = 10:11),
ep 1's script and timing table verbatim under the Step-2 look package
(docs/ANIMATION-ROADMAP.md), shipped as a separate gallery tile next to the
untouched original. Autonomous mode; every call is in
`remaster-decision-log.md` (D1–D39). **Mike has not watched it yet: nothing
below is his verdict.** This entry is written by the showrunner who took over
at 21:18 on build day after a crew loss; the waves before that (kit, PaintDemo
gate, skeleton, acts) are summarised from the decision log and reports, not
from memory.

**What the look package bought, by the rubric (V1–V8, fork-scored on stills).**
First-pass act means were 7.55 (act 2), 7.1 (act 3) and 7.1 (recap), all
ACCEPT WITH FIXES; after the polish and recap fix passes the final review
scored the changed scenes 7.45 / 7.69 / 7.35 / 7.41 (acts 1/2/3/recap). Those
two sets are different reviewers on different frame samples, so read them as
"everything sits in the mid-7s", not as a measured gain. What the scores say
consistently: staging, camera verbs, bubbles and Big Words (V5, V7) were
right first time because the shot plan fixed them before any builder
started; the two weak axes in every act were **V1 medium on plates and
near-plane props** (smooth digital renders, flat kit props, uniform strokes)
and **V3 light not reading on the characters** (the rig was correct in the
table and invisible on screen). The fixes that moved V3 were all "make it
bigger than feels right": rim wider than the ink line, lit band stronger, a
visible multiply pool for a cast shadow, a lamp that emits a cone.

**Two review passes caught different things.** Pass 1 (per act, right after
build) caught design-level misses: the s34 ring was a poster of four places,
not water going round (the one pedagogy defect of the campaign); the desk
and sign differed between act 2 and act 3 because two builders drew them
independently; a grass plate crossed the hero's face. Pass 2 (one reviewer
on the merged tree) caught what only exists on the whole film: the s08
transient below, the s28/s35 bathtub mismatch, a Big Word tag cropped by a
camera follow. Between the two, the replacement polish builder's eye audit
of its dead predecessor's 18 worklist items found 4 wrong on stills (bubble
tail still on the crown, mounds still black, left key still invisible,
moose shadow not on Drip) and 1 missing. A "DONE" in a report is a claim.

**The s08 transient: sampled stills cannot see one-second defects.** On the
pull-out before "Every ocean!" the foreground swell showed both ends as a
dark slab for about 32 frames. Every gate passed: typecheck, hook lint, the
every-frame render (it only proves the frames render) and three rounds of
stills that sampled scene midpoints. It was found by luck, because the final
reviewer sampled a camera move. The class is "geometry that is only exposed
at a camera extreme". Gates that would catch it, cheapest first: (1) stills
at the camera EXTREMES of every scene, not the midpoint: min zoom, max pan,
max roll (the frame numbers come from the scene's own cam function); (2) a
contact strip from the 0.25 validate mp4 at one frame per second, viewed by
a fork: the render already exists and costs nothing more; (3) an overscan
lint: any full-width shape on a plane must span the frame at the scene's
minimum zoom times the plane's depth factor. Do (1) and (2) from the next
episode. Three earlier bleed fixes in the same campaign (rolled plate
corners, a panned haze veil, a rotated sky gradient) were the same class.

**flux-schnell ignores negative prompts.** "No gloss, no chrome, no 3D
render" came back glossy, chrome and 3D twice; rewording positively ("a
loose hand-painted gouache illustration from a children's picture book …
flat chalky colour, two or three flat tones") fixed bathtub, tap and dog
bowl in one to three rolls. The same applies to content: "no sun" does not
work, "under a soft overcast sky" does. Gag objects that must match across
scenes (the rubber duck) should be drawn SVG props, never prompted into a
plate.

**Plates keyed offline worked.** Non-sky plane plates are prompted on a flat
key colour and keyed by `key-plates.mjs` into alpha webp with the depth
atmosphere baked in (D17), so planes cost nothing per frame. Its cost showed
up later: stray keyed specks read as stains (an `erase` list was added), and
every re-roll needs a re-key and a manifest regen, which makes three shared
generated files (`.cache.json`, `plateManifest.ts`, `backgrounds.mjs`) the
merge surface between parallel builders. It merged clean here only because
the builders touched different keys.

**Crew loss and recovery.** At 21:04 the orchestrator session and all agents
died with two builders mid-edit (21 dirty files in a worktree, two in the
main tree, one report saying IN PROGRESS, one with no report). Recovery took
about 15 minutes to a running crew: typecheck + hook lint on both trees as
found, read the diffs, simulate the three-way merge on the overlapping
files, then two FRESH builders each briefed "audit the inherited edits by
eye first, then finish". Nothing was lost and nothing was redone, because
state lived on disk: worklist files, review files, a decision log, a live
HANDOFF. What was missing and cost time: the dead builders' briefs existed
only in a dead transcript (write briefs to a file before spawning), and one
gate log gave no way to tell whether the render started before or after the
builder's last edit (stamp the gate: write `git diff --stat | sha1sum` and a
start time as the log's first line, and always `echo EXIT $?` into it). The
re-gate that ambiguity forced was cheap; shipping an ungated edit would not
have been.

**Quota pacing.** The window was tight twice (8.8M headroom against an 8M
batch). What kept it inside: renders are CPU, not tokens, so they were
chained into single background jobs with one blocking wait instead of
polls; reviewers were fresh narrow agents writing to files rather than forks
of a large context; and the one-constant s08 fix was made by the showrunner
directly (D38) instead of through a builder. That last one is an exception
to "builders build", justified only by size and logged as such.

**Open at retro time.** Mike's ten eye-checks and the overturnable calls
(D35 deferred polish, D37 calls inside the polish pass, D39 ship-with list)
are in docs/HANDOFF.md. Not judged by anyone yet: motion (the s34 drops and
process marks), audio in context, and true phone-size viewing.

## 2026-10-26 — storm retro (Boom and the One, Two, Three — kids ep 6)

Written the day the cut shipped (commits 6841034 → 13b1e90; 28,049f =
15:35), by the showrunner, BEFORE Mike's pass — so every TOP item in
`src/videos/storm/ep6-decision-log.md` is PROVISIONAL and the bible marks
them so. First "straight to a deployed cut" campaign: no sign-off stops at
brief, treatment or script; every creative call logged TOP-first with its
rejected alternative and reversal cost; Mike judges the deployed episode.
Canon went into `docs/kids/BIBLE.md` (ep-6 row, Boom + Flash blocks, the
hail and Stony, moon canon, ledger). What the day taught:

- **Straight-to-cut works when the decision log IS the sign-off.** Two
  parallel treatment writers → synthesis → script → narration → skeleton →
  two parallel act builders → recap, in one day, zero waits on Mike, ~40
  logged calls. The cost is a long TOP list and a tease card the kids may
  see before he rules — the log says "overturn EARLY" and must be read
  top-down the day he watches.
- **The count-honesty check belongs at SCRIPT stage.** S12: Blue's 88f
  line sits between the flash and "One.", so flash → "Present!" is ~6.3s
  under a three-count; a kid counting along gets six. The act-2 builder
  found it with a stopwatch — a builder can only stage the script's
  picture. The question to ask of every count in a script: **"does a line
  sit between the flash and the count?"** The Narrator's number is a
  measurement a kid is checking on fingers; nothing may sit inside it.
  Shipped as written; one-line SCRIPT-table reorder if Mike rules.
- **The onset grid made kokoro count.** Kokoro pads each number with ~0.9s
  of silence; clips laid end to end counted at ~1.3s and "three counts a
  kilometre" would have been false on screen. Fix: a computed grid (30f per
  count, NEGATIVE gaps against the measured word onsets, load-time asserts
  — 52 firings, clip + gap = 30), fingers rising from the clip's first
  frame and fully up at the measured +13f onset, `useStage` latest-turn-
  wins so overlapping silent tails do not shut the next speaker's mouth.
  Measure onsets; never trust clip edges for a rhythm.
- **Distance is `volume` on the turn, not a new clip.** Boom's arrivals are
  ONE recording; far firings are the identical clip at 0.85 / 0.6 / 0.45 by
  count (new optional `volume` on `DialogueTurn`/`TimedTurn`, additive).
  `sameAs` discipline survived; nothing re-bought. Sound design otherwise
  is picture-only (glass rattle, mug ripple) — the suite has no SFX layer
  and the box no ffmpeg; a pure-node WAV wave is logged, not built.
- **Two parallel builders on shared files, zero conflicts: anchored
  insertion + `flock`.** Each act builder owned its act file; its only edits
  elsewhere were two prompt entries under `// ACT2-PROMPTS-ANCHOR` /
  `// ACT3-…` in backgrounds.mjs and two measured PLATES rows under the same
  anchors in common.tsx (Edit-only, append below the anchor); `npm run
  backgrounds` and `npm run site` were serialised with `flock
  /tmp/storm-site.lock`. This is what makes max-2 builders safe on one
  episode — brief it every time.
- **`generate-backgrounds.mjs --dry-run` deleted every cached plate, twice.**
  The early return sat AFTER the "drop deleted keys" sweep with an empty
  `nextCache`; both act builders lost plates (six restored from git, two
  from PNG copies as lossless webp, hashes unchanged). Fixed and verified
  (dry-run leaves all 10). Rule, now in STYLE: **a dry-run must touch
  nothing** — no cache write, no sweep, no manifest; the early return
  precedes every mutation. The tell was in the act-2 report, not a gate:
  "before committing, `ls` the plates" is a gate now.
- **Finger width < finger pitch, or a hand cannot count.** The kid's hand
  rig drew 24·s-wide fingers on a ~23.5·s pitch, so three or four raised
  fingers fused into a slab at phone size — on every count in the episode.
  Found by the act-3 builder after both acts landed; fixed to 18·s by the
  showrunner. Check a counting rig at 0.25 scale before the first beat.
- **Builders corrected the brief twice and were right both times.** The
  recap builder flipped the moon: the brief said "lit half AWAY from the
  sunset"; the lit side faces the Sun, so a first-quarter moon at dusk is
  lit TOWARD it — a kid checking this week would have caught the brief.
  The act-2 builder found the S12 count. The writer caught the "four and a
  half MORE kids" arithmetic the same way. Keep letting agents flag, not
  smuggle; briefs should say "check the physics of anything a kid can
  verify this week".
- **Cast by measurement again — this time the male band.** The by-ear
  winner `English_FriendlyPerson` measured 104.9 Hz across his 36 real
  lines: on top of Rock (104.9) and the volcano (105.8), who follows Boom
  directly in S16. `English_magnetic_voiced_man` (128.3 Hz, +3.5 st clear)
  shipped PROVISIONAL; FriendlyPerson's takes are on disk. New keeper in the
  bible: measure pitch gates on ORDINARY lines, not excited audition
  run-ons — run-ons pushed every candidate up.
- **Sampled review ratio held: 2 real finds (R1 roll-call bubble placement,
  R2 window-world isolation, both skeleton) in ~470 builder stills** across
  four waves; zero repairs on the act and recap waves. Same lesson as eps
  3–5: builder self-review is the lever, the sampled pass is the net.
- **Process: the harness cut every showrunner run at ~15–25 tool calls;
  `SendMessage` resume worked every time** and cost nothing because the
  state was in files (worklists, wave reports, decision log, HANDOFF
  in-flight). Plan showrunner waves as ≤15-call units with the next step
  written down before each heavy call. One session-limit kill at 09:54 ET
  took the showrunner and the narration builder together — recovery ~0
  (the builder's report was on disk; the showrunner re-keyed by hand, 249
  cached / 1 synthesized). Later the quota gate called a PAUSE and it was
  honoured cleanly — the first campaign where the pause was planned rather
  than suffered. Never talk yourself out of a PAUSE.
- **What did not get checked:** no ear pass on the deployed mix (Boom's
  chain source, Blue's `a2_32` above his s/word band, the one-word chant
  clips — the ep-4 risk class), no SFX, and the S12 count stands as
  shipped. The kids' verdict and Mike's pass are the next data.

---

## 2026-10-26 — volcano retro (Ember and the Mountain That Said Good Morning — kids ep 5)

Written by the ep-6 showrunner at the canon fold, two months after the cut
shipped (2026-08-25) and a week after the hub round rated it 🤩. Mike's own
tweak notes never arrived, so every TOP item in `ep5-decision-log.md` is
still PROVISIONAL and the bible marks them so. Canon went into
`docs/kids/BIBLE.md` (ep-5 row, Ember + volcano blocks, Sunny's new
steady state, ledger closures, a new "Casting constraints" section). The
process lessons:

- **The campaign survived three agent deaths because paid work lives on
  disk and plans live in files.** Showrunner #3 and both act builders were
  killed by the session-limit boundary bug mid-wave; #4 booted from
  HANDOFF + the decision log, audited the uncommitted tree (17/17 smoke
  stills, exit 0), adopted two orphaned plates by reconstructing their
  cache entries from the generator's own hash, and resumed. Nothing was
  re-bought. The rule that made it cheap: every wave writes its worklist
  and decision log BEFORE building, so a successor inherits a plan, not a
  transcript. Keep doing it; it is the whole recovery story.
- **Cast by measurement first, ear second — and the measurement found a
  wall.** The Ember audition (`scratchpad/ep5_ember_audition/
  MEASUREMENTS.md`) measured median f0, IQR, chars/s and centroid for
  every candidate against committed neighbour clips, and found Drip, Puff
  and Pip stacked in one 320–380 Hz band: "find the brightest voice" was
  the wrong brief; "read small and quick from below the wall" was the
  right one (`Playful_Girl`, ~270 Hz, +4.1 st clear). The dead builder's
  incumbent `Lovely_Girl` had 0.17 st of expressive range — it played
  "Done!" and the break identically — and had cited a measurement file
  that never existed. Two keepers now in the bible: the band is full, and
  MiniMax `pitch` is a re-render (+3 → +4.33 st on one voice, +1.88 on
  another), not a transform.
- **A scenery character's first line needs a mouth.** The volcano's
  portrait bubble tail anchored on his eye in the skeleton; the
  showrunner's sampled review caught it (his first words in series
  history must visibly come from the mouth). Both act builders then
  independently found the kit's tail cannot stretch and `tailAt` only
  slides within the bubble, so distant speaker marks leave tails pointing
  at nobody — ACT2's `aimTails` helper became the episode pattern, in
  three files. Kit promotion of a tail-aim primitive is on the backlog
  with the y>=170 clamp. Related: `mix-blend-mode` never works inside
  these worlds (overlay/cast layers are stacking contexts; it composites
  as normal and lightens) — now a STYLE line.
- **Sampled showrunner review after builder self-review: 1 find in ~340
  builder stills, zero repairs on the act and recap waves.** Builders ran
  135 + 141 + 63 stills with 10+ self-fixes each; the showrunner read 6–8
  per wave and found one real thing (the eye-tail). The ratio held from
  eps 3–4: builder self-review is the lever, the sampled pass is the
  safety net, and reading more stills into the showrunner would not have
  bought more.
- **Identity gaps as character worked and are cheap:** volcano 48f, Rock
  24f before every line, declared once in the script and never escalated.
  The 180f record silence after "It is today." was kept to the frame; the
  trim floor (>165f) was written into the script so no builder could
  "tighten" the series' spine. Write floors on the holds that matter.
- **Say the lesson once, plainly** (already a world rule from the hub
  round, re-confirmed here): the island-chain diagram implied "many
  islands AND one island ageing" and the 8-year-old could not resolve it;
  one Narrator sentence fixed it for 328 frames of kokoro. When the
  picture is the lesson, a sentence says it.
- **What did not get checked:** nobody ear-checked the one-word MiniMax
  clips or the four migrated clips in the new mix before the cut shipped
  — the same gap that let ep 4's chant through. The pre-written fallbacks
  were insurance nobody cashed. The kids' 🤩 says it landed anyway; the
  gap is still a gap.

---

## 2026-10-17 — the hub's first feedback round (Math, 8, via the family hub)

The first notes to arrive through the family hub (kthanks.com, four faces +
tap-chips + a free-text box per item) rather than over a shoulder. Six
entries in four minutes, every one of them actionable, and they came from
a kid reviewing alone on a phone. The loop is closed: what he types lands
in D1 and `npm run feedback` prints it. The round, and what it leaves:

- **"Thing that broke was the word photosynthesis."** (ep 4, tagged
  *Something broke*; Mike: "when it's trying to sound it out phonetically,
  it sounds weird"). The five-voice syllable chant — one clip per hero,
  four MiniMax one-syllable recordings and one kokoro, 31–35 frames apart.
  narration.mjs had flagged it as the episode's highest TTS risk and
  carried a Narrator-led fallback, and nobody ear-checked the five clips
  before the cut shipped; the eight-year-old did. **The ep-2 lesson again,
  verbatim: a pre-written fallback is only insurance if somebody actually
  ear-checks the thing it insures.** Ruling: the fallback, in both
  firings — ONE voice chants the word, the heroes keep the visual slams.
  Promoted to a world rule: five timbres a second apart cannot assemble a
  word; one voice can; the ensemble owns the blocks, never the syllables.
- **"Are there multiple islands or just one island going through
  different times?"** (ep 5, top marks, *Funny, Fun!*). The honest answer
  is BOTH, and that is the whole lesson of Scene 21 — but the cut only
  implied it ("It is the whole story, standing in a row."). An attentive
  eight-year-old could not resolve it, which means the line was a riddle,
  not a lesson. Ruling: one plain narrator sentence between `a3_49` and
  `a3_50` says it — lots of islands, one volcano, newest yesterday,
  oldest long ago, walking the row is watching one island grow up. **When
  the diagram IS the lesson, the Narrator states the lesson once in plain
  words; an implied conclusion is not a conclusion.** (The question
  itself is the eight-year-old's hook working as designed — a checkable
  mind-blower; Hawaii is the real one, and it is worth telling him.)
- **Praise is data too.** He named Ray's "Are we there yet?" escalation
  (five identical firings with growing silences) as the funny part of ep
  3, and quoted Puff's "You can't see me, but you can feel me" from
  memory, signed "From puff". Both are repetition gags that were given
  room. The pacing rule has now been confirmed by both kids, twice.
- **"I think it was too short and there should be more choices."** (the
  CYOA demo, the round's only flat face). The first audience vote for
  phase 3 — a 90-second one-branch mechanic demo read as an episode and
  was judged as one. Scope decision pending Mike (small expansion of the
  demo vs. the full pilot episode).

Process note: this is the first round where every note arrived with a
rating, chips and a timestamp. It is a better retro input than the
over-the-shoulder notes were — keep routing the kids through the hub.

---

## 2026-07-25 — swap-basics (build notes)

_Financial series #2, and the first video built entirely on the machinery
bond-basics v2 left behind — so also the consolidation pass. Watch-side retro
gets filled in after review of the deployed cut._

**Shape:** 10 scenes, 3:07 (5,602 frames), 175.3s of speech + 11.4s of tails.
Two more scenes and 14s longer than bond-basics v2, at the same
mechanism-level depth the v2 retro made binding.

**The promotions went well, and the reason is worth keeping**

- **`CashflowTimeline` → `src/lib/components/`** on its second video, as
  planned in the v1 note. The move needed three generalizations, each forced by
  a real requirement rather than invented for the API:
  - *Layout moved out of the component.* It used to wrap itself in
    `ContentArea`, which made "two of these on one screen" impossible. It now
    renders a plain sized block and the caller wraps it. bond-basics' two call
    sites each gained one `<ContentArea paddingX={80}>` line.
  - *`maxAmount`*, because two timelines that get compared have to share one
    dollar scale — otherwise the fixed leg's flat $40,000 bars would be drawn
    at full height on their own row and the comparison would be a lie.
  - *`scale: "linear"`*, because the compressive default exists to keep a $50
    coupon visible next to $1,050, and it would flatten the 30/45/50 spread the
    floating leg exists to show. Default stays compressive.
  - `subLine` and `showTicks` are explicit props with bond-compatible defaults.
    `subLine` deliberately does *not* derive itself from the flows: bond-basics
    cuts between two timelines where only the first has a `sub`, and deriving
    it would silently shrink the second one's geometry and make the cut jump.
    Generalizing a component is mostly a hunt for the places where "obvious"
    inference would break an existing caller.
- **A second promotion fell out for free:** bond-basics' yield dial became
  `src/lib/components/Dial.tsx` (label / value / angle / colour), because the
  pricing scene turns the same gauge to find the fair swap rate. The caller
  keeps the judgement calls — which direction is "good" is a scene decision,
  not a component one — and `dialAngle(value, center, range)` is the only maths
  that moved.
- **Verified the promotions were render-neutral, not just plausible.** Rendered
  bond-basics through the SSR harness twice — once with `HEAD`'s `Video.tsx`,
  once with the rewritten one — at 121 frame-states across all 11 scenes and
  diffed the markup: byte-identical. That took ten minutes and is the only
  reason "must still serve bond-basics unchanged" is a fact rather than a hope.
  Recommend this whenever code is promoted under an existing caller.

**Did `beats()` and the graph API hold up? (both were on trial)**

- **`beats()`: yes, unchanged, across 10 more scenes.** Every entrance in the
  video is a fraction of its own clip with a comment naming the clause. The one
  place it strains is `value`, where the narration describes the picture
  ("plot the swap's value against rates") in its *last* clause while the
  drawing has to start in the first — so the visual leads the words by ~10s and
  the fractions encode that deliberately. Fractions assume clause proportions
  survive rewording; that assumption held for all 10 lines this time because
  none were reworded after synthesis.
- **Graph API: yes, with two additions.** `ALREADY_DRAWN` did a new job here —
  not cross-cut continuity but "this chart is an echo, not an argument" (the
  `bondlink` mini-graphs mount fully drawn inside cards that spring in). Added
  `X_TITLE_BASELINE` to the barrel export so a scene can check the graph's
  lowest ink against `CAPTION_SAFE_BOTTOM` arithmetically instead of
  re-deriving 130. Two local children (`ZeroLine`, `RateLine`, both ~15 lines
  on `useGraph()`) covered everything else; nothing in the library needed to
  learn about swaps.
- **Two mirrored series is the easiest two-series case there is.** The v2 retro
  worried about the thin tritan margin on accent/good; here the pair is
  accent/warm and, more usefully, the two lines are *geometric* mirrors — even
  with no colour at all, "the one going up" and "the one going down" are
  distinguishable. Legend + per-marker chips still carry identity.

**Other build-side notes**

- **The registry-driven Root landed.** `src/Root.tsx` and `src/site/registry.ts`
  each imported every video with aliased `FPS as X_FPS` blocks; at three videos
  that was four blocks and two lists to keep in step. Both now read
  `src/videos/registry.ts`, and Root maps over it. Adding video #4 is one entry.
- **Arithmetic geometry checks caught nothing this time**, which is the first
  time that's happened — because the checks were written *while* laying each
  scene out rather than after. Three layouts changed shape as a result: the
  `legs` rows lost their per-row tick band on the fixed leg (the two rows now
  share one set of year labels, which is also what the narration says: "on one
  timeline"), the `hedge` survivor row rises half a pitch instead of a full one
  (a full pitch parked it on top of the faded pair), and the `value` legend
  moved into the empty wedge *below* the crossing after a numeric sweep showed
  the top-right corner is where the payer line lives.
- **Everything on screen is a pricing function.** 20 checkpoints in
  `pricing.ts`, including two that assert the two-leg difference equals the
  closed form `(r − FIXED)·N·A(n,r)` — the leg PVs and the plotted line are
  then provably the same arithmetic. The SSR harness additionally greps the
  rendered markup for 20 specific strings ($1,000,000 / $45,000 / −$10,000 /
  $111,004 / +$27k / …) so "the number came from the function" is checked, not
  claimed.
- **The flat-curve simplification is the honest cost of the video.** One rate
  is both the expected future reset and the discount rate, which makes the fair
  swap rate come out exactly equal to the market rate. It is documented at the
  top of `pricing.ts`, including the consequence that the 3% / 4.5% / 5% path
  in `legs`/`netting` is what the resets *turned out* to be, not the curve the
  swap was priced off.
- **First cross-video import in the suite:** swap-basics' `bondlink` scene
  imports `price3y` from `../bond-basics/pricing`, because the scene's whole
  claim is "same engine" and duplicating the function would make that claim
  false in the code. Flagged rather than hidden: if a third video wants bond
  pricing, that is the signal to promote it to `src/lib/` instead of growing
  video-to-video edges.

**Watch for on review**

- **`bondlink` deviates from the brief on purpose.** The plan said the short
  card's marker slides down and the long card's up. On one shared price/yield
  curve with one shared rate move, both markers would move the same way — so
  each card instead shows *its own winning scenario* (short: rates up, price
  down; owner: rates down, price up), which keeps the two markers moving in
  opposite directions and stays true. If it reads as "two different rate
  moves = confusing", the fix is to plot position value instead of price, at
  the cost of the literal echo of bond-basics' chart.
- **The `legs` → `netting` cut re-frames rather than continues.** Netting
  redraws the same money at a different bar scale with a centre axis. It may
  want the `ALREADY_DRAWN` treatment in spirit — identical geometry, then the
  merge — if the cut reads as a new picture.
- **`problem` has the tightest layout** (66px clear of the caption strip) and a
  two-line tick label under every bar. Check it at phone size first.
- **`hedge` spends ~7s after its last big move** (the net box lands at 62%).
  Same shape of risk the `duration` scene had in v2; if it reads as static, add
  a beat rather than slowing the cancellation.
- **`pricing` shows two identical $111,004 stacks** once the dial lands, which
  is exactly the point but might read as a rendering bug. The dial and the
  counting readout are what make it legible — watch that the eye follows them.
- Still **no headless Chrome**, so no frame has been *looked at*. The SSR
  harness now renders every scene at four frames and fails on
  NaN/Infinity/undefined in the markup, which catches broken arithmetic but
  says nothing about whether two boxes overlap. That gap is now three videos
  old.

**Still review (2026-07-25, headless Chrome working) — what looking caught**

Four defects, none of which the arithmetic checks could have caught, and the
reason is the same in every case: **geometry checks test end states; the
picture is wrong in between.**

- **`hedge` was broken mid-animation, not mis-laid-out.** The build note above
  records tuning the survivor's rise "half a pitch instead of a full one (a
  full pitch parked it on top of the faded pair)" — a check on the *final*
  arrangement, which was correct. What no one checked was the 24 frames while
  the two floating rows converged: they slid into the same slot at full
  opacity and rendered two 52px strings over each other as an illegible smear,
  then stayed there ghosted at 16%. Every static arrangement in that scene was
  fine. The transition between them was the bug. Fixed by making the
  cancellation strictly sequential — strike in place, fade to nothing, *then*
  collapse the space — so at most one legible row is ever in a slot, and by
  writing that invariant into the scene comment as a property of the whole
  animation rather than of its last frame.
- **Corollary for the checks themselves:** an arithmetic check should assert
  over the animation's parameter range, not its endpoints. "Do rows i and j
  overlap?" is a question with a `collide ∈ [0,1]` in it. Where that is
  awkward, the cheap substitute is what found these: render 5–6 stills across
  each animated beat and look.
- The other three were plain occlusions that only exist on screen: the
  `pricing` right-hand title wrapping to two lines and disappearing behind its
  own bar stack (the title box reserved one line's height), the `problem`
  "wanted: steady $40,000" label struck through by its own dashed line (the
  label's height was assumed, not derived from its leading), and — in the
  shared graph lib, so in both videos — readout chips sitting on top of the
  tick labels they were supposed to replace. Two of the three are the same
  mistake: **a text block's height was a guess, and the guess was one line.**
  Both now derive height from font size × leading × lines.
- **The graph fix went in the library, once.** `GraphChip` declares the box it
  occupies; `AxisTicks` (now mounted after the graph's children so it can read
  what they declared) fades any tick label that intersects a chip, with a 20px
  clearance band and a 26px feather so a sliding chip dissolves labels rather
  than popping them. No per-video code, and the "chip replaces that stretch of
  the scale" intent the margins were written around is finally true.

---

## 2026-07 — inherited from hero_swap

Not a video in this repo, but the source of the conventions the suite was
scaffolded with. Recorded here so the reasoning survives.

**What worked**

- **Build-time TTS beats runtime TTS, decisively.** Synthesizing narration
  in a script (`npm run narration`) instead of in the browser made output
  deterministic, made preview fast (no model load in studio), and — the big
  one — produced *exact clip durations*. Those durations are what make
  audio-driven scene timing possible at all; without them you're back to
  eyeballing frame counts.
- **Per-line caching.** Hash text+voice+speed; only changed lines
  re-synthesize, so the model is never loaded on a no-op run. Editing a
  script stayed a sub-second operation.
- **Auditioning by ear beats reading model cards.** `am_santa` won the
  cane-mode voice on the strength of a jolly, theatrical delivery, despite
  a lower grade on the model card than candidates it beat. Grades measure
  something, but not fit.
- **Generic, name-free narration lines maximize reuse.** Lines written
  without naming a specific hero/item could be recombined across variants
  and re-cut freely. Every proper noun in a line is a clip you can only use
  once.

**What didn't**

- **Initialisms.** "UR" was read as a word. Respelling to "U R" fixed it.
  Assume any all-caps token is wrong until heard.
- **Initial scene budgets were far too short.** Scenes ended up roughly
  1.6× the durations first estimated before they were legible — reading a
  caption, parsing a diagram, and hearing the line all have to fit, and the
  estimate only ever accounted for the line.

**Do differently**

- Estimate scene lengths, then assume they'll grow ~1.6×; plan the script
  length accordingly rather than discovering it at render time.
- Listen to every clip before any visual work (now step 3 of PROCESS.md).

---

## Next: pipeline-demo

_In progress — filled in as the deployed cut gets watched. Still to answer:
did the three-step diagram land on the narration beats, or did steps arrive
early/late? Were the `minFrames` floors ever the binding constraint (a sign
the script is too terse)? Did the 15-frame default tail feel like enough
between scenes?_

**What didn't**

- **The caption panel collided with the diagram content.** Watching the
  deployed cut, the bottom caption ran into the pipeline "bubbles". Two
  separate causes, both structural rather than per-scene:
  - *Root cause 1 — no shared safe area.* Every scene hand-picked
    `paddingBottom: 120` as its guess at how much room the caption needs.
    That number was never derived from `Caption.tsx` and nothing kept the two
    in sync, so it was wrong the moment the panel wrapped to two lines
    (64px offset + 166px panel = 230px occupied, against 120px reserved).
    Fixed with `CAPTION_SAFE_BOTTOM` (280px, derived in `src/lib/theme.ts`
    from a single `captionMetrics` object that `Caption` also renders from)
    and a `ContentArea` wrapper that captioned scenes use instead of their
    own padding. 1080 − 280 = 800px of usable height; the tallest stack
    (TimingDiagram, ~348px) now clears the caption by ~226px.
  - *Root cause 2 — the site leaked CSS into the video.* The player's
    letterbox `<div>` in `src/site/App.tsx` set `lineHeight: 0` to kill the
    inline baseline gap. `@remotion/player` does not reset inherited
    typography, so that cascaded into the composition: on the deployed site
    every text node without an explicit line-height collapsed to a
    zero-height line box and its glyphs spilled out of the panel they were
    supposed to sit in. Invisible in Studio and in `remotion render`, which
    both use the UA default. Fixed at both ends — `Backdrop` now pins
    `lineHeight: "normal"`, and the letterbox uses `display: flex`.

**Do differently**

- **Layout is not reviewable by reading the code.** Both of these were
  visible in one still frame and invisible in a diff, and cause 2 only
  reproduced in the deployed environment. Once headless-Chrome libs are
  installed, render a still per scene (and one through the actual site
  bundle, not just Studio) and look at them before calling a cut done — the
  same self-review step that catches a typo should catch a collision.
- Derive spacing constants from the component that owns the geometry.
  A magic number copied into four scenes is four bugs waiting for the
  component to change.

---

## 2026-07-25 — bond-basics v2 (rework)

Reviewer feedback on the v1 cut, verbatim: **"more depth, it can be longer"**
and **"animation should be meaningful and engaging — graphs drawn dynamically
(eg to show the price vs yield relationship, making it more intuitive)"**.

**What changed structurally**

- **7 scenes → 11**, and the one-line assertion "price and yield move in
  opposite directions" became four scenes that argue it: `discounting`
  (present value, built), `yield` (the rate that balances the equation),
  `curve` (the relationship drawn), `ratemove` + `duration` (the relationship
  used). Runtime 1:53 → 2:53.
- **A real pricing function** (`src/videos/bond-basics/pricing.ts`) now feeds
  every curve, marker and percentage on screen, with the narration's quoted
  numbers as checkpoints beside it. No point on any graph is hand-placed, and
  the readouts animate by re-formatting an interpolated *value*, never by
  cross-fading two strings.
- **New shared graph layer** — `src/lib/components/graph/` (`AnimatedGraph`,
  `GraphCurve`, `GraphMarker`, `GraphChip`, `GraphLegend`). Promoted to
  `src/lib/` on first use rather than after the second, deliberately: the
  financial series is a queue of videos that all want a drawn chart, and the
  API is video-agnostic (domains, ticks, units, draw-on windows — no bond
  vocabulary).
- **`beats()` promoted to `src/lib/narration.ts`.** It survived the rework
  intact across 11 scenes, which was the bar set in the v1 note.
- **The discounting scene is the "mechanism" bet.** Each payment detaches from
  its year, slides back to today shrinking by exactly its discount factor
  (label counting $50 → $47.62), and slots into a column whose height is the
  literal sum of the pieces. Heights are strictly linear in dollars —
  `CashflowTimeline`'s compressive scale would have made the parts *not* add
  up, which is the one thing this scene exists to show. The honest consequence
  is that the redemption is ~91% of the column and the two coupon slivers are
  ~19px each, so their numbers live in a receipt on the right instead of on
  the pieces.

**What worked (build side)**

- **`ALREADY_DRAWN`.** Scenes 8–10 are three `Series.Sequence`s mounting the
  same graph; 9 and 10 mount it already-drawn so the cut lands on an unchanged
  picture and only the marker moves. Without it every cut re-draws the axes and
  the continuity — which is the whole argument — evaporates.
- **`pathLength={1}` for draw-on.** Normalizes stroke-dash units to the path's
  own length, so no DOM measurement and every frame is deterministic. Gotcha
  found while wiring the 10-year curve: a section clipped away outside the y
  domain still owns its share of the path length, so the visible curve appears
  to start late. Fixed with a `range` prop that limits what gets plotted.
- **Both bonds are at par at 5%**, so the two markers in `duration` start on
  the same point and separate as the yield rises. That coincidence does more
  explanatory work than the −2.7% / −7.4% chips do.
- **Arithmetic geometry checks caught the two collisions again**, both in the
  graph's bottom margin: the x-axis readout chip reaches plot + 82px and the
  axis title's glyph tops were at plot + 89 (7px clear) — the gap is now 52px
  of margin, giving 16px. Same class of bug as v1's year-tick labels; the fix
  is the same discipline (derive the margin from the type scale, in one place).

**What to watch on review**

- **Runtime came in at 2:53 against a 3:30–4:00 target.** The approved script
  is 162s of speech; the remaining 11s is tails. Closing the gap needs more
  *script*, not longer holds — flagged rather than padded, because ~40s of
  added silence would undo the depth the rework was for.
- The `duration` scene has ~4.5s of narration after its last big move (the par
  line + drop bars land at 76%). If it reads as static, the fix is another
  beat, not a faster marker.
- **The 9→10 cut resets the marker** from 4% (where `ratemove` leaves it) back
  to 5%, and repaints it from the warm "readout" colour to the accent series
  colour, because scene 10 has two series and they have to be told apart by
  hue. Two deliberate discontinuities on a cut whose whole point is continuity
  — watch whether the "One more idea" line covers them.
- The dataviz validator rates our accent/good pair fine for normal vision and
  protan/deutan (ΔE ≈ 20) but thin under tritan (6.1), so the two-curve scene
  leans on the legend and per-marker chips for identity. The palette also
  fails the skill's lightness band, which targets a *chart surface*; our marks
  sit on a near-black backdrop with outlines and pass the contrast check.
  Worth revisiting if a video ever needs three series at once.
- Still no headless Chrome, so nothing here has been looked at as a rendered
  frame — the same gap flagged in the pipeline-demo retro, and it now covers
  five new scenes' worth of layout.

---

## Next: bond-basics (v1 build notes)

_Build-side notes recorded at ship time (2026-07-24); the watch-side retro
gets filled in after review of the deployed cut._

**Build-side, what worked**

- **Fraction-based beats.** Element entrances are resolved as fractions of
  the scene's own clip length (`beats(clip, fractions)` in `Video.tsx`),
  not literal frame numbers — reword a line, re-run narration, and the
  stagger moves with the voice. Candidate for promotion to
  `src/lib/narration.ts` if it survives the swap video. Caveats: assumes
  clause proportions are stable under rewording, and each fraction needs a
  comment naming its target clause.
- **Derived geometry caught a real bug again** (year-tick labels 3.6px into
  the price bar). Generalization: any component stacking absolute bands
  should sum its bands into its own declared height (`TIMELINE_H`) so the
  arithmetic is checkable in one place.
- `CashflowTimeline` is deliberately vocabulary-free (`t`/`amount`/`label`)
  and used twice on identical geometry — promote to `src/lib/` when the
  swap video needs it. Bar heights use a compressive scale
  (`(|a|/max)^0.45`) so a $50 coupon stays visible next to a $1,050
  redemption.

**Watch for on review**

- Springs that drive layout are clamped (`min(1, spring)`) so bars can't
  overshoot the reserved region — costs bounce on the key diagram. Decide:
  should the safe area carry an ~8% overshoot allowance?
- The `example` scene has a ~3.5s stretch between the −$1,000 arrow and the
  first coupon (the clause naming coupon/maturity). If it reads as dead
  air, add a beat for the year ticks, not earlier coupons.
- Colons in narration lines ("The face value: …") render as pauses in
  Kokoro — check they read as lead-ins, not hard stops.

### bond-basics — watch-side retro (2026-07-25)

v1 verdict from review: too shallow, animation decorative ("I'd like more
depth, it can be longer... animation to be meaningful and engaging...
graphs that are drawn dynamically"). v2 (mechanism depth + drawn graphs)
verdict: "definitely better." Conclusions now binding (in STYLE.md):
mechanism-level depth over definition-level; drawn graphs with moving
markers for quantitative relationships; motion carries the explanation.
Length: 2:53 accepted without complaint; depth-per-second matters more
than hitting a duration target.

---

## Next: water-cycle (Drip's Big Adventure — kids ep 1)

_Build-side notes (2026-07-25); watch-side retro pending the six-year-old's
verdict, which is the only review that counts._

- **Scale forced a new build shape**: 36 scenes / 125 clips / 9:33 was too
  big for one agent. Worked: skeleton-first (all scenes timed with real
  audio + placeholder staging → episode watchable end-to-end from day one),
  then acts staged in parallel by separate agents against a shared staging
  kit (scenes/common.tsx). The per-act scene-map merge meant zero
  conflicts.
- **Visual self-review scaled too**: agents rendered/inspected ~170 stills
  during builds; orchestrator did an independent 8-frame sampled pass and
  found one real bug the builders missed (Big Word freeze badges occluded
  by syllable blocks — fixed by measuring that no clear orbit existed).
- **Mid-build API-error recovery**: one act agent died on a server 500;
  SendMessage resume continued it losslessly. A completed agent could NOT
  be resumed later — plan fixes as fresh agents.
- **Dialogue infra** (multi-clip scenes, per-turn speaker windows driving
  mouths) worked first try and belongs in the permanent kit.
- Watch-fors on review: colon-free script still has risky exclamation runs
  (audition clips flagged); moose stillness + 5.7s "standing on nothing"
  hold are timing bets only playback settles; scene 29's ocean is the
  thinnest visual.

### The crash the six-year-old found (2026-07-25)

The verdict arrived as a bug report: the deployed player died at scene 14,
mid-episode, and stayed dead. React error #300 — "Rendered fewer hooks than
expected" — at frame 6286, the exact frame Drip drops through the cloud shelf.

One line, in `MythPillowScene` (`scenes/act2.tsx`):

```tsx
look={frame > S14_CONTACT ? "down" : useLookAtSpeaker(scene, cast, "cloudia", "left")}
```

A hook inside a ternary whose condition is a **frame threshold**. Before
`S14_CONTACT` the component calls N hooks; on the frame after, N−1. React
tears down on the transition. Fix was to hoist the call above the JSX and
leave the branch as a value pick — staging identical, hook count constant.

What this taught us:

- **Our entire QA pipeline was structurally blind to it.** SSR smoke tests
  and ~170 stills all sample *discrete* frames, and every discrete frame was
  correct in isolation — the component only ever renders once per still, so
  its hook count is never compared against anything. Hook-count bugs exist
  only *between* frames. Nothing that samples can see them; only contiguous
  re-rendering of one mounted tree can. We had no such check, so the first
  contiguous playback of scene 14 anywhere was on the child's screen.
- **"Hooks in JSX props" is where this hides.** The staging kit encourages
  `emotion={useEmotion(...)}` / `speaking={useSpeaking(...)}` inline, which is
  fine while unconditional — but it puts hook calls in exactly the place
  where adding a `cond ? a : b` looks like a pure presentational tweak. An
  AST sweep of all of `src/videos/*/scenes/` and `src/lib/kid/` found this
  was the only instance; the pattern is nonetheless a standing trap.
- **A crash is a content bug when the audience is six.** She could not
  reload, could not read the URL, and did not know the video had not simply
  ended. A blank page is indistinguishable from "it's over" — so the failure
  cost the whole rest of the episode, not just one scene.

Actions taken:

- `docs/PROCESS.md` §5 now gates deploys on an **every-frame validation
  render** (`remotion render <id> --scale=0.25`, must exit 0). Run for the
  whole suite; all three large compositions pass.
- **The player no longer bricks.** `src/site/App.tsx` wraps the Player in an
  error boundary *and* passes Remotion's `errorFallback`, so any composition
  throw becomes a "Something hiccuped — tap to retry" card with a button
  that remounts the player. Containment matters independently of the fix:
  the next bug of any kind should cost a tap, not the episode.

---

## Next: wind (Puff and the Kite That Wouldn't Fly — kids ep 2)

_Build-side notes (2026-07-26); watch-side retro pending._

**What worked (process maturity, ep 1 → ep 2)**

- **Comedy pacing as a design input**: the script shipped with 22 held
  beats (exact frame counts + reasons) and 40 per-line speed overrides
  already specified — zero pacing retrofits needed. The rule from ep 1's
  audience test transferred cleanly. (24 and 42 after the roll call went in;
  38 and 48 after the 2026-07-28 punch-up — the *format* absorbed both
  additions without argument, which is the point.)
- **The hook-order gate worked in anger, twice**: lint:hooks caught two
  React #300 patterns in act3 while it was being written (one flagged
  across agents mid-flight), and the every-frame render confirmed clean.
  The ep-1 crash class did not recur.
- **Puff's weighted-alpha design** (fill p^1.25, edge p^0.5, face p^0.45)
  solved hero-legibility-at-25%-opacity; the opacity ramp as character arc
  survived staging. Candidate STYLE.md rule: translucent characters keep
  face alpha ~2x fill alpha.
- **Orchestrator review still adds a layer**: after ~100 agent-reviewed
  stills, the sampled pass still found one real judgment fix (the Big
  Empty read as an ink blot at 0.46 fill; lightened to 0.24 — "slightly
  darker" means slightly).
- **A running gag can be planted with no dialogue at all**: the sleeping
  volcano (scenes 23–24, snoring smoke rings, one four-frame Puff glance and
  nothing else) cost ~130 lines of SVG, no narration and no timeline change,
  and it is now a series asset that a later episode can wake up. Two things
  made it work and are the reusable part: it seats on the *measured* horizon
  (drawn `HORIZON` in 23, the painted plate's y=606 in 24, sampled off a still
  rather than guessed) so it never floats or cuts the sea; and it was cut from
  scene 26 because `WaveTrim` covers the whole horizon band from the Big Word
  slam onward — a background gag that vanishes mid-shot reads as a bug, so the
  test for "does it go in this scene" is *continuously visible for the whole
  shot*, not *visible at all*.

**Ep-3 cleanup list**: done, 2026-07-27 — see "The consolidation before episode
three" below.

**Watch-fors on review**: Puff is now cast (MiniMax `Exuberant_Girl`, see
below) and the whole cast is off placeholders, but nobody has watched the
episode end to end with his voice in it; the recast character lines all want an
ear, particularly Cloudia's `angry` demand; spelled
"A. I. R." / "W. I. N. D." clips need an ear (done 2026-07-31 — the second
failed, see below); scene 30 is prop-crowded;
scene 35 map has place-name text (cut for pre-readers?); the 75f kite payoff
and the rock's stillness are timing bets pending playback. Since the punch-up
(2026-07-28), add: **all thirteen Sunny lines**, which are new recordings on the
restored kokoro `am_puck`, and the sixteen new punch-up lines — the four
deadpans among them (`a2_21d_cloudia`, `a2_38c_narrator`, `a3_23b_puff`,
`rc_11b_puff`) are the ones that fail by being *sold*.

### The six-year-old's two notes (2026-07-27)

First watch-side feedback on ep 2, and both notes were about the same thing:
who is talking, and how much room the joke gets. Both are now general rules.

**1. "The beetle and the leaf sound like the narrator."** They did — the
Narrator cameo-voiced all three on-screen bit-parts (beetle, leaf, rock) under
a self-imposed "never grow past five actors" guardrail. That guardrail was
cheap for the wrong thing. The beetle/leaf gag is *somebody else* failing to
notice Puff; delivered in the storyteller's voice it collapses into the
storyteller asking a rhetorical question, and the episode's central repetition
gag — three firings, five minutes apart, with the whole ending banked on the
third — was being carried by a voice the audience had already filed as "the
narration". Recast to `Patient_Man` / `Calm_Woman` / `Deep_Voice_Man`, ~$0.03.
**The rule that replaced the guardrail: a body with a face and a line gets its
own voice.** Voice count is not a budget worth defending; a MiniMax bit-part is
three cents.

Three things fell out of it that will happen again:

- **Recasting is a text edit.** The rock's "Ohhh yeah" was a Kokoro spelling.
  Moving the line to MiniMax, where a repeated letter reads as separate
  syllables, meant respelling it — exactly as Puff's "Poooof"/"PUUUSH" had to
  be when *he* was cast. Sweep a character's sound words whenever it changes
  engine; the rule was already in STYLE.md and still nearly got missed, because
  "the rock" did not feel like "a character being recast".
- **Keys are wiring, not casting.** The three cameos kept their `_narrator` line
  keys. Renaming would have touched `Video.tsx`, every `SPEAKER_VISUAL` map and
  every bubble map for zero gain — the staged speaker is a per-line override
  (`useStage`), which is precisely the indirection ep 2 built for these bodies.
  Worth remembering the next time a key looks wrong: check whether anything
  actually *reads* it.
- **Determinism is a feature you only notice when you lose it.** Kokoro gave
  identical clips for identical text for free, so "identical text, identical
  speed" was a sufficient production note for a repetition gag. MiniMax
  returned the beetle's one sentence at 2.20s and then 2.84s — a 30% swing in
  the line whose entire job is to sound the same. The generator grew
  `{ sameAs: "<earlier key>" }`, which copies a clip under a second key: no
  synthesis, no API call, no dice roll. **Any repetition gag on a paid remote
  model should share one recording rather than order two.**

**2. "More Hi Drop, Hi Droppy."** The single most-quoted joke from ep 1 was
Drip greeting a queue of identical raindrops by name. Ep 2 now has the same
shape in Scene 15 — Puff greeting four of the dozens of identical warm puffs
rising with him ("Hi Puffy. Hi Puffington. Hi other Puff. Hi Puff the third."),
a flat Narrator explanation, and an unbothered button. **This is a series
signature now; every episode should have one.** The shape: a character
cheerfully naming near-identical strangers → one flat explanatory line → an
unseasoned button from the character.

Two things made it cheap to add, and both are reusable:

- **It cost no new staging idea.** The scene already had the picture — dozens
  of identical puffs holding station around him. The gag needed four of them
  addressed individually (a wave, an eye-line, a bob back), not a new set. Look
  for the joke the shot can already tell.
- **It does pedagogy for free.** Four other Puffs is `a2_22_narrator`'s point —
  *this is happening to all the warm air, not to one special puff* — made as a
  picture two scenes before it is made as a sentence. The best gags in this
  series are the ones that are also the lesson.

Cost: 12.6s of runtime (11:40 at the time, over the 10–11 min target — the
roll call is worth it, but that is a real trade; the punch-up below took it to
12:20 and fired the gag a second time). The rising shot needed a new
high-cloud parallax band to have anything left to climb past; **a shot that
gets longer needs its world checked, not just its timing** — the parallax
layers had all scrolled off the bottom by the old scene's end. That warning
paid off again immediately: Scene 16 nearly doubled in the punch-up and had to
be re-checked for the same failure.

### The comedy punch-up, and a recast reversed (2026-07-28)

The six-year-old's third note on ep 2 was *"it didn't have enough funny
moments"*, and engagement sagged. That is not a note you can act on directly,
so the first half of the work was turning it into a measurement.

**The density map is the reusable part.** Before proposing a single joke, the
episode was tabulated scene by scene — start time, length, every laugh beat in
it, and a grade for each (*for the six-year-old*, with parent-only smirks
marked `(adult)` and excluded). Three numbers fell straight out and they made
the note actionable:

- Ep 1 lands a laugh roughly **every 22–25s** and never goes more than ~45s
  without one. Ep 2 landed one roughly **every 50s** and had three stretches
  over 70s. The complaint was not a taste difference; it was a measurable
  halving of gag density in a longer episode.
- The three sags were nameable and locatable: 4:28→5:40, 7:35→8:45 and
  8:53→10:48. Every change went into one of them.
- The diagnosis the map produced was sharper than "act two needs jokes":
  **ep 1's mechanism act is its funniest act** (Cloudia's hotel-management
  stress *is* condensation), and **ep 2's is its least funny** — its two
  comedians are offstage for the whole of it and the Narrator explains a
  crayon diagram to an earnest Puff. Puff is a *reactor*: his Act Two lines
  are all the audience's line said for them, which is good pedagogy and zero
  comedy.

**So the fix was structural, not additive.** Both moves are general:

1. **Put the funny characters back inside the mechanism scenes and let them
   deliver the facts.** Sunny now brackets the ground-heating fact (it is a
   fact *about him*, and the crayon sun in the diagram grows a face and objects
   to it); Cloudia gets one Act Two scene where her hotel is FULL *because*
   warm air rises; Sunny takes the "same sun" control variable in the sea-
   breeze comparison with two words. Every one of those is the lesson said by
   the funny character instead of by the Narrator.
2. **Give the reactor two or three attitudes instead of only wonder.** Puff now
   apologises to a hole, predicts Sunny's fourth brag before it lands, tries a
   polite little push before the big one, and does Cloudia's catchphrase in her
   voice. Four attitudes, no new sets.

Ten changes went in (+41s; **11:39 → 12:20**). The estimate was +51s; the
difference is the Sunny revert below, which shortened thirteen existing lines.

**A recast can be wrong, and reverting one is cheap in exactly one direction.**
Sunny went to MiniMax `Imposing_Manner` with the rest of the cast and went back
to Kokoro `am_puck` — ep 1's voice — here. Imposing made him an *authority*;
the joke is a delighted show-off who happens to be right. Three things about
the move are worth writing down because they are the shape of every future
one:

- **Moving toward Kokoro is free and instant** (thirteen clips, no API calls),
  where moving toward MiniMax costs money and a re-listen. Keep the engine
  behind a single constant per character, as `PUFF_ENGINE` already was.
- **The two engines do not have the same fields, and the generator enforces
  it.** `emotion` is silently ignored on a Kokoro line, but an inline pause
  marker is a hard error — Kokoro would read the punctuation aloud. Sunny's
  `a2_41` carried the episode's only two markers; they came out and the line
  went back to the 0.95 that separated its three links in ep 1. **A recast is a
  sweep of every per-line field, not just the voice id** — same lesson as the
  sound-word spellings, one field further along.
- **Re-check what the seasoning was carrying.** `rc_16_sunny` ("Wait. What?")
  was leaning on `emotion: "surprised"`. On Kokoro the dawning is entirely the
  45f beat in front of it and his face, which is where it should have been.

**Four staging lessons, all of them found by looking at stills:**

- **A full-width graphic owns the frame for as long as it is up.** The WARM AIR
  RISES stamp stays on screen by script, which meant Cloudia's whole drive-by
  had to fit *under* it — 490px of usable band, for 279 frames of dialogue,
  which fixed her drift at ~1.5px/frame and put her bubbles beside her rather
  than above her. First pass had the banner across her face and across both her
  bubbles. **Speech bubbles must outrank every graphic in the scene**; `Bubbles`
  grew a `zIndex` for it.
- **Hiding a joke in a crowd is a real risk.** The backwards cool puff was
  invisible in a still at crowd size and crowd colour — fifty-two identical
  blue blobs is exactly the wrong place to put a fifty-third. It reads now at
  1.5× the biggest one, fully opaque, with a hard ink outline instead of a soft
  blue one, travelling in a clear lane above the stream. **A background gag has
  to be findable in a paused frame or it is not in the episode.**
- **`sameAs` is a staging tool, not just a cost saving.** The new Scene 32b
  cuts away to the rock eight minutes later and re-fires `a2_08_narrator` — the
  same recording, byte for byte — over Scene 13's own components (`SunnyGround`
  and the rock's mark are imported from act two rather than redrawn), re-lit
  late afternoon with the heat shimmer gone. The gag *is* that nothing has
  changed, so nothing may be allowed to change by accident.
- **Type size can be the punchline.** The sailboat's try-fail-succeed says the
  same three words twice; the first bubble is drawn at `kidType.min` and the
  second at 92. That is the joke in the medium a pre-reader reads fastest, and
  it needed one new per-line `fontSize` override in `Bubbles`. Both bubbles had
  to be pushed off their default mark to clear the masthead — the sleeping gull
  is the readout for "that did nothing" and the sail snapping taut is the
  readout for "that did something", and a bubble over either costs its gag.

**Cost:** 26 clips synthesized — thirteen Sunny lines and five new Narrator
lines free on Kokoro, eight on MiniMax for 235 characters, about **$0.03**
total. The rock's callback (`a3_55_narrator`) cost nothing at all: it is an
alias, not a recording.

### The eight-year-old's round (2026-07-31)

- **A second viewer, four years older, finds a completely different class of
  fault — and one of her notes was a better line than ours.** Six fixes, all
  small, all in one pass (12:20 → 12:25, one MiniMax regen at under a cent,
  three new Kokoro clips free). What they have in common is worth more than any
  one of them: the six-year-old's notes were about *pace and who is talking*,
  and the eight-year-old's were about **things that are technically fine and
  read wrong** — a letter mispronounced, a joke run together, a cut that looked
  like an answer, a shape that looked like something else. Ship a cut to a
  second viewer at a different age before calling it done. The six, and the
  rules they leave behind: **(a)** she heard "W. I. N. D." as "Vind" — MiniMax
  says a bare "W." badly, and the pre-written phonetic fallback ("Double you.
  Eye. Enn. Dee.") became the line. *A pre-written fallback is only insurance
  if somebody actually ear-checks the thing it insures*, and the letter-timed
  card had to be re-measured against the new clip (`BigWordBeat` grew an
  optional `beats`, because an even split assumes the syllables are evenly
  spaced and this engine leaves six tenths of a second between letters).
  **(b)** Her own punch-up, adopted as given: the Narrator's flat "Yes." after
  "Are they all called Puff?" is now **"Probably."** *A viewer's line is worth
  more than a writer's when it is funnier; take it, and credit it in the
  comment.* **(c)** "One day Sunny will be wrong about something. It is not
  today." was heard as one breath — Kokoro cannot pause inside a line, so the
  sentence is now two clips with 36 frames of silence between them. *A pause a
  joke depends on is a held beat, not punctuation; if the engine cannot pause,
  split the clip.* **(d)** The moving air puffs read as sperm. A round blob with
  one tapering trail is a tadpole silhouette and the eye reads it as one
  organism rather than an object with motion on it; two shorter parallel offset
  lines read unambiguously as speed, because nothing alive has two tails. Drawn
  the old way in four places, now all through one `MotionTrail` helper, and
  **codified in STYLE.md's kids section**. *This is the reusable one: a
  suggestive silhouette is invisible to whoever drew it and obvious to everyone
  else, which is exactly what a second pair of eyes is for.* **(e)** Drip's
  bubble sat below him, so its tail — which always hangs off the bubble's
  bottom — pointed at empty sky and the line read as narration. *Place a bubble
  above its speaker; use `tailAt` whenever it had to be moved off its own mark.*
  **(f)** The rock cutaway landed straight off "look what they CAN see" and she
  connected the two. One narrator word, **"Meanwhile."**, fixed it: *a
  non-sequitur has to be declared, or the audience will assume it is an answer
  — which is what the classic TV cutaway marker has always been for.*

### The consolidation before episode three (2026-07-27)

The ep-3 cleanup list, cleared: everything episodes one and two had each
written for themselves moved into `src/lib/kid/`, so episode three starts from a
kit instead of from a copy of episode two.

**What moved** — `lines.ts` (the line-key lookups: `lineKeyOf`, `turnFor`,
`lineWindow`, `heldBeat`, `lineProgress`), `staging.tsx` (`makeBodyGeometry`,
`Mark`, `Camera`/`Cam`/`project`, `makeWideLayer`), `BigWord.tsx`
(`BigWordBeat` + `CutFlash` + the syllable blocks), `props.tsx` (`Thermometer`,
`CaptionCard`, `CloudiaHat`), `characters/Rock.tsx`, `characters/AirBlob.tsx`
(`airBlobPath` + `AirBlob`). Plus two new pieces of kit the list asked for:
`emotionAt(frame, changes, resting)` in the rig, for a face that turns in the
silence, and `tailAt` on `SpeechBubble`/`Bubbles`, for a bubble that had to be
pushed away from its speaker.

- **Promote by parameterising the data, not by generalising the art.** The two
  copies of the staging maths were formula-for-formula identical and differed
  only in a cast table, a default body and ten pixels of bubble lift. So the
  kit exports a *factory*: `makeBodyGeometry({ box, body, bubbleLift })` hands
  an episode back the same seven helpers it already had, and
  `makeWideLayer(WIDE)` binds the one number that is per episode (how far out a
  scene ever pulls). Nothing in the library learned what a puff or a raindrop
  is.
- **The re-export is what made it verifiable.** Every promoted name is
  re-exported from each episode's `scenes/common.tsx`, so not one of the twelve
  act/recap/coldOpen files changed an import line. The diff is two `common.tsx`
  files plus the four call sites that were genuinely being deduplicated — which
  is small enough to read, and small enough to trust the render check.
- **Two things were left as duplicates on purpose.** `Vignette` exists twice
  with different strengths and different colours (one sells "deep underwater",
  the other "the edges pulled down"), which is a different component with the
  same name — promoting it would have meant one caller silently changing look.
  And `airBlobPath` is deliberately *not* `puffBlob`: the hero's outline smooths
  with Catmull-Rom cubics through 44 samples, the crowd's with quadratic
  midpoints through 18, and hundreds of blobs a frame is exactly where that
  difference is worth keeping. Both are recorded in the code.
- **Still per episode, and correctly so:** the cast lists themselves
  (`Speaker`/`Stage`, `PHASE`, `CHAR_BOX`, `ACT_COLOR`), `turnsOf` (bound to a
  video's own manifest), `Bubbles`/`useEmotion`/`useLookAtSpeaker` (their types
  *are* the cast), and every single-episode prop — the kite, the kid, the hill,
  the grass world, the beetle and the leaf. **Episode three should copy episode
  two's staging API, not episode one's**: `useStage` + `SpeakerVisual` (a
  per-line "this narrator line comes out of *that* body's mouth" override) is
  strictly the better one, and it is the thing to hoist next, when a third
  episode proves the shape.

**The kidHand bug was two bugs, and the fix was to stop re-deriving the
drawing.** `kidHand()` computed where the kid's string hand is by repeating the
arithmetic in `KidSilhouette` — and got the placement wrong twice: it ignored
`flip` (every kid in the episode is drawn flipped, so the string left a point
~140px the wrong side of the body) and it ignored that the component scales
about the box's **bottom**, not its centre (a further 31px, `210 × (1 − scale)`,
so the string attached partway up the forearm). Both shots it broke are the ones
the frame story rests on: the cold open's flop and Scene 31's payoff. The fix is
not better arithmetic, it is one object — `KidPlacement` (pose *plus* x/y/scale/
flip) is spread onto the component and passed to `kidHand`, so the drawing and
the measurement cannot disagree. **Any "where is that bit of the character"
helper should take the same props the character does.** Related, found while
checking it, and deliberately **not** fixed here because it is a look decision
rather than a defect: the cold open seats the kid's `KidContactShadow` at
`y + (box/2) × scale` — the same mistaken arithmetic, ~31px above the drawn feet
— while Scene 31, which is the same frame five minutes later and says so in a
comment ("seated the same way"), seats it on `hillY()`. One of the two is wrong
and they are the pair the whole frame story rests on. Worth a look, by eye, next
time someone has both shots open.

**The render-neutrality check needed rebuilding, and the old one would have
lied.** Episode one's promotion diffed SSR markup byte-for-byte; that does not
reach here, because half of what moved is only correct once a browser has laid
it out. So this rendered 831 stills — every 50th frame of both episodes plus
`DripChooses`, which shares episode one's kit through drip-fork — before and
after, in one browser, and compared them. **PNG hashes turned out not to be a
valid oracle**: two runs of *identical* code disagreed on 22 of the 831. Chrome's
rasterizer antialiases edges and dithers gradients slightly differently
depending on how warm the tab is, and a hash cannot tell that from a prop that
moved. What works is a **control**: render the grid twice from the same code to
measure the noise floor (here, at most 125 pixels in a frame changing by
≥8/255, scattered, never contiguous), then hold the real comparison to it. Every
episode-one and `DripChooses` frame came in at or below that floor; the only
frames above it were the two windows the kidHand fix was meant to touch
(PuffWind 0–750 and 17050–18450 — the cold open's flop and Scenes 31–32, which
is every frame in the episode with a kite string in it), and those were then
looked at, at 4×, on a crop. The harness is `scripts/frame-grid.mjs` +
`frame-diff.mjs` + `frame-crop.mjs` and the procedure is now PROCESS.md §7.
Gates after: `typecheck` clean, `lint:hooks` 0 findings, and full every-frame
validation renders of `DripWaterCycle` and `PuffWind` at `--scale=0.25`, both
exit 0.

### Tier-2 graphics: painted backgrounds, piloted on this episode (2026-07-26)

Art direction picked by Mike from three candidates: **soft gouache**
(`tmp/style_gouache.webp`). Nine plates now sit under episode two's SVG cast,
generated by `scripts/generate-backgrounds.mjs` (Replicate / flux-schnell) and
committed like the narration audio.

**The pipeline is the TTS generator, again.** Per-video declaration file
(`backgrounds.mjs`), content-hash cache, generated TypeScript manifest, output
in `public/`, `--video` / `--only` / `--force` / `--dry-run`. Copying that
shape cost nothing and meant the retrofit could iterate on one prompt at a time
without re-spending on the other eight. Two things had to be added that the TTS
generator never needed:

- **Retries, because the API fails in the middle.** The first run lost six
  already-paid-for images when the seventh threw "Director: unexpected error
  handling prediction" and the exception took the unwritten cache with it. Now:
  three attempts per image, and a failed key leaves the other eight alone and
  fails the *run* at the end. Replicate also returned a bare 404 ("no adapter
  found for model") twice for a model that plainly exists — transient, retried
  clean. Any paid generator in this repo should assume this.
- **Pacing.** 6 requests/min on this account; one request every 12s never trips
  it.

**Prompting notes worth keeping** (17 images for nine keys, ~$0.05 all in:
one full pass, one full re-roll when the anchor changed, then one extra roll
each for `hill_day` and `headland_turbines`):

- Naming a thing to exclude summons it: "no wind turbines" returned a ridge
  with two turbines painted on it. The fix is to describe the empty version.
- The style anchor is where the palette lives. Attempt one ("warm morning
  light, gentle saturated colours") hazed five of nine plates to cream —
  no blue sky anywhere, which is the one thing the approved reference is built
  on. Naming the sky cyan and the greens yellow-green fixed all nine at once.
- At ~$0.003 an image the money is not the constraint; the 12s pacing and the
  API's flakiness are. Budget minutes, not dollars.

**The retrofit's actual lesson: geometry beats painting.** Three of the wind
episode's worlds had SVG ground that a plate could simply replace (the bay, the
headland, the dandelion hillside) — those scenes deleted their drawn ground and
look like a different, better show. But the *hill* could not: `hillY()` is a
parabola the kid stands on, the kite lands on and Scene 31 reuses, and no pan
or dy makes a painted crest agree with it (measured: 157px of residual after
the best-fit shift). So `hill_day` was re-prompted down to sky-plus-far-hills
and the near hill stayed drawn. Generalised into STYLE.md as "where a painted
shape and a character's ground line disagree, the ground line wins".

Same shape of decision on the beach: scenes 23–26 keep their whole SVG beach,
because the diagonal shoreline *is* the sea-breeze diagram, so those four
scenes only gain a painted sky above y=400. They are the weakest results in the
set and the honest place to say so.

**Two things the paint exposed that the gradient hid**: flat characters float
without a contact shadow, and `kidTheme.grass` is a blue-green that reads as a
different show's grass next to a plate. Both now have rules and a shared
`PAINTED_GREEN` sampled off the images.

**Ep 1 (water-cycle) is not retrofitted.** What it would take: ~10–12 plates
(day meadow, ocean surface, cloud-level sky, underwater, night sky, a puddle
close-up), the same `PaintedSky` wrapper in its own `scenes/common.tsx`, and —
the real work — `SkyBlendCrossfade` and `MorphBackdrop` there animate *between*
sky variants (day→sunset→night, above/below water), which a single still plate
cannot do. Either generate a plate per state and crossfade two
`KidPaintedBackdrop`s, or keep `KidBackdrop` for the transition scenes and
paint only the stable ones. Its ocean scene (flagged as the thinnest visual in
the ep-1 retro) is the single best argument for doing it.

### A second TTS engine: MiniMax for the characters (2026-07-26)

The Narrator stays on Kokoro. Sunny, Cloudia and Drip moved to **MiniMax
speech-2.8-hd via Replicate** (`engine: "minimax"`, 14 lines, 617 characters,
$0.07), cast by ear from auditions: Sunny → `Imposing_Manner`, Cloudia →
`Abbess`, Drip → `Lively_Girl`. Puff followed later the same day — MiniMax
`Exuberant_Girl` at 1.0, sixty lines, 1955 characters, $0.22 — and the
one-line `PUFF_ENGINE` toggle the recast was built behind did exactly what it
promised: one word changed, sixty clips moved. **Two things the toggle could
not carry, and both are now STYLE.md rules.** First, spelling is per engine: a
stretched vowel is a *kokoro instruction* (one long sound) and a MiniMax
mispronounce (separated syllables), so his two sound words were respelled on
the way over — "Poooof!" → "Poof!", "PUUUSH!" → "PUSH!" — and the length that
was in the letters is now in `emotion: "angry"`, which this engine plays as
effort rather than temper. The drawn speech bubbles keep the stretch on
purpose; the eye and the ear want different spellings. Second, the emotion map
had to be *written*, not inherited: sixty lines, twenty-six seasoned and
thirty-four `auto`, each non-`auto` one citing its stage direction — and the
restraint rule earned its keep on the apologies, where the three that are
comedy or reflex stay `auto` and only the six Act One ones are `sad`. His
narration got 11 s longer (567 s → 578 s) and nothing needed re-timing.

**The split is the point, not a migration.** Kokoro re-synthesizes a reworded
line instantly and free, which is exactly what a narrator whose text is the
source of truth needs. What it cannot do is *act*. MiniMax takes an `emotion`
and honours inline `<#0.4#>` pause markers, so it earns its ~$0.11/1000
characters only on lines where a character is playing a beat. Two rules came
straight out of doing it, and are now in STYLE.md:

- **Emotion is seasoning.** Every non-`auto` emotion cites the stage
  direction that justified it, in a comment on the line. Sunny is nine-tenths
  `happy` because bragging is his whole character; the two exceptions are the
  two moments he stops (his "EXCUSE ME" interruption stayed `auto` — nothing
  marked it as anger, and nobody in this show is unkind).
- **Pause markers only where the script already asked for intra-line timing.**
  Exactly one line qualified: `a2_41_sunny`, whose script note says the three
  causal links must "land separately". Every other silence in this episode is
  a held beat *between* lines and belongs to `gaps` in `Video.tsx`, where the
  timeline can see it. The generator now errors if a marker reaches a kokoro
  line, where the model would read the punctuation out loud.

**Build notes for the next engine, whenever it happens:**

- **The paid-generator shape transferred whole** from `generate-backgrounds.mjs`
  — `.env` token, `Prefer: wait` plus a real poll, 12 s pacing, 429 backoff,
  three retries per item, a failed item leaving its previous clip on disk and
  failing the *run* at the end. Nothing new had to be learned about Replicate.
- **The cache hash is per engine.** Kokoro's hash is byte-for-byte the old one
  (a full run of water-cycle reported "0 clip(s) synthesized"), and the minimax
  hash deliberately leaves out the local encoder mode — a machine that gains
  ffmpeg must not re-buy 75 lines.
- **Durations had to be measured, not estimated.** There is no ffmpeg on this
  box and `music-metadata` is not a dependency, so the generator walks the
  mp3's MPEG frame headers and sums each frame's own samples/rate (skipping the
  Xing header frame). Checked against Remotion's bundled ffprobe: 6.156 s vs
  6.16 s on a MiniMax clip, 6.336 s vs 6.34 s on a Kokoro one. Anything looser
  would drift every scene after it, because `buildTimeline` stretches scenes to
  these numbers.
- **MiniMax reads slower than Kokoro at the same nominal speed.** The same 14
  lines went from 33.7 s to 46.8 s (+39%), and the episode from 9:14 to 9:27 of
  narration. Nothing needed re-timing — audio-driven pacing absorbed all of it,
  which is the clearest payoff yet from never hand-timing a scene.

---

## Next: sky-blue (Ray and the Sky Nobody Painted — kids ep 3)

_Build-side notes (2026-07-28); the watch-side retro is the 2026-08-07 entry
at the bottom of this file._

- **Third-episode pipeline maturity**: script approved zero-edit; wave 1
  survived a mid-build quota kill with zero paid-work loss (plates + rig
  intact; successor agent audited-not-trusted and found 12 real staging
  bugs); act waves consumed wave-1's flagged plate/rig quirks from their
  briefs instead of rediscovering them.
- **Casting**: Ray = Young_Knight (earnest-young beats cool-guy for an
  8-minute-old hero; timbre separation from Sunny matters for adjacent
  lines — the Claire cameo-voice lesson applied at cast level).
- **A returning character does not get a new engine**: Sunny was cast to
  MiniMax `Imposing_Manner` for depth and rejected on hearing it (plays
  the ego as menace; he is a show-off, not a villain) — reverted to his
  series voice, kokoro `am_puck`, at zero cost. Two lessons: audition a
  *returning* voice against the old episodes, not against the brief; and
  seasoning that only one engine has (here `emotion` plus `a2_47_sunny`'s
  two pause markers, the file's only ones) is a dependency on the casting
  decision, so keep the intent recoverable in `speed` and in the staging
  — Scene 23 survived because its beats were `lineWindow`/`heldBeat`
  derived and the grin came apart via `emotionAt` in a silence, not under
  a line. Revert cost: 16 free clips, -523 frames, no staging edits.
- **Ep-4 cleanup list**: promote SleepingVolcano to src/lib/kid (now
  written twice: wind/act3 + sky-blue/act3); export coldOpen's
  PageShadow/CrayonBox/OverheadKid/Hand/palmFor (reproduced in sky-blue
  act3 — one careless edit from divergence); AirBlob reads papery at
  small radius (vapor look needs a real fix, touches ep 2); plate style
  drifted within the episode (garden/street/sun = gouache, seas/desert =
  smooth gradient — tighten the style anchor per-episode next time);
  rig emotion vocab lacks "surprised"/"curious" (add or keep mapping to
  amazed — decide before ep 4's script seasons lines).
- **Ep-4 hero-arc rule** (from the ep-3 script's own self-flag): break
  the wrong-about-self shape — three episodes is a formula. Lava-drop
  hero gets a different arc (impatience vs the rock cycle's slowness).

### The preemptive density audit (2026-07-28)

Episodes one and two were audited for comedy density *after* a six-year-old
watched them. Ep 3 was audited **before** — same method (`punch-up.md`, the
scene-by-scene density map), run against a cut nobody outside the build had
seen. Four findings worth keeping:

- **The measurement is cheap and it is the whole value of the exercise.** Ep 3
  came out at one kid-graded laugh every **40s** (ep 1: 22–25s; pre-punch-up
  ep 2: 50s), acts one and two already at a healthy 32–35s. So the honest
  answer to "does this need a punch-up?" was *mostly no* — and the pass that
  followed spent **+19.3s across four changes** against ep 2's +41s across ten.
  Writing the pacing rules into the script instead of retrofitting them did
  most of the job; the audit's job was to find the two places it did not.
- **The failure mode was max gap, not density**, and the max gap did not sit
  where the last two episodes' did. Ep 2's rule ("the mechanism act should be
  the funniest act") had been followed at the writing stage and Act Two came
  out with four beats in one 41-second scene. **The sag had migrated to
  whichever act was carried by drawn geometry** — here Act Three, two
  cross-sections back to back with neither comedian on screen — and to the
  recap, whose mind-blower was the longest scene in the episode with nothing in
  it. Promoted to STYLE.md as *any stretch carried by drawn geometry needs a
  character beat inside it*, replacing the act-shaped version of the rule.
- **A silent crowd is free comedy.** Three of the four changes are carried by
  the seven colour blobs, who have faces and no lines. Violet — the one nobody
  ever notices — now fires three times (last onto the RAINBOW card and squeezed
  half off the W; out-bouncing the entire dome shot and being ignored, then
  drooping into "Sorry, Violet."; last out of the sunset beam and going
  furthest) for **one two-word MiniMax clip**. The two conditions are hard and
  both are in STYLE.md: it has to be the same body every time, and it must
  never get a line.
- **Cost: six clips, 67 MiniMax characters, ~$0.01.** Four of the six are free
  (one Narrator, two Sunny on restored `am_puck`) and re-time for nothing.
  11:58.6 → **12:17.9**. A seventh beat (Puff reaching for Red as he goes past,
  missing, shrugging) went in for nothing at all — the audit's own "deliberately
  not touched" section is where it was, which is an argument for reading these
  documents to the end: the cheapest item in the pass was filed under the
  changes that were declined.

**Three staging notes, all of them found by looking at stills:**

- **A house signature can be too short to hang a gag on.** The audit asked for
  seven blobs on RAINBOW's seven letters. The `WordCard`'s capitals are on
  screen for **twenty frames** and are still springing in for most of them — the
  letters a child actually looks at for the other three hundred and thirty are
  the syllable blocks, "Rain" and "Bow", which spell the same seven letters. So
  the perches are block-relative (`syllableBlock()` reproduces
  `SyllableBlocks`' own spring/hop/tilt arithmetic) rather than composition
  coordinates, because a blob nailed to a fixed point slides off its own letter
  the moment its block bounces. **Before staging business on a shared component,
  check how long its parts are actually on screen.**
- **If characters leave a frozen picture, they have to leave the freeze.** The
  Big Word beat freezes the action behind the card; the seven were *in* that
  freeze. Moving them to the live layer (and leaving the frozen plate behind
  them) is what makes the arc visibly empty into the word instead of drawing
  fourteen blobs. The corollary bit: everything about the pre-take-off frames —
  scale, bank, look — has to start at the frozen values or the cut into the
  scene jumps.
- **`hover()` exists for exactly one bug and it is still the easiest one to
  hit.** `RayShard`'s `y` is the top of its box; geometry helpers return
  centres. Mixing them is a silent 64-pixel drop, which is precisely far enough
  to park seven blobs on top of the word they were supposed to be sitting above.

## 2026-08-01 — phone audio dropouts (site infra, debugged on wind)

Ep 2 developed random speech dropouts — phone only, laptop fine, worse in the
installed PWA. Two stacked causes, both worth remembering:

- **Regenerating a clip in place is a cache invalidation event.** Narration
  files keep their line-key URL forever, so every revision (recasts, punch-ups)
  ships new audio under an old name. The service worker's iOS path (Range
  requests) never revalidated, so phones played *old* audio against *new*
  manifest durations — chopped phrases where the clip got shorter, dead air
  where it got longer. Fixed in `site/sw.js` (range hits revalidate, runtime
  cache bumped to v2). Rule: any change to how media is cached must be tested
  against a clip that changed content under a stable URL, on the phone.
- **Just-in-time audio mounts lose the race on a phone.** `<Audio>` elements
  created exactly at their start frame have zero preload headroom; desktop
  hides this, iPhone doesn't, and a dialogue-dense episode (wind after the
  punch-up: 189 clips, lots of 1–2s turns) hits it constantly. Fixes now in
  the shared layer: dialogue turns premount 90 frames, all narration uses
  `pauseWhenBuffering` (hold beats skip), and both players warm
  `numberOfSharedAudioTags={10}` for mobile Safari's gesture rules. The
  branching player had already learned this lesson (it prefetches every
  segment) — the linear player just hadn't inherited it.

Symptom fingerprint for next time: "random" audio glitches that are
device-specific and episode-specific are usually *cache-state*-specific —
ask what changed under a stable URL, and what the slowest device has cached.

## 2026-08-07 — sky-blue watched: the comedy-rewrite retro (kids ep 3)

Ep 3 shipped twice. The first cut (13:32.5, wave 2) had followed every pacing
rule in STYLE.md, passed a preemptive density audit, and been punched up — and
the family screening verdict was *"we didn't change much to be honest. It's
still quite dry most of the episode… even the race felt very dry, they barely
interacted, and we zoomed through the whole thing."* The second cut (17:27.3,
after the wave-3 script-level rewrite and a ten-note tweak round) got *"this
rewrite really works. It's genuinely funny now"*, an out-loud laugh, and a
cameo mandate for a breakout character. What separated the two passes is the
lesson of the episode.

**A comedy pass that leaves the structure alone doesn't change the verdict.**
The failed pass was additive: beats slotted into measured sags, held-beat
timing, staging polish. The pass that worked changed *who wants what and who
answers whom* — every colour got a WANT expressible inside its one cast
emotion (Red wants quiet, Orange wants to be Red, Blue wants to be first and
liked, Green wants to sit down…), recurring two-hander engines were built out
of the colliding wants (Blue↔Red, Orange↔Red, Indigo↔Blue, Yellow↔Violet),
and the race got a start line, stakes, banter, and exits staged as scenes
with reactions instead of self-announced departures. Runtime grew four
minutes and Mike had explicitly authorized it ("make room for them to have
fun interactions, even if it stretches the episode longer"). "Dry" is a
structure note, not a gag-count note: when it arrives, rewrite wants and
replies; do not decorate the existing skeleton.

**The measured audit is what made the rewrite land, and its two method rules
are keepers.** First: *a planning document's density claims are claims, not
evidence.* `revision.md`'s own §7 map claimed a 55s max laugh gap; recomputed
against the shipped manifest with the real `buildTimeline` arithmetic, the
max gap was 92.9s with four gaps over the 50s ceiling — the map was also a
scene short and 31s of runtime stale. Recompute against the cut, never trust
the plan's self-score. Second: *grade cadence on spoken lines only.* The
script was full of written-and-funny visual business (Orange glancing at Red
"to check that was allowed") that is inaudible, and a six-year-old is
listening as much as watching; even crediting every visual gag as a laugh,
the max gap only fell to ~59s. Sight gags are free garnish (the Violet rule
stands) but they do not feed the laugh clock.

**One number diagnosed the whole thing: zero.** In 812 seconds, no colour
ever answered another colour — four one-way addresses, no replies, no
objections, no rivalry, nobody wanting anything anybody else had. The seven
were an ensemble on the cast sheet and a diagram with faces in the cut
(4.5% of spoken time; Sunny alone out-spoke all seven combined at 1.5×).
The race was 50% narrator by seconds, its longest silence 1.97s. Count
replies, not lines — an ensemble whose members never answer each other is
not an ensemble, and a set piece the narrator carries is not a set piece.

**Competing treatments, then synthesis, is now the proven revision loop at
episode scale.** Two text-only story-writers drafted rival treatments from
the same brief (A "sitcom ensemble", B "the race is the episode"); the
synthesis took B's act 3 as the spine and A's acts 1–2, with binding
rulings written down before any implementation. Total cost of the design
phase was text; total paid cost of the whole rewrite — 88 new MiniMax clips
plus tweak-round re-rolls — was about twenty cents. Design as text, always,
before build.

**The wants engine minted a breakout character.** Blue — apologises
mid-collision, everywhere at once, certain he is winning — got the
episode's out-loud laugh and a standing cameo mandate from Mike, with an
approved-for-development long arc (the anti-Sunny: confidently wrong about
being "first" every episode until the one day he isn't). A character
specified as a *want* travels between episodes; a character specified as a
motion law does not. Ledger and mechanics are bible material
(`docs/kids/BIBLE.md`).

**Tweak-round findings, both runs (~$0.02 total):**

- **All-caps emphasis is print-only on MiniMax.** "the AIR" was read "the A"
  — two shipped defects with the identical signature. Caps stay in bubble
  text; the ear gets lowercase and carries emphasis in emotion/speed. Rule
  folded into STYLE's per-engine spelling section.
- **Phrase/voice fit is a failure mode distinct from a bad draw.** A bad
  draw is an s/word outlier against the voice's own band and a cache-bust
  re-roll fixes it for a cent (the B12 pattern). `a3_22b` "Nice drama."
  broke the *same way on every draw* — the phrase didn't fit the voice, and
  rewording to "Very dramatic." fixed it instantly. When a re-roll
  reproduces the artifact, rewrite the line.
- **Paint the value, not the hue.** The dry-roller payoff repainted a blue
  sky blue — invisible. A payoff that adds colour over a same-hue plate
  must change value (pale primer → saturated). Folded into STYLE.
- **Scene-boundary continuity is a bug class, not a bug.** Three
  "everything jumps at the cut" defects in one cut: per-scene ricochet
  boxes that don't hand off position/heading, camera zoom discontinuity,
  emotion snap, pop-in entrances. The checklist and its verification
  (paired boundary-frame stills) are now in STYLE's motion section.
- **The comedy-pacing rule re-confirmed itself with data Mike asked for**:
  escalating repetition delays (+30f per firing, to 165f) and the
  count-answers-that-sum gag both held through two screenings.

**`sameAs` direction is a script-stage decision.** The generator resolves
aliases backwards only, so the *earliest firing* must be the source
recording. The rewrite drafted its chains the other way; flipping them
replaced two already-ear-approved takes with fresh MiniMax draws — new ear
items that existed only because of chain direction. Plan the source when
the chain is written. The corollary was the good surprise: a re-key of a
chain source is *free* if you migrate the cache (`git mv` the mp3, rename
the `.cache.json` entry, hashes untouched) instead of re-buying — which
also protects an ear-checked take from a second roll of the dice.

**Ship-and-revise held up end to end.** Every ear-risk shipped in-cut with
an unexercised fallback recorded next to it; Mike's ear ran in parallel
with builds and never serialized anything; the tweak rounds cost cents.
Three ear items remain open at retro time (a2_32b roll call, rc_14,
a3_22b) — measurements healthy, fallbacks recorded in
`src/videos/sky-blue/tweak1-worklist.md`.

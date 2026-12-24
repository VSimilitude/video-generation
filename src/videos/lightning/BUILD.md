# Build plan: One Question for Flash

Words: `script.md` (staging) and `narration.mjs`. Recorded 2026-12-23; `mouths.ts` and
`narrationManifest.ts` are generated. Composition id `FlashQuestion`, 1920x1080, 30 fps.
Model to copy: `src/videos/moon/` (scene per component, timing only from the voice, `near()` for
bubbles, melts for every cut). Rules: "The look from ep 7 on" in `docs/STYLE.md`.

## Decided looks (do not redesign)
- Flash: `WarmBolt` as in panel 2 of `FlashCompare.tsx`; at the touch `BlazeBolt`, lit from Rodney up,
  only along the path that reached him. At real speed six frames, no face readable, one soft
  brightening of the sky, never a full white frame, never two within a second.
- Lefty is her long left arm. Her other branches are small separate bolts for scene 6 only.
- Puff: `PuffArt` with `cheeks={0} cheeky`. Inside the bolt they sit curled; only the light travels.
- Plus is PINK (the stills still show gold), minus violet. Rodney's spark hand is small and pink.
- Rodney: `RodneyArt`. The pole is very tall; the shed and bucket are at its foot, bucket outside.
- Boom and Ember in the new look: `src/videos/lightning/castMore.tsx`, once Mike has seen them.
- The footage: `public/film/lightning-real.mp4`, cut from version 2 without its burnt-in captions;
  credit on screen "Footage: Marcelo M. F. Saba, CC BY 4.0, slowed and adjusted".

## Files and owners
1. Foundation: `src/lib/cute/engine.tsx` (promoted from moon, which re-exports it unchanged),
   `src/videos/lightning/Video.tsx` (the whole cut with every silence from the script),
   `sets.tsx` (garden, slow sky, pole top, dark house, hanging rain), stub scenes, registry entry.
2. `act1.tsx`: scenes 1 to 3. `act2.tsx`: scenes 4 to 6. `act3.tsx`: scenes 7 to 9b.
   `act4.tsx`: scenes 10 to 13 and the end card.
3. Thunder's new end: `src/videos/storm`, last, with its own check that nothing else moved.

## Gates before Mike sees it
Typecheck; a full render at scale 0.25; contact sheets of the whole film; every flash checked for
length and spacing; bubble text equals the recorded words; no bubble over a face.

## Boom's "She heard me." must sound quiet (Mike, 2026-12-23)
In the motion test it looked hushed but did not sound it: MiniMax brings every line to the same
loudness whatever the emotion. When the foundation is in:
- `narration.mjs`: `boom("She <#0.6#> heard me.", { emotion: "calm", speed: 0.8 })`, then re-run the
  narration and mouths. The bubble still reads "She heard me."
- In the cut, play that one line about 8 dB under his others (volume 0.4), with a slightly softened
  top end if the engine allows it. Nothing else sounds for a second before or after it.
Any line that must feel quiet needs the same: a slower reading AND a lower level.

Done: the reading is recorded and the level is set by line key in `engine.tsx` (0.22 against 0.55).

## For the act builders (from the foundation, 2026-12-23)
- Timing lives in `Video.tsx`; use `s.at`, `s.end`, `s.beat("touch")`, `s.cuts`. You may change the
  silences of your own scenes. Real-speed flashes are beats named `flash...`; two within a second is
  an error on purpose.
- `flash.tsx` has Flash's one body, `grow`, `Blaze` and `Strike`: keep its bends, the replay reuses them.
- `slow` in `sets.tsx`: 0 real, 1 stopped, 2 backwards.
- Boom is `BoomArt` (default shape), Ember `EmberArt`, from `castMore.tsx`. Replace every `StandIn`.
  Boom's `voice` is his loudness now, with a tail of about 10 frames so the wave dies away slower than
  his mouth shuts: copy `BoomMotion.tsx`, which Mike loves. `hush` for listening.
- Puff is `PuffArt` with `cheeks={0} cheeky`. The Puffs inside the bolt are the big picture of the
  film: start from `PuffsTest.tsx`, with real Puffs in place of the balls.
- The fun fact is the glass she leaves in the sand (fulgurite). "Take a guess" was tried and dropped: Mike found the guessing lead-in unclear.
- Scene 7: "over Rodney all this time" only holds while the top of the frame stays below y 390 in
  pole-top units.
- No sound exists for the plink or the duck. If a joke needs one, make it with `scripts/make-sfx.py`.

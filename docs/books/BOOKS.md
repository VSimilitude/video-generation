# Little Big World books

Picture books for the kids' hub, in the Little Big World world. Started
2026-12-02 (Mike's brief). This file is the format spec; each book has its
own `src/books/<slug>/manuscript.md`.

## What a book is

- A read-it-yourself picture book for ages 5–7 (Claire is practising
  reading). 20–40 pages, 0–15 words a page (guidance, not a limit).
- Model: Mo Willems' Elephant & Piggie books for **style, pacing and story
  shape only** — two or three characters on an almost empty page, the whole
  story told in speech bubbles, one small problem that escalates, big
  feelings, page turns as punchlines, wordless pages for timing. No
  narrator. Nothing of those books' characters, art or wording is used.
- Simple fun first. A book may play on an episode's science theme, but it
  never stops to teach: no Big Word cards, no fun-fact slot, no myth stamp.
  What happens on the page must still be physically honest (bible world
  rule 1).
- Characters and voices follow `docs/kids/BIBLE.md` (personality, speech
  patterns, catch-phrases, tone guardrails rule 11). Books are **side
  stories**: they add no canon, spend no banked gag, and do not count
  against catch-phrase ceilings or the one-roll-call-per-episode rule. A
  book may quote a standing catch-phrase.

## Writing rules

- Every word on a page is spoken by a character (a bubble) or is a sound
  word drawn in the picture ("PLIP"). No captions.
- Short, decodable sentences. Repeat words on purpose: a new reader enjoys
  meeting the same word again. Prefer one-syllable words; one "stretch"
  word a book is fine.
- CAPS for a shouted word, used sparingly; "!!!" only at the single peak.
- One idea per page. A page with two bubbles is an exchange (A then B),
  read left to right, top to bottom.
- Comedy needs room: give a deadpan reply its own page; put a wordless page
  before a reveal; the page turn is the pause.
- Nobody is unkind; a wrong guess is funny, never punished.

## Page art

- Pages are stills rendered from the series' own SVG character rigs
  (`src/lib/kid/characters/`, flat kit, no `paint`), so the characters are
  exactly the ones in the videos.
- 1600×1200 (4:3 landscape). Warm paper background, one flat tint per book
  (default `#fbf6ea`), no painted plates, no scenery beyond what the
  manuscript names. A thin ground line or soft ground band is enough. Lots
  of empty paper. No painted sun, ever (world rule 19): Sunny is the sun.
- Speech bubbles: rounded, thick ink outline, tail pointing at the
  speaker's mouth area. **Bubble fill is a pale tint of the speaker's
  colour** (Drip pale blue, Rock pale warm grey, Sunny pale yellow, Cloudia
  pale lilac) so a reader can tell who is talking by colour alone. Do not
  use the video `SpeechBubble` six-word limit; books have their own bubble.
- Type: Fredoka (SemiBold for bubbles, Bold for title and sound words; SIL
  OFL, woff2 committed in `public/fonts/fredoka/`, loaded by `BookFontGate`
  before any page draws or measures), books only; dark ink, very large:
  body bubble text no smaller than 64px at 1600 wide; a shouted page may go
  to 120px+. Sentence case, with CAPS words exactly as the manuscript
  writes them. Max ~4 words a line; lines centred.
- Poses are frozen frames of the rig: pick a frame where eyes are open (no
  mid-blink) and, for a speaker, the mouth is open; a listener's mouth is
  shut. A talking mouth reads as a smile, so a speaker whose line is sad,
  scared, grumpy or deadpan gets `quiet: true` (the emotion's own mouth).
- Tails: short and fat, leaving the bubble square to its outline (a corner
  tail leaves diagonally); put the bubble up and to one side of the head,
  low enough that its tail reaches the cheek. The kit aims every tail
  (`tailTip` → `aimBesideMouth` in `lib/bubble.tsx`) a short gap beside the
  speaker's MOUTH, on the cheek side nearest the bubble: never on the crown
  or the tip of the head, never across the eyes or brows. It chooses among
  tips on the speaker's outline (padded 16px) from just under the eyes down
  to the chin, under the chin, and — only for a bubble high above a head,
  where coming round would cost a much longer tail — on the shoulder just
  outside the eyes (the page warns those). A wide body (Rock, Cloudia, the
  Volcano) gets its tip a cheek's width from the face, over the body. Each
  candidate costs its length + 0.7 × its distance from the cheek (blush
  spot) + 2 × the tail lying over the speaker's body + 40 for the far side
  (+ 4 per px under 36px, so a tail always shows); a tail over the eyes is
  a last resort. The face comes from each adapter's `face(pose)` (face
  centre + face-unit size, see `FaceSpot` in `cast/core.tsx`). The tail is
  a fat wedge, sides bowed slightly out, with a rounded end: its base is
  90–140px (1.2 × text size) and widens to 0.55 × its length for a longer
  tail (up to 200px or 0.85 of the bubble's shorter side), so it is never a
  spear. A faceless speaker (a drop, Flash) still stops at its hull, as
  before. **`tailTo` overrides all of this**: the tail goes exactly where
  the book says. Use it only for an off-page speaker; a book that hand-aims
  an on-page speaker's tail gets the same checks as the kit's own (flagged
  "tailTo set by the book"), and dropping the `tailTo` is usually the fix
  (the Volcano's tusks are book `tailTo`s at his mouth corner; the kit aims
  him at his cheek, ~60px of tail).
  Emotions come from the rig vocabulary (`neutral happy excited
  scared proud grumpy amazed sad skeptical`) plus `look`.
- Characters keep the same on-page size relationship through the book
  unless the manuscript says "close-up". Drip is small beside Rock. Sunny
  sits top-left or top-right, partly off the page is fine.
- Nothing may overlap a bubble; no bubble may leave the page; 60px safe
  margin all round.

## Files

```
src/books/<slug>/manuscript.md   the story + staging, page by page (source of truth for words)
src/books/<slug>/book.tsx        page data; exports `BOOK: BookDef` (makeBook() or by hand)
src/books/registry.ts            ONE LINE PER BOOK: export { BOOK as <camelSlug> } from "./<slug>/book";
src/books/lib/                   shared book kit (page, bubble, cast adapters, props)
src/books/lib/cast/<who>.tsx     one cast adapter per character (+ a line in cast/index.ts)
scripts/render-book.mjs          npm run book -- <slug>  → out/books/<slug>/
scripts/render-cast.mjs          npm run book:cast       → out/books/_cast/<who>.png + _props.png + _props2.png
out/books/<slug>/                p00.webp … pNN.webp + book.json   (p00 = cover)
```

`book.json` (the contract the hub reader consumes):

```json
{
  "slug": "who-took-my-puddle",
  "title": "Who Took My Puddle?",
  "series": "Little Big World",
  "width": 1600, "height": 1200,
  "paper": "#fbf6ea",
  "pages": [
    { "file": "p00.webp", "kind": "cover", "text": "Who Took My Puddle?" },
    { "file": "p01.webp", "kind": "page",
      "lines": [ { "who": "Drip", "text": "Rock! Rock! Look!" } ],
      "text": "Drip: Rock! Rock! Look!" },
    { "file": "p09.webp", "kind": "page", "lines": [], "text": "" }
  ]
}
```

`text` is the page's words in reading order (alt text, and later
read-aloud); `lines` keeps the speakers. `kind` is `cover`, `page` or `end`.

The rendered folder is copied into the hub at
`kids-hub/public/books/<slug>/` (`npm run book:import` there).

## Review gate

Before a book goes to the hub: a fork agent looks at every rendered page
(never the main context) against this spec and the manuscript: words match
the manuscript exactly, text is large and inside its bubble, tails point at
the speaker, faces show the staged emotion, no overlaps, no cut-off
characters that were not staged as cut off, the prop continuity the
manuscript tracks (for example a puddle's size) is right on every page.

## Staging a new book

Adding a book is a folder and one line: write `src/books/<slug>/book.tsx`
exporting `BOOK`, add `export { BOOK as <camelSlug> } from "./<slug>/book";`
to `src/books/registry.ts` (alphabetical), and `npm run book -- <slug>`.
Root.tsx registers `Book<PascalSlug>` for every registry line by itself. No
kit file needs editing; if a book seems to need one, say so instead.

### Pages

```tsx
import { BLUE, GROUND_Y as G, Lettering, RED, SmallText, Tree, makeBook, on, type PageSpec } from "../lib";

const PAGES: PageSpec[] = [
  { kind: "cover", cast: [...], html: <Lettering lines={["First!"]} x={800} y={90} size={150} /> },
  {
    cast: [
      on(RED, { x: 900, y: G, scale: 1.1, emotion: "neutral" }),
      on(BLUE, { x: 400, y: G, scale: 1.1, emotion: "excited", speed: 1 }),
    ],
    // reading order; a bubble { who, text, x, y, size } or a sound word { sound, x, y, size, tilt?, color? }
    words: [
      { who: "Blue", text: "Red! Red!\nLet's race!", x: 420, y: 400, size: 88 },
      { sound: "ZOOM!", x: 200, y: 300, size: 110, tilt: -8 },
    ],
    under: () => <Tree x={1450} y={G} s={0.8} />,   // drawn under the cast (PageSvg, page px)
    over: (laid) => null,                          // over the cast, under bubbles; `laid` = bubble rects
  },
  { kind: "end", cast: [...], html: <SmallText text="The End" x={800} y={1112} size={64} /> },
];
export const BOOK = makeBook({ slug: "first", title: "First!", pages: PAGES });
```

- `PageSpec`: `kind` (cover | page | end), `cast`, `words`, `paper`,
  `night`, `dawn` (0..1 lighter sky at the left edge), `ground` (false hides
  the band), `under`, `over`, `html`, `keepOut` (rects bubbles must avoid),
  `text` (book.json text for cover/end; default the title / "The End").
- book.json comes from the same data (`bookJsonOf`): bubble speakers by
  their cast `name`, sound words as `Sound`, in `words` order — which is
  what the manuscript check compares, so write `words` in manuscript order.
- Bubble options: `dashed` (dotted outline: hidden Puff), `tailTo: {x,y}`
  (an off-page speaker), `noTail`. Sound words are drawn on top and kept
  clear of bubbles automatically.
- The page warns (printed by the render) on: bubble off the safe area,
  bubble over a body or prop or another bubble, text < 64px, > 4 words a
  line, speaker not on the page, duplicate cast ids, a tail that skims its
  bubble's edge (> 60° off square), and, in capitals so they stand out:
  - `LONG TAIL`: a tail longer than 170px (`TAIL_WARN_PX`; the review's
    spears were 180–400px). Move the bubble nearer the mouth.
  - `TAIL ABOVE EYES`: the tip lands above the speaker's eye line (the
    bubble sits high over the head; lower it or move it to the side).
  - `TAIL CROSSES FACE`: the tail as drawn runs over the speaker's eyes or
    brows.
  - `TAIL INTO MOUTH`: the tip sits on the mouth line, within the mouth's
    width (reads as a tusk). End it beside the cheek instead.
  - `TAIL CROSSES SPEAKER`: a tail ending at the outline runs over the
    speaker's own body first (its own raised arms are not in the hull data,
    so look for those by eye).
  - `TAIL CROSSES <id>`: the tail runs over another character's hull.
  - `READING ORDER`: a later bubble (in `words` order) reads before an
    earlier one. A reader goes top to bottom, then left to right: two
    bubbles whose heights overlap by at least half the shorter one are a
    row and read by left edge; otherwise the higher top edge reads first
    (40px tolerance both ways). Swap them or move the first one up / left.
  The tail checks run on hand-aimed (`tailTo`) tails too whenever the
  speaker is on the page. The kit only re-aims tails; it never moves a bubble. A page these flag is
  re-laid by hand (move the bubble), not silenced.
- Repeated drawings (the same picture twice): reuse the same `cast` array
  and props; pages are pure functions of their data.
- A book that needs custom drawing can still write its own page component
  around `BookPage` and fill in `BOOK: BookDef` by hand (book 1 does).
- Manuscript table: `| # | staging | <any prop-state text> | Words |`; Words
  is `SPEAKER: text / SOUND WORD / SPEAKER: text`. Only the table under
  `## Pages` is read. `SPEAKER` is capitals and may hold spaces/digits
  (`DROP 2:` matches cast name `Drop 2`).

### Cast

`on(ADAPTER, pose, { id?, name?, tint? })` puts a character on the page;
later entries draw in front. `id` is what bubbles' `who` names (default the
adapter name); give each its own when a kind appears twice
(`on(DROP, …, { id: "Drop 2" })`). Every pose has `x, y, scale`, optional
`lean` (degrees about (x, y), + = right), `slump` (squash, 0.9 = sad) and
`quiet` (keep the mouth shut on its own line so the emotion's mouth shows).
Ground characters stand with their feet at (x, y); floaters (Sunny, Cloudia,
Puff) are centred on (x, y). Every adapter gives `top(pose)` (head top, for
`SleepZs` / `ShockMarks`), `mouth`, `hull`, `body`, and every one with a face
`face` (where tails aim and the eye checks look; Rock's eye spread is 2.24,
his shut arcs sit wide).

`npm run book:cast` renders every adapter's options with the geometry drawn
on (red ellipse = the hull, the outline tails end beside (16px out), red dot = mouth, blue box = overlap box,
green dot = top). Look there first when choosing a pose. `_props2.png` shows
kit 2 staged on real pages (hiccup wide, holding breath, the big hic, hoops,
Ray LEFT / ABOVE / LOW shadows, a giant night shadow, every ladybug pose) and
all bubble tints side by side; `src/books/propsdemo2.tsx` is its source —
copy from it.

| Adapter | Pose options | Cannot |
|---|---|---|
| `DRIP` | emotion, look, arms (rest/hips/cheer/clutch), shut (+ shutShape), wake (asleep/startled) | point (arms are a symmetric pair), turn round, bend her tip |
| `ROCK` | emotion (brows + mouth), wake (startled = hop), closeUp (Rock alone and large: body box = his FACE only, like the Volcano's, and his hull — where tails aim — an ellipse round the face, so a bubble up and to one side, mostly off the dome with a corner on it, gets a 60-80px tail ending on the dome beside his cheek; put the bubble's bottom about level with his eyes; default off) | open his eyes (always shut; `asleep` looks the same — add SleepZs), look anywhere, move a limb; his brows sit on his eye arcs |
| `SUNNY` | emotion, look, shut | lose his smug grin, change ray length (use `SunRays`), lean/slump |
| `CLOUDIA` | emotion, look, fill (0 white … 1 grey + drips), shut (+ shutShape), wake | knock her bow tie crooked, shrink except by `scale` (`RisingWisps` for drying out), lean/slump |
| `PUFF` | emotion, look, arms (rest/wave/brace/cheer/point/hug), opacity (default 0.85), swell, bank, wisps, flip, shut, motion (streaks), outline (0..1, default 0: a solid edge-colour outline under the rig's broken vapour edge, so he holds on cream paper), clipBelow (page y: everything below is cut off, e.g. in water), hidden ("dotted" / "gone") + hiddenFace ("eyes" default: grin + dark happy shut-eye arcs / "face" full rig face / "none") | turn his back (use `flip` + `shut`), point with one arm (`point` is both), be hidden with a mouth and no eyes (removed: it read as eyeless on a phone) |
| `PIP` | state (seed/planted/sprout/leaf/young, default young), emotion (default skeptical), look, lean (her gesture), point + pointSide (leaf/young only), tremble, fluff, shut | move along the ground, arms, point before `leaf`, bend her fluff separately from the lean |
| `BOOM` | emotion, look, soft (0 crisp … 1 feathered, separate from `scale`), rings (0.25…1), burst (0…1), heading, puff, face, shut | arms (no point/wave/hold), back view, no rings; the burst ring is white (shows at night only) |
| `FLASH` | `x, y` = bolt start, `to`, scale = weight, mirror, flicker (0…5) | speak (no mouth: canon), emotions (eyes only), strike anything, change shape |
| `RED` `ORANGE` `YELLOW` `GREEN` `BLUE` `INDIGO` `VIOLET` | emotion (default happy), look, arms, wave, shake (shake lines), shut, flip; Yellow waves by default; Green `sit` (0..1: lowers the unsquashed body, cut at the ground line, behind a small mound with grass blades, eyes open — never distorts; a full sit hides most of him, `first` uses 0.5 or less; the face sits higher than the old squash, so recheck bubbles over a sitter); Blue `speed` + `dir` (lean + streaks) and `streak` (colour smear behind); Violet `vibrate` (ghosts on by default) | walk (no legs), point, back view; Violet never speaks (canon) |
| `DROP` | tilt, streak | any emotion or mouth (two dot eyes); extras — many per page with ids |
| `RAY` | floats, (x, y) = box centre (face above it, wave below). emotion (default happy), look, lean, quiet, shut (+ shutShape), brightness (0..1, default 1; lower = cooler, paler, flatter wave), spectrum (0..1, default 0; ~0.5 = the seven faintly along his ribbon edge), flip, scale (1 ≈ 360 px across), glow (0..1, default 1: a soft warm backing glow + faint rim behind his face so a near-white face holds on cream paper; 0 = bare rig, fine at night). Bubble tint pale warm gold `#fbdca0` (Sunny is pale lemon). | arms or any gesture (books draw him armless: point/wave/hold impossible), slump, stand on the ground (no shadow of his own — he is the light), move his face off his wave, turn his back (`flip` + `look`) |
| `VOLCANO` | stands, (x, y) = middle of his base. Always awake, crisp, breath stopped, summit glow. emotion (default neutral), look, quiet, talk (mouth open with no bubble), shut (+ shutShape), hic (0..2: the whole mountain hops, no squash, jolt marks at his flanks, gap dashes and his contact shadow left on the ground; 1 ≈ 9% of his height, 2 = the big one), cheeks (0..1: puffed cheeks + pressed mouth, holding his breath; replaces the emotion's mouth), strain (0..1: wider, pink flush through his stone, strain ticks; pair with cheeks), plume (0..1: the rig's thin curl), lit (default 1: crater glow), rim (night rim light). Scale 5.5–6 fills the right two-thirds of a page with Drip ~0.4 at his foot; `volcanoCloseUp({x, y}, scale)` puts his face centre on (x, y) (scale 14–20); `volcanoCrater(pose)` is where smoke comes from. Tint pale ash-rose `#eedcd6`. **Tails go to his mouth**: hull = a small ellipse round the mouth, body box = his FACE only (a bubble may sit on an empty flank, never on his face; a close-up will warn "overlaps Volcano" — expected). | lean, slump, flip, move or gesture (no limbs; canon: "the mountain moved slightly and that is enormous"), open his mouth while `cheeks` is on, sleep-face (the episode's closed arcs are not wired), erupt (no lava in books) |

**Shut eyes are bold arcs, never the rig's lidded close** (its 3-unit lash
line under the brows read as "no eyes" on a phone). Every adapter with
`shut` (Drip, Sunny, Cloudia, Pip, Boom, the shards, Ray, the Volcano; Drip and Cloudia also
`wake: "asleep"`) draws them through `shutEyes()` in `cast/core.tsx`: stroke
8 face units (near the brows' weight, so they read as eyes and not as a
fainter second pair of brows), never under 5 page px. The shape follows the
meaning: `asleep` = "u u" (peaceful); `shut` with `scared` = "> <" (screwed
shut in fright — a "^" under raised worried brows read as two pairs of
brows); any other `shut` = "^ ^" (counting, blissful). Override with
`shutShape: "happy" | "sleep" | "squeeze"` (Good Night, Boom p25/p26 use
`sleep` for drowsy-happy). Puff keeps his own slightly thinner arcs
(`shutStroke` in `cast/puff.tsx`). The rig side is the additive `shutArcs` /
`shutShape` on `CharacterProps` → `Face`; unset, videos are unchanged. Rock
draws his own always-shut "u" arcs (9 local units, ~6.5 px at Good Night,
Boom's 0.72): checked at phone size, they read, so his rig is untouched.
`PIP_PEEK` (hide-and-seek end page) cuts through the face centre under the
lean, so the shut arc never shows beside the open eye.

`wake: "startled"` is a hop (the rig's contact shadow comes with it — draw a
`Shade` on the ground if the gap should show); pair it with emotion
`amazed`/`scared` and `ShockMarks` at `top`.

Rig changes for kit 2 (all additive and default-off, videos unchanged):
`Face` takes `mouth={false}`; `Ray` passes `shutArcs`/`shutShape` to its
face; `makeVolcano` takes `shutArcs`/`shutShape`, `cheeks`, `capLids` (a
part-closed lid drawn as a cap of the eye ellipse — the rig's rectangle
showed as pale boxes round the brows in a close-up) and `flush`.

### Props

All SVG in page px; draw them in `under` / `over` (they are inside a PageSvg).

- Scenery (`lib/scenery.tsx`): `Flower` (state up/droop/flat, `bud`,
  `face` off by default, `side`; `face` may be a `FlowerFaceSpec`
  `{ mood, look, size }` — mood happy / tired (half lids, wobbly mouth,
  sweat drop) / shut (bold "u" arcs, flat mouth) / delighted / amazed; `look`
  shifts the face and pupils (left/right/up/down/camera or {x, y}); `size`
  enlarges the centre disc and face (~1.5 reads on a phone at s 1.5);
  `faded` 0..1 dulls the colours), `FlowerFace` (the same face, for a
  book's own flower drawing), `Hills` + `hillY(spec, x)` / `hillTop(spec,
  i)` (stand Boom on a hill), `Tree` (`leaves` falling, `night`),
  `GrassBlade`, `FinishLine` (flag + chequered strip), `Stars` (night).
- Motion (`lib/motion.tsx`): `SpeedStreaks` (dir, length, `curve`,
  `rotate` degrees about (x, y) for a diagonal or vertical swoop),
  `ShakeLines` (pass an adapter's `hull`), `ShockMarks` and `SleepZs` (pass
  an adapter's `top`), `RisingWisps`.
- Book 1's: `Puddle` (`foam`: true or an amount, a ring of little white soap bubbles on its edge; default off), `PuddleFoam`, `WaterLip`, `SunRays`, `Raindrop`, `Rain`,
  `LeafUmbrella`, `Shade`.
- Smoke (`lib/smoke.tsx`): `SmokeRing` (cx, cy, `r`, `opacity`, `tilt`,
  `seed`; `part: "back"` in `under` + `part: "front"` in `over` with the same
  numbers = a hoop round a character's middle), `SmokePuff` (cx, cy, `r`;
  `fill`/`line` white + pale grey = a steam cloud), `SmokeRings` (a column
  rising from a point: `count`, `size`, `grow`, `drift`, `fade`, `puff`),
  `DropRing` (a tiny ring of water drops), `AshDust` (light grey dusting on
  the ground), `Smudges` (soot dabs inside a hull).
- Shadows and light (`lib/shadow.tsx`): shadows are cool grey-blue
  (`SHADOW_COLOR`), never black. `shadowOf(entry, opts)` is a CAST ENTRY —
  the character's own silhouette (pose and all: arms up → shadow arms up)
  flipped and flattened onto the ground band in front of the feet, skewed
  `length` px along `angle` (0 right, 180 left); put it in `cast` before
  the character; `squash`, `opacity` (0.5), `blur`, `color`; `giant: 3`
  stands it up on the paper behind instead, 3× and shifted away (the "giant
  Drip" page). `shadowAway(light, feet, height)` → `{ length, angle, squash }`
  by similar triangles (low light = long, overhead = a small pool straight
  under) — spread it into `shadowOf`. Ground characters only; floaters get
  a `Shadow` blob (x, y, `w`, `length`, `angle`). `LightPool` (cx, cy, rx,
  ry, `strength`, `color`) — the pool of light under Ray.
- `Ladybug` (`lib/ladybug.tsx`): x, y, `s` (1 ≈ 70 px), `dir`, `tilt`,
  `marks`, pose `walk` (tiny motion dashes) / `hold` (flat, legs splayed,
  hanging on) / `open` (standing, wings open) / `fly` ((x, y) = body
  centre). `onHull(adapter.hull(pose), deg, inset?)` → `{ x, y, tilt }` stands
  it on a character's outline (-90 = top; Rock's sides want inset ~0.1).
- Marks (`lib/motion.tsx`): `ItchMarks` (wiggles round a spot: `size`,
  `count`, `arc`, `facing`), `QuestionMark` / `ExclaimMark` / `HeadMark`
  (any text) above a head — pass `top(pose)`; `count` fans several.
- Lettering: `SoundWord` (any text, size, `rotate`, `color`, `ring`,
  `ringColor`; prefer `words: [{ sound }]`), `Lettering` (title, `color`),
  `SmallText` (`color`).

### Paper and night

`makeBook({ paper })` sets the book's paper (book.json `paper`); a page may
override `paper`. `night: true` gives the deep blue page (`NIGHT_PAPER`
`#1d2a4a`) with a lighter ground band; bubbles stay pale tints with dark
text; words drawn straight on the paper use `NIGHT_INK`. `dawn` lightens the
left edge. `Hills`/`Tree` take `night`.

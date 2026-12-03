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
  tail leaves diagonally); put the bubble up and to one side of the head. Emotions come from the rig vocabulary (`neutral happy excited
  scared proud grumpy amazed sad skeptical`) plus `look`.
- Characters keep the same on-page size relationship through the book
  unless the manuscript says "close-up". Drip is small beside Rock. Sunny
  sits top-left or top-right, partly off the page is fine.
- Nothing may overlap a bubble; no bubble may leave the page; 60px safe
  margin all round.

## Files

```
src/books/<slug>/manuscript.md   the story + staging, page by page (source of truth for words)
src/books/<slug>/book.tsx        page data + the page component (one Remotion frame per page)
src/books/lib/                   shared book kit (page frame, bubble, props) once written
scripts/render-book.mjs          npm run book -- <slug>  → out/books/<slug>/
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

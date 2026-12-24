"""Mike's notes from the drafts page, and marking them as acted on (they dim on his page).
  python3 scripts/draft-notes.py <CompositionId>                      open notes, in film order (all: add --all)
  python3 scripts/draft-notes.py <CompositionId> done <seconds> "what was done"     seconds as listed
Marks are kept beside the notes, never inside them: his page writes the notes file whole."""
import json, os, pathlib, sys
d = pathlib.Path.home() / "workarea/project-data/private-pages/state/drafts"; cuts = json.loads((d.parent.parent / "sites/drafts/drafts.json").read_text())
k = cuts[sys.argv[1]]["file"].removesuffix(".mp4").lower()  # the notes of the cut that is up now
read = lambda p: json.loads(p.read_text()) if p.exists() else {}
notes, marks = read(d / f"{k}.json").get("notes", []), read(d / f"{k}-done.json")
key = lambda at: str(int(at)) if float(at) == int(at) else str(at)  # as the page writes the number
if len(sys.argv) > 3 and sys.argv[2] == "done":
    at = key(float(sys.argv[3])); assert at in [key(n["at"]) for n in notes], "no note at " + at
    marks[at] = sys.argv[4]; t = d / f".{k}-done.tmp"; t.write_text(json.dumps(marks, indent=1)); os.replace(t, d / f"{k}-done.json")
for n in sorted(notes, key=lambda n: n["at"]):
    m = marks.get(key(n["at"]))
    if m is None or "--all" in sys.argv: print(f'{key(n["at"]):>6}  {int(n["at"] // 60)}:{int(n["at"] % 60):02d}  {n["text"]}' + (f"   [done: {m}]" if m else ""))

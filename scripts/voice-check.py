"""Transcribe a video's clips and compare with the script; flag odd pace.
  uv run --python 3.13 --with mlx-whisper python scripts/voice-check.py <slug>"""
import difflib, json, re, sys, subprocess
import mlx_whisper
slug = sys.argv[1]
src = open(f"src/videos/{slug}/mouths.ts").read()
grab = lambda n: json.loads(re.search(n + r": Record<string, string> = (\{.*?\n\});", src, re.S).group(1))
mouths, words = grab("MOUTHS"), grab("WORDS")
norm = lambda t: re.sub(r"[^a-z0-9 ]", "", t.lower().replace("three hundred and eighty-two", "382").replace("-", " ")).split()
for k, text in words.items():
    r = mlx_whisper.transcribe(f"public/narration/{slug}/{k}.mp3", path_or_hf_repo="mlx-community/whisper-small.en-mlx", condition_on_previous_text=False)
    ratio = difflib.SequenceMatcher(None, norm(text), norm(r["text"])).ratio()
    e = mouths[k].strip("0"); pace = len(e) / 30 / max(1, len(norm(text)))
    hole = max((len(x) for x in re.findall("0+", e)), default=0) / 30
    flags = [f"words {ratio:.2f}"] * (ratio < 0.85) + [f"slow {pace:.2f}s/word"] * (pace > 0.75) + [f"gap {hole:.1f}s"] * (hole > 0.9)
    if flags: print(f"{k:18s} {', '.join(flags):34s} script: {text!r}  heard: {r['text'].strip()!r}")
print("checked", len(words))

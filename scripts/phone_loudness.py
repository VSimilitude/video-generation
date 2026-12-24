"""One gain for the whole film, so it is loud enough on a phone and quiet things stay quiet.
  from phone_loudness import audio_filter    or    python3 scripts/phone_loudness.py <film>   (prints the filter)
ffmpeg's one-pass loudnorm must not be used here: it rides the level, and turned Boom's whispered
"She heard me." back up to full volume (Mike heard it twice, 2026-12-23)."""
import re, subprocess, sys
def audio_filter(path, target=-16.0, peak=-1.5):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-i", str(path), "-vn", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    gain = target - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
    return f"volume={gain:.2f}dB,alimiter=limit={10 ** (peak / 20):.4f}:attack=5:release=80:level=false,aresample=48000"
if __name__ == "__main__": print(audio_filter(sys.argv[1]))

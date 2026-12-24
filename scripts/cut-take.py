"""A line that is interrupted: record the whole sentence, then cut it in the middle of a word.
  uv run --with numpy python scripts/cut-take.py <in.mp3> <out.mp3> <about, seconds> <keep, ms>
Finds the quietest instant near <about> (the lips closing before the consonant), keeps <keep> ms after it, and
stops dead with a 6 ms fade. Use the result in narration.mjs as { engine: "take", file, text: "How d-" }."""
import subprocess, sys, numpy as np
src, out, about, keep = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]) / 1000; SR = 44100
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).copy()
h = SR // 200; e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)])
a, b = int((about - .07) * 200), int((about + .07) * 200); low = (a + int(np.argmin(e[a:b]))) / 200; end = int((low + keep) * SR); f = int(.006 * SR)
y = x[:end]; y[-f:] *= np.linspace(1, 0, f); y = np.concatenate([y, np.zeros(int(.12 * SR), np.float32)])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "128k", out], input=y.astype("<f4").tobytes(), check=True)
print(f"closes at {low:.3f} s, cut at {end / SR:.3f} s of {len(x) / SR:.2f} s -> {out}")

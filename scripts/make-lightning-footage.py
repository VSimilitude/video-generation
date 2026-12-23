"""The real lightning in "One Question for Flash": high-speed footage, slowed and graded so the
faint part stays faint. No captions, no sound.
  uv run --with numpy --with pillow python scripts/make-lightning-footage.py   -> public/film/lightning-real.mp4
Footage: Marcelo M. F. Saba, CC BY 4.0 (Zenodo 7244891, V711). RAW holds its frames, 416x368, 16 bit.
Prints where each part starts: copy those numbers to FOOTAGE in src/videos/lightning/Video.tsx."""
import os, subprocess, sys
import numpy as np
from PIL import Image
RAW = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else "~/workarea/scratch/video_generation/lightning-footage/v711.raw")
OUT = "public/film/lightning-real.mp4"
W, H = 1080, 1220
a = np.fromfile(RAW, "<u2").reshape(-1, 416, 368).astype(float)
bg = np.median(a[:3], 0); lo = np.percentile(bg, 1)
def night(i, k):  # storm-dark sky; what glows is added at strength k
    base = np.clip((bg - lo) / (65000 - lo), 0, 1) * .30 + .03
    glow = np.clip((a[i] - bg) / (65000 - bg), 0, 1)
    return np.clip(base + k * glow ** 1.3, 0, 1)
def up(g): return np.asarray(Image.fromarray((g * 255).astype("uint8")).resize((W, H), Image.LANCZOS)).astype(float)
dark = up(night(0, 0))
# (picture, frames it stays, frames it takes to melt in)
eyes = [(dark, 118, 1), (up(night(56, .85)), 3, 2), (up(night(62, .8)), 5, 2), (dark, 110, 8)]
slowed = [(dark, 40, 1)] + [(up(night(i, .38)), 8, 4) for i in range(1, 35)] + [(up(night(34, .38)), 130, 1)]
# The burnt-out frames are held back: a soft brightening, never a white picture.
SOFT = {51: .5, 52: .56, 53: .66, 54: .8, 55: .92}
flash = [(up(night(i, SOFT.get(i, 1.0))), 7, 7 if i == 51 else 5) for i in range(51, 66)] + [(up(night(65, 1.0)), 120, 1)]
os.makedirs(os.path.dirname(OUT), exist_ok=True)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-an", "-c:v", "libx264", "-crf", "18", "-g", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
n, prev, peak = 0, None, 0
for name, part in (("eyes", eyes), ("slowed", slowed), ("flash", flash)):
    print(name, "starts at frame", n)
    for im, stay, melt in part:
        for j in range(stay):
            t = min(1, (j + 1) / melt); g = im if prev is None else prev * (1 - t) + im * t
            peak = max(peak, g.mean() / 255); p.stdin.write(g.astype("uint8").tobytes()); n += 1
        prev = im
p.stdin.close(); p.wait()
print("frames", n, "seconds", round(n / 30, 2), "brightest frame, mean", round(peak, 2))

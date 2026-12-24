"""The sea of the tides episode, made from one real wave on a real beach (US National Park Service, Olympic
National Park, public domain), and a little made from scratch.
  uv run --with numpy python scripts/make-tides-sound.py   -> public/sfx/tides/*.mp3, public/sfx/beds/{waves,deep}.mp3,
      src/videos/tides/sounds.ts (how long each one is)
As in make-lightning-sound.py: every file is as loud as it should be, so its level in sound.ts is about 1 (voices are at
-24 LUFS), and a loop of L seconds is written L + 1 s long, its last second being its first one again."""
import os, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 44100; TAU = 2 * np.pi
SRC = os.path.expanduser("~/workarea/project-data/video_generation/sounds/nps/nri-OceanOlympicNP.mp3")
wave = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", SRC, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
R = np.random.default_rng(8); SECONDS = {}
def filt(x, g): return np.fft.irfft(np.fft.rfft(x) * g(np.maximum(np.fft.rfftfreq(len(x), 1 / SR), 1)), len(x))
def between(lo, hi, n=2): return lambda q: 1 / np.sqrt(1 + (lo / q) ** (2 * n)) / np.sqrt(1 + (q / hi) ** (2 * n))
def speed(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
def shape(x, up, down):  # in over `up` seconds, out over `down`
    n = len(x); a, b = int(up * SR), int(down * SR); y = x.copy(); y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; y[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return y
def add(o, at, x, g=1.0): i = np.arange(len(x)) + int(at * SR); np.add.at(o, i % len(o), x * g)
def save(path, x, lufs, rate="112k"):
    f = os.path.join(ROOT, "public/sfx", path + ".mp3"); os.makedirs(os.path.dirname(f), exist_ok=True); st = x.ndim == 2
    def enc(g): return subprocess.run(["ffmpeg", "-v", "info", "-nostdin" if False else "-hide_banner", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2" if st else "1", "-i", "-", "-af", "ebur128", "-codec:a", "libmp3lame", "-b:a", rate, f], input=(x * g).astype(np.float32).tobytes(), capture_output=True, check=True).stderr.decode()
    x = x / np.abs(x).max() * 0.5; longer = x if len(x) > 3 * SR else np.concatenate([x] * 8)
    keep = x; x = longer; loud = float([l for l in enc(1).split("\n") if l.strip().startswith("I:")][-1].split()[1]); x = keep
    enc(min(10 ** ((lufs - loud) / 20), 0.7 / np.abs(x).max())); print(f"{path:18s} {len(x) / SR:5.2f} s")
def once(name, x, lufs): SECONDS[f"tides/{name}"] = round(len(x) / SR, 3); save(f"tides/{name}", x, lufs, "96k")
def loop(name, s, x, lufs): SECONDS[f"beds/{name}"] = s; save(f"beds/{name}", np.concatenate([x, x[:SR]]), lufs)

# --- a calm sea: the same wave over and over, never twice at the same speed or from the same side ---------
n = 24 * SR; L, Rr = np.zeros(n), np.zeros(n)
for i in range(9):
    w = shape(speed(wave, R.uniform(0.62, 0.95)), 2.2, 3.0); w = filt(w, between(110, R.uniform(1500, 3000))); at = (i + R.uniform(-0.25, 0.25)) * 24 / 9; p = R.uniform(0.2, 0.8); g = R.uniform(0.5, 1)
    add(L, at, w, g * (1 - p)); add(Rr, at + 0.004, w, g * p)
body = shape(speed(wave[2 * SR:], 0.5), 2.5, 2.5)
for k in range(5): add(L, k * 4.8, filt(body, between(90, 700)), 0.6); add(Rr, k * 4.8 + 2.4, filt(body, between(90, 700)), 0.6)
loop("waves", 24, np.stack([L, Rr], 1), -35)
# --- the tide itself: one long, slow, polite slide up the sand, and the same going out ---------------------
long = shape(np.concatenate([speed(wave[SR:], 0.66), speed(wave[SR:], 0.72)])[: int(7.5 * SR)], 1.6, 3.4)
once("slide", filt(long, between(260, 3600)), -31); once("slide-out", filt(long[::-1].copy(), between(200, 2200)), -33)
# --- small waves: one that goes over the top of somebody, one that only takes a ball -----------------------
b = shape(speed(wave[int(1.9 * SR):int(4.6 * SR)], 1.35), 0.09, 1.3); once("over", filt(b, between(220, 7000)), -25)
b = shape(speed(wave[int(2.2 * SR):int(3.4 * SR)], 1.6), 0.05, 0.6); once("lap", filt(b, between(400, 6000)), -30)
# --- the deep: water pressing on the ears; a small light that rings ----------------------------------------
n = 20 * SR; t = np.arange(n) / SR; air = filt(R.standard_normal(n), between(45, 150, 3)); air /= air.std(); swell = 0.75 + 0.25 * np.sin(TAU * t / 10)
hum = sum(np.sin(TAU * round(f * 20) / 20 * t + i) * a for i, (f, a) in enumerate(((65.4, 1), (98, 0.5), (130.8, 0.25)))); loop("deep", 20, np.stack([air * swell + hum * 0.5, np.roll(air, 9000) * swell + hum * 0.5], 1), -35)
t = np.arange(int(2.6 * SR)) / SR; once("lamp", sum(a * np.sin(TAU * f * t) * np.exp(-t / d) for f, a, d in ((784, 1, 0.55), (1568, 0.35, 0.35), (1176, 0.25, 0.7))) * np.minimum(1, t / 0.02), -30)
# --- a crab in a hurry: little feet on wet sand; one ball rolled ------------------------------------------
o = np.zeros(int(1.0 * SR))
for i in range(11): x = np.arange(int(0.05 * SR)) / SR; add(o, 0.02 + i * 0.082 + R.uniform(-0.008, 0.008), filt(R.standard_normal(len(x)) * np.exp(-x / 0.009) * np.minimum(1, x / 0.001), between(900, 4200)), R.uniform(0.5, 1))
once("scuttle", shape(o, 0.005, 0.1), -31)
x = np.arange(int(0.9 * SR)) / SR; once("roll", filt(R.standard_normal(len(x)), between(500, 2600)) * (0.5 + 0.5 * np.sin(TAU * 7 * x)) ** 2 * np.sin(np.pi * x / 0.9), -34)
with open(os.path.join(ROOT, "src/videos/tides/sounds.ts"), "w") as f:
    f.write("// GENERATED by scripts/make-tides-sound.py. Seconds of every sound; for a bed, of one time round.\nexport const SECONDS = {\n" + "".join(f'  "{k}": {v},\n' for k, v in SECONDS.items()) + "} as const;\nexport type SoundName = keyof typeof SECONDS;\n")

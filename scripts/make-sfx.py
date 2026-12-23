"""The show's sound effects, made from scratch so they are ours and rebuild the same.
  uv run --with numpy python scripts/make-sfx.py     -> public/sfx/*.mp3"""
import subprocess
import numpy as np
SR = 48000
rng = np.random.default_rng(7)
t = lambda s: np.arange(int(s * SR)) / SR
env = lambda x, a, d: np.minimum(1, x / a) * np.exp(-x / d)
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1 / SR)
    f *= 1 / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4)
    x = np.fft.irfft(f, n); return x / np.abs(x).max()
def sweep(x, a, b, k): return np.sin(2 * np.pi * np.cumsum(b + (a - b) * np.exp(-x / k)) / SR)
def add(out, at, x, g=1.0):
    i = int(at * SR); out[i:i + len(x)] += g * x[: len(out) - i]
def room(x, g=0.16):  # a few soft early echoes, so it sits in a place
    y = x.copy()
    for d, k in ((0.023, 1), (0.041, 0.7), (0.067, 0.5), (0.101, 0.3)):
        i = int(d * SR); y[i:] += g * k * x[:-i]
    return y
def save(name, x, peak):
    x = np.tanh(1.4 * x / np.abs(x).max()); x = x / np.abs(x).max() * 10 ** (peak / 20)
    x[-2400:] *= np.linspace(1, 0, 2400)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "128k", f"public/sfx/{name}.mp3"], input=x.astype(np.float32).tobytes(), check=True)
def thud(weight=1.0):  # a big rubber stamp on a desk: slap, body, table
    o = np.zeros(int(0.7 * SR)); x = t(0.5)
    add(o, 0, band(len(x), 700, 4200) * env(x, 0.0008, 0.014), 0.55)
    add(o, 0, sweep(x, 210, 62, 0.03) * env(x, 0.002, 0.11 * weight), 1.0)
    add(o, 0.004, band(len(x), 120, 700) * env(x, 0.002, 0.05), 0.5)
    return room(o)
def crack():  # dry snaps, then crumbs
    o = np.zeros(int(0.6 * SR))
    for at, g, d in ((0, 1, 0.012), (0.035, 0.7, 0.01), (0.06, 0.9, 0.018), (0.12, 0.35, 0.008), (0.17, 0.22, 0.007), (0.24, 0.14, 0.006)):
        x = t(0.12); add(o, at, band(len(x), 1100, 6500) * env(x, 0.0004, d), g)
    return room(o, 0.12)
def snap():  # mousetrap: tick, wooden clap, spring
    o = np.zeros(int(1.1 * SR)); x = t(0.25)
    add(o, 0, band(len(x), 1500, 8000) * env(x, 0.0003, 0.006), 0.8)
    for f, g in ((620, 1), (1130, 0.7), (1890, 0.4)): add(o, 0.003, np.sin(2 * np.pi * f * x) * env(x, 0.0006, 0.035), g)
    x = t(0.9); wob = 1 + 0.16 * np.sin(2 * np.pi * 17 * x) * np.exp(-x / 0.3)
    add(o, 0.02, np.sin(2 * np.pi * np.cumsum(205 * wob) / SR + 1.6 * np.sin(2 * np.pi * np.cumsum(410 * wob) / SR)) * env(x, 0.004, 0.2), 0.42)
    return room(o)
save("stamp", thud(), -5); save("stamp-big", thud(1.5), -4); save("crack", crack(), -8); save("trap", snap(), -5)
def amazing():  # the way into the fun fact, every episode: four rising bells and a shimmer
    o = np.zeros(int(2.6 * SR)); x = t(1.9)
    for i, (f, g) in enumerate(((783.99, 0.7), (1046.5, 0.75), (1318.5, 0.8), (1568.0, 1.0))):
        bell = sum(k * np.sin(2 * np.pi * f * m * x) * np.exp(-x / d) for m, k, d in ((1, 1, 0.55), (2, 0.35, 0.3), (3.01, 0.16, 0.16), (4.2, 0.07, 0.08)))
        add(o, i * 0.105, bell * np.minimum(1, x / 0.003), g)
    for i in range(16):
        y = t(0.5); add(o, 0.45 + i * 0.045, np.sin(2 * np.pi * rng.choice([2093, 2637, 3136, 4186]) * y) * env(y, 0.002, 0.09), 0.1 * (1 - i / 20))
    return room(o, 0.22)
save("amazing", amazing(), -9)
def plink():  # one drop into a bucket of water: a tick on the tin, a rising bubble, the pail ringing a little
    o = np.zeros(int(0.8 * SR)); x = t(0.7)
    add(o, 0, band(len(x), 2500, 9000) * env(x, 0.0004, 0.006), 0.3)
    add(o, 0.012, np.sin(2 * np.pi * np.cumsum(620 + 900 * (1 - np.exp(-x / 0.05))) / SR) * env(x, 0.003, 0.055), 1.0)
    for f, g in ((1840, 0.16), (2790, 0.09)): add(o, 0.004, np.sin(2 * np.pi * f * x) * env(x, 0.001, 0.16), g)
    return room(o, 0.18)
save("plink", plink(), -9)
def squeak():  # a rubber duck underfoot: up as it is pressed, a smaller breath back in
    o = np.zeros(int(0.7 * SR))
    for at, dur, a, b, c, g in ((0, 0.15, 780, 1480, 1240, 1.0), (0.2, 0.2, 1050, 900, 620, 0.55)):
        x = t(dur); u = x / dur; f = a + (b - a) * np.sin(np.minimum(1, u * 1.6) * np.pi / 2) + (c - b) * np.maximum(0, u - 0.6) / 0.4
        p = 2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 41 * x))) / SR
        reed = np.sin(p) + 0.55 * np.sin(2 * p) + 0.4 * np.sin(3 * p) + 0.18 * np.sin(5 * p) + 0.12 * band(len(x), 900, 5000)
        add(o, at, reed * np.minimum(1, x / 0.012) * np.minimum(1, (dur - x) / 0.03), g)
    return room(o, 0.14)
save("squeak", squeak(), -10)
def click():  # one light going out: a small soft switch, then the lamp ticking as it cools
    o = np.zeros(int(0.4 * SR)); x = t(0.2)
    add(o, 0, band(len(x), 900, 4200) * env(x, 0.0006, 0.007), 0.6); add(o, 0.003, sweep(x, 420, 170, 0.02) * env(x, 0.001, 0.03), 1.0)
    add(o, 0.055, band(len(x), 1500, 5000) * env(x, 0.0004, 0.004), 0.25)
    return room(o, 0.14)
save("click", click(), -12)

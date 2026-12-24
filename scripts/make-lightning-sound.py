"""The sound of the lightning episode: real rain, thunder, birds and crickets (US National Park Service, public
domain) cut, cleaned and looped, and everything else made from scratch.
  uv run --with numpy python scripts/make-lightning-sound.py [name ...]   -> public/sfx/lightning/*.mp3,
      public/sfx/beds/*.mp3 and src/videos/lightning/sounds.ts (how long each one is)
Recordings: ~/workarea/project-data/video_generation/sounds/nps. The general effects are in make-sfx.py.

Every file is made as loud as it should be in the film, so its level in sound.ts is about 1. The voices are at -24 LUFS.
A loop of L seconds is written L + 1 s long: the last second is the first one again, and the engine melts the two."""
import importlib.util, os, re, subprocess, sys, zlib
import numpy as np
sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("sfx", os.path.join(ROOT, "scripts/make-sfx.py")); sfx = importlib.util.module_from_spec(spec); spec.loader.exec_module(sfx)
from_sfx = ("SR", "t", "env", "band", "sweep", "add", "room", "note", "breeze", "blip")
SR, t, env, band, sweep, add, room, note, breeze, blip = (getattr(sfx, k) for k in from_sfx)
NPS = os.path.expanduser("~/workarea/project-data/video_generation/sounds/nps/")
LAP = 1.0
only, SECONDS = sys.argv[1:], {}
TAU = 2 * np.pi
R = lambda: sfx.rng

# --- tools -----------------------------------------------------------------
_read = {}
def rec(name, a, b):  # a piece of a recording, mono
    if name not in _read: _read[name] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", NPS + name + ".mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout, np.float32).astype(float)
    return _read[name][int(a * SR):int(b * SR)].copy()
def filt(x, g):  # g(frequencies) -> gain. Wraps round, which is right for a loop; pad anything else
    return np.fft.irfft(np.fft.rfft(x) * g(np.maximum(np.fft.rfftfreq(len(x), 1 / SR), 1)), len(x))
def between(lo, hi, n=4): return lambda q: 1 / np.sqrt(1 + (lo / q) ** (2 * n)) / np.sqrt(1 + (q / hi) ** (2 * n))
def padded(x, g, s=0.5): p = np.zeros(int(s * SR)); return filt(np.concatenate([p, x, p]), g)[len(p):-len(p)]
def resample(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)  # k > 1: faster and higher
def fades(x, a, b):
    x = x.copy(); n, m = int(a * SR), int(b * SR)
    if n: x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    if m: x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    return x
def addc(out, at, x, g=1.0):  # into a loop: what runs over the end comes in at the start
    np.add.at(out, (int(at * SR) + np.arange(len(x))) % len(out), g * x)
def lfo(n, k, phase=0.0): return np.sin(TAU * k * np.arange(n) / n + phase)  # k whole turns in the loop
def smooth(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)
def track(x, keys):  # the same easing as the camera
    y = np.full(len(x), float(keys[0][1]))
    for (a, p), (b, q) in zip(keys, keys[1:]): y = np.where(x >= a, p + (q - p) * smooth((x - a) / (b - a)), y)
    return y
def tone(f, h=((1, 1.0), (2, 0.2), (3, 0.06))): p = TAU * np.cumsum(f) / SR; return sum(g * np.sin(m * p) for m, g in h)
def norm(x): return x / x.std()
def glass(f, dur=2.2): return note(t(dur), f, ((1, 1, 0.55), (2.76, 0.3, 0.22), (5.4, 0.1, 0.07)), 0.004)
def bell(f, dur=1.8, d=0.5): return note(t(dur), f, ((1, 1, d), (2, 0.4, d * 0.55), (3.01, 0.14, d * 0.3), (4.2, 0.05, d * 0.16)), 0.005)
def tail(x, s=1.6, g=0.35, lo=300, hi=5000):  # a big soft space
    n = int(s * SR); h = band(n, lo, hi) * np.exp(-np.arange(n) / SR / (s / 4)) * np.minimum(1, np.arange(n) / 900); h /= np.sqrt((h ** 2).sum())
    m = len(x) + n; return np.concatenate([x, np.zeros(n)]) + g * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)
def ear(x):  # K-weighting (BS.1770), near enough: loudness as people hear it
    q = lambda f: (10 ** (4 / 20 * (1 / (1 + (1700 / f) ** 2.6)))) / np.sqrt(1 + (38 / f) ** 4); return filt(x, q)
def loud(x, win=None, wide=False):  # LUFS in the film: the whole, or the loudest `win` seconds. `wide`: one side of a stereo sound (ffmpeg plays mono 3 dB down on each side)
    p = (1 + wide) * ear(x) ** 2
    if win: n = min(len(x), int(win * SR)); c = np.concatenate([[0], np.cumsum(p)]); p = (c[n:] - c[:-n]) / n; return -0.691 + 10 * np.log10(p.max() + 1e-15)
    return -0.691 + 10 * np.log10(p.mean() + 1e-15)

def write(folder, name, x, rate, stereo):
    os.makedirs(f"{ROOT}/public/sfx/{folder}", exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2" if stereo else "1", "-i", "-", "-b:a", rate, f"{ROOT}/public/sfx/{folder}/{name}.mp3"], input=x.astype(np.float32).tobytes(), check=True)
def go(name): sfx.rng = np.random.default_rng(zlib.crc32(name.encode())); return not only or name in only
def once(name, make, lufs, peak=-11, cut=0.03):  # one-shot: its loudest 0.4 s at `lufs`, never a peak above `peak`
    if not go(name): return
    x = np.asarray(make(), float); x = filt(np.concatenate([x, np.zeros(SR // 4)]), lambda q: 1 / np.sqrt(1 + (45 / q) ** 6))[:len(x)]
    x *= 10 ** ((lufs - loud(np.concatenate([x, np.zeros(SR // 2)]), 0.4)) / 20)
    top = 10 ** (peak / 20)
    if np.abs(x).max() > top: x = np.tanh(x / top) * top
    x = fades(x, 0.001, cut); SECONDS[f"lightning/{name}"] = round(len(x) / SR, 3); write("lightning", name, x, "96k", False)
def loop(name, seconds, make, lufs):  # a bed: make(n) gives one or two channels, n samples long, that wrap round
    if not go(name): return
    ch = make(int(seconds * SR)); ch = list(ch) if isinstance(ch, tuple) else [ch]
    ch = [filt(c, lambda q: 1 / np.sqrt(1 + (45 / q) ** 6)) for c in ch]
    g = 10 ** ((lufs - loud(ch[0], wide=len(ch) > 1)) / 20); n = int(LAP * SR)
    SECONDS[f"beds/{name}"] = seconds
    write("beds", name, np.stack([np.concatenate([c, c[:n]]) * g for c in ch], 1).ravel(), "112k" if len(ch) > 1 else "80k", len(ch) > 1)

# --- rain ------------------------------------------------------------------
def patter(n, seed=0):  # n samples of steady rain that wrap round, woven from pieces of the recording
    a = rec("nri-RainDEPO", 0.35, 4.6); a = padded(a, between(260, 9500, 2)); a /= a.std()
    b = rec("yell-Thunderandbirds140704", 41, 56); b = padded(b, between(350, 2600, 2)); b /= b.std()
    o = np.zeros(n); g = int(1.4 * SR); w = np.sin(np.linspace(0, np.pi, g))
    for src, k, layers in ((a, 1.0, 3), (b, 0.55, 2)):
        for _ in range(layers):
            m = round(n / (g / 2)); shift = R().random()
            for i in range(m):
                s = resample(src, R().uniform(0.9, 1.08)); j = R().integers(0, len(s) - g); addc(o, (i + shift) * n / m / SR, s[j:j + g] * w, k)
    return filt(o, lambda q: 1 / np.sqrt(1 + (q / 6500) ** 2))
def rain(n):  # only the recording (Mike, 2026-12-23: made-up drops in front of it "sound weird"). Woven thin, so its own drops are heard
    a = rec("nri-RainDEPO", 0.35, 4.6); a = padded(a, between(180, 11000, 2)); a /= a.std(); side = []
    for _ in range(2):
        o = np.zeros(n); g = int(3.0 * SR); w = np.sin(np.linspace(0, np.pi, g)); m = round(n / (g / 2)); shift = R().random()
        for k in range(m): v = resample(a, R().uniform(0.95, 1.04)); q = R().integers(0, len(v) - g); addc(o, (k + shift) * n / m / SR, v[q:q + g] * w)
        side.append(o)
    b = patter(n); b = b / b.std() * side[0].std() * 0.35; l, r_ = side
    return l * 0.85 + r_ * 0.3 + b, r_ * 0.85 + l * 0.3 + b
def drops(n, every, size=1.0):  # single drops close by, some on leaves, some in puddles
    o = np.zeros(n); at = 0.0
    while at < n / SR - 0.15:
        x = t(0.14); f = R().uniform(700, 2300)
        d = 0.7 * band(len(x), f * 0.8, f * 3) * env(x, 0.001, 0.008) + np.sin(TAU * np.cumsum(f * (1 + 0.5 * x / 0.14)) / SR) * env(x, 0.002, 0.018)
        add(o, at, d, size * R().uniform(0.4, 1)); at += every * R().uniform(0.6, 1.4)
    return o
def turning(n):  # what makes it a record and not only weather: a soft chord that throbs, so that you hear it sink and hear it slow
    x = np.arange(n) / SR; o = np.zeros(n)
    for f, g in ((220, 0.8), (330, 0.8), (440, 1), (554.4, 0.7), (659.3, 0.5)): o += g * sum(np.sin(TAU * f * m * x + m) / m ** 1.15 for m in range(1, 9))
    return norm(o) * (0.45 + 0.55 * np.maximum(0, np.sin(TAU * 7 * x)) ** 0.7)
WIND = 78 / 30  # as long as the picture takes to stop: `slow` in SlowDown, act2
def slowdown():
    # the whole world is a record and somebody puts a hand on it: rain, wind and chord, one speed for all of them, the
    # same ease as the picture. On the last frame a big soft bwooooom, and what is left of it hangs in the air.
    u = t(WIND) / WIND; v = np.maximum(1 - smooth(u), 0.1); p = np.cumsum(v); n = int(3.5 * SR); rn = patter(n); w = filt(R().standard_normal(n), between(200, 900, 2))
    air_ = rn / rn.std() + drops(n, 0.055, 5) + 0.7 * norm(w); x = 0.75 * np.interp(p, np.arange(n), air_) * (1 - 0.5 * u) + 2.6 * np.interp(p, np.arange(n), turning(n)) * smooth(u / 0.14)
    m = int(0.3 * SR); lev = np.sqrt(np.convolve(x ** 2, np.ones(m) / m, "same") + 1e-9); x = x / lev * (0.62 + 0.38 * u); x[-1500:] *= np.linspace(1, 0, 1500)
    o = np.zeros(int((WIND + 2.6) * SR)); add(o, 0, x, 1.9); lead = 0.4; y = t(lead + 2.5); q = y - lead
    f = np.where(q < 0, 98 * 2 ** (1.9 * (1 - smooth(1 + q / lead))), 98 * 2 ** (-0.32 * smooth(q / 1.6))) * (1 + 0.012 * np.sin(TAU * 4.2 * y) * smooth(q / 0.4)); ph = TAU * np.cumsum(f) / SR
    open_ = 420 + 1250 * np.exp(-((q - 0.05) / 0.3) ** 2); body = sum(np.sin(k * ph + k * 0.3) * np.exp(-(k * f / open_) ** 1.3) * k ** -0.25 for k in range(1, 15))
    add(o, WIND - lead, room(norm(body) * smooth(y / lead) ** 1.5 * np.exp(-np.maximum(0, q - 0.12) / 0.62), 0.25), 2.1)
    return o
REWIND, SPIN = 68 / 30, 24 / 30  # as long as the picture runs backwards (s08 `rewind` to s09 `stop`), and takes to get going (`go` to `full`)
def rain_back():
    # the same record pulled backwards all the way: rain and chord, quicker and quicker. Drops swell up and are bitten off.
    # On the last frames somebody stops it dead: the pitch drops out of it, and there is nothing. The file is found from its end.
    d = REWIND; x = t(d); v = track(x, [(0, 0.15), (0.4, 0.95), (d - 0.13, 1.5), (d, 0.12)]); n = int(5 * SR); src = patter(n); src = src / src.std() * 0.75 + drops(n, 0.08, 7); p = np.cumsum(v)
    y = np.interp(p, np.arange(n), src[::-1]) * (0.7 + 0.3 * x / d) + 1.7 * np.interp(p, np.arange(n), turning(n)[::-1]) * smooth(x / 0.12); return (y + breeze(d, 260, 3200, lambda u: 0.25 + 0.75 * u ** 1.5) * 1.5) * (1 - 0.9 * smooth((x - d + 0.05) / 0.05))
def spin_up():
    # slowdown() in a mirror: a soft low note leans upwards, the record turns again, slowly and quicker, one speed for rain,
    # wind and chord; at full speed the chord is gone in the rain, and the bed "rain" has taken over
    d = SPIN + 0.7; x = t(d); u = np.clip(x / SPIN, 0, 1); v = np.maximum(smooth(u), 0.1); p = np.cumsum(v); n = int(3 * SR); rn = patter(n); w = filt(R().standard_normal(n), between(200, 900, 2))
    air_ = rn / rn.std() + drops(n, 0.055, 5) + 0.7 * norm(w); y = 0.75 * np.interp(p, np.arange(n), air_) * (0.5 + 0.5 * u) + 2.6 * np.interp(p, np.arange(n), turning(n)) * (1 - smooth((x / SPIN - 0.72) / 0.45))
    m = int(0.2 * SR); y = y / np.sqrt(np.convolve(y ** 2, np.ones(m) / m, "same") + 1e-9) * smooth(x / 0.09) * (0.6 + 0.4 * u) * (1 - smooth((x - SPIN) / 0.7))
    f = 78 * 2 ** (1.9 * smooth(x / SPIN)); ph = TAU * np.cumsum(f) / SR; body = sum(np.sin(k * ph + k * 0.3) * np.exp(-(k * f / 700) ** 1.3) * k ** -0.25 for k in range(1, 12)); return y + 1.5 * norm(body) * smooth(x / 0.12) * np.exp(-np.maximum(0, x - 0.2) / 0.28)
loop("rain", 24, rain, -32)
once("slowdown", slowdown, -19, peak=-9, cut=0.6); once("rain-back", rain_back, -22, cut=0.004); once("spin-up", spin_up, -20.5, peak=-9, cut=0.1)

# --- Boom ------------------------------------------------------------------
# His signature, the same in every version: da-DUMMM, a falling fifth (E, then A) that the real thunder is made to
# hum, and a roll after it. The fifth has overtones up to 880 Hz, so a phone plays it too.
LOW, HIGH = 110.0, 164.81
def thunder(a, b): return padded(rec("nri-Thunder", a, b), between(75, 2600, 2))
def hum(x, f, q=0.022):  # the part of x that sits on f and its overtones
    return padded(x, lambda s: sum(g * np.exp(-((s / (f * m) - 1) / q) ** 2) for m, g in ((1, 0.7), (2, 1.2), (3, 1.3), (4, 1.5), (6, 1.3), (8, 1.0))))
def middle(x): return padded(x, lambda s: (s / 220) ** 0.55 / (1 + (s / 1900) ** 2))  # less rumble, more of what small speakers have
def beat(f, a, dur, rise, fall, tuned=0.8):
    src = thunder(a, a + dur); x = t(dur)[:len(src)]; y = norm(middle(src)) + tuned * 1.6 * norm(hum(src, f)); return y * smooth(x / rise) * np.exp(-np.maximum(0, x - rise) / fall)
def warm(x, k): return np.tanh(k * norm(x)) / k  # a little overdriven: the deep part gets overtones a phone can play, and it growls
def signature(gap, rise, roll, dur, soft):
    # real thunder and nothing else (Mike, 2026-12-23: "something a bit more thundery"; before, it hummed two notes): the first
    # clap of the recording, a second bigger one `gap` later, and its own long roll, which tumbles instead of fading evenly
    n = int((dur + 0.1) * SR); o = np.zeros(n); raw = lambda a, d: padded(rec("nri-Thunder", a, a + d), between(38, 3400, 2))
    one = raw(4.15, min(1.4, dur)); x = np.arange(len(one)) / SR; add(o, 0, norm(one) * smooth(x / rise) * np.exp(-x / 0.35), 0.75)
    two = raw(4.6, dur - gap); x = np.arange(len(two)) / SR; add(o, gap, norm(two) * smooth(x / rise) * np.exp(-x / (0.55 + 0.35 * roll)), 1.25)
    body = raw(6.2, dur - gap); x = np.arange(len(body)) / SR; tumble = 0.65 + 0.35 * np.sin(TAU * (1.9 * x + 0.35 * np.sin(TAU * 0.43 * x))); add(o, gap, norm(body) * smooth(x / 0.35) * tumble * np.exp(-x / (1.5 * roll)), 0.95)
    y = warm(o, 1.7) + 0.55 * norm(middle(warm(o, 2.6))) * np.sqrt(np.mean(o ** 2)) * np.minimum(1, np.abs(o) / (o.std() + 1e-9))
    return padded(y, lambda s: 1 / np.sqrt(1 + (s / (soft * 1.5)) ** 4))
def crack(note=False):  # the first instant of the same thunder, played fast: the recording itself has nothing crisp in it
    o = np.zeros(int(0.55 * SR)); src = padded(rec("nri-Thunder", 4.05, 6.5), between(90, 2600, 2))
    for k, g, f in ((4.2, 0.8, 0.035), (2.6, 0.9, 0.06), (1.5, 0.6, 0.1)): y = norm(resample(src, k))[:len(o)]; x = np.arange(len(y)) / SR; add(o, 0, y * smooth(x / 0.012) * np.exp(-x / f), g)
    # only his birth still has the note in it (Mike, 2026-12-23: at the pole there was "a bit of the old one" left)
    if note: add(o, 0, beat(HIGH, 4.2, 0.5, 0.014, 0.09), 0.5)
    else: clap = padded(rec("nri-Thunder", 4.15, 4.65), between(75, 3400, 2)); x = np.arange(len(clap)) / SR; add(o, 0, norm(clap) * smooth(x / 0.012) * np.exp(-x / 0.12), 0.8)
    return room(o, 0.12)
def birth():  # time has stopped: we get his attack, bitten off after a tenth of a second. What is left hanging is the bed "instant"
    o = np.zeros(int(0.5 * SR)); x = t(0.105); a = crack(True)[:len(x)] / 4 + beat(HIGH, 4.2, 0.105, 0.014, 0.3)[:len(x)] / 4; a[-240:] *= np.linspace(1, 0, 240); add(o, 0, a); return o
def instant(n):  # his two notes, held still: hang() for ever
    x = np.arange(n) / SR; k = lambda f: round(f * n / SR) * SR / n
    return sum(g * np.sin(TAU * k(f) * x + i) * (1 + 0.25 * lfo(n, 2 + i % 3, i)) for i, (f, g) in enumerate(((220, 0.5), (329.63, 0.7), (330.9, 0.5), (440, 0.7), (659.3, 0.55), (880.6, 0.35))))
def boil():  # five Puffs too hot to sit still: bubbles, quicker and higher, and a lid that rattles; it ends as they jump
    d = 60 / 30; o = np.zeros(int(d * SR)); at = 0.0
    while at < d - 0.05: u = at / d; f = 300 * 2 ** (1.7 * u) * R().uniform(0.85, 1.2); add(o, at, blip(f, f * 1.5, 0.05), 0.25 + 0.75 * u); at += 0.17 * (1 - u) ** 0.8 + 0.028
    x = t(d); u = x / d; return o + 0.35 * u ** 2 * breeze(d, 400, 2400, lambda v: 0.4 + 0.6 * v) * (0.6 + 0.4 * np.sin(TAU * 17 * x))
def hang(dur):  # his two notes, held still
    x = t(dur); return sum(g * np.sin(TAU * f * x + i) * (1 + 0.25 * np.sin(TAU * (0.31 + 0.13 * i) * x + i)) for i, (f, g) in enumerate(((220, 0.5), (329.63, 0.7), (330.9, 0.5), (440, 0.7), (659.3, 0.55), (880.6, 0.35))))
def walk():  # going away: the same two notes again and again, each time further off
    o = np.zeros(int(7.2 * SR))
    for i, (at, g, s) in enumerate(((0, 1, 1100), (1.75, 0.66, 800), (3.4, 0.42, 620), (4.95, 0.25, 480))): add(o, at, signature(0.36, 0.09, 0.9, 2.2, s), g)
    return o
once("boom-far", lambda: signature(0.5, 0.09, 1.7, 5.2, 1000), -22, cut=1.5)
once("boom-crack", crack, -23, peak=-9, cut=0.2)
once("boom-roll", lambda: signature(0.24, 0.035, 1.1, 3.8, 1900), -22, cut=1.2)
once("boom-walk", walk, -29, cut=1.2)
once("boom-big", lambda: signature(0.3, 0.02, 2.3, 7.5, 2300), -18.5, peak=-8, cut=2.0)  # one more, and the biggest of them
once("boom-birth", birth, -25, peak=-11, cut=0.1); loop("instant", 8, instant, -30.4); once("boil", boil, -28, cut=0.004)
once("boom-held", lambda: hang(2.0) * smooth(t(2.0) / 0.25) * np.exp(-t(2.0) / 0.7), -36, cut=0.4)
once("boom-pea", lambda: resample(signature(0.42, 0.08, 0.5, 3.4, 2200), 4.4), -32, cut=0.1)

# --- air, birds, night -------------------------------------------------------
def wind(n):
    def side(ph):
        o = np.zeros(n)
        for i, (c, k) in enumerate(((190, 2), (280, 3), (400, 2), (560, 5), (780, 3))):
            o += filt(R().standard_normal(n), lambda q: np.exp(-(np.log2(q / c) / 0.38) ** 2)) * (0.55 + 0.45 * lfo(n, k, ph + i * 0.8)) ** 1.5 * c ** -0.12
        whistle = filt(R().standard_normal(n), lambda q: np.exp(-(np.log2(q / 610) / 0.07) ** 2)); return norm(o) + 0.3 * norm(whistle) * (0.5 + 0.5 * lfo(n, 3, ph)) ** 3
    return side(0), side(0.7)
def leaves(n):
    def side(ph):
        o = np.zeros(n); gust = lambda s: 0.25 + 0.75 * (0.5 + 0.5 * np.sin(TAU * 3 * s * SR / n + ph)) ** 2
        for _ in range(int(n / SR * 60)):
            at = R().uniform(0, n / SR); m = int(R().uniform(0.012, 0.06) * SR); f = R().uniform(1400, 4200); addc(o, at, band(m, f, f * 1.9) * np.sin(np.linspace(0, np.pi, m)) ** 2, gust(at) * R().uniform(0.2, 1))
        return o
    return side(0), side(0.6)
CALLS = (104.76, 105.45, 109.62, 110.55, 118.03, 126.29, 132.27, 134.71, 135.35, 143.54, 146.38, 147.67)
def call(at, k):  # one real chirp, lifted out of the storm it was sung in
    x = rec("yell-Thunderandbirds140704", at - 0.06, at + 0.24); x = padded(x, between(2700, 8200, 6))
    n = 512; w = np.hanning(n); o = np.zeros(len(x) + n)
    fr = [np.fft.rfft(x[i:i + n] * w) for i in range(0, len(x) - n, n // 4)]; floor = np.median(np.abs(fr), 0) * 3.2
    for i, f in enumerate(fr): m = np.abs(f); o[i * n // 4:i * n // 4 + n] += np.fft.irfft(f * np.clip((m - floor) / (m + 1e-12), 0, 1), n) * w
    o = fades(resample(o[:len(x)], k), 0.01, 0.05); return o / (np.abs(o).max() + 1e-9)
def birds(n):
    l, r = np.zeros(n), np.zeros(n)
    # three of them, each with its own place and its own pitch; mostly in twos and threes, with room between
    for bird, (k, pan, g) in enumerate(((1.0, 0.3, 1.0), (0.8, 0.8, 0.6), (0.62, 0.55, 0.75))):
        at = 0.6 + bird * 1.9
        while at < n / SR - 1:
            for j in range(R().integers(1, 4)):
                c = tail(call(CALLS[R().integers(len(CALLS))], k * R().uniform(0.97, 1.03)), 0.9, 0.22, 1500, 6000); v = g * R().uniform(0.75, 1); addc(l, at + j * 0.31, c, v * (1 - pan)); addc(r, at + j * 0.31, c, v * pan)
            at += R().uniform(2.6, 5.2)
    air = filt(R().standard_normal(n), between(300, 2400, 2)); air = norm(air) * l.std() * 0.6; return l + air, r + np.roll(air, 3000)
def crickets(n):
    x = rec("nri-Cricket", 5.2, 5.2 + n / SR + 1.2); x = padded(x, lambda q: between(3500, 5600, 6)(q) + 0.5 * between(7600, 10000, 6)(q))
    m = int(1.2 * SR); w = np.sin(np.linspace(0, np.pi / 2, m)); y = x[:n].copy(); y[:m] = y[:m] * w + x[n:n + m] * w[::-1]
    air = norm(filt(R().standard_normal(n), between(220, 900, 2))); y = norm(y); return y + 0.35 * air, np.roll(y, 700) * 0.8 + 0.35 * np.roll(air, 9000)
def sea(n):
    def side(p): a = filt(R().standard_normal(n), between(160, 700, 2)); b = filt(R().standard_normal(n), between(700, 3200, 2)); return norm(a) * (0.7 + 0.3 * lfo(n, 3, p)) + 0.55 * norm(b) * (0.5 + 0.5 * lfo(n, 3, p - 0.7)) ** 2
    return side(0), side(0.5)
def dripping(n):  # after the rain: leaves letting go of it
    o = np.zeros(n)
    for i in range(13):
        x = t(0.3); f = R().uniform(620, 1250); d = np.sin(TAU * np.cumsum(f * (1 + 0.9 * (1 - np.exp(-x / 0.05)))) / SR) * env(x, 0.003, 0.045); addc(o, (i + R().uniform(0, 0.8)) * n / SR / 13, tail(d, 0.7, 0.3), R().uniform(0.35, 1))
    return o + norm(filt(R().standard_normal(n), between(300, 1800, 2))) * 0.012
loop("wind", 26, wind, -33); loop("leaves", 14, leaves, -36); loop("birds", 28, birds, -36); loop("crickets", 16, crickets, -35); loop("sea", 20, sea, -34); loop("dripping", 17, dripping, -39)

# --- slow time ---------------------------------------------------------------
def held(n):  # a breath, held: open fifths, very soft, each note swelling on its own clock
    def side(p):
        o = np.zeros(n); x = np.arange(n) / SR
        for i, (f, g, k) in enumerate(((110, 0.5, 1), (165, 0.45, 2), (220, 0.75, 1), (330, 0.75, 3), (440, 0.5, 2), (660, 0.2, 3))):
            for d in (-1, 1): o += g * np.sin(TAU * (round(f * n / SR) + d) * SR / n * x + i + p * d) * (0.75 + 0.25 * lfo(n, k, i + p))
        return norm(o) + 0.3 * norm(filt(R().standard_normal(n), between(350, 1100, 2))) * (0.6 + 0.4 * lfo(n, 2, p))
    return side(0), side(0.9)
def tings(n):  # a hanging drop, touched
    l, r = np.zeros(n), np.zeros(n)
    for i, f in enumerate((1760, 2217.5, 1318.5, 1975.5, 2637, 1480, 2217.5, 1661.2, 1318.5)): c = tail(glass(f), 2.2, 0.5, 900, 6000); at = (i + R().uniform(0.05, 0.7)) * n / SR / 9; p = R().uniform(0.2, 0.8); g = R().uniform(0.5, 1); addc(l, at, c, g * (1 - p)); addc(r, at, c, g * p)
    return l, r
loop("held", 20, held, -35.5); loop("tings", 37, tings, -41)
once("ting", lambda: tail(glass(1318.5), 2.0, 0.5, 900, 6000), -34, cut=0.5)

def voices():
    # two sparks a finger apart, each singing one thin note: Rodney's and Lefty's. They tremble, lean towards one another as
    # the hands do, and are on the same note when they touch. The file ends at the touch, so it is found from its end.
    d = 14.0; x = t(d); left = d - x; near = 0.45 * smooth((95 / 30 - left) / (70 / 30)) + 0.55 * smooth((0.45 - left) / 0.45); mid = np.sqrt(1108.7 * 1318.5); o = 0
    for i, f in enumerate((1108.7, 1318.5)):
        shake = 1 + (0.006 + 0.004 * near) * np.sin(TAU * (6.1 + 1.3 * i) * x + i) + 0.002 * np.sin(TAU * (0.7 + 0.2 * i) * x); hz = f * (mid / f) ** near * shake
        o = o + tone(hz, ((1, 1.0), (2, 0.28), (3, 0.1))) * (0.72 + 0.28 * np.sin(TAU * (8.3 + 1.9 * i) * x + 2 * i))
    return o * (0.42 + 0.3 * smooth(1 - left / 7.5) + 0.28 * smooth(1 - left / 2.0))
once("voices", voices, -24, cut=0.003)

# --- the garden ----------------------------------------------------------------
def climb():  # the camera on the pole, frame for frame: up to the bird, a wait, up past him and too far, a wait, and back
    f = t(196 / 30) * 30; k = track(f, [(0, 0), (56, 0.36), (74, 0.38), (142, 1), (172, 1.02), (196, 0.84)]); hz = 262 * 2 ** (k * 2.35)
    wait = 1 - 0.75 * smooth((f - 50) / 8) * (1 - smooth((f - 72) / 8)) - 0.6 * smooth((f - 138) / 14) * (1 - smooth((f - 168) / 6))
    y = tone(hz * (1 + 0.012 * np.sin(TAU * 5.6 * f / 30) * (0.3 + 0.7 * (wait < 0.9)))) * wait; air = band(len(f), 700, 3000) * 0.10 * wait; o = np.zeros(len(f) + SR // 2); add(o, 0, fades(y + air, 0.12, 0.05))
    add(o, 195 / 30, blip(880, 1180, 0.1), 0.6); return room(o, 0.16)
def slide(a, b, d): x = t(d) / d; return room(fades((tone(a * (b / a) ** smooth(x)) + band(len(x), 700, 3000) * 0.1) * (0.45 + 0.55 * np.sin(x * np.pi)), 0.1, 0.12), 0.16)
def peep(k):
    o = np.zeros(int(0.7 * SR))
    for at, a, b, d in ((0, 2300, 3300, 0.07), (0.1, 3000, 2300, 0.11)): x = t(d); add(o, at, tone(a * k * (b / a) ** (x / d), ((1, 1.0), (2, 0.15))) * np.sin(np.minimum(1, x / d) * np.pi) ** 0.6)
    return room(o, 0.18)
def glint(): return tail(sum(np.concatenate([np.zeros(int(i * 0.09 * SR)), glass(f, 1.3), np.zeros(int((2 - i) * 0.09 * SR))])[:int(1.45 * SR)] * g for i, (f, g) in enumerate(((1760, 0.6), (2637, 1)))), 1.0, 0.3)
def flutter(n):  # a bow tie as a propeller: soft slaps of cloth, 47 in 4 s
    o = np.zeros(n); k = 47
    for i in range(k): m = int(0.075 * SR); addc(o, i * n / SR / k, band(m, 260, 1500) * np.sin(np.linspace(0, np.pi, m)) ** 1.6, 1 if i % 2 else 0.75)
    return o
def door(): o = np.zeros(int(0.6 * SR)); x = t(0.3); add(o, 0, sweep(x, 460, 210, 0.03) * env(x, 0.004, 0.06), 0.8); add(o, 0, band(len(x), 350, 2200) * env(x, 0.003, 0.035), 0.9); add(o, 0.09, note(x, 1400, ((1, 1, 0.02), (1.7, 0.5, 0.015)), 0.001), 0.2); return room(o, 0.2)
def opening(): # the latch, then the hinge, softly
    o = np.zeros(int(1.5 * SR)); x = t(0.1); add(o, 0, band(len(x), 900, 4000) * env(x, 0.001, 0.008), 0.6); add(o, 0.05, note(x, 700, ((1, 1, 0.02), (2.3, 0.5, 0.015)), 0.001), 0.6)
    d = 0.8; x = t(d); f = 95 + 60 * np.sin(x / d * 2.6); p = np.cumsum(f) / SR; tick = np.exp(-((p % 1) / 0.12)); c = padded(tick * (0.6 + 0.4 * band(len(x), 20, 400)), lambda q: np.exp(-(np.log2(q / 780) / 0.5) ** 2) + 0.6 * np.exp(-(np.log2(q / 1700) / 0.4) ** 2)); add(o, 0.12, norm(c) * np.sin(x / d * np.pi) ** 0.8, 0.13); return room(o, 0.2)
once("climb", climb, -30); once("slide-down", lambda: slide(988, 262, 59 / 30), -33); once("slide-up", lambda: slide(262, 988, 58 / 30), -33)
once("blown", lambda: room(np.concatenate([breeze(0.3, 500, 3000, lambda u: u ** 0.5 * (1 - u) ** 0.8), np.zeros(SR // 5)]) + np.concatenate([np.zeros(int(0.09 * SR)), band(int(0.41 * SR), 300, 1700) * env(t(0.41), 0.004, 0.04) * 0.9]), 0.16), -29)
once("peep", lambda: peep(1), -28); once("peep-small", lambda: peep(1.12), -33); once("glint", glint, -32, cut=0.4)
loop("flutter", 4, flutter, -33); once("door-shut", door, -28); once("door-open", opening, -29, cut=0.2)

# --- who is asleep: one breath each, in for 0.42 of it and out from 0.48 to 0.96 (breath in sleep.tsx) ---
def snore(frames, rasp, throat, breath_in, out, wet=0.16):
    # rasp: flutters a second; throat: where it resonates; breath_in: how much of the flutter; out(x, d): the way out
    p = frames / 30; o = np.zeros(int((p + 0.3) * SR)); d = 0.42 * p; x = t(d); u = x / d; ph = np.cumsum(rasp * (0.9 + 0.25 * u)) / SR
    y = band(len(x), throat * 0.5, throat * 3) * (0.25 + breath_in * np.exp(-((ph % 1) / 0.22))) + 0.5 * padded(np.exp(-((ph * 2 % 1) / 0.1)) - 0.1, lambda q: np.exp(-(np.log2(q / throat) / 0.5) ** 2))
    add(o, 0, norm(y) * np.sin(u ** 0.85 * np.pi) ** 1.2, 0.3); d = 0.48 * p; add(o, 0.48 * p, out(t(d), d), 1.0); return room(o, wet)
swell = lambda x, d, k=1.2: np.sin((x / d) ** 0.7 * np.pi) ** k
def bird_out(x, d): return tone(2700 * (0.72) ** (x / d) * (1 + 0.02 * np.sin(TAU * 14 * x)), ((1, 0.55), (2, 0.08))) * swell(x, d)  # a tiny falling whistle
def rock_out(x, d): return (norm(band(len(x), 240, 1100)) * (0.45 + 0.55 * (np.sin(TAU * 15 * x) > 0)) * 0.22 + 0.4 * tone(np.linspace(196, 147, len(x)), ((1, 0.5), (2, 0.7), (3, 0.5), (4, 0.3), (5, 0.2)))) * swell(x, d, 0.9)  # a grindstone, going down
def sunny_out(x, d): return (0.45 * tone(440 * 0.84 ** (x / d), ((1, 1), (2, 0.25))) + 0.35 * tone(554.4 * 0.84 ** (x / d), ((1, 1), (2, 0.2))) + 0.25 * band(len(x), 900, 3000)) * swell(x, d)  # a warm hum in two notes and a long shhh
def volcano_out(x, d): return (norm(band(len(x), 110, 700)) * 0.3 + 0.45 * tone(np.linspace(131, 87, len(x)) * (1 + 0.03 * np.sin(TAU * 9 * x)), tuple((m, 0.8 / m ** 0.4) for m in range(1, 9)))) * (0.6 + 0.4 * np.sin(TAU * 9 * x)) * swell(x, d, 0.8)  # the enormous one, lips and all
once("snore-bird", lambda: snore(46, 34, 2300, 0.8, bird_out), -34); once("snore-rock", lambda: snore(84, 21, 520, 1.0, rock_out), -32); once("snore-sunny", lambda: snore(66, 26, 900, 0.6, sunny_out), -33); once("snore-volcano", lambda: snore(104, 14, 330, 1.0, volcano_out, 0.24), -30)

# --- the cloud, and Flash ---------------------------------------------------------
def rubbing(n):  # icy guests squeezing past each other: two short squeaky strokes, snow on snow
    o = np.zeros(n); at = 0.1
    while at < n / SR - 0.3:
        f = R().uniform(1100, 2100)
        for j in range(2):
            d = R().uniform(0.11, 0.17); m = int(d * SR); u = np.arange(m) / m; grit = 0.35 + 0.65 * (np.sin(TAU * R().uniform(38, 55) * u * d) > -0.2)
            addc(o, at + j * 0.2, (band(m, f, f * 2.2) + 0.35 * np.sin(TAU * np.cumsum(f * (0.9 + 0.25 * u)) / SR)) * grit * np.sin(u * np.pi), R().uniform(0.5, 1))
        at += R().uniform(0.5, 0.95)
    return filt(o, between(500, 5200, 2))
def hug(): # two notes a step apart slide into one warm chord, and a squeeze
    o = np.zeros(int(1.5 * SR)); x = t(1.3); k = smooth(x / 0.16); e = env(x, 0.03, 0.4); add(o, 0, tone(392 + (440 - 392) * k) * e, 0.6); add(o, 0, tone(587 - (587 - 554.4) * k) * e, 0.5); add(o, 0.14, bell(659.3, 1.1, 0.3), 0.3); add(o, 0, breeze(0.2, 500, 900, lambda u: np.sin(u * np.pi)), 0.2); return room(o, 0.2)
def air(d, a, b, peak=0.5): return breeze(d, a, b, lambda u: np.sin(np.clip(np.where(u < peak, u / peak / 2, 0.5 + (u - peak) / (1 - peak) / 2), 0, 1) * np.pi) ** 1.4)
def block(i):  # a wooden block landing, each a step lower; STEPPED is the first flight, LEADER the second
    f = 1046.5 * 2 ** (-(0, 1, 3, 5, 7, 8, 10, 7, 8, 10, 12, 13, 15)[i] / 12); o = np.zeros(int(0.6 * SR)); x = t(0.4); add(o, 0, note(x, f, ((1, 1, 0.09), (2.7, 0.35, 0.04), (0.5, 0.5, 0.06)), 0.003)); add(o, 0, band(len(x), 400, 2600) * env(x, 0.002, 0.012), 0.4); return room(o, 0.16)
def twig(i):  # a new branch: a quick dry run upwards and a small bright end
    o = np.zeros(int(0.6 * SR)); f = (587.3, 659.3, 784, 880)[i]
    for j in range(5): x = t(0.06); add(o, j * 0.028, note(x, f * (0.6 + 0.1 * j), ((1, 1, 0.012), (2.4, 0.5, 0.008)), 0.001), 0.35)
    add(o, 0.15, note(t(0.4), f, ((1, 1, 0.1), (2, 0.3, 0.06), (3, 0.12, 0.04)))); return room(o, 0.16)
loop("rubbing", 9, rubbing, -35); once("hug", hug, -29, cut=0.3)
once("rise", lambda: air(2.2, 240, 1300), -33); once("fall", lambda: air(1.9, 1200, 240), -34); once("dive", lambda: air(1.2, 300, 2200, 0.8), -30)
once("poke", lambda: room(np.concatenate([tone(330 * (880 / 330) ** smooth(t(0.13) / 0.13)) * np.sin(np.minimum(1, t(0.13) / 0.13 * 1.05) * np.pi) ** 0.6, np.zeros(SR // 3)]), 0.2), -29)
for i in range(13): once(f"block-{i + 1}", lambda: block(i), -28)
for i in range(4): once(f"twig-{i + 1}", lambda: twig(i), -30)

# --- the ground reaches up, and the touch --------------------------------------------
PENTA = (440, 493.9, 554.4, 659.3, 740, 880, 987.8, 1108.7, 1318.5, 1480)
def wriggle(n):  # pluses on their way up: small bubbles, each a little rise
    o = np.zeros(n)
    for i in range(int(n / SR * 6)): f = PENTA[R().integers(0, 7)]; addc(o, (i + R().uniform(0, 0.7)) / 6, blip(f, f * 1.35, 0.07), R().uniform(0.3, 1))
    return o
def creak(): # one, small, in a silence
    d = 0.7; x = t(d); u = x / d; p = np.cumsum(120 + 70 * np.sin(u * 2.4)) / SR; y = np.exp(-((p % 1) / 0.14)); return room(norm(padded(y - y.mean(), lambda q: np.exp(-(np.log2(q / 850) / 0.6) ** 2))) * np.sin(u * np.pi) ** 1.2, 0.2)
def strain(): # trying hard: a rising creak that gets tighter
    d = 1.13; x = t(d); u = x / d; f = 150 + 190 * u ** 1.5; p = np.cumsum(f * (1 + 0.05 * np.sin(TAU * 13 * x))) / SR; y = np.exp(-((p % 1) / 0.16)); y = padded(y - y.mean(), lambda q: np.exp(-(np.log2(q / 900) / 0.7) ** 2)); return room(fades(norm(y) * (0.3 + 0.7 * u), 0.08, 0.03), 0.14)
def spark(f):  # a crumb of a spark
    o = np.zeros(int(0.8 * SR))
    for at in (0, 0.03, 0.05): x = t(0.05); add(o, at, band(len(x), 1500, 5200) * env(x, 0.001, 0.007), 0.4)
    add(o, 0.05, note(t(0.7), f, ((1, 1, 0.14), (2.76, 0.25, 0.06)))); return room(o, 0.18)
def growing():  # his hand: three pushes, and then five fingers, frame for frame with the picture (92)
    o = np.zeros(int(4.0 * SR))
    for at, a, b in ((0, 330, 440), (18, 415, 587), (36, 554, 784)): d = 14 / 30; x = t(d); u = x / d; add(o, at / 30, (tone(a * (b / a) ** smooth(u)) * (1 + 0.35 * np.sin(TAU * 31 * x)) + 0.25 * band(len(x), 1400, 4200)) * np.sin(u ** 0.8 * np.pi) ** 0.8, 0.8)
    for i, f in enumerate((880, 987.8, 1108.7, 1318.5, 1760)): add(o, (54 + i * 7) / 30, bell(f, 1.3, 0.3), 0.55 + 0.1 * i)
    return room(o, 0.2)
def waggle(): # hello, five fingers
    o = np.zeros(int(0.95 * SR))
    for i, f in enumerate((1318.5, 1480, 1318.5, 1480, 1318.5)): add(o, i * 0.11, bell(f, 0.4, 0.1), 0.8 if i % 2 else 1)
    return room(o, 0.18)
def along(): # down one long arm to its hand: it runs up, thins out, and stops with everything else
    d = 114 / 30; x = t(d); u = x / d; o = np.zeros(int((d + 1.6) * SR)); add(o, 0, air(d, 260, 1900, 0.6), 0.35)
    for i in range(16): add(o, 0.25 + 3.4 * (i / 16) ** 0.85, glass(PENTA[min(9, i * 10 // 16)] * (2 if i > 11 else 1), 1.2), 0.25 + 0.02 * i)
    return room(o, 0.2)
def bloom(): # where they touch: the crack is there already; this is the light
    o = np.zeros(int(3.6 * SR))
    for i, (f, g) in enumerate(((220, 0.7), (329.6, 0.7), (440, 0.8), (554.4, 0.6), (659.3, 0.6), (880, 0.4), (1318.5, 0.25))): x = t(3.4); add(o, i * 0.012, tone(np.full(len(x), f * (1 + 0.0007 * i))) * env(x, 0.02, 0.9), g)
    add(o, 0.02, breeze(0.8, 900, 3800, lambda u: np.exp(-u * 4) * np.minimum(1, u / 0.03)), 0.6); return room(o, 0.25)
def runup(n, d): # the light on its way to the cloud, bend by bend
    o = np.zeros(int((d + 1.5) * SR)); add(o, 0, air(d + 0.5, 400, 3000, 0.88), 0.4)
    for i in range(n): u = i / (n - 1); f = 440 * 2 ** (np.floor(u * 15) * 2.4 / 12); add(o, u ** 0.8 * d, bell(f, 1.2, 0.3), 0.3 + 0.35 * u)
    return tail(o, 1.6, 0.3)
def jump(): # all the Puffs at once, outwards
    o = np.zeros(int(1.4 * SR)); add(o, 0, breeze(0.7, 420, 1500, lambda u: np.minimum(1, u / 0.06) * np.exp(-u * 4)), 1.0)
    for i in range(14): add(o, 0.01 + i * 0.022, blip(PENTA[i % 10], PENTA[i % 10] * 1.5, 0.06), 0.16)
    return room(o, 0.2)
def again(): # the light runs the path once more, and two hands go down and up
    o = np.zeros(int(2.0 * SR)); d = 11 / 30; add(o, 0, breeze(d + 0.1, 700, 3600, lambda u: u ** 1.5 * (1 - smooth((u - 0.85) / 0.15))), 0.5)
    for at, f, g in ((d, 880, 1), (d + 0.3, 659.3, 0.6), (d + 0.8, 740, 0.4)): add(o, at, bell(f, 1.0, 0.24), g)
    return room(o, 0.2)
def runs(up): # "The steps came down. But the bright flash goes up."
    o = np.zeros(int(1.9 * SR)); fs = (440, 554.4, 659.3, 880, 1108.7, 1318.5) if up else (880, 740, 659.3, 554.4, 493.9, 440)
    for i, f in enumerate(fs): add(o, i * 0.19, bell(f, 0.8, 0.3 if up else 0.1), 0.6 + 0.08 * i * up)
    return room(o, 0.2)
loop("wriggle", 7, wriggle, -32)
once("strain", strain, -33); once("creak", creak, -37); once("spark-1", lambda: spark(740), -31); once("spark-2", lambda: spark(987.8), -29); once("daisy", lambda: blip(520, 780, 0.08), -35)
once("growing", growing, -28, cut=0.3); once("waggle", waggle, -31); once("along", along, -32, cut=0.6)
once("bloom", bloom, -26, cut=0.8); once("glow", lambda: fades(breeze(0.95, 300, 1500, lambda u: u ** 1.6) + 0.5 * tone(np.linspace(330, 659, int(0.95 * SR))) * (t(0.95) / 0.95) ** 2, 0.05, 0.06), -32)
for i, f in enumerate(PENTA): once(f"bell-{i + 1}", lambda: tail(bell(f), 1.2, 0.25), -30, cut=0.4)
once("bell-puff", lambda: tail(bell(880, 2.4, 0.8) + 0.7 * bell(1318.5, 2.4, 0.7) + 0.5 * np.concatenate([np.zeros(int(0.09 * SR)), bell(1760, 2.4 - 0.09, 0.6)])[:int(2.4 * SR)], 1.6, 0.3), -26, cut=0.5)
once("runup", lambda: runup(22, 100 / 30), -28, cut=0.6); once("jump", jump, -28); once("again", again, -28, cut=0.3); once("run-down", lambda: runs(False), -30, cut=0.3); once("run-up", lambda: runs(True), -29, cut=0.3)
for i, f in enumerate((880, 740, 659.3, 554.4)): once(f"dim-{i + 1}", lambda: room(np.concatenate([bell(f, 0.9, 0.22) * (1 - 0.5 * t(0.9) / 0.9), np.zeros(SR // 5)]), 0.15), -33)

# --- a house without lights --------------------------------------------------------------
def mains(x, f): return tone(f, ((1, 0.5), (2, 0.8), (3, 0.55), (4, 0.5), (5, 0.25), (6, 0.2)))
def dip(): # a flicker: the hum of the house trips over itself
    d = 0.3; x = t(d); u = x / d; return room(np.concatenate([(mains(x, 100 - 32 * np.sin(u * np.pi)) + 0.25 * band(len(x), 1200, 4200) * (np.sin(TAU * 50 * x) > 0.5)) * np.sin(u * np.pi) ** 0.7, np.zeros(SR // 8)]), 0.12)
def droop(): # and then all of it runs out, softly, like a toy with no battery
    d = 1.25; x = t(d); f = 196 * (48 / 196) ** (smooth(x / 1.1) ** 0.8); y = mains(x, f) * (1 + 0.15 * np.sin(TAU * 9 * x)); o = np.zeros(int(1.6 * SR)); add(o, 0, y * smooth(x / 0.015) * (1 - smooth((x - 0.35) / 0.9)) ** 1.3, 1.0); add(o, 0, sweep(t(0.2), 420, 170, 0.02) * env(t(0.2), 0.001, 0.03), 0.8); return room(o, 0.18)
once("dip", dip, -31); once("droop", droop, -22.5, cut=0.2)

# --- the bedsheet, and socks ----------------------------------------------------------
def sheet(): # a big soft flap, and it settles
    o = np.zeros(int(1.6 * SR))
    for at, d, g, f in ((0, 0.42, 0.7, 1500), (0.3, 0.2, 1.0, 900), (0.62, 0.3, 0.3, 700)): add(o, at, breeze(d, f * 0.5, f * 1.5, lambda u: np.sin(u ** 0.7 * np.pi) ** 1.3), g)
    x = t(0.25); add(o, 0.36, sweep(x, 200, 110, 0.03) * env(x, 0.006, 0.05), 0.5); return room(o, 0.18)
def projector(n): # an old machine, sixteen small teeth a second
    o = np.zeros(n); k = 6 * 16
    for i in range(k): m = int(0.03 * SR); addc(o, i * n / SR / k, band(m, 900, 3600) * np.exp(-np.arange(m) / SR / 0.006), (1, 0.6, 0.8, 0.55)[i % 4])
    x = np.arange(n) / SR; return o * 0.8 + 0.05 * np.sin(TAU * 150 * x) + 0.05 * np.sin(TAU * 300 * x) + norm(filt(R().standard_normal(n), between(500, 1800, 2))) * 0.02
def socks(): # on the carpet, to and fro
    o = np.zeros(int(2.7 * SR))
    for i in range(6): add(o, i * 0.44, air(0.42, 700 if i % 2 else 1000, 1100 if i % 2 else 650), 0.8 if i % 2 else 1)
    return o
once("sheet", sheet, -27, cut=0.3); loop("projector", 6, projector, -37); once("socks", socks, -35, cut=0.2)

# --- the glass she leaves behind --------------------------------------------------------
def melt(): # under the sand: a hiss that comes with the light and dies away, and a low warm glow that swells and stays a while
    d = 6.4; x = t(d); hiss = norm(band(len(x), 1700, 6000)) * (0.75 + 0.25 * np.sin(TAU * 9 * x + 2 * np.sin(TAU * 1.3 * x))) * smooth(x / 0.5) * np.exp(-np.maximum(0, x - 2.6) / 0.9); o = 0.24 * hiss
    for i, (f, g) in enumerate(((110, 0.5), (165, 0.6), (220, 0.8), (277.2, 0.5), (330, 0.45), (440, 0.2))): o += g * 0.5 * np.sin(TAU * f * x + i) * (0.8 + 0.2 * np.sin(TAU * (0.7 + 0.2 * i) * x + i)) * smooth(x / 2.4) * (1 - smooth((x - 3.8) / 2.6))
    for i in range(26): add(o, 0.4 + 3.2 * R().random(), blip(R().uniform(420, 900), R().uniform(300, 420), 0.05), 0.2)
    return room(o, 0.2)
def cooling(): # a lamp that has been switched off: small metal ticks, quick and then slower and slower
    o = np.zeros(int(4.6 * SR)); at = 0.05; gap = 0.13
    while at < 4.2: f = R().uniform(1500, 2700); add(o, at, note(t(0.12), f, ((1, 1, 0.012), (2.6, 0.5, 0.007)), 0.001) + 0.3 * band(int(0.12 * SR), 2000, 6000) * env(t(0.12), 0.001, 0.004), R().uniform(0.45, 1) * (1 - 0.12 * at)); at += gap * R().uniform(0.7, 1.4); gap *= 1.13
    return room(o, 0.22)
def brush(up): # soft bristles through dry sand, one stroke, and the grains that roll after it
    d = 19 / 30; o = np.zeros(int((d + 0.35) * SR)); add(o, 0, air(d, 900 if up else 1500, 1900 if up else 1000, 0.45), 1); x = t(d); add(o, 0, norm(band(len(x), 2600, 7500)) * np.sin(x / d * np.pi) ** 1.5 * (0.6 + 0.4 * (R().random(len(x)) > 0.6)), 0.12)
    for i in range(16): add(o, 0.3 + 0.5 * R().random(), band(int(0.02 * SR), 2200, 6000) * env(t(0.02), 0.001, 0.004), 0.35)
    return o
def zip_(): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{ROOT}/public/sfx/zip.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], stdin=subprocess.DEVNULL, capture_output=True, check=True).stdout, np.float32).astype(float)
def shard(): # her zip, three times slower, on its way into one clear glass note that rings and rings
    o = np.zeros(int(4.6 * SR)); z = resample(zip_(), 1 / 3); z = z / (np.abs(z).max() + 1e-9); add(o, 0, z[:int(1.0 * SR)], 0.22)
    for at, f, g in ((0.26, 880, 1.0), (0.29, 1318.5, 0.5), (0.34, 1760, 0.3), (0.52, 2217.5, 0.14)): x = t(4.2); add(o, at, note(x, f, ((1, 1, 1.25), (1.003, 0.5, 1.1), (2.76, 0.22, 0.4), (5.4, 0.06, 0.1)), 0.003), g)
    return tail(o, 1.8, 0.3, 700, 6000)
def glass_run(): # the light through it, from the hole to the fingertips: up a glass ladder, and five small ends let go together
    o = np.zeros(int(3.4 * SR)); fs = (440, 554.4, 659.3, 880, 1108.7, 1318.5, 1760, 2217.5); add(o, 0, air(1.3, 500, 3200, 0.8), 0.18)
    for i, f in enumerate(fs): add(o, 0.05 + i * 0.125, glass(f, 1.9), 0.45 + 0.05 * i)
    for i, f in enumerate((1760, 2217.5, 2637, 3520, 2960)): add(o, 1.22 + i * 0.05, glass(f, 1.6), 0.3)
    return tail(o, 1.6, 0.3, 700, 6500)
def chink(): # black glass, tapped: short, hard and bright
    o = np.zeros(int(0.9 * SR))
    for at, f, g in ((0, 2349, 1.0), (0.07, 3136, 0.6)): x = t(0.8); add(o, at, note(x, f, ((1, 1, 0.1), (1.52, 0.6, 0.06), (2.41, 0.4, 0.035)), 0.001), g)
    return room(o, 0.18)
def hush(n): # a big quiet room, and everybody in it being good
    def side(p): return norm(filt(R().standard_normal(n), between(120, 620, 2))) * (0.85 + 0.15 * lfo(n, 2, p)) + 0.16 * norm(filt(R().standard_normal(n), between(1200, 3000, 2)))
    return side(0), side(0.8)
once("thunder-sea", lambda: signature(0.7, 0.35, 2.0, 5.6, 620), -27, cut=1.8); once("melt", melt, -25, cut=0.8); once("cooling", cooling, -30, cut=0.3)
once("brush-1", lambda: brush(True), -29); once("brush-2", lambda: brush(False), -29); once("glass", shard, -22, cut=1.2); once("glass-run", glass_run, -25, cut=0.8); once("chink", chink, -26, cut=0.2)
loop("hush", 12, hush, -44)

# --- how long everything is -----------------------------------------------------------
OUT = f"{ROOT}/src/videos/lightning/sounds.ts"
if only:  # the others stay as they are, and so do their lines
    SECONDS = {**{k: float(v) for k, v in re.findall(r'"([^"]+)": ([\d.]+),', open(OUT).read())}, **SECONDS}
else:
    for f in ("pop-up", "pop-down", "boing", "zip", "wrong", "splash", "step-1", "step-2", "paper", "pencil", "squeak", "plink"):
        SECONDS[f] = round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{ROOT}/public/sfx/{f}.mp3"], capture_output=True, text=True, check=True, stdin=subprocess.DEVNULL).stdout), 3)
with open(OUT, "w") as out:
    out.write("// GENERATED by scripts/make-lightning-sound.py. Seconds of every sound the film uses; for a bed, of one time round.\nexport const SECONDS = {\n" + "".join(f'  "{k}": {v:g},\n' for k, v in SECONDS.items()) + "} as const;\nexport type SoundName = keyof typeof SECONDS;\n")

"""Pitch, range and pace of voice clips, to cast by measurement before ear.
  uv run --with numpy python scripts/voice-measure.py <clip.mp3> [...]
Median pitch (Hz), spread between quartiles (semitones), seconds of voice."""
import subprocess, sys
import numpy as np
def load(p):
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
def pitch(x, sr=16000):
    n, hop, out = 1024, 256, []
    gate = 0.15 * np.sqrt(np.mean(x**2)) if len(x) else 0
    voiced = 0
    for i in range(0, len(x)-n, hop):
        w = x[i:i+n]
        if np.sqrt(np.mean(w**2)) < gate*2: continue
        voiced += 1
        w = (w - w.mean()) * np.hanning(n)
        ac = np.fft.irfft(np.abs(np.fft.rfft(w, 4096))**2)[:n]
        ac = ac / (ac[0] + 1e-9)
        lo, hi = sr//500, sr//70
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.35: out.append(sr/k)
    return np.array(out), voiced*hop/sr
for p in sys.argv[1:]:
    f, s = pitch(load(p))
    if len(f) < 5: print(f"{p.split('/')[-1]:58s} too short"); continue
    q1, m, q3 = np.percentile(f, [25,50,75])
    print(f"{p.split('/')[-1]:58s} {m:5.0f} Hz  spread {12*np.log2(q3/q1):4.1f} st  {s:4.1f} s")

"""Find pauses in the wrong place: lines with more holes than punctuation (a TTS habit).
  uv run --with numpy python scripts/voice-gaps.py <slug>"""
import subprocess,sys,numpy as np,re,json,glob,os
def env(p):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-nostdin","-i",p,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
    n=320; e=np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0,len(x)-n,n)]); return 20*np.log10(e/e.max()+1e-6)
def holes(p,db=-32):
    d=env(p); on=np.where(d>db)[0]; a,b=on[0],on[-1]; out=[];s=None
    for i in range(a,b+1):
        if d[i]<=db: s=i if s is None else s
        elif s is not None: out.append((round((s-a)*.02,2),round((i-s)*.02,2))); s=None
    return round((b-a)*.02,2),[h for h in out if h[1]>=0.1]
if __name__ == "__main__":
    slug = sys.argv[1]; src = open(f"src/videos/{slug}/mouths.ts").read(); words = json.loads(re.search(r"WORDS: Record<string, string> = (\{.*?\n\});", src, re.S).group(1)); bad = 0
    for k, t in words.items():
        l, h = holes(f"public/narration/{slug}/{k}.mp3"); big = [(float(a), float(b)) for a, b in h if b >= 0.2]; want = len(re.findall(r"[.,!?;:](?=\s)", t))
        if len(big) > want: bad += 1; print(f"{k:18s} {float(l)} s, holes (at, long): {big}  {t[:80]!r}")
    print("checked", len(words), "lines,", bad, "to listen to")

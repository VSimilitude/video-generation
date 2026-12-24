"""Put an unfinished film where only Mike can see it: the Mac's private pages, over Tailscale.
  python3 scripts/draft-page.py <CompositionId> "<Title>" ["what changed in this cut"]
Takes out/<Id>.mp4. Page: https://xenon.tail5d1cb3.ts.net/drafts/ ; his notes, each with the time in
the film, land in ~/workarea/project-data/private-pages/state/drafts/<id>-<cut>.json, lowercase."""
import html, json, pathlib, subprocess, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent)); sys.dont_write_bytecode = True
from phone_loudness import audio_filter
cid, title = sys.argv[1:3]; news = sys.argv[3] if len(sys.argv) > 3 else ""
root = pathlib.Path.home() / "workarea/project-data/private-pages/sites/drafts"; root.mkdir(parents=True, exist_ok=True)
listing = root / "drafts.json"; d = json.loads(listing.read_text()) if listing.exists() else {}
if "--page-only" not in sys.argv:
    stamp = time.strftime("%Y%m%d-%H%M"); film = root / f"{cid}-{stamp}.mp4"
    # picture untouched, index first, sound at phone loudness
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", f"out/{cid}.mp4", "-c:v", "copy", "-af", audio_filter(f"out/{cid}.mp4"), "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(film)], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", str(min(38, float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(film)], capture_output=True, text=True).stdout) / 2)), "-i", str(film), "-frames:v", "1", "-vf", "scale=1280:-1", str(root / f"{cid}.jpg")], check=True)
    d[cid] = {"title": title, "file": film.name, "cut": time.strftime("%-d %B, %H:%M"), "news": news}; listing.write_text(json.dumps(d, indent=1))
e = html.escape
# every cut has its own notes: the times belong to it. The file name, lowercase, is the key.
state = root.parent.parent / "state/drafts"; key = lambda f: f.removesuffix(".mp4").lower()
read = lambda p: json.loads(p.read_text()) if p.exists() else {}
at = lambda x: str(int(x)) if x == int(x) else str(x)
def earlier(k, v):
    out = []
    for f in sorted(state.glob(f"{k.lower()}-2*[0-9].json"), reverse=True):
        if f.stem == key(v["file"]): continue
        done, rows = read(f.with_name(f.stem + "-done.json")), sorted(read(f).get("notes", []), key=lambda n: n["at"])
        out += [f'<li class="old"><b>{int(n["at"] // 60)}:{int(n["at"] % 60):02d}</b><span>{e(n["text"])}</span><p class="re">{"Done: " + e(done[at(n["at"])]) if done.get(at(n["at"])) else "Still open"}</p></li>' for n in rows if n["text"].strip()]
    return f"<details><summary>Notes on earlier cuts ({len(out)})</summary><ul>{''.join(out)}</ul></details>" if out else ""
cards = "".join(f'''<section data-id="{e(key(v["file"]))}"><h2>{e(v["title"])}</h2><p>Cut of {e(v["cut"])}{". " + e(v["news"]) if v["news"] else ""}</p>
<video controls playsinline preload="metadata" poster="{e(k)}.jpg" src="{e(v["file"])}"></video>
<button class="add">Add a note at <b>0:00</b></button><ul class="now"></ul><p class="saved" role="status"></p>{earlier(k, v)}</section>''' for k, v in reversed(list(d.items())))
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Drafts</title><style>
:root{{--bg:#eceaf6;--card:#fff;--ink:#221d3f;--dim:#635d85;--line:#d9d5ec;--c:#6a58c9}}@media(prefers-color-scheme:dark){{:root{{--bg:#14122a;--card:#1f1c3d;--ink:#f0edff;--dim:#aaa3d2;--line:#37325f;--c:#a99bff}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 ui-rounded,-apple-system,system-ui,sans-serif;padding:0 16px 60px}}main{{max-width:900px;margin:auto}}
h1{{font-size:30px;margin:28px 0 4px}}h2{{font-size:24px;margin:28px 0 0}}p{{margin:4px 0 12px;color:var(--dim)}}video{{width:100%;aspect-ratio:16/9;border-radius:14px;background:#000;display:block}}
button{{font:inherit;color:var(--c);background:none;border:2px solid var(--c);border-radius:12px;padding:11px 14px;font-weight:700;cursor:pointer}}.add{{width:100%;margin:12px 0}}
ul{{list-style:none;padding:0;margin:0}}li{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin:0 0 10px;display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:start}}
li button{{padding:6px 10px}}summary{{font-weight:700;color:var(--c);padding:10px 0}}li.old{{grid-template-columns:auto 1fr;opacity:.6;background:none}}li.done{{opacity:.45;background:none}}li.done textarea{{min-height:0}}li .re{{grid-column:1/-1;margin:0;font-size:15px}}li .re:empty{{display:none}}textarea{{font:inherit;color:inherit;background:none;border:0;width:100%;min-height:52px;resize:vertical;outline-offset:4px}}.saved{{min-height:1.4em}}
</style></head><body><main><h1>Drafts</h1><p>Films that are not out yet. Tap a note's time to jump back there.</p>{cards}</main><script>
const t=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
document.querySelectorAll("section").forEach(async sec=>{{const id=sec.dataset.id,v=sec.querySelector("video"),b=sec.querySelector(".add"),ul=sec.querySelector(".now"),st=sec.querySelector(".saved"),api="/api/drafts/state/"+id,keep="draft-notes-"+id;let N=[],h;
const save=()=>{{try{{localStorage.setItem(keep,JSON.stringify(N))}}catch(e){{}}clearTimeout(h);st.textContent="Saving";h=setTimeout(async()=>{{try{{const r=await fetch(api,{{method:"PUT",headers:{{"Content-Type":"application/json"}},body:JSON.stringify({{cut:v.getAttribute("src"),notes:N}})}});if(!r.ok)throw 0;st.textContent="Saved"}}catch(e){{st.textContent="Not saved. Is Tailscale on?"}}}},600)}};
const row=(n,top)=>{{const li=document.createElement("li"),re=document.createElement("p"),j=document.createElement("button"),x=document.createElement("textarea"),d=document.createElement("button");j.textContent=t(n.at);j.onclick=()=>{{v.currentTime=n.at;v.play()}};x.value=n.text;x.setAttribute("aria-label","Note at "+t(n.at));x.oninput=()=>{{n.text=x.value;save()}};d.textContent="Remove";d.onclick=()=>{{N=N.filter(m=>m!==n);li.remove();save()}};re.className="re";li.dataset.at=n.at;li.append(j,x,d,re);top?ul.prepend(li):ul.append(li);return x}};
// what has been acted on lives in its own file, written on the Mac: dim it, say what was done, and let it sink below the open notes
const marks=async()=>{{try{{const r=await fetch(api+"-done");if(!r.ok)return;const D=await r.json();ul.querySelectorAll("li").forEach(li=>{{const m=D[li.dataset.at];li.classList.toggle("done",m!==undefined);li.querySelector(".re").textContent=m?"Done: "+m:""}});if(!ul.contains(document.activeElement))[...ul.querySelectorAll("li.done")].forEach(li=>ul.append(li))}}catch(e){{}}}};
v.ontimeupdate=()=>b.querySelector("b").textContent=t(v.currentTime);
b.onclick=()=>{{v.pause();const n={{at:Math.round(v.currentTime*10)/10,text:"",cut:v.getAttribute("src")}};N.push(n);row(n,1).focus({{preventScroll:true}})}};
try{{const r=await fetch(api);if(r.ok)N=(await r.json()).notes||[];else throw 0}}catch(e){{try{{N=JSON.parse(localStorage.getItem(keep))||[]}}catch(e){{}}if(N.length)save()}}[...N].reverse().forEach(n=>row(n));marks();setInterval(marks,20000)}});
</script></body></html>'''
(root / "site.json").write_text(json.dumps({"title": "Drafts"})); tmp = root / ".index.tmp"; tmp.write_text(page); tmp.rename(root / "index.html")
print("https://xenon.tail5d1cb3.ts.net/drafts/", d[cid]["file"])

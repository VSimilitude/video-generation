"""A voice casting page for Mike's phone, on the Mac's private pages.
  python3 scripts/casting-page.py src/videos/<slug>/casting.json
The JSON names the clips folder, the characters, their lines and voices. Every clip is one file
from `npm run narration -- --audition` (audition_<line>_<voice>_<emotion>.mp3). Picks are saved
by the page to private-pages state: state/<site>/picks.json."""
import html, json, os, pathlib, shutil, sys
c = json.load(open(sys.argv[1])); root = pathlib.Path.home() / "workarea/project-data/private-pages/sites" / c["site"]
clips = pathlib.Path(os.path.expanduser(c["clips"])); (root / "a").mkdir(parents=True, exist_ok=True)
e = html.escape
def clip(line, voice, emo):
    f = f"audition_{line}_{voice}_{emo}.mp3"
    if not (clips / f).exists(): raise SystemExit("missing " + f)
    shutil.copy2(clips / f, root / "a" / f); return "a/" + f
def play(src, text): return f'<button class="line" data-src="{e(src)}"><span class="tri"></span><span>{e(text)}</span></button>'
out = []
for ch in c["characters"]:
    if ch.get("art"): shutil.copy2(os.path.expanduser(ch["art"]), root / (ch["id"] + ".png"))
    cards = "".join(f'''<li class="pick" data-voice="{e(v["id"])}"><div class="top"><b class="rank">{i}</b><div><p class="name">{e(v["name"])}</p><p class="why">{e(v["why"])}</p></div></div>
<button class="all">Play all {len(ch["lines"])} lines</button>{"".join(play(clip(l["key"], v["id"], l["emotion"]), l["text"]) for l in ch["lines"])}
<button class="choose">Pick {i}</button></li>''' for i, v in enumerate(ch["shortlist"], 1))
    l0 = next((l for l in ch["lines"] if l["key"] == ch.get("others_line")), ch["lines"][0])  # the one line everybody was heard in
    rest = "".join(f'<li class="other" data-voice="{e(v)}">{play(clip(l0["key"], v, l0["emotion"]), v.replace("English_", "").replace("_", " "))}<button class="choose small">Pick</button></li>' for v in ch.get("others", []))
    out.append(f'''<section class="char" data-char="{ch["id"]}"><div class="head">{f'<img src="{ch["id"]}.png" alt="">' if ch.get("art") else ""}<div><h2>{e(ch["name"])}</h2><p>{e(ch["blurb"])}</p></div></div>
<ol class="picks">{cards}</ol>{f'<details><summary>{len(ch["others"])} others, one line each</summary><ul class="others">{rest}</ul></details>' if rest else ""}
<label>Notes on {e(ch["name"])}<textarea rows="2" placeholder="Anything to change?"></textarea></label></section>''')
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{e(c["title"])}</title><style>
:root{{--bg:#eceaf6;--card:#fff;--ink:#221d3f;--dim:#635d85;--line:#d9d5ec;--c:#6a58c9;--on:#efeaff}}
@media(prefers-color-scheme:dark){{:root{{--bg:#14122a;--card:#1f1c3d;--ink:#f0edff;--dim:#aaa3d2;--line:#37325f;--c:#a99bff;--on:#2c2756}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 ui-rounded,-apple-system,system-ui,sans-serif;padding:0 16px 120px}}
main{{max-width:760px;margin:auto}}h1{{font-size:30px;margin:28px 0 4px}}h2{{font-size:26px;margin:0}}p{{margin:4px 0;color:var(--dim)}}
.char{{margin:36px 0 0}}.head{{display:flex;gap:16px;align-items:center}}.head img{{width:104px;height:104px;border-radius:22px;object-fit:cover;flex:none}}
ol,ul{{list-style:none;padding:0;margin:14px 0}}.pick{{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:16px;margin:0 0 14px}}
.chosen{{border-color:var(--c)!important;box-shadow:0 0 0 2px var(--c)}}.top{{display:flex;gap:14px}}.rank{{font-size:34px;line-height:1;color:var(--c)}}.name{{font-weight:700;color:var(--ink);margin:0}}
button{{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}}
.line{{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);padding:12px 4px;min-height:48px}}
.tri{{flex:none;width:34px;height:34px;border-radius:50%;background:var(--c);position:relative}}.tri:after{{content:"";position:absolute;left:13px;top:10px;border-left:11px solid var(--card);border-top:7px solid transparent;border-bottom:7px solid transparent}}
.on{{background:var(--on)}}.on .tri:after{{left:11px;top:11px;width:12px;height:12px;border:0;background:var(--card)}}
.all,.choose{{width:100%;border-radius:12px;padding:12px;margin:12px 0;border:2px solid var(--c);background:none;color:var(--c);font-weight:700}}.choose{{margin:12px 0 0}}.chosen .choose{{background:var(--c);color:var(--card)}}
.other{{display:flex;gap:10px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:0 10px;margin:0 0 8px}}.other .line{{border:0}}.small{{width:auto;margin:0;padding:8px 14px}}
summary{{padding:12px 0;font-weight:700;color:var(--c)}}label{{display:block;font-weight:700;margin-top:12px}}textarea{{display:block;width:100%;margin-top:6px;font:inherit;color:inherit;background:var(--card);border:2px solid var(--line);border-radius:12px;padding:10px}}
#bar{{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);padding:12px 16px calc(12px + env(safe-area-inset-bottom));text-align:center;font-weight:600}}
</style></head><body><main><h1>{e(c["title"])}</h1><p>{e(c["intro"])}</p>{"".join(out)}</main><div id="bar" role="status">Loading your picks</div><script>
const API="/api/{c["site"]}/state/picks",A=new Audio(),bar=document.getElementById("bar");let S={{}},queue=[],cur=null;
const chars=[...document.querySelectorAll(".char")];
// iPhones want byte ranges for audio, which the page server does not send: load every clip first, play from memory
const B={{}},lines=[...document.querySelectorAll(".line")];let left=lines.length;
const load=async()=>{{for(const b of lines){{try{{const r=await fetch(b.dataset.src);if(r.ok)B[b.dataset.src]=URL.createObjectURL(new Blob([await r.arrayBuffer()],{{type:"audio/mpeg"}}))}}catch(e){{}}left--}}document.body.dataset.ready=1}};
function stop(){{A.pause();if(cur)cur.classList.remove("on");cur=null}}
function go(b){{stop();cur=b;b.classList.add("on");A.src=B[b.dataset.src]||b.dataset.src;A.play().catch(()=>{{stop();bar.textContent="Tap play once more"}})}}
A.onended=()=>{{stop();const n=queue.shift();if(n)setTimeout(()=>go(n),350)}};
document.querySelectorAll(".line").forEach(b=>b.onclick=()=>{{queue=[];cur===b?stop():go(b)}});
document.querySelectorAll(".all").forEach(b=>b.onclick=()=>{{queue=[...b.parentNode.querySelectorAll(".line")];go(queue.shift())}});
function draw(msg){{chars.forEach(c=>{{const s=S[c.dataset.char]||{{}};c.querySelectorAll("[data-voice]").forEach(x=>x.classList.toggle("chosen",x.dataset.voice===s.voice))}});
bar.textContent=msg||chars.map(c=>c.querySelector("h2").textContent+": "+(((S[c.dataset.char]||{{}}).label)||"not picked")).join("   ·   ")}}
async function save(){{try{{const r=await fetch(API,{{method:"PUT",headers:{{"Content-Type":"application/json"}},body:JSON.stringify(S)}});if(!r.ok)throw 0;draw()}}catch(e){{draw("Not saved. Is Tailscale on?")}}}}
chars.forEach(c=>{{const id=c.dataset.char,t=c.querySelector("textarea");let h;
c.querySelectorAll(".choose").forEach(b=>b.onclick=()=>{{const v=b.closest("[data-voice]"),r=v.querySelector(".rank");S[id]={{...S[id],voice:v.dataset.voice,label:r?r.textContent:v.dataset.voice.replace("English_","").replaceAll("_"," ")}};draw("Saving");save()}});
t.oninput=()=>{{S[id]={{...S[id],notes:t.value}};clearTimeout(h);h=setTimeout(save,700)}}}});
fetch(API).then(r=>r.ok?r.json():{{}}).catch(()=>({{}})).then(d=>{{S=d||{{}};chars.forEach(c=>c.querySelector("textarea").value=(S[c.dataset.char]||{{}}).notes||"");draw()}});load();
</script></body></html>'''
(root / "site.json").write_text(json.dumps({"title": c["title"]})); tmp = root / ".index.tmp"; tmp.write_text(page); tmp.rename(root / "index.html")
print("https://xenon.tail5d1cb3.ts.net/" + c["site"] + "/")

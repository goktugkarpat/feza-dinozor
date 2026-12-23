#!/usr/bin/env python3
"""İşlemci profili: python tests/hiz_profil.py kacis1 [kare=300] — hangi işlev kaç ms/kare yiyor (yavaşlatmasız)."""
import collections, pathlib, sys
from playwright.sync_api import sync_playwright
import hiz_kanca as hk
sys.stdout.reconfigure(encoding="utf-8")
an = sys.argv[1] if len(sys.argv) > 1 else "kacis1"; n = int(sys.argv[2]) if len(sys.argv) > 2 else 300
kok = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist"]); s = t.new_page(viewport={"width": 1366, "height": 1024}, device_scale_factor=2)
    s.goto(kok.joinpath("index.html").as_uri() + f"?sessiz&sw0&ipad&kalite=1.5&oto&an={an}"); s.wait_for_function("window.DV && DV.hazir", timeout=120000); s.evaluate(hk.KOS)
    c = s.context.new_cdp_session(s); c.send("Profiler.enable"); c.send("Profiler.setSamplingInterval", {"interval": 200}); s.evaluate("DV.elle=true;DV.adimla(30)"); c.send("Profiler.start")
    r = s.evaluate("""async n=>{const a=[],k=[];for(let i=0;i<n;i++){await __k.bosal();if(i%30==0)k.push(__k.kalib());const x=performance.now();DV.adim(1/60);const y=performance.now();DV.ciz();a.push([y-x,performance.now()-y])}const q=j=>{const b=a.map(z=>z[j]).sort((x,y)=>x-y);return [b[n>>1],b[Math.floor(n*.95)],b[n-1]].map(z=>+z.toFixed(2))};k.sort((x,y)=>x-y);return {mantik:q(0),cizim:q(1),kalib:k[k.length>>1]}}""", n)
    pr = c.send("Profiler.stop")["profile"]; t.close()
print(an, "p50/p95/en çok ms:", r)
dug = {d["id"]: d for d in pr["nodes"]}; ust = {ch: d["id"] for d in pr["nodes"] for ch in d.get("children", [])}; kendi = collections.Counter(); top = collections.Counter()
for i, dt in zip(pr["samples"], pr["timeDeltas"]):
    ad = lambda d: d["callFrame"]["functionName"] + " " + d["callFrame"]["url"].split("/")[-1] + ":" + str(d["callFrame"]["lineNumber"] + 1)
    kendi[ad(dug[i])] += dt; g = set(); j = i
    while j is not None: g.add(ad(dug[j])); j = ust.get(j)
    for x in g: top[x] += dt
print("KENDİ ms/kare:"); [print(f"  {v/1000/n:6.3f}  {k}") for k, v in kendi.most_common(18)]
print("TOPLAM ms/kare:"); [print(f"  {v/1000/n:6.3f}  {k}") for k, v in top.most_common(34)]

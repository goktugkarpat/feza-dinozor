#!/usr/bin/env python3
"""Kare başına çöpü kim üretiyor: python tests/hiz_cop.py kacis1 [kare=300]"""
import collections, pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
an = sys.argv[1] if len(sys.argv) > 1 else "kacis1"; n = int(sys.argv[2]) if len(sys.argv) > 2 else 300; kok = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist"]); s = t.new_page(viewport={"width": 1366, "height": 1024})
    s.goto(kok.joinpath("index.html").as_uri() + f"?sessiz&sw0&ipad&kalite=1.5&oto&an={an}"); s.wait_for_function("window.DV && DV.hazir", timeout=120000)
    c = s.context.new_cdp_session(s); c.send("HeapProfiler.enable"); s.evaluate("DV.elle=true;DV.adimla(60)")
    c.send("HeapProfiler.startSampling", {"samplingInterval": 1024, "includeObjectsCollectedByMajorGC": True, "includeObjectsCollectedByMinorGC": True})
    s.evaluate("async n=>{for(let i=0;i<n;i++){DV.adimla(1);if(i%10==0)await new Promise(r=>requestAnimationFrame(r))}}", n); pr = c.send("HeapProfiler.stopSampling")["profile"]; t.close()
k = collections.Counter()
def gez(d, dosya):
    f = d["callFrame"]; u = f["url"].split("/")[-1]; d2 = f"{f['functionName']} {u}:{f['lineNumber']+1}" if u and u != "three.js" else dosya
    k[(f"{f['functionName'] or '?'} {u}:{f['lineNumber']+1}", dosya if u == "three.js" or not u else "")] += d["selfSize"]
    for ch in d["children"]: gez(ch, d2)
gez(pr["head"], ""); top = sum(k.values()); print(f"{an}: {top/1024/n:.0f} KB/kare")
for (a, b), v in k.most_common(16): print(f"  {v/1024/n:6.1f} KB  {a}   {'<- ' + b if b else ''}")

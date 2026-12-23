#!/usr/bin/env python3
"""25 ms üstü karelerin nedeni: Chrome izini alır, her uzun karede ana iş parçacığı ve ekran kartı sürecinde en uzun işleri yazar.
  python tools/isik/iz.py [an=kacis1] [sn=30] [ek=&ipad]"""
import json, pathlib, sys, tempfile, os
from collections import Counter
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); an = sys.argv[1] if len(sys.argv) > 1 else "kacis1"; sn = float(sys.argv[2]) if len(sys.argv) > 2 else 30; ek = sys.argv[3] if len(sys.argv) > 3 else "&ipad"
u = pathlib.Path(__file__).resolve().parents[2].joinpath("index.html").as_uri() + f"?sessiz&sw0&oto&an={an}{ek}"; yol = os.path.join(tempfile.gettempdir(), "isik_iz.json")
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"]); s = t.new_page(viewport={"width": 1194, "height": 834}, device_scale_factor=2)
    s.goto(u); s.wait_for_function("window.DV&&DV.hazir", timeout=90000); s.wait_for_timeout(1500)
    t.start_tracing(page=s, path=yol, categories=["toplevel", "devtools.timeline", "v8", "disabled-by-default-v8.gc", "gpu", "blink.user_timing", "disabled-by-default-gpu.service"])
    s.evaluate("""()=>{window.U=[];const o=DV.adim,c=DV.ciz;let a=0,z=0;DV.adim=function(d){const t=performance.now();o(d);a+=performance.now()-t};DV.ciz=function(){const t=performance.now();c();z+=performance.now()-t};
      let p=performance.now();requestAnimationFrame(function f(){const n=performance.now();if(n-p>25){performance.mark('UZUN',{detail:0});U.push([+DV.durum.oyuncu.m.toFixed(0),+(n-p).toFixed(0),+a.toFixed(1),+z.toFixed(1),DV.ctx.cizici.info.programs.length,DV.ctx.cizici.info.memory.textures,DV.ctx.cizici.info.memory.geometries])}p=n;a=z=0;requestAnimationFrame(f)})}""")
    s.wait_for_timeout(int(sn * 1000)); U = s.evaluate("U"); K = s.evaluate("DV.goruntu.kalite"); t.stop_tracing(); t.close()
e = json.load(open(yol, encoding="utf8"))["traceEvents"]; ad = {}
for x in e:
    if x["ph"] == "M" and x["name"] in ("thread_name", "process_name"): ad[(x["pid"], x["tid"] if x["name"] == "thread_name" else 0)] = x["args"]["name"]
im = [x for x in e if x["name"] == "UZUN" and x["ph"] in "RIi"]; uz = [x for x in e if x["ph"] == "X" and x.get("dur", 0) > 4000]
print("uzun kare:", len(U), "ölçek", K["olcek"], "gpuMs", K["gpuMs"]); say = Counter()
for i, m in enumerate(im):
    b = m["ts"]; a = b - (U[i][1] * 1000 if i < len(U) else 40000); print("m%s %sms adım %s çiz %s (prog/doku/geo %s)" % (*U[i][:4], U[i][4:]) if i < len(U) else "?")
    l = sorted([x for x in uz if x["ts"] < b and x["ts"] + x["dur"] > a], key=lambda x: -x["dur"]); g = set()
    for x in l:
        k = (ad.get((x["pid"], 0), "?"), ad.get((x["pid"], x["tid"]), "?"), x["name"])
        if k in g or len(g) > 7: continue
        g.add(k); say[k] += 1; r = x.get("args", {}); print("    %.1f ms (işlemcide %s)  %s/%s  %s  %s" % (x["dur"] / 1000, "%.1f" % (x["tdur"] / 1000) if "tdur" in x else "?", *k, json.dumps(r, ensure_ascii=False)[:130]))
gc = [x for x in e if x["ph"] == "X" and ("GC" in x["name"]) and x.get("dur", 0) > 1000 and "V8" in x["name"]]; print("GC >1ms:", Counter(x["name"] for x in gc).most_common(6), "en uzun %.1f ms" % max([x["dur"] / 1000 for x in gc] or [0]))
print("en sık:", *say.most_common(8), sep="\n  ")

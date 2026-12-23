#!/usr/bin/env python3
"""Görünmez tarayıcıda oyunu açar, resim ve ölçü alır. Pencere açılmaz, ses çalmaz.
  python tests/cek.py CIKTI.png --an kacis1 --sn 6            (o anda başla, 6 sn oynat, çek)
  python tests/cek.py CIKTI.png --an kacis1 --sn 2,5,9        (birden çok kare: CIKTI_2.png ...)
  --js "ifade"  sonda sayfada çalıştır ve yaz | --zayif  işlemci içi AMD ekran kartı (M1'den zayıf) ile gerçek zamanlı kare hızı ölç
  --en 1366 --boy 1024 --dpr 1   | --oto yerine --dur : kendi kendine oynamasın"""
import argparse, json, os, pathlib, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
a = argparse.ArgumentParser(); a.add_argument("cikti"); a.add_argument("--an"); a.add_argument("--sn", default="3"); a.add_argument("--js"); a.add_argument("--zayif", action="store_true")
a.add_argument("--en", type=int, default=1366); a.add_argument("--boy", type=int, default=1024); a.add_argument("--dpr", type=float, default=1); a.add_argument("--dur", action="store_true"); a.add_argument("--ek", default="")
a = a.parse_args(); kok = pathlib.Path(__file__).resolve().parent.parent
url = kok.joinpath("index.html").as_uri() + "?sessiz&sw0" + ("" if a.dur else "&oto") + (f"&an={a.an}" if a.an else "") + a.ek
args = ["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] + (["--force_low_power_gpu"] if a.zayif else ["--force_high_performance_gpu"])
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=args); s = t.new_page(viewport={"width": a.en, "height": a.boy}, device_scale_factor=a.dpr)
    s.on("console", lambda m: print("KONSOL", m.type, m.text[:400]) if m.type in ("error", "warning") else None)
    s.goto(url); s.wait_for_function("window.DV && DV.hazir", timeout=90000)
    print("GPU:", s.evaluate("(()=>{const g=DV.ctx.cizici.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'})()"))
    if a.zayif:
        s.wait_for_timeout(int(float(a.sn.split(",")[-1]) * 1000)); print("kare ms:", s.evaluate("(()=>{const k=DV.kareMs.slice(-180).sort((x,y)=>x-y);return {orta:k[k.length>>1],p95:k[Math.floor(k.length*.95)],n:k.length}})()"))
        s.screenshot(path=a.cikti)
    else:
        s.evaluate("DV.elle=true"); once = 0; anlar = [float(x) for x in a.sn.split(",")]
        for sn in anlar:
            s.evaluate(f"DV.adimla({max(1, round((sn - once) * 60))})"); once = sn
            y = a.cikti if len(anlar) == 1 else os.path.splitext(a.cikti)[0] + f"_{sn:g}.png"; s.evaluate("DV.ciz()"); s.screenshot(path=y); print("resim", y)
    print("cizim:", s.evaluate("(()=>{const r=DV.ctx.cizici.info;return {cagri:r.render.calls,ucgen:r.render.triangles,doku:r.memory.textures,geo:r.memory.geometries}})()"))
    print("durum:", json.dumps(s.evaluate("(()=>{const d=DV.durum;return {an:d.an,mod:d.mod,m:+d.oyuncu.m.toFixed(1),d:+d.oyuncu.d.toFixed(1),hal:d.oyuncu.hal,trex:d.trex.hal,mes:+(+d.trex.mesafe).toFixed(1)}})()"), ensure_ascii=False))
    if a.js: print("js:", json.dumps(s.evaluate(a.js), ensure_ascii=False))
    h = s.evaluate("DV.hatalar"); print("HATA:" if h else "hata yok", *h, sep="\n"); t.close(); sys.exit(1 if h else 0)

#!/usr/bin/env python3
"""60 karelik düzende (vsync açık) kaç kare kaçtı?  python tests/hiz_60.py pc|ipad an sn"""
import pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); b, an, sn = sys.argv[1], sys.argv[2], float(sys.argv[3]); kok = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist"])
    s = t.new_page(viewport={"width": 1920, "height": 1080} if b == "pc" else {"width": 1366, "height": 1024}, device_scale_factor=2)
    s.goto(kok.joinpath("index.html").as_uri() + f"?sessiz&sw0&{b}&oto&an={an}"); s.wait_for_function("window.DV&&DV.hazir", timeout=90000); s.wait_for_timeout(2500)
    r = s.evaluate("""async sn=>{const a=[],b=performance.now();let o=b,m0=DV.durum.oyuncu.m;while(performance.now()-b<sn*1000){await new Promise(r=>requestAnimationFrame(r));const n=performance.now();a.push([n-o,DV.durum.oyuncu.m]);o=n}
      const d=a.map(x=>x[0]).sort((x,y)=>x-y);return {kare:a.length,fps:+(a.length/sn).toFixed(1),p50:+d[d.length>>1].toFixed(1),p99:+d[Math.floor(d.length*.99)].toFixed(1),enCok:+d[d.length-1].toFixed(0),kacan:d.filter(x=>x>25).length,yer:a.filter(x=>x[0]>25).map(x=>Math.round(x[0])+'@m'+x[1].toFixed(0)).slice(0,8),m:[+m0.toFixed(0),+DV.durum.oyuncu.m.toFixed(0)],olcek:DV.goruntu.kalite.olcek,hata:DV.hatalar.length}}""", sn)
    print(b, an, r); t.close()

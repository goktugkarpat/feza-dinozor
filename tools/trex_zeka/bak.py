#!/usr/bin/env python3
"""T. rex'e yakından bak: an/metre seç, kamerayı T. rex'e göre koy, kareleri yan yana diz. Pencere açılmaz.
  python tools/trex_zeka/bak.py CIKTI.png --an kacis1 --kosul "D.oyuncu.m>140" --n 8 --ara 0.12 --kam yan|on|arka|oyun|göz"""
import argparse, io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
a = argparse.ArgumentParser(); a.add_argument("cikti"); a.add_argument("--an", default="kacis1"); a.add_argument("--kosul", default="true"); a.add_argument("--n", type=int, default=8); a.add_argument("--ara", type=float, default=.12); a.add_argument("--kam", default="yan"); a.add_argument("--uzak", type=float, default=11); a.add_argument("--sut", type=int, default=4); a.add_argument("--gen", type=int, default=560); a.add_argument("--js", default="0"); a.add_argument("--oto", default="oto"); a = a.parse_args()
kok = pathlib.Path(__file__).resolve().parents[2]
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"]); s = t.new_page(viewport={"width": 1000, "height": 700})
    s.goto(kok.joinpath("index.html").as_uri() + f"?sessiz&sw0&{a.oto}&an={a.an}"); s.wait_for_function("window.DV && DV.hazir", timeout=90000)
    s.evaluate("(()=>{const y=document.createElement('style');y.textContent='body>*:not(canvas):not(script){display:none!important}';document.head.append(y);DV.elle=true;DV.senaryo.basla('" + a.an + "')})()")
    s.evaluate("""([k,kam,U])=>{ const D=DV.durum,T=D.trex,A=DV.trex.A,K=DV.ctx.kamera,f=new Function('D','T','A','return '+k); let i=0; while(i++<14000&&!f(D,T,A))DV.adim(1/60); window.SURE=i/60;
      window.CEK=()=>{ if(kam!=='oyun'){ const s=Math.sin(T.yon),c=Math.cos(T.yon),q={yan:[1,.3,0,2.6],on:[.35,1,.4,3.4],arka:[-.4,-1,.3,3],bas:[.75,.65,1.6,4.2]}[kam],n=Math.hypot(q[0],q[1]),x=q[0]/n*U,z=q[1]/n*U; if(kam==='bas'){const b=T.bas;K.position.set(b.x+c*x+s*z,b.y+.3,b.z-s*x+c*z);K.lookAt(b.x+s*.7,b.y,b.z+c*.7)}else{K.position.set(T.x+c*x+s*z,0,T.z-s*x+c*z);K.position.y=Math.max(T.y+q[3]-.6,DV.yol.yukseklik(K.position.x,K.position.z)+1);K.lookAt(T.x+s*q[2],T.y+2.6,T.z+c*q[2])} K.fov=42;K.updateProjectionMatrix();K.updateMatrixWorld(); } DV.ciz(); }; }""", [a.kosul, a.kam, a.uzak])
    k = []
    for i in range(a.n):
        s.evaluate("CEK()"); k.append(Image.open(io.BytesIO(s.screenshot())).convert("RGB").resize((a.gen, a.gen * 7 // 10), Image.LANCZOS)); s.evaluate(f"DV.adimla({max(1, round(a.ara * 60))})")
    print("sn", s.evaluate("SURE"), "hal", s.evaluate("DV.durum.trex.hal"), "m", s.evaluate("DV.durum.oyuncu.m"), "js", s.evaluate(a.js), "hata", s.evaluate("DV.hatalar")); t.close()
W, H = k[0].size; im = Image.new("RGB", (W * a.sut, H * ((len(k) + a.sut - 1) // a.sut)))
for i, x in enumerate(k): im.paste(x, (i % a.sut * W, i // a.sut * H))
im.save(a.cikti)

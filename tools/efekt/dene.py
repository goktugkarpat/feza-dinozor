#!/usr/bin/env python3
"""Efektlerin 4 karelik dizisini çeker: python tools/efekt/dene.py [ad ...] [--dunya]  → ~/dino-atolye/efekt/kare/<ad>.png"""
import sys, pathlib, io, json
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8")
kok = pathlib.Path(__file__).resolve().parent; cik = pathlib.Path.home() / "dino-atolye/efekt/kare"; cik.mkdir(parents=True, exist_ok=True)
# ad: (kurulum, ateşle, her adımda, [süreler])
K = {
 "adim": ("koy(131,0);rexk(124,0);kam(133,3.2,1.5,125,0.3,1.6,50)", "var v=DV.yol.dunya(125.5,0.7);DV.olay('trexAdim',{x:v.x,y:v.y,z:v.z,guc:1,ayak:'L'})", "", [.08, .3, .7, 1.5]),
 "tac": ("koy(77,0);rexk(68,1.5);kam(78,4.5,1.4,70,2,1.3,46)", "var v=DV.yol.dunya(70,2);DV.olay('trexAdim',{x:v.x,y:v.y,z:v.z,guc:1,ayak:'R'})", "", [.1, .3, .6, 1.1]),
 "halka": ("koy(67.4,1);kam(66.5,1.2,1.5,70,2,0,46)", "var v=DV.yol.dunya(40,-10);DV.olay('trexAdim',{x:v.x,y:v.y,z:v.z,guc:.6,uzak:true})", "", [.35, .6, .9, 1.4]),
 "dal": ("koy(131,0);rexk(121,0);kam(134,2,1.6,122,-2.5,3.4,55)", "var v=DV.yol.dunya(122,-2.6);DV.olay('dal',{x:v.x,y:v.y+5,z:v.z})", "", [.15, .7, 1.6, 3]),
 "kukreme": ("koy(100,0);rexk(88,0);kam(103.5,3.4,1.7,90,0,3.2,55)", "DV.olay('kukreme',{})", "", [.4, .9, 1.5, 2.6]),
 "kuslar": ("koy(92,0);kam(90,-1,1.6,112,-4,9,55)", "DV.olay('kukreme',{uzak:true})", "", [.6, 1.3, 2.4, 4]),
 "hapsirik": ("koy(210,0);rexk(203,0);kam(209,4.5,1.8,208.7,0,3,55)", "DV.olay('trexSes',{tur:'hapsir'})", "", [.12, .35, .8, 1.5]),
 "nefes": ("koy(60,0);rexk(50,0);kam(57,4,2.4,55.5,0,4.3,45)", "DV.olay('trexSes',{tur:'nefes'})", "", [.3, .8, 1.3, 2]),
 "kosu": ("koy(110,0);DV.durum.oyuncu.hiz=6.5;kam(107,-1.8,1.2,111,.2,.5,45)", "window.sy=0", "koy(DV.durum.oyuncu.m+6.5/60,0);window.sy=(window.sy||0)+1;if(sy%14==1){var o=DV.durum.oyuncu;DV.olay('oyuncuAdim',{x:o.x+.1*(sy%28?1:-1),y:o.y,z:o.z,zemin:'ot'})}", [.1, .35, .55, .8]),
 "su": ("koy(70,2);DV.durum.oyuncu.hiz=5;kam(67.6,2.8,.9,70,2,.3,45)", "var o=DV.durum.oyuncu;DV.olay('oyuncuAdim',{x:o.x,y:o.y,z:o.z,zemin:'su'})", "", [.07, .18, .32, .6]),
 "kaydirak": ("koy(600,0);DV.durum.mod='kayma';DV.durum.oyuncu.hiz=9;kam(596,0,2.4,602,0,.4,55)", "", "var m=DV.durum.oyuncu.m+9/60;koy(m,Math.sin(m*.4)*.8);DV.durum.mod='kayma';kam(m-4,0.3,2.2,m+2,0,.3,55)", [.3, .7, 1.2, 1.8]),
 "sevinc": ("koy(27,1);kam(23.5,1.4,1.2,27,1.2,.8,40)", "DV.olay('kalkti',{})", "", [.12, .4, .8, 1.3]),
 "izler": ("koy(12,0);DV.durum.mod='kesif';kam(8,.8,2.5,14.5,.2,.2,50)", "", "DV.durum.mod='kesif';DV.durum.kontrol=true;var v=DV.yol.dunya(14.4,-1.6);DV.olay('isaretle',{x:v.x,y:v.y,z:v.z})", [1, 1.4, 1.8, 2.2]),
 "izkos": ("koy(115,0);DV.durum.mod='kovalamaca';kam(110.5,0,3,121,-.5,.5,55)", "", "DV.durum.mod='kovalamaca';DV.durum.kontrol=true;var m=DV.durum.oyuncu.m+6.5/60;koy(m,DV.efekt.guvenliHat(m));kam(m-4.5,DV.efekt.guvenliHat(m)*.6,3,m+6,DV.efekt.guvenliHat(m+5)*.7,.5,55)", [.6, 1.1, 1.6, 2.1]),
 "bakis": ("koy(388,3);rexk(402,1,Math.PI*.0);DV.durum.mod='gizlilik';kam(381,2,3.2,398,1,1.6,55)", "", "DV.durum.mod='gizlilik';DV.durum.trex.yon=Math.sin(DV.durum.t*.8)*.7", [1, 1.8, 2.6, 3.6]),
 "hava": ("koy(200,0);kam(196,0,1.7,206,1,2,55)", "", "", [4, 4.5]), "sabah": ("koy(15,0);kam(11,0,1.7,20,-1,2,55)", "", "", [4, 4.5]), "batim": ("koy(762,0);kam(757,0,1.7,768,1,2,55)", "", "", [4, 4.5]),
}
adlar = [x for x in sys.argv[1:] if not x.startswith("--")] or list(K); dunya = "--dunya" in sys.argv
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"])
    s = t.new_page(viewport={"width": 1000, "height": 750}); s.on("console", lambda m: print("KONSOL", m.text[:900]) if m.type in ("error", "warning") else None)
    s.goto((kok / "dene.html").as_uri() + "?sessiz&sw0" + ("&dunya=1" if dunya else "")); s.wait_for_function("window.DV && DV.hazir", timeout=90000); s.evaluate("DV.durum.basladi=true;DV.elle=true")
    for ad in adlar:
        kur, at, her, sur = K[ad]; s.evaluate("(()=>{DV.olay('sifirla');DV.durum.trex.hal='yok';DV.durum.trex.bas=null;DV.durum.kontrol=false;DV.durum.mod='sahne';DV.durum.oyuncu.hiz=0;" + kur + ";DV.moduller.goruntu.guncelle(0,DV.durum.t);DV.adim(1/60);" + at + "})()")
        once = 0; im = []; enc = 0
        for sn in sur:
            ms = s.evaluate("(()=>{var n=%d,a=performance.now();for(var i=0;i<n;i++){%s;DV.adim(1/60)}var b=(performance.now()-a)/n;DV.ciz();return b})()" % (max(1, round((sn - once) * 60)), her)); once = sn; enc = max(enc, ms)
            im.append(Image.open(io.BytesIO(s.screenshot())).convert("RGB"))
        w, h = im[0].size; T = Image.new("RGB", (w * 2, h * ((len(im) + 1) // 2)))
        for i, r in enumerate(im): T.paste(r, (i % 2 * w, i // 2 * h))
        T.save(cik / f"{ad}.png"); print(ad, "js ms/kare %.2f" % enc, s.evaluate("(()=>{const r=DV.ctx.cizici.info.render;return r.calls+' cagri '+r.triangles})()"))
    h = s.evaluate("DV.hatalar"); print("HATA" if h else "hata yok", *h[:6], sep="\n"); t.close()

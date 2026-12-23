#!/usr/bin/env python3
"""Parmağını ekranda bir yere koyup hiç kaldırmayan çocuk: Feza geriye koşuyor mu, takılıyor mu?
  python tests/sabit_parmak.py X Y [baslangic_ani] [en çok oyun saniyesi]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
X, Y = float(sys.argv[1]), float(sys.argv[2]); an = sys.argv[3] if len(sys.argv) > 3 else ""; SN = float(sys.argv[4]) if len(sys.argv) > 4 else 300
kok = pathlib.Path(__file__).resolve().parent.parent
JS = """([X,Y,SN])=>{const D=DV.durum,c=document.querySelector('canvas');
 const ol=(t)=>c.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',isPrimary:true,clientX:X,clientY:Y,bubbles:true,cancelable:true,buttons:1}));
 if(!window.K){window.K={t:0,geri:{},enM:0,dur:{},yak:0,son:D.oyuncu.m};DV.on('yakalandi',()=>K.yak++);if(!D.basladi)DV.olay('basla');ol('pointerdown');}
 for(let i=0;i<1200&&K.t<SN&&!K.bitti;i++){DV.adimla(1);K.t+=1/60;const m=D.oyuncu.m,d=m-K.son;K.son=m;
  if(D.kontrol&&d<-0.01&&d>-1)K.geri[D.an+(D.mod=='kovalamaca'?'*':'')]=(K.geri[D.an+(D.mod=='kovalamaca'?'*':'')]||0)-d;
  if(D.kontrol&&Math.abs(d)<0.005)K.dur[D.an]=(K.dur[D.an]||0)+1/60;
  if(D.mod==='son'&&D.an==='yuva'&&!D.kontrol)K.bitti=1;}
 return {t:+K.t.toFixed(0),an:D.an,m:+D.oyuncu.m.toFixed(1),bitti:!!K.bitti,yakalanma:K.yak,kurtarma:DV.senaryo.S.kurtarma||0,geri:K.geri,durma:K.dur,hata:DV.hatalar.length}}"""
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"])
    s = t.new_page(viewport={"width": 1366, "height": 1024}); s.goto(kok.joinpath("index.html").as_uri() + "?sessiz&sw0&ipad" + (f"&an={an}" if an else ""))
    s.wait_for_function("window.DV&&DV.hazir", timeout=60000); s.evaluate("DV.elle=true"); r = None
    while True:
        r = s.evaluate(JS, [X, Y, SN])
        if r["bitti"] or r["t"] >= SN - 1: break
    f = lambda o: {k: round(v, 1) for k, v in o.items()}
    r["geri"] = f(r["geri"]); r["durma"] = f(r["durma"]); print(int(X), int(Y), r); t.close()

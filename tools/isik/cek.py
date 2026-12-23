#!/usr/bin/env python3
"""Işık/renk bakışı: tek tarayıcıda birçok kareyi bir paftaya dizer (arayüz görünmez, ses yok).
  python tools/isik/cek.py PAFTA.png 10 60 130 390 ...      m noktaları (kendi kamerası: arkadan 7 m, 3.2 m yüksek)
  'g:m'  kamera geriye bakar | 'a:kacis1:4' oyunun kendi kamerası, o anda 4. sn | 'k:x,y,z,bx,by,bz,m' serbest
  --kol 3 --w 640 --js "ifade" --dpr 1"""
import argparse, base64, io, pathlib, sys, json
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
a = argparse.ArgumentParser(); a.add_argument("cikti"); a.add_argument("nokta", nargs="+"); a.add_argument("--kol", type=int, default=3); a.add_argument("--w", type=int, default=640)
a.add_argument("--ek", default="", help="adrese ek: &ipad ya da &pc"); a.add_argument("--js"); a.add_argument("--son"); a.add_argument("--en", type=int, default=1366); a.add_argument("--boy", type=int, default=1024); a.add_argument("--dpr", type=float, default=1)
a = a.parse_args(); kok = pathlib.Path(__file__).resolve().parents[2]
HAZ = """(m,geri)=>{const d=DV.durum,o=d.oyuncu,Y=DV.yol,k=DV.ctx.kamera,p=Y.dunya(m,0);DV.moduller.goruntu.ruh0=0;o.m=m;o.x=p.x;o.y=p.y;o.z=p.z;
 const s=geri?1:-1,b=Y.dunya(m+7*s,0),c=Y.dunya(m-14*s,0);k.fov=50;k.updateProjectionMatrix();k.position.set(b.x,p.y+3.2,b.z);k.lookAt(c.x,p.y+1.8,c.z);k.updateMatrixWorld();
 for(const n of ['arazi','su','bitki','dekor','efekt','goruntu','goruntu'])if(DV.moduller[n]&&DV.moduller[n].guncelle)DV.dene(n,()=>DV.moduller[n].guncelle(1/60,d.t,DV.ctx));}"""
AL = "()=>{DV.ciz();const t=document.getElementById('tuval').toDataURL('image/jpeg',0.95),r=DV.ctx.cizici.info.render;return [t,r.calls,r.triangles]}"
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"])
    kok_url = kok.joinpath("index.html").as_uri() + "?sessiz&sw0&oto" + a.ek; ims = []
    def ac(ek=""):
        s = t.new_page(viewport={"width": a.en, "height": a.boy}, device_scale_factor=a.dpr)
        s.on("console", lambda m: print("KONSOL", m.type, m.text[:500]) if m.type in ("error", "warning") and "ERR_FILE" not in m.text else None)
        s.goto(kok_url + ek); s.wait_for_function("window.DV && DV.hazir", timeout=90000); s.evaluate("DV.elle=true"); 
        if a.js: s.evaluate(a.js)
        return s
    ana = None
    for n in a.nokta:
        if n.startswith("a:"):
            _, an, sn = n.split(":"); s = ac("&an=" + an); s.evaluate(f"DV.adimla({round(float(sn) * 60)})")
        else:
            ana = s = ana or ac()
            if n.startswith("k:"):
                v = [float(x) for x in n[2:].split(",")]; s.evaluate(f"({HAZ})({v[6]},false)"); s.evaluate(f"(()=>{{const k=DV.ctx.kamera;k.position.set({v[0]},{v[1]},{v[2]});k.lookAt({v[3]},{v[4]},{v[5]});k.updateMatrixWorld()}})()")
            else: s.evaluate(f"({HAZ})({float(n.split(':')[-1])},{'true' if n.startswith('g:') else 'false'})")
        r = s.evaluate(AL); ims.append(Image.open(io.BytesIO(base64.b64decode(r[0].split(",")[1]))).convert("RGB")); print(n, "çağrı", r[1], "üçgen", r[2])
        h = s.evaluate("DV.hatalar"); 
        if h: print("HATA", *[x[:400] for x in h[:4]], sep="\n")
        if a.son: print(json.dumps(s.evaluate(a.son)))
        if s is not ana: s.close()
    t.close()
w = a.w; h = round(w * ims[0].height / ims[0].width); r = -(-len(ims) // a.kol); f = Image.new("RGB", (w * a.kol, h * r))
for i, im in enumerate(ims): f.paste(im.resize((w, h), Image.LANCZOS), ((i % a.kol) * w, i // a.kol * h))
f.save(a.cikti); print(a.cikti, f.size)

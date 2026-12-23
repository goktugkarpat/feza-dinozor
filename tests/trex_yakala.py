#!/usr/bin/env python3
"""Yakalanma akışını gerçek sayfada dener: Feza'yı olduğu yere sabitler → T. rex koklar → hapşırır → Feza yuvarlanır → kalkar → oyun sürer (üç yerde).
  python tests/trex_yakala.py [CIKTI_ON_EKI]   → her yer için kare dizisi png + zaman çizelgesi"""
import io, pathlib, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); kok = pathlib.Path(__file__).resolve().parent.parent; on = sys.argv[1] if len(sys.argv) > 1 else str(pathlib.Path.home() / "dino-atolye/trex_zeka/yakala"); kotu = []
JS = """(m0)=>{ const D=DV.durum,T=D.trex,O=DV.moduller.oyuncu,g=O.guncelle; const R=window.R={o:[],t0:0,birak:false};
 ['sahneIstek','yakalandi','kalkti','trexSes'].forEach(e=>DV.on(e,v=>{ v=v||{}; if(e==='sahneIstek'&&v.ad!=='hapsirik')return; if(e==='trexSes'&&!/kokla|hapsir|gidik/.test(v.tur))return; R.o.push([+(D.t-R.t0).toFixed(2),e+(v.tur?':'+v.tur:''),+D.oyuncu.m.toFixed(1),+T.mesafe.toFixed(1),T.hal]); if(e==='sahneIstek')R.birak=true; }));
 let i=0; while(i++<4000&&!(D.oyuncu.m>m0&&D.kontrol))DV.adim(1/60); R.t0=D.t; R.m=D.oyuncu.m;
 O.guncelle=function(dt,t,c){ if(R.birak)return g.call(O,dt,t,c); D.oyuncu.hiz=0; g.call(O,0,t,c); };
 R.say=()=>({t:+(D.t-R.t0).toFixed(2),hal:T.hal,alt:DV.trex.A.alt,m:+D.oyuncu.m.toFixed(1),mes:+T.mesafe.toFixed(1),oy:D.oyuncu.hal,mod:D.mod,kon:D.kontrol}); return 1; }"""
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"])
    for an, m0 in (("kacis1", 132), ("egrelti", 382), ("sonkosu", 697)):
        s = t.new_page(viewport={"width": 1000, "height": 750}); s.goto(kok.joinpath("index.html").as_uri() + f"?sessiz&sw0&oto&an={an}"); s.wait_for_function("window.DV && DV.hazir", timeout=90000)
        s.evaluate("DV.elle=true; DV.senaryo.basla('" + an + "'); (()=>{const y=document.createElement('style');y.textContent='body>*:not(canvas):not(script){display:none!important}';document.head.append(y)})()"); s.evaluate(JS, m0)
        kar, bas, m1, biten = [], None, None, None
        for i in range(700):
            s.evaluate("(()=>{for(let i=0;i<6;i++)DV.adim(1/60)})()"); q = s.evaluate("R.say()")
            if bas is None and q["hal"] == "kokla": bas = q["t"]; m1 = q["m"]
            if bas is not None and len(kar) < 20 and q["t"] >= bas + len(kar) * 0.45:
                s.evaluate("DV.ciz()"); y = Image.open(io.BytesIO(s.screenshot())).convert("RGB").resize((480, 360), Image.LANCZOS); ImageDraw.Draw(y).text((6, 4), f"{q['t']-bas:.1f} sn  {q['hal']}{q['alt']}  m{q['m']} {q['oy']} ara {q['mes']}", fill="white", stroke_width=2, stroke_fill="black"); kar.append(y)
            if bas is not None and biten is None and q["t"] > bas + 5 and q["kon"] and q["hal"] in ("kovala", "gizli") and q["m"] > m1 + 12: biten = q
            if biten and len(kar) >= 20: break
        o = s.evaluate("R.o"); h = s.evaluate("DV.hatalar"); adlar = [x[1] for x in o]; print(f"== {an}: sabitlendi m{s.evaluate('R.m'):.0f}; koklama {bas} sn'de; sonra", biten or q); [print("   ", *x) for x in o[:10]]
        ok = bas is not None and biten and "yakalandi" in adlar and "kalkti" in adlar and not h; print("   ", "TAMAM" if ok else "SORUN", *(h or [])[:3])
        if not ok: kotu.append(an)
        if kar:
            im = Image.new("RGB", (480 * 5, 360 * 4)); [im.paste(x, (i % 5 * 480, i // 5 * 360)) for i, x in enumerate(kar)]; im.save(f"{on}_{an}.png")
        s.close()
    t.close()
print("SONUC", "TAMAM" if not kotu else "SORUN " + ",".join(kotu)); sys.exit(1 if kotu else 0)

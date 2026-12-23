#!/usr/bin/env python3
"""Oyunu görünmez tarayıcıda baştan sona kendi kendine oynatır (hızlı, sabit adımla), biter mi / süre / kamera ölçüleri + her an için resim ızgarası.
  python tests/akis_test.py [CIKTI.png] [--basla an] [--bitir an] [--anlar kacis1,yuva_oksa] [--en 1366 --boy 1024] [--kare] (kare: ızgara yerine tek tek)
Çekimler adıyla ve (çekim, sn) ya da metreyle tetiklenir. Pencere açılmaz, ses çalmaz."""
import argparse, io, json, pathlib, sys, time
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
a = argparse.ArgumentParser(); a.add_argument("cikti", nargs="?", default=str(pathlib.Path.home() / "dino-atolye/senaryo/akis.png")); a.add_argument("--basla", default="yumurta"); a.add_argument("--bitir")
a.add_argument("--anlar"); a.add_argument("--en", type=int, default=1366); a.add_argument("--boy", type=int, default=1024); a.add_argument("--kare", action="store_true"); a.add_argument("--gen", type=int, default=560); a.add_argument("--sut", type=int, default=5)
a.add_argument("--m", help="ek metreler: 120,130,..."); a.add_argument("--js", default=""); a.add_argument("--cocuk", nargs="?", const="7", help="dalgın çocuk gibi oynat (tohum)"); a = a.parse_args()
kok = pathlib.Path(__file__).resolve().parent.parent
M = [int(x) for x in a.m.split(",")] if a.m else [8, 16, 34, 58, 80, 97, 104, 114, 128, 140, 152, 168, 184, 198, 214, 228, 242, 256, 270, 283, 298, 312, 324, 329, 336, 348, 362, 380, 396, 420, 440, 458, 476, 492, 506, 522, 534, 546, 560, 571, 586, 604, 625, 645, 660, 672, 686, 700, 716, 730, 742, 753]
CEK = [["yumurta_catla", 1.6], ["yumurta_catla", 3.8], ["kucakla", 2], ["halka", 1.8], ["trex_birikinti", 1], ["trex_cikis", .5], ["trex_cikis", 1.8], ["trex_cikis", 3.4], ["kutuk_goz", 1.5], ["kutuk_goz", 3], ["egrelti_gecis", 2], ["atlama", .6], ["atlama", 1.3], ["hapsirik", 1.4],
       ["yuva_varis", 1], ["yuva_varis", 3], ["yuva_gerilim", 1.4], ["yuva_kavusma", 1.5], ["yuva_kavusma", 3.8], ["yuva_oksa", .8], ["yuva_oksa", 2.4], ["yuva_oksa", 5], ["yuva_son", 0.3], ["yuva_son", 4], ["yuva_son", 9]]
SAYFA = """(ayar)=>{ const D=DV.durum,K=DV.ctx.kamera,v=new THREE.Vector3(),b=new THREE.Vector3(); DV.elle=true;
 const T=window.TEST={cek:ayar.cek.slice(),m:ayar.m.slice(),st:{},bitti:false,adim:0,yaw:null,ck:null,ct:0,enDon:0,olay:{}};
 DV.on('bitti',()=>T.bitti=D.t); ['yakalandi','sikisti','kukreme','kalkti'].forEach(o=>DV.on(o,()=>T.olay[o]=(T.olay[o]||0)+1));
 T.ileri=function(n){ const dt=1/30; for(let i=0;i<n;i++){ DV.adim(dt); T.adim++; K.updateMatrixWorld(); const o=D.oyuncu,ad=DV.kamera.ad||'oyun';
   if(ad!==T.ck){T.ck=ad;T.ct=0}else T.ct+=dt;
   v.set(o.x,o.y+0.75,o.z).project(K); const g=ad==='oyun'?D.an:'* '+ad,s=T.st[g]=T.st[g]||{n:0,kapali:0,disari:0,bas:0,mes:0,enY:0,yer:99,boy:0}; s.n++;
   if(DV.kamera.kapali>0){s.kapali++;if(ad==='oyun')(T.kap=T.kap||{})[Math.round(o.m)]=1} if(Math.abs(v.x)>0.95||Math.abs(v.y)>0.98||v.z>1)s.disari++; const u=K.position.distanceTo(b.set(o.x,o.y+0.75,o.z)); s.mes+=u; s.boy+=118/(2*u*Math.tan(K.fov*Math.PI/360));
   const r=D.trex; if(r.hal!=='yok'){ if(DV.trex&&DV.trex.bas)DV.trex.bas(b);else b.set(r.x+Math.sin(r.yon)*4.2,r.y+4.8,r.z+Math.cos(r.yon)*4.2); b.project(K); if(b.z<1&&Math.abs(b.x)<1.05&&Math.abs(b.y)<1.1)s.bas++; }
   s.yer=Math.min(s.yer,K.position.y-DV.yol.yukseklik(K.position.x,K.position.z));
   if(T.yaw!==null&&!D.kamera.kesim){const w=Math.abs(DV.aciFark(T.yaw,K.rotation.y))/dt*57.3; if(w>s.enY){s.enY=w;s.yerM=o.m}} T.yaw=K.rotation.y;
   const c=T.cek.findIndex(q=>q[0]===ad&&T.ct>=q[1]); if(c>=0){const q=T.cek.splice(c,1)[0];return q[0]+' '+q[1]}
   if(ad==='oyun'&&T.m.length&&o.m>=T.m[0]&&D.basladi){return 'm'+T.m.shift()+' '+D.an}
   if(ayar.bitir&&D.an===ayar.bitir)return '#son'; if(T.bitti&&D.t>T.bitti+6)return '#son'; } return null; }; DV.senaryo.basla(ayar.basla); }"""
t0 = time.time(); kareler = []
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"])
    s = t.new_page(viewport={"width": a.en, "height": a.boy}); s.on("console", lambda m: print("KONSOL", m.text[:300]) if m.type == "error" and "ERR_FILE" not in m.text else None)
    s.goto(kok.joinpath("index.html").as_uri() + "?sessiz&sw0&oto" + (f"=cocuk&tohum={a.cocuk}" if a.cocuk else "") + "&an=" + a.basla); s.wait_for_function("window.DV && DV.hazir", timeout=90000)
    s.evaluate("(()=>{const y=document.createElement('style');y.textContent='body>*:not(canvas):not(script){display:none!important}';document.head.append(y)})()")
    if a.js: s.evaluate(pathlib.Path(a.js).read_text(encoding="utf-8") if a.js.endswith(".js") else a.js)
    m0 = s.evaluate(f"DV.senaryo.basla('{a.basla}'), DV.durum.oyuncu.m"); sec = a.anlar.split(",") if a.anlar else None
    s.evaluate(SAYFA, {"cek": [c for c in CEK if not sec or c[0] in sec], "m": [m for m in M if m >= m0 and (not sec or a.m)], "basla": a.basla, "bitir": a.bitir})
    takildi = False; h0 = time.time()
    while True:
        r = s.evaluate("TEST.ileri(300)")
        if r == "#son": break
        if r:
            s.evaluate("DV.ciz()"); g = Image.open(io.BytesIO(s.screenshot(type="jpeg", quality=88))).convert("RGB")
            if a.kare: g.save(pathlib.Path(a.cikti).with_suffix("").as_posix() + "_" + r.replace(" ", "_") + ".png")
            y = g.resize((a.gen, a.gen * a.boy // a.en), Image.LANCZOS); ImageDraw.Draw(y).text((8, 6), r, fill="white", stroke_width=2, stroke_fill="black"); kareler.append(y)
        if s.evaluate("TEST.adim") > 30 * 480 or time.time() - h0 > 150: takildi = True; break
    d = s.evaluate("(()=>{const S=DV.senaryo.S,D=DV.durum;return {sure:+(D.t-S.basT).toFixed(1),anlar:S.anlar,bitti:!!TEST.bitti,m:+D.oyuncu.m.toFixed(1),an:D.an,kurtarma:S.kurtarma||0,olay:TEST.olay,st:TEST.st,kap:Object.keys(TEST.kap||{})}})()")
    yeniden = None
    if d["bitti"]: yeniden = s.evaluate("(()=>{const D=DV.durum;DV.ayar.oto=false;DV.olay('yeniden');DV.adimla(60,1/30);const a=[D.an,D.mod,+D.oyuncu.m.toFixed(1),D.oyuncu.kucakta,D.kontrol,D.trex.hal];let ip=[];DV.on('ipucu',v=>ip.push(v.seviye));const m=D.oyuncu.m;for(let i=0;i<400;i++)DV.adim(1/30);return {durum:a,ipucu:ip,duruyor:Math.abs(D.oyuncu.m-m)<0.5}})()")
    h = s.evaluate("DV.hatalar"); t.close()
if kareler:
    w, q = kareler[0].size; n = a.sut; I = Image.new("RGB", (w * n, q * -(-len(kareler) // n)))
    for i, k in enumerate(kareler): I.paste(k, (i % n * w, i // n * q))
    I.save(a.cikti); print("resim", a.cikti, len(kareler), "kare")
print("ANLAR", {k: round(v, 1) for k, v in d["anlar"].items()}, "| olaylar", d["olay"], "| kurtarma", d["kurtarma"])
print(f"{'çekim':<18}{'sn':>6}{'kapalı%':>9}{'dışarı%':>9}{'T.rex%':>8}{'uzaklık':>9}{'boy%':>6}{'yerden':>8}{'dönüş°/sn':>11} (m)")
for k, v in d["st"].items(): n = v["n"]; print(f"{k:<18}{n/30:>6.1f}{100*v['kapali']/n:>9.0f}{100*v['disari']/n:>9.0f}{100*v['bas']/n:>8.0f}{v['mes']/n:>9.1f}{v['boy']/n:>6.0f}{v['yer']:>8.2f}{v['enY']:>11.0f} ({v.get('yerM',0):.0f})")
if yeniden: print("yeniden oyna:", yeniden)
print("kapalı metreler:", " ".join(d["kap"])); tamam = not takildi and not h and (bool(a.bitir) or d["bitti"])
print("SONUC", "TAMAM" if tamam else "BOZUK", f"oyun süresi {d['sure']} sn, son yer m{d['m']} {d['an']}, test {time.time()-t0:.0f} sn", *h[:5]); sys.exit(0 if tamam else 1)

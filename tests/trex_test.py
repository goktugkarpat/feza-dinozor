#!/usr/bin/env python3
"""T. rex'in kovalaması: oyunu görünmez tarayıcıda sabit adımla oynatır, ölçer, mesafe grafiği çizer (<1 dk). Pencere açılmaz, ses çalmaz.
  python tests/trex_test.py [CIKTI.png] [--basla kacis1] [--tur oto,cocuk,hareketsiz]
Ölçer: anlara göre mesafe (en yakın/orta), ağaca/kayaya girme, ayak kayması ve yere oturma, sıçrama (görünürken ışınlanma), sıkışma, göz-delik uzaklığı."""
import argparse, json, pathlib, sys, time
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
a = argparse.ArgumentParser(); a.add_argument("cikti", nargs="?", default=str(pathlib.Path.home() / "dino-atolye/trex_zeka/mesafe.png")); a.add_argument("--basla", default="isaret"); a.add_argument("--tur", default="oto,cocuk,hareketsiz"); a = a.parse_args()
kok = pathlib.Path(__file__).resolve().parent.parent; pathlib.Path(a.cikti).parent.mkdir(parents=True, exist_ok=True)
SAYFA = r"""(o)=>{ const D=DV.durum,T=D.trex,Y=DV.yol,v=new THREE.Vector3(),K=DV.ctx.kamera; DV.elle=true;
 const R=window.R={iz:[],olay:{},gir:{},enGir:0,kay:[],yer:[],sicra:[],goz:9,bitti:0,hal:{},enYakin:99,ms:0};
 ['sikisti','kurtuldu','kukreme','dal','yakalandi','kalkti','trexAdim','gordu'].forEach(e=>DV.on(e,()=>R.olay[e]=(R.olay[e]||0)+1)); DV.on('sahneIstek',e=>{if(e.ad==='hapsirik'&&e.yon!==undefined)(R.hapsirik=R.hapsirik||[]).push(+D.oyuncu.m.toFixed(0))}); DV.on('bitti',()=>R.bitti=D.t);
 const KE=[['bas',.45],['boyun1',.55],['govde2',.85],['kalca',.9],['kuyruk2',.5],['kuyruk4',.3],['kuyruk6',.12],['burun',.3]], E=Y.engel('agac').map(e=>[e.x,e.z,e.r,'agac'+e.m]); Y.engel('gecit').forEach(e=>[-1,1].forEach(s=>E.push([e.x+s*(e.r+e.bosluk/2),e.z,e.r,'kaya'])));
 let ox=null,oz,oc=0,ay={L:null,R:null},f=0; const t0=D.t;
 R.ileri=(n)=>{ for(let i=0;i<n&&!(R.bitti&&D.t>R.bitti+3);i++){ const p0=performance.now(); DV.adim(1/60); K.updateMatrixWorld(); f++;
   if(T.hal==='yok'||T.hal==='siluet'||T.hal==='uzaklas'){ox=null;ay.L=ay.R=null}else{
     const h=R.hal[T.hal]=R.hal[T.hal]||{sn:0,yakin:99,orta:0,uzak:0}; h.sn+=1/60; h.yakin=Math.min(h.yakin,T.mesafe); h.uzak=Math.max(h.uzak,T.mesafe); h.orta+=T.mesafe/60;
     if(D.mod==='kovalamaca'&&T.hal==='kovala'){const q=Math.hypot(T.x-D.oyuncu.x,T.z-D.oyuncu.z); if(q<R.enYakin){R.enYakin=q;R.enYer=Math.round(D.oyuncu.m)}}
     if(R.bek){ if(!R.bek.kes&&!D.kamera.kesim&&(R.bek.eski||DV.trex.A.gorunur)&&K.position.distanceTo(v.set(T.x,T.y,T.z))<60)R.sicra.push(R.bek.ne); R.bek=null }
     if(ox!==null){const u=Math.hypot(T.x-ox,T.z-oz); if(u>.6){R.tasi=(R.tasi||0)+1; R.bek={kes:D.kamera.kesim,eski:oc,ne:[+(-T.z).toFixed(0),+u.toFixed(1),T.hal]}}} ox=T.x;oz=T.z;oc=DV.trex.A.gorunur&&K.position.distanceTo(v.set(T.x,T.y,T.z))<60;
     if(DV.trex.A.gorunur)for(const [n,r] of KE){const k=DV.trex.kemik(n); if(!k)continue; k.getWorldPosition(v); for(const e of E){const g=e[2]*(e[3]==='kaya'&&v.y>45.5?0:1)+r*.75-Math.hypot(v.x-e[0],v.z-e[1]); if(g>(n[0]==="k"&&n[3]==="r"?.4:e[3]==="kaya"?.5:.1)&&g<e[2]+1){const q=n+'@'+e[3]+' '+T.hal+DV.trex.A.alt; R.gir[q]=Math.max(R.gir[q]||0,+g.toFixed(2)); R.enGir=Math.max(R.enGir,g)}}}
     const G=DV.trex.G; if(G.yer>.95&&T.hiz>1.5)for(const s of 'LR'){const k=DV.trex.kemik('ayak_'+s); k.getWorldPosition(v); const y=v.y-Y.yukseklik(v.x,v.z), fz=((G.faz-(s==='L'?0:.5))%1+1)%1; if(fz>.06&&fz<.24){R.yer.push(y-.22); if(ay[s]&&u_ok)R.kay.push(Math.hypot(v.x-ay[s][0],v.z-ay[s][1])*60/T.hiz); ay[s]=[v.x,v.z]}else ay[s]=null; var u_ok=1}
     if(T.hal==='kutuk'&&DV.trex.A.alt>0&&DV.trex.A.altT>1.8&&DV.trex.A.altT<4.4){DV.trex.kemik(o.goz).getWorldPosition(v); R.goz=Math.min(R.goz,v.distanceTo(new THREE.Vector3(28.21,41.3,-355)));R.gozEn=Math.max(R.gozEn||0,v.distanceTo(new THREE.Vector3(28.21,41.3,-355)))}
   }
   if(DV.trex.A.oksa&&DV.trex.A.altT>3&&DV.trex.A.elUzak!==undefined)R.el=Math.max(R.el||0,DV.trex.A.elUzak);
   if(f%6===0)R.iz.push([D.t-t0,T.mesafe,T.tehdit,D.an,T.hal,D.oyuncu.m,T.gordu,D.mod,T.d]);
 } return {b:!!(R.bitti&&D.t>R.bitti+3),m:D.oyuncu.m,t:D.t-t0}; };
 DV.senaryo.basla(o.basla); }"""
def grafik(izler, yol):
    W, H = 1500, 330; im = Image.new("RGB", (W, H * len(izler)), "#f7f5ef"); c = ImageDraw.Draw(im); RENK = {"kovala": "#c0392b", "sikis": "#8e44ad", "gizli": "#2e7d32", "capraz": "#558b2f", "kutuk": "#795548", "kokla": "#e67e22", "yuva": "#c2185b", "kenar": "#1565c0"}
    for n, (ad, iz) in enumerate(izler):
        y0 = n * H; son = iz[-1][0] or 1; X = lambda t: 50 + t / son * (W - 70); YY = lambda m: y0 + H - 30 - max(-5, min(m, 40)) / 40 * (H - 70)
        c.text((50, y0 + 6), f"{ad}: mesafe (m) zamana göre, renk = hal; mavi ince = gerilim", fill="#222")
        for m in (0, 5.5, 9, 16, 30): c.line([(50, YY(m)), (W - 20, YY(m))], fill="#d8d2c4"); c.text((12, YY(m) - 6), str(m), fill="#555")
        an = None
        for p, q in zip(iz, iz[1:]):
            if q[3] != an: an = q[3]; c.line([(X(q[0]), y0 + 24), (X(q[0]), y0 + H - 30)], fill="#b8b09c"); c.text((X(q[0]) + 3, y0 + H - 26), an, fill="#333")
            c.line([(X(p[0]), YY(p[2] * 40)), (X(q[0]), YY(q[2] * 40))], fill="#90b8d8")
            if q[4] not in ("yok", "siluet", "uzaklas"): c.line([(X(p[0]), YY(p[1])), (X(q[0]), YY(q[1]))], fill=RENK.get(q[4], "#444"), width=3)
    im.save(yol); print("grafik", yol)
t0 = time.time(); izler = []; kotu = []
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"])
    for tur in a.tur.split(","):
        basla = "kacis1" if tur == "hareketsiz" else a.basla  # keşif bölümünde yürümek için dokunmak gerekir
        s = t.new_page(viewport={"width": 683, "height": 512}); s.goto(kok.joinpath("index.html").as_uri() + "?sessiz&sw0" + {"oto": "&oto", "cocuk": "&oto=cocuk"}.get(tur, "") + "&an=" + basla); s.wait_for_function("window.DV && DV.hazir", timeout=90000)
        s.evaluate(SAYFA, {"basla": basla, "hareketsiz": tur == "hareketsiz", "goz": "goz_L"}); h0 = time.time()
        while True:
            r = s.evaluate("R.ileri(600)")
            if r["b"] or r["t"] > 420 or time.time() - h0 > 28: break
        R = s.evaluate("({iz:R.iz,olay:R.olay,gir:R.gir,enGir:R.enGir,kay:R.kay,yer:R.yer,sicra:R.sicra,tasi:R.tasi||0,el:R.el,goz:[R.goz,R.gozEn],hal:R.hal,bitti:R.bitti,hapsirik:R.hapsirik||[],enYakin:R.enYakin,enYer:R.enYer,hata:DV.hatalar})"); izler.append((tur, R["iz"]))
        print(f"=== {tur}: {'BİTTİ' if r['b'] else 'BİTMEDİ'} oyun {r['t']:.0f} sn, m {r['m']:.0f}, gerçek {time.time()-h0:.0f} sn")
        for h, q in R["hal"].items(): print(f"  {h:<8} {q['sn']:6.1f} sn  mesafe en az {q['yakin']:6.1f}  orta {q['orta']/q['sn']:6.1f}  en çok {q['uzak']:6.1f}")
        k = sorted(R["kay"]); y = sorted(R["yer"]); print("  olaylar", R["olay"], "hapşırık m", R["hapsirik"], "| kovalamada en yakın", round(R["enYakin"], 2), "m", R.get("enYer"))
        print("  ağaca girme (m)", R["gir"] or "yok"); print("  görünürken sıçrama", R["sicra"] or "yok", "| gizli taşıma", R["tasi"])
        if k: print(f"  basan ayağın kayması (gövde hızına oran) orta {k[len(k)//2]:.2f} p90 {k[int(len(k)*.9)]:.2f} | taban-zemin orta {y[len(y)//2]:.3f} p05 {y[int(len(y)*.05)]:.3f} p95 {y[int(len(y)*.95)]:.3f}")
        print("  göz-delik uzaklığı", R["goz"], "| okşamada burun-el en çok (m)", R["el"])
        if not r["b"]: kotu.append(tur + " bitmedi")
        if R["gir"]: kotu.append(tur + " ağaca giriyor")
        if R["enYakin"] < 5.3: kotu.append(tur + " fazla yakın")
        if tur == "oto" and not R["olay"].get("sikisti"): kotu.append("sıkışma yok")
        if R["sicra"]: kotu.append(tur + " görünürken sıçrama")
        if R["hata"]: kotu.append("hata"); print(*R["hata"][:5], sep="\n")
        s.close()
    t.close()
grafik(izler, a.cikti); print("SONUC", "TAMAM" if not kotu else "SORUN: " + "; ".join(kotu), f"({time.time()-t0:.0f} sn)"); sys.exit(1 if kotu else 0)

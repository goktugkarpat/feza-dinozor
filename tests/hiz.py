#!/usr/bin/env python3
"""Hız ve bütçe denetimi (pencere yok, ses yok).  python tests/hiz.py            tam oyun, ~1-1,5 dk
  --an kacis1       yalnız o andan başla (kısa)     --yavas 2   işlemci yavaşlatma (M1 tahmini 2; zorlama 4)
  --sn 330          en çok oyun süresi              --kart zayif|guclu   (varsayılan: zayıf kart açıksa o)
Ayrıntı ve M1 çevirisi: tests/HIZ.md. Ham sonuç: C:/Users/gktgk/dino-atolye/performans/"""
import argparse, collections, ctypes, json, pathlib, subprocess, sys, threading, time
from playwright.sync_api import sync_playwright
import hiz_gpu, hiz_kanca as hk
sys.stdout.reconfigure(encoding="utf-8")
kok = pathlib.Path(__file__).resolve().parent.parent; CIK = pathlib.Path("C:/Users/gktgk/dino-atolye/performans"); CIK.mkdir(parents=True, exist_ok=True)
ap = argparse.ArgumentParser(); ap.add_argument("--an"); ap.add_argument("--yavas", type=float, default=2); ap.add_argument("--sn", type=float, default=330); ap.add_argument("--kart", default=""); ap.add_argument("--adim", type=int, default=4)
ap.add_argument("--en", type=int, default=1366); ap.add_argument("--boy", type=int, default=1024); ap.add_argument("--dpr", type=float, default=2); ap.add_argument("--kalite", type=float, default=1.5, help="iç çözünürlük (0: oyunun kendi ayarı)"); ap.add_argument("--pc", action="store_true", help="bilgisayar tam kalite (&pc), 4K; varsayılan &ipad"); ap.add_argument("--kisa", action="store_true", help="çözünürlük ve pay deneylerini atla"); a = ap.parse_args()
if a.pc: a.en, a.boy, a.dpr, a.yavas, a.kalite = 1920, 1080, 2, 1, 0
# M1'e çeviri: (iyimser, orta, kötümser) çarpan. Gerekçe HIZ.md
KATSAYI = {"guclu": (12, 18, 30), "zayif": (0.2, 0.3, 0.5)}
BUTCE = dict(cagri=140, cagriG=220, ucgen=550e3, doku=220, js=5.0, indirme=45)
AJAN = dict(goruntu="isik", yol="main", arazi="arazi", su="arazi/efekt", bitki="bitki", dekor="dekor", oyuncu="oyuncu", yavru="yavru", trex="trex_zeka", senaryo="senaryo_kamera", kamera="senaryo_kamera", efekt="efekt", ses="ses", arayuz="arayuz", ek="çalışırken eklenen")
ANLAR = ["baslik", "yumurta", "isaret", "kacis1", "kutuk", "egrelti", "kacis2", "kaydirak", "sonkosu", "yuva"]

def yuk():
    def ft():
        x = [ctypes.c_ulonglong() for _ in range(3)]; ctypes.windll.kernel32.GetSystemTimes(*[ctypes.byref(i) for i in x]); return [i.value for i in x]
    p = ft(); time.sleep(0.6); q = ft(); top = (q[1] - p[1]) + (q[2] - p[2]); cpu = 100 * (1 - (q[0] - p[0]) / max(top, 1))
    gpu = subprocess.run(["nvidia-smi", "--query-gpu=utilization.gpu,clocks.sm,memory.used", "--format=csv,noheader,nounits"], capture_output=True, text=True, creationflags=0x08000000).stdout.strip()
    tl = subprocess.run(["tasklist", "/fo", "csv", "/nh"], capture_output=True, text=True, errors="replace", creationflags=0x08000000).stdout.lower()
    return dict(cpu=round(cpu), gpu=gpu, blender=tl.count('"blender.exe"'), chrome=tl.count('"chrome.exe"'))

class Saat(threading.Thread):  # ölçüm sırasında 4090'ın saat hızı (düşük güçteyse süreler şişer)
    def __init__(s): super().__init__(daemon=True); s.v = []; s.dur = False; s.p = None
    def run(s):
        s.p = subprocess.Popen(["nvidia-smi", "--query-gpu=clocks.sm,utilization.gpu", "--format=csv,noheader,nounits", "-lms", "300"], stdout=subprocess.PIPE, text=True, creationflags=0x08000000)
        for l in s.p.stdout:
            try: s.v.append(tuple(float(x) for x in l.split(",")))
            except ValueError: pass
    def bitir(s):
        if s.p: s.p.kill()
        v = sorted(x[0] for x in s.v); u = sorted(x[1] for x in s.v); return (v[len(v) // 2], u[len(u) // 2]) if v else (0, 0)

def yd(l, p): l = sorted(l); return l[min(len(l) - 1, int(len(l) * p))] if l else float("nan")

zk = hiz_gpu.zayif(); kart = a.kart or ("zayif" if zk else "guclu")
if kart == "zayif" and not zk: sys.exit("Zayıf kart Windows'ta görünmüyor (devre dışı). HIZ.md'ye bak.")
args = ["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-precise-memory-info", "--disable-gpu-vsync", "--disable-frame-rate-limit", "--enable-webgl-developer-extensions", "--enable-features=WebGLDeveloperExtensions"]
if kart == "zayif": args.append("--use-adapter-luid=%d,%d" % zk["luid"])
else: args.append("--force_high_performance_gpu")
once = yuk(); t00 = time.time(); R = dict(zaman=time.strftime("%Y-%m-%d %H:%M:%S"), kart=kart, yuk=once, hata=[])
AN = f"&an={a.an}" if a.an else ""
with sync_playwright() as p:
    def ac(ek, sayim, yavas=0):
        t = p.chromium.launch(channel="chrome", headless=True, args=args); s = t.new_page(viewport={"width": a.en, "height": a.boy}, device_scale_factor=a.dpr)
        s.on("console", lambda m: R["hata"].append(m.type + ": " + m.text[:240]) if m.type in ("error", "warning") and len(R["hata"]) < 12 else None)
        s.add_init_script(hk.SAHIP); 
        if sayim: s.add_init_script(hk.SAYIM)
        if yavas: s.context.new_cdp_session(s).send("Emulation.setCPUThrottlingRate", {"rate": yavas})
        x = time.time(); s.goto(kok.joinpath("index.html").as_uri() + "?sessiz&sw0" + ("&pc" if a.pc else "&ipad") + (f"&kalite={a.kalite:g}" if a.kalite else "") + ek, timeout=120000); s.wait_for_function("window.DV && DV.hazir", timeout=150000); s._yuk = time.time() - x
        s.evaluate(hk.KOS); return t, s
    # 1) yükleme + başlık (yavaşlatılmış yükleme süresi de)
    t, s = ac("", True)
    R["kartAdi"] = s.evaluate("(()=>{const g=DV.ctx.cizici.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()")
    R["yukleme"] = dict(sn=round(s._yuk, 2), kur=s.evaluate("__kur"), tampon=s.evaluate("[DV.ctx.cizici.domElement.width,DV.ctx.cizici.domElement.height]"), derlenen=s.evaluate("__h.link"))
    bas = s.evaluate("__k.surdur({adim:2,enCok:8,sureMs:9000,gpuAra:3})"); t.close()
    # 2) tam oyun: sayım + GPU
    saat = Saat(); saat.start(); t, s = ac("&oto" + AN, True)
    R["linkHazir"] = s.evaluate("__h.link"); say = s.evaluate("o=>__k.surdur(o)", dict(adim=a.adim, enCok=a.sn, sureMs=60000, gpuAra=5)); R["bellek"] = s.evaluate("__h.bellek()"); R["bellek"]["rb"] += s.evaluate("(()=>{const g=DV.ctx.cizici.getContext(),e=g.canvas,q=g.getContextAttributes();return e.width*e.height*(8+(q.depth?4:0)+(q.antialias?32:0))/1048576})()"); R["dokuPay"] = s.evaluate("__k.dokuPay()"); R["gpuBozuk"] = s.evaluate("__k.bozuk||0"); R["oyunHata"] = s.evaluate("DV.hatalar.slice(0,8)"); t.close()
    # 3) işlemci (kancasız, yavaşlatılmış)
    t, s = ac("&oto" + AN, False, a.yavas); R["yukleme"]["yavasSn"] = round(s._yuk, 2)
    isl = s.evaluate("o=>__k.surdur(o)", dict(adim=a.adim + 2, enCok=a.sn, sureMs=75000, modul=True, bosal=True)); t.close()
    # 4) en ağır GPU anı: çözünürlük deneyi + modül payı
    olc = [o for o in bas["olc"] + say["olc"] if o["g"]]; R["agir"] = None
    if olc and not a.kisa:
        w = max(olc, key=lambda o: o["g"]["t"]); t, s = ac(("&oto&an=" + w["an"]) if w["an"] != "baslik" else "", True)
        s.evaluate("o=>__k.surdur(o)", dict(adim=6, enCok=40, sureMs=15000, dur=dict(an=w["an"], aT=w["aT"]))); coz = []
        for k in (1.4, 1, 0.75, 0.5):
            s.set_viewport_size({"width": round(a.en * k), "height": round(a.boy * k)}); s.wait_for_timeout(250); s.evaluate("DV.adimla(1)")
            coz.append((s.evaluate("(()=>{const e=DV.ctx.cizici.domElement;return e.width*e.height/1e6})()"), s.evaluate("__k.gpu(16)")["t"]))
        s.set_viewport_size({"width": a.en, "height": a.boy}); s.wait_for_timeout(250); s.evaluate("DV.adimla(1)")
        R["agir"] = dict(an=w["an"], aT=w["aT"], m=w["m"], coz=coz, pay=s.evaluate("__k.payGpu(12)"), bol=s.evaluate("__k.gpu(12,true)")); t.close()
    R["saat"] = saat.bitir()
R["yukSon"] = yuk()
# ---- tablo
kare = collections.defaultdict(list); ik = collections.defaultdict(list); g = collections.defaultdict(list)
for x in bas["kare"][5:]: kare["baslik"].append(x)
for x in say["kare"]: kare[x["an"]].append(x)
for x in isl["kare"]: ik[x["an"]].append(x)
for o in olc: g[o["an"]].append(o["g"]["t"])
lo, or_, hi = KATSAYI[kart]; tablo = []
kal = yd(isl["kal"], .5); GER = R["gercekYavas"] = kal / 3.0; DZ = a.yavas / GER  # makine doluysa gerçek yavaşlama istenenden büyük: süreler DZ ile düzeltilir
yay = R["gpuYayilim"] = yd([o["g"].get("yayilim", 1) for o in olc], .5)
print(f"\n== HIZ {R['zaman']} | kart: {R['kartAdi'][:70]} | saat {R['saat'][0]:.0f} MHz, dolu %{R['saat'][1]:.0f} | önceki yük: işlemci %{once['cpu']}, gpu {once['gpu']}, blender {once['blender']}, chrome {once['chrome']}")
print(f"tuval {R['yukleme']['tampon']} (pencere {a.en}x{a.boy} @{a.dpr:g}) | iç çözünürlük x{a.kalite:g} | işlemci yavaşlatma x{a.yavas:g} | GPU çeviri x{lo}/{or_}/{hi} | oyun {say['oyunSn']:.0f} sn, bitti={say['bitti']}, {say['kareSay']}+{isl['kareSay']} kare")
print(f"işlemci gerçek yavaşlama x{GER:.1f} (süreler x{a.yavas:g}'ye düzeltildi) | GPU ölçüm yayılımı {yay:.2f} (1'e yakın = temiz; >1.5 = başka işler karışıyor)")
print(f"{'an':9} {'çağrı':>6} {'+gölge':>6} {'üçgen b':>8} {'+gölge':>7} {'GPU ms':>7} {'M1 GPU ms (aralık)':>20} {'JS p50':>7} {'p95':>6} {'p99':>6} {'en çok':>7} {'>16.7':>6} {'>33':>4} {'çöp KB/kare':>11} {'derleme':>7}")
for an in ANLAR:
    k, i = kare.get(an), ik.get(an)
    if not k: continue
    c = max(x["dc"] for x in k); cg = max(x["dc"] + x["gc"] for x in k); u = max(x["u"] for x in k); ug = max(x["u"] + x["gu"] for x in k); gm = max(g[an]) if g.get(an) else float("nan")
    js = [DZ * (x["l"] + x["c"]) for x in (i or [])][1:]; cop = [x["cop"] for x in (i or []) if x["cop"] > 0]; cp = sum(cop) / max(1, len(i or [])) / 1024; ln = sum(x.get("link", 0) for x in k)
    sat = dict(an=an, cagri=c, cagriG=cg, ucgen=u, ucgenG=ug, gpu=gm, p50=yd(js, .5), p95=yd(js, .95), p99=yd(js, .99), enCok=max(js or [float("nan")]), b17=sum(x > 16.7 for x in js), b33=sum(x > 33 for x in js), n=len(js), cop=cp, link=ln); tablo.append(sat)
    b = lambda v, s: "!" if v > s else " "
    print(f"{an:9} {c:5}{b(c,140)} {cg:5}{b(cg,220)} {u/1e3:7.0f}{b(u,550e3)} {ug/1e3:7.0f} {gm:7.2f} {gm*or_:6.1f} ({gm*lo:4.1f}-{gm*hi:5.1f}){b(gm*or_,14)} {sat['p50']:7.1f} {sat['p95']:5.1f}{b(sat['p95'],5)} {sat['p99']:6.1f} {sat['enCok']:7.1f} {sat['b17']:6} {sat['b33']:4} {cp:10.1f} {ln:7}")
R["tablo"] = tablo; be = R["bellek"]; tw, th = R["yukleme"]["tampon"]
ind = sum(f.stat().st_size for d in ("lib", "model", "src", "sesler", "icons") for f in (kok / d).rglob("*") if f.is_file()) / 1048576; R["indirme"] = ind
buy = sorted(((f.stat().st_size / 1048576, str(f.relative_to(kok))) for d in ("lib", "model", "src", "sesler", "icons") for f in (kok / d).rglob("*") if f.is_file()), reverse=True)[:6]
print(f"\ndoku {be['doku']:.0f} MB (bütçe 220){'!' if be['doku']>220 else ''}, tuval+MSAA yüzeyleri ayrıca {be['rb']:.0f} MB | geometri {be['geo']:.0f} MB | indirme {ind:.1f} MB (bütçe 45){'!' if ind>45 else ''}: " + ", ".join(f"{n} {m:.1f}" for m, n in buy))
print("doku payı MB: " + ", ".join(f"{k} {v:.0f}" for k, v in sorted(R["dokuPay"]["pay"].items(), key=lambda q: -q[1]))); print("  büyükler: " + "; ".join(R["dokuPay"]["ayr"][:26]))
print(f"yükleme {R['yukleme']['sn']} sn (x{a.yavas:g} yavaş: {R['yukleme']['yavasSn']}) | hazırlık ms: " + ", ".join(f"{n} {m:.0f}" for n, m in R["yukleme"]["kur"]) + f" | hazırda derlenmiş program {R['linkHazir']}")
fr = max(1, isl["kareSay"] * (a.adim + 2)); print("modül mantığı ort. ms/adım: " + ", ".join(f"{n} {DZ*v/fr:.2f}" for n, v in sorted(isl["mod"].items(), key=lambda x: -x[1])[:8]) + f" | çizim gönderme (üç parça: three+bitki listesi+efekt) ort. {DZ*sum(x['c'] for x in isl['kare'])/max(1,len(isl['kare'])):.2f}")
mp = {q: DZ * yd([x.get("md", {}).get(q, 0) for x in isl["kare"]], .95) for q in isl["mod"]}; print("modül p95 ms/adım: " + ", ".join(f"{q} {v:.2f}" for q, v in sorted(mp.items(), key=lambda x: -x[1])[:8]) + f" | çizim p95 {DZ*yd([x['c'] for x in isl['kare']], .95):.2f}")
for ad, kk, bi in (("çağrı", "enk", "c"), ("üçgen(bin)", "enu", "u")):
    x = max(((an, v) for an, v in (say.get(kk) or {}).items()), key=lambda q: q[1]["top"], default=None)
    if x: print(f"en çok {ad} [{x[0]}]: " + ", ".join(f"{s} {v[bi]/(1 if bi=='c' else 1e3):.0f}+{v['g'+bi]/(1 if bi=='c' else 1e3):.0f}g" for s, v in sorted(x[1]["pay"].items(), key=lambda q: -(q[1][bi] + q[1]["g" + bi]))))
dr = [x for x in say["kare"] if x.get("link")]
if dr: print(f"ÇALIŞIRKEN DERLEME {sum(x['link'] for x in dr)}: " + "; ".join(f"{x['an']} m{x['m']} {'/'.join(x['prog'])[:60]}" for x in dr[:8]))
tk = sorted((x for x in isl["kare"][2:] if DZ * (x["l"] + x["c"]) > 16.7), key=lambda x: -(x["l"] + x["c"]))[:8]
orta = yd([x["c"] for x in say["kare"]], .5); agirS = [x for x in say["kare"][2:] if x["l"] + x["c"] > max(8, 5 * orta)]
ger = [x for x in tk if any(y["an"] == x["an"] and abs(y["m"] - x["m"]) < 1.5 for y in agirS)]; print(f"takılma: {len(tk)} aday, iki turda aynı yerde yinelenen (gerçek) {len(ger)}: " + "; ".join(f"{x['an']} m{x['m']}" for x in ger))
if tk: print("  adaylar: " + "; ".join(f"{x['an']} m{x['m']} mantık {DZ*x['l']:.0f}+çizim {DZ*x['c']:.0f} ms" for x in tk))
yk = sorted((x for x in say["kare"][2:] if x["yk"] + x["tb"] > 1e6), key=lambda x: -(x["yk"] + x["tb"]))
if yk: print(f"ÇALIŞIRKEN YÜKLEME >1MB: {len(yk)} kare; " + "; ".join(f"{x['an']} m{x['m']} doku {x['yk']/1e6:.1f} + köşe {x['tb']/1e6:.1f} MB" for x in yk[:5]))
if R["agir"]:
    w = R["agir"]; X = [q[0] for q in w["coz"]]; Y = [q[1] for q in w["coz"]]; n = len(X); mx = sum(X) / n; my = sum(Y) / n; eg = sum((x - mx) * (y - my) for x, y in zip(X, Y)) / max(1e-9, sum((x - mx) ** 2 for x in X)); sb = my - eg * mx
    w["dolulukPay"] = eg * X[1] / Y[1] if Y[1] else 0
    print(f"en ağır GPU anı: {w['an']} m{w['m']} | çözünürlük: " + ", ".join(f"{x:.2f}MP {y:.2f}ms" for x, y in w["coz"]) + f" | doluluk %{100*w['dolulukPay']:.0f}, sabit(köşe/geçiş) {sb:.2f} ms")
    print("  geçişler ms: " + ", ".join(f"{e} {v}" for e, v in sorted(w["bol"]["b"].items(), key=lambda q: -q[1])) + " | modül gizlenince kazanç ms: " + ", ".join(f"{e} {v}" for e, v in sorted(w["pay"]["f"].items(), key=lambda q: -q[1])))
if R["oyunHata"]: print("OYUN HATASI:", *[x[:200] for x in R["oyunHata"][:3]], sep="\n  ")
if R["hata"]: print("KONSOL:", *R["hata"][:4], sep="\n  ")
(CIK / f"hiz_{time.strftime('%H%M%S')}.json").write_text(json.dumps(R, ensure_ascii=False, default=str), encoding="utf-8")
print(f"toplam {time.time()-t00:.0f} sn | sonraki yük: işlemci %{R['yukSon']['cpu']}, gpu {R['yukSon']['gpu']}")

"""Kontak tablosu: python tools/feza_hareket/cek.py [kos,yuru|hepsi] [--n 10] [--gorus on,yan] [--gercek] [--en 150 --boy 200] [--son _ek] [--t0 --t1 --yuk --merkez --pers --sutun]"""
import argparse, json, os, pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); B = pathlib.Path(__file__).resolve().parent; K = B.parent.parent; C = r"C:\Users\gktgk\dino-atolye\feza_hareket\resim"; os.makedirs(C, exist_ok=True)
a = argparse.ArgumentParser(); a.add_argument("klip"); a.add_argument("--n", type=int, default=10); a.add_argument("--gorus", default="on,yan"); a.add_argument("--gercek", action="store_true"); a.add_argument("--son", default="")
for k, d in (("en", 150), ("boy", 200), ("sutun", 0)): a.add_argument("--"+k, type=int, default=d)
for k in ("t0", "t1", "yuk", "merkez", "pers", "uzak"): a.add_argument("--"+k, type=float)
a = a.parse_args(); OL = json.load(open(K/"iskelet/feza_olay.json", encoding="utf-8")) if (K/"iskelet/feza_olay.json").exists() else {}; KL = json.load(open(K/"iskelet/feza.json", encoding="utf-8"))["klipler"]
kuc = OL.get("kucak", dict(konum=[.03, -.26, .16], donus=[0, 1, 0, 0]))
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); s = t.new_page(viewport=dict(width=800, height=600))
    s.on("console", lambda m: print("KONSOL", m.text[:300]) if m.type == "error" else None); s.on("pageerror", lambda e: print("HATA", str(e)[:500])); s.goto((B/"onizle.html").as_uri()); b = s.evaluate("kur()"); print(b)
    for k in ([x.split()[0] for x in b["klip"]] if a.klip == "hepsi" else a.klip.split(",")):
        ol = OL.get("klipler", {}).get(k, {}); o = dict(klip=k, n=a.n, gorus=a.gorus.split(","), en=a.en, boy=a.boy, kucak=kuc, dongu=ol.get("dongu", KL.get(k, [0, True])[1]), beden="gercek" if a.gercek else "kukla")
        o.update({x: getattr(a, x) for x in ("t0", "t1", "yuk", "merkez", "pers", "uzak", "sutun") if getattr(a, x)})
        if "kucak" in k: o["yavru"] = "kucak"
        if ol.get("onizle_yol"): o["yol"] = ol["onizle_yol"]
        if ol.get("yavru_yol"): o["yavru"] = ol["yavru_yol"]
        s.evaluate("o=>ciz(o)", o); y = os.path.join(C, k+a.son+".png"); s.locator("canvas").screenshot(path=y); print(y)
    t.close()

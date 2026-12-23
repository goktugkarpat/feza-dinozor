#!/usr/bin/env python3
"""Takılma gerçek mi? Aynı anı N kez taze sayfada oynatır, her turda yinelenen uzun kareleri listeler. python tests/hiz_takilma.py egrelti [sn=20] [tur=3]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
import hiz_kanca as hk
sys.stdout.reconfigure(encoding="utf-8")
an = sys.argv[1]; sn = float(sys.argv[2]) if len(sys.argv) > 2 else 20; tur = int(sys.argv[3]) if len(sys.argv) > 3 else 3; kok = pathlib.Path(__file__).resolve().parent.parent; hep = []
with sync_playwright() as p:
    for i in range(tur):
        t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist", "--disable-gpu-vsync", "--disable-frame-rate-limit"]); s = t.new_page(viewport={"width": 1366, "height": 1024}, device_scale_factor=2)
        s.add_init_script(hk.SAHIP); s.goto(kok.joinpath("index.html").as_uri() + f"?sessiz&sw0&ipad&kalite=1.5&oto&an={an}"); s.wait_for_function("window.DV && DV.hazir", timeout=120000); s.evaluate(hk.KOS)
        r = s.evaluate("o=>__k.surdur(o)", dict(adim=2, enCok=sn, sureMs=40000, bosal=True)); t.close(); k = [x for x in r["kare"] if x["an"] == an]; l = sorted(x["l"] + x["c"] for x in k); orta = l[len(l) // 2]
        uz = [x for x in k if x["l"] + x["c"] > max(6, 3 * orta)]; hep.append(uz); print(f"{an} tur {i+1}: {len(k)} kare, orta {orta:.1f} ms, p95 {l[int(len(l)*.95)]:.1f}, p99 {l[int(len(l)*.99)]:.1f}, uzun: " + (", ".join(f"aT{x['aT']} m{x['m']} {x['l']:.0f}+{x['c']:.0f}ms" for x in uz[:10]) or "yok"))
y = [x for x in hep[0] if all(any(abs(z["aT"] - x["aT"]) < 0.4 for z in h) for h in hep[1:])]; print("  HER TURDA YİNELENEN:", ", ".join(f"aT{x['aT']} m{x['m']} {x['l']+x['c']:.0f}ms" for x in y) or "yok")
